"""Serve the portfolio locally with single-range requests for video seeking."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import re


class PortfolioHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.remaining = None
        file = Path(self.translate_path(self.path))
        header = self.headers.get("Range")
        if not header or file.suffix.lower() not in {".mp4", ".mov", ".m4v"} or not file.is_file():
            return super().send_head()

        try:
            stream = file.open("rb")
        except OSError:
            self.send_error(404)
            return None

        size = file.stat().st_size
        match = re.fullmatch(r"bytes=(\d*)-(\d*)", header)
        first, last = match.groups() if match else ("", "")
        if first:
            start, end = int(first), min(int(last), size - 1) if last else size - 1
        elif last:
            start, end = max(0, size - int(last)), size - 1
        else:
            start, end = 0, -1

        if start > end:
            stream.close()
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return None

        self.remaining = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(str(file)))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(self.remaining))
        self.end_headers()
        stream.seek(start)
        return stream

    def copyfile(self, source, outputfile):
        if self.remaining is None:
            return super().copyfile(source, outputfile)
        while self.remaining:
            chunk = source.read(min(self.remaining, 65536))
            if not chunk:
                break
            outputfile.write(chunk)
            self.remaining -= len(chunk)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8000)
    port = parser.parse_args().port
    handler = partial(PortfolioHandler, directory=str(Path(__file__).resolve().parent))
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"Portfolio at http://127.0.0.1:{port}/", flush=True)
        server.serve_forever()
