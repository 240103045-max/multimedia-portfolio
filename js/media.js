const dialog = document.createElement('dialog');
dialog.className = 'image-view';
dialog.innerHTML = `<form method="dialog"><button aria-label="Close full-screen view">Close ×</button></form>
  <figure><img alt=""><img alt="" class="comparison-after"></figure>
  <label>Before / After <input type="range" min="0" max="100" value="50"></label>`;
document.body.append(dialog);
const [before, after] = dialog.querySelectorAll('img');
const slider = dialog.querySelector('input');
slider.addEventListener('input', () => dialog.style.setProperty('--split', slider.value + '%'));
let audioContext;

for (const slot of document.querySelectorAll('[data-kind]')) {
  const inputs = slot.querySelectorAll('input[type="file"]');
  const status = slot.querySelector('.slot-status');
  const kind = slot.dataset.kind;
  const player = slot.querySelector('audio, video');
  const open = slot.querySelector('[data-open]');
  const urls = new Map();
  let modelController;
  if (slot.dataset.model) {
    const controller = new AbortController();
    Promise.all([import('./model-view.js'), fetch(slot.dataset.model, { signal: controller.signal })])
      .then(async ([{ mountModel }, response]) => {
        if (!response.ok) throw new Error('Model unavailable');
        const source = await response.text();
        if (!controller.signal.aborted) mountModel(slot.querySelector('.model-stage'), source, controller.signal);
      })
      .catch(() => {
        if (!controller.signal.aborted) status.textContent = 'Could not open the headphone model.';
      });
  }

  for (const input of inputs) input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    status.textContent = file.name;
    if (kind === 'model') {
      modelController?.abort();
      const controller = new AbortController();
      modelController = controller;
      const stage = slot.querySelector('.model-stage');
      try {
        const { mountModel } = await import('./model-view.js');
        const raw = await file.text();
        if (!controller.signal.aborted) mountModel(stage, raw, controller.signal);
      } catch {
        if (!controller.signal.aborted) status.textContent = 'Could not open this OBJ model.';
      }
      return;
    }
    if (urls.has(input)) URL.revokeObjectURL(urls.get(input));
    const url = URL.createObjectURL(file);
    urls.set(input, url);
    if (open) {
      open.disabled = false;
      let preview = slot.querySelector('.image-preview');
      if (!preview) {
        preview = document.createElement('img');
        preview.className = 'image-preview';
        slot.querySelector('.slot-controls').prepend(preview);
      }
      preview.src = urls.get(inputs[1]) || url;
      preview.alt = urls.has(inputs[1]) ? 'Edited image preview' : 'Original image preview';
    }
    if (player) {
      player.src = url;
      player.hidden = false;
    }
  });

  open?.addEventListener('click', () => {
    const first = urls.get(inputs[0]);
    const second = urls.get(inputs[1]);
    before.src = first || second;
    before.alt = first ? 'Before editing' : 'After editing';
    after.hidden = slider.parentElement.hidden = !(first && second);
    if (first && second) {
      after.src = second;
      after.alt = 'After editing';
    }
    slider.value = '50';
    slider.dispatchEvent(new Event('input'));
    dialog.showModal();
  });

  player?.addEventListener('error', () => {
    status.textContent = 'This format could not be played in this browser.';
  });

  if (kind !== 'audio') continue;
  const canvas = slot.querySelector('canvas');
  const paint = canvas.getContext('2d');
  let analyser, samples, frame = 0;
  function draw() {
    paint.clearRect(0, 0, canvas.width, canvas.height);
    analyser?.getByteTimeDomainData(samples);
    paint.strokeStyle = getComputedStyle(slot).getPropertyValue('--chapter-accent').trim();
    paint.lineWidth = 2;
    paint.beginPath();
    for (let x = 0; x < canvas.width; x++) {
      const value = samples?.[Math.floor(x * samples.length / canvas.width)] ?? 128;
      const y = value * canvas.height / 256;
      if (x === 0) paint.moveTo(x, y);
      else paint.lineTo(x, y);
    }
    paint.stroke();
    if (!player.paused) frame = requestAnimationFrame(draw);
  }
  player.addEventListener('play', async () => {
    if (!analyser) {
      audioContext ??= new AudioContext();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 1024;
      samples = new Uint8Array(analyser.fftSize);
      audioContext.createMediaElementSource(player).connect(analyser);
      analyser.connect(audioContext.destination);
    }
    await audioContext.resume();
    cancelAnimationFrame(frame);
    draw();
  });
  draw();
}
