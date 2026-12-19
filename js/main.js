import { mountNavigation } from './transitions.js';
mountNavigation();

const cover = document.querySelector('[data-slider]');
if (cover) {
  const photos = [...document.querySelectorAll('[data-photo]')];
  const box = document.querySelector('.lightbox');
  const images = photos.map(photo => photo.querySelector('img').cloneNode());
  cover.querySelector('.panorama').append(...images);
  let current = 0;
  function show(index) {
    current = (index + photos.length) % photos.length;
    photos.forEach((photo, i) => {
      photo.setAttribute('aria-pressed', i === current);
      images[i].classList.toggle('active', i === current);
    });
    const count = n => String(n).padStart(2, '0');
    cover.querySelector('small').textContent = count(current + 1) + ' / ' + count(photos.length) + '  ·  ' + photos[current].textContent;
    box.querySelector('img').replaceWith(images[current].cloneNode());
  }
  photos.forEach((photo,i) => photo.onclick = () => {
    show(i);
    cover.focus({preventScroll:true});
    window.scrollTo(0,0);
  });
  cover.querySelectorAll('.arrows button').forEach((button,i) => {
    button.onclick = () => show(current + (i ? 1 : -1));
  });
  cover.querySelector('[data-open]').onclick = () => box.showModal();
  for (const area of [cover,box]) {
    area.addEventListener('keydown',event => {
      if (event.key === 'ArrowLeft') show(current - 1);
      if (event.key === 'ArrowRight') show(current + 1);
    });
    let start;
    area.addEventListener('touchstart',e => start = e.touches[0],{passive:true});
    area.addEventListener('touchend',e => {
      if (!start) return;
      const dx = start.clientX - e.changedTouches[0].clientX;
      const dy = start.clientY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > Math.max(45, Math.abs(dy))) show(current + Math.sign(dx));
      start = null;
    });
  }
  show(0);
}
const filters = document.querySelectorAll('.filters button');
for (const button of filters) button.onclick = () => {
  for (const item of filters) item.setAttribute('aria-pressed',item === button);
  for (const card of document.querySelectorAll('[data-type]')) {
    card.hidden = button.textContent !== 'All' && card.dataset.type !== button.textContent;
  }
};

const sound = document.querySelector('.sound canvas');
if (sound) {
  const ctx = sound.getContext('2d');
  ctx.fillStyle = '#ddff82';
  for (let x=0; x<1200; x+=7) {
    const h = 4 + Math.abs(Math.sin(x/142)*Math.cos(x/35))*(130+95*Math.sin(x*23));
    ctx.fillRect(x,125-h/2,3,h);
  }
}
