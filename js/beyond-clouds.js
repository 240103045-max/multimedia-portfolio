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
