const canvas = document.querySelector('#game');
const launch = document.querySelector('#launch');
const expand = document.querySelector('#expand');
const message = document.querySelector('.game-bar [role="status"]');
const goal = message.textContent;
const base = 'assets/game/Kitchen';

function loadPlayer() {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = base + '.loader.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
}

launch.addEventListener('click', async () => {
  launch.disabled = true;
  canvas.parentElement.scrollIntoView({ block: "center" });  launch.textContent = 'Loading…';
  try {
    await loadPlayer();
    canvas.hidden = false;
    await window.createUnityInstance(canvas, {
      dataUrl: base + '.data.unityweb',
      frameworkUrl: base + '.framework.js.unityweb',
      codeUrl: base + '.wasm.unityweb',
      productName: 'BAUYRSAQ',
      companyName: 'BAUYRSAQ',
      productVersion: '1.0',
      devicePixelRatio: 1,
    }, progress => {
      launch.textContent = 'Loading ' + Math.round(progress * 100) + '%';
    });
    launch.hidden = true;
    expand.hidden = !document.fullscreenEnabled;
    message.textContent = goal;
    canvas.focus({ preventScroll: true });
  } catch (error) {
    console.error(error);
    canvas.hidden = true;
    message.textContent = 'Could not start the level. Check your connection and WebGL support.';
    launch.textContent = 'Try again';
    launch.disabled = false;
  }
});

expand.addEventListener('click', () => canvas.parentElement.requestFullscreen());
