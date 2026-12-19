document.querySelectorAll('.cloud-project').forEach(project => {
  const figure = project.querySelector('.cloud-figure');
  const edited = figure.querySelector('img');
  const canvas = figure.querySelector('canvas');
  const compare = figure.querySelector('[data-compare]');
  const full = figure.querySelector('[data-full]');
  const slider = figure.querySelector('.cloud-slider');
  const range = slider.querySelector('input');
  const status = figure.querySelector('.cloud-status');
  const original = new Image();
  const dialog = document.createElement('dialog');
  dialog.className = 'cloud-dialog';
  dialog.setAttribute('aria-label', project.querySelector('h2').textContent + ' full-screen view');
  dialog.innerHTML = '<form method="dialog"><button autofocus>Close ×</button></form>';
  document.body.append(dialog);
  const ctx = canvas.getContext('2d', { colorSpace: figure.dataset.before ? 'display-p3' : 'srgb' });
  let loadImages;

  async function toggleComparison() {
    const active = compare.getAttribute('aria-pressed') === 'true';
    if (active) {
      canvas.hidden = slider.hidden = true;
      edited.hidden = false;
      compare.setAttribute('aria-pressed', 'false');
      return;
    }
    compare.disabled = true;
    try {
      if (!loadImages) {
        original.src = figure.dataset.before || new URL('../assets/images/beyond-the-clouds/before.jpg', import.meta.url);
        loadImages = Promise.all([original.decode(), edited.decode()]);
      }
      await loadImages;
      if (!ctx) throw new Error('Canvas unavailable');
      draw();
      edited.hidden = true;
      canvas.hidden = slider.hidden = false;
      compare.setAttribute('aria-pressed', 'true');
      status.textContent = '';
    } catch {
      loadImages = undefined;
      status.textContent = 'Could not load the comparison.';
    } finally {
      compare.disabled = false;
    }
  }

  function draw() {
    const { width, height } = canvas;
    const split = width * Number(range.value) / 100;
    if (figure.dataset.before) {
      ctx.drawImage(edited, 0, 0, width, height);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, split, height);
      ctx.clip();
      ctx.drawImage(original, 0, 0, width, height);
      ctx.restore();
    } else {
      // Beyond the Clouds has different margins in its two source files.
      ctx.drawImage(edited, 2, 20, width, height, 0, 0, width, height);
      if (split > 0) ctx.drawImage(original, 0, 31, split, height, 0, 0, split, height);
    }
    if (split > 0 && split < width) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(split - 1, 0, 2, height);
    }
  }
  range.addEventListener('input', draw);
  compare.addEventListener('click', toggleComparison);
  full.addEventListener('click', () => {
    dialog.append(figure);
    full.hidden = true;
    dialog.showModal();
  });
  dialog.addEventListener('close', () => {
    project.append(figure);
    full.hidden = false;
    full.focus();
  });
});

const intro = document.querySelector('.chapter-intro');
const gallery = intro.querySelector('.gallery');
const dialog = intro.querySelector('dialog');
const enlarge = gallery.querySelector('.enlarge');
const thumbs = intro.querySelector('.thumbs');
const link = gallery.querySelector('a');
let current = 0;
const photos = Array.from(document.querySelectorAll('.cloud-project'), (project, index) => {
  const image = project.querySelector('img').cloneNode();
  image.removeAttribute('class');
  image.loading = 'eager';
  const title = project.querySelector('h2').textContent;
  const button = document.createElement('button');
  button.setAttribute('aria-label', title);
  button.append(image.cloneNode());
  button.onclick = () => showPhoto(index);
  thumbs.append(button);
  return { image, title, button, id: project.id };
});

function showPhoto(index) {
  current = (index + photos.length) % photos.length;
  const photo = photos[current];
  enlarge.replaceChildren(photo.image);
  link.href = '#' + photo.id;
  link.querySelector('small').textContent = String(current + 1).padStart(2, '0') + ' / ' + String(photos.length).padStart(2, '0');
  link.querySelector('span').textContent = photo.title;
  photos.forEach(({ button }, i) => button.setAttribute('aria-pressed', i === current));
}

const [previous, next] = gallery.querySelectorAll('figcaption button');
previous.onclick = () => showPhoto(current - 1);
next.onclick = () => showPhoto(current + 1);
intro.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') previous.click();
  if (event.key === 'ArrowRight') next.click();
});
let start;
enlarge.addEventListener('touchstart', e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, { passive: true });
enlarge.addEventListener('touchend', e => {
  if (!start) return;
  const dx = start.clientX - e.changedTouches[0].clientX;
  const dy = start.clientY - e.changedTouches[0].clientY;
  start = null;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy))) {
    if (e.cancelable) e.preventDefault();
    showPhoto(current + Math.sign(dx));
  }
}, { passive: false });
enlarge.onclick = () => {
  if (dialog.open) return dialog.close();
  dialog.append(gallery);
  enlarge.setAttribute('aria-label', 'Close full-window photograph');
  dialog.showModal();
};
dialog.onclose = () => {
  intro.insertBefore(gallery, dialog);
  enlarge.setAttribute('aria-label', 'Open full-window photograph');
};
link.onclick = () => {
  if (dialog.open) dialog.close();
};
showPhoto(0);
