export function mountTraces(stage, signal) {
  const canvas = stage.querySelector('#traces');
  const context = canvas.getContext('2d');
  if (!context) return;

  const marks = [];
  let last;
  let frame = 0;
  let ratio = 1;
  const observer = new ResizeObserver(() => {
    ratio = Math.min(devicePixelRatio, 1.5);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
  });
  observer.observe(canvas);

  function draw(now) {
    frame = 0;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    while (marks.length && now - marks[0].time > 460) marks.shift();
    for (const mark of marks) {
      const age = Math.max(0, (now - mark.time) / 460);
      context.strokeStyle = `rgba(221, 249, 126, ${.56 * (1 - age)})`;
      const half = 2 + 2 * age;
      context.beginPath();
      context.moveTo(mark.x - half, mark.y);
      context.lineTo(mark.x + half, mark.y);
      context.moveTo(mark.x, mark.y - half);
      context.lineTo(mark.x, mark.y + half);
      context.stroke();
    }
    if (marks.length) frame = requestAnimationFrame(draw);
  }

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || event.target.closest('button')) return;
    const box = canvas.getBoundingClientRect();
    const point = { x: event.clientX - box.left, y: event.clientY - box.top, time: performance.now() };
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 22) return;
    marks.push(point);
    if (marks.length > 30) marks.shift();
    last = point;
    if (!frame) frame = requestAnimationFrame(draw);
  }, { signal });
  stage.addEventListener('pointerleave', () => { last = undefined; }, { signal });

  signal.addEventListener('abort', () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  }, { once: true });
}
