import { mountNavigation } from './transitions.js';
mountNavigation();

const split = document.querySelector('.split');
if (split) {
  const range = split.querySelector('input');
  const buttons = document.querySelectorAll('[data-split]');
  function update() {
    split.style.setProperty('--cut',range.value + '%');
    split.querySelector("i").hidden = range.value === "0" || range.value === "100";
    for (const button of buttons) {
      const selected = range.value === '0' || range.value === '100' ? range.value : '38';
      button.setAttribute('aria-pressed',button.dataset.split === selected);
    }
  }
  range.oninput = update;
  for (const button of buttons) button.onclick = () => {
    range.value = button.dataset.split;
    update();
  };
  update();
}

const films = document.querySelectorAll('[data-film]');
films.forEach((button,index) => {
  button.onclick = () => {
    const player = document.querySelector('.screening video');
    if (button.getAttribute('aria-pressed') !== 'true') {
      player.pause();
      player.src = button.dataset.film;
      player.setAttribute('aria-label',button.firstChild.textContent);
      films.forEach(item => item.setAttribute('aria-pressed',item === button));
      document.querySelector('.playlist a').hash = 'film-0' + (index + 1);
    }
    player.play().catch(() => player.focus());
  };
});

const sound = document.querySelector('.sound canvas');
if (sound) {
  const ctx = sound.getContext('2d');
  ctx.fillStyle = '#ddff82';
  for (let x=0; x<1200; x+=7) {
    const h = 4 + Math.abs(Math.sin(x/142)*Math.cos(x/35))*(130+95*Math.sin(x*23));
    ctx.fillRect(x,125-h/2,3,h);
  }
}
