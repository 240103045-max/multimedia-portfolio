const studies = [...document.querySelectorAll('.study')];
const viewer = document.querySelector('.viewer');
const lead = document.querySelector('.lead');
const plates = document.querySelector('.plates');
const titles = studies.map(study => study.querySelector('h2').textContent);
let selected = 0;

function feature(index) {
  selected = (index + studies.length) % studies.length;
  const study = studies[selected];
  const image = study.querySelector('img').cloneNode();
  image.loading = 'eager';
  image.hidden = false;
  image.removeAttribute('width');
  image.removeAttribute('height');
  lead.querySelector('button').replaceChildren(image);
  const link = lead.querySelector('a');
  link.href = '#' + study.id;
  link.textContent = titles[selected] + ' ↓';
  document.querySelector('.arrows small').textContent = '0' + (selected + 1) + ' / 04';
  [...plates.children].forEach((b,i) => b.setAttribute('aria-pressed',i === selected));
}

document.querySelectorAll('.arrows button').forEach((button,i) => {
  button.onclick = () => feature(selected + (i ? 1 : -1));
});
document.querySelector('.folio').onkeydown = e => {
  if (e.key === 'ArrowLeft') feature(selected - 1);
  if (e.key === 'ArrowRight') feature(selected + 1);
};
let start;
lead.addEventListener('touchstart',e => start = e.touches[0],{passive:true});
lead.addEventListener('touchend',e => {
  if (!start) return;
  const dx = start.clientX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > Math.max(45,Math.abs(start.clientY-e.changedTouches[0].clientY))) feature(selected + Math.sign(dx));
  start = null;
});

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('revealed');
    observer.unobserve(entry.target);
  }
});
const openFeatured = [];
lead.querySelector('button').onclick = () => openFeatured[selected]();

studies.forEach((study,i) => {
  observer.observe(study);
  const proof = study.querySelector('.proof');
  const after = proof.querySelector('img');
  const before = new Image();
  const button = document.createElement('button');
  button.setAttribute('aria-label',titles[i]);
  button.append(after.cloneNode());
  button.onclick = () => feature(i);
  plates.append(button);

  const canvas = proof.querySelector('canvas');
  const range = proof.querySelector('input');
  const ctx = canvas.getContext('2d',{colorSpace:i === 3 ? 'srgb' : 'display-p3'});
  const {width:w,height:h} = canvas;
  const modes = proof.querySelectorAll('[data-mode]');
  let mode = 'after';
  function paint() {
    const split = mode === 'before' ? w : Math.round(w * range.valueAsNumber / 100);
    // The original Beyond the Clouds files include different edge margins.
    if (i === 3) ctx.drawImage(after,2,20,w,h,0,0,w,h);
    else ctx.drawImage(after,0,0,w,h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,split,h);
    ctx.clip();
    if (i === 3) ctx.drawImage(before,0,31,w,h,0,0,w,h);
    else ctx.drawImage(before,0,0,w,h);
    ctx.restore();
    if (mode !== 'compare') return;
    const unit = w / Math.max(1,canvas.clientWidth);
    ctx.save();
    ctx.scale(unit,unit);
    const x = split/unit, y = h/unit/2;
    ctx.fillStyle = '#fff';
    ctx.fillRect(x-1,0,2,y*2);
    ctx.beginPath();
    ctx.arc(Math.max(17,Math.min(w/unit-17,x)),y,17,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle = '#101416';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('↔',Math.max(17,Math.min(w/unit-17,x)),y+6);
    ctx.font = '12px monospace';
    for (const [label,left,visible] of [['Before',10,x>85],['After',w/unit-76,w/unit-x>85]]) {
      if (!visible) continue;
      ctx.fillStyle = '#101416db';
      ctx.fillRect(left,10,66,26);
      ctx.fillStyle = 'white';
      ctx.fillText(label,left+33,27);
    }
    ctx.restore();
  }
  async function choose(next, focusRange = true) {
    mode = next;
    const status = proof.querySelector('[role=status]');
    status.textContent = '';
    if (next !== 'after') {
      if (!before.src) before.src = proof.dataset.before;
      after.loading = 'eager';
      try { await Promise.all([before.decode(),after.decode()]); }
      catch {
        if (mode !== next) return;
        mode = 'after';
        status.textContent = 'Could not load comparison. Please retry.';
        return;
      }
    }
    if (mode !== next) return;
    modes.forEach(b => b.setAttribute('aria-pressed',b.dataset.mode === mode));
    range.hidden = mode !== 'compare';
    canvas.hidden = mode === 'after';
    after.hidden = !canvas.hidden;
    if (!canvas.hidden) paint();
    if (focusRange && !range.hidden) range.focus({preventScroll:true});
  }
  const preload = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      preload.disconnect();
      choose('compare', false);
    }
  }, {rootMargin:'200px'});
  preload.observe(study);
  modes.forEach(b => b.onclick = () => {
    preload.disconnect();
    choose(b.dataset.mode);
  });
  range.oninput = paint;
  new ResizeObserver(() => { if (!canvas.hidden && canvas.clientWidth) paint(); }).observe(canvas);
  function open() {
    const focus = document.activeElement;
    viewer.setAttribute('aria-label',titles[i]);
    viewer.append(proof);
    viewer.showModal();
    viewer.onclose = () => {
      study.append(proof);
      focus?.focus({preventScroll:true});
    };
  }
  proof.querySelector('[data-full]').onclick = open;
  openFeatured.push(() => { preload.disconnect(); choose('after'); open(); });
});
feature(0);
