import * as THREE from '../assets/vendor/three.module.min.js';

const colors = {
  stone: 0x97877b, slate: 0x655e68,
  brass: 0xc08843, gold: 0xffbf50, bronze: 0x955030, dark: 0x242433,
  oak: 0x71331d, cedar: 0xab5328, ruby: 0x931932, teal: 0x116064,
  cream: 0xffdeaa, linen: 0xe4c89b, felt: 0xfff0d2, silk: 0xffefce,
};

function textile(geometry, balloon) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const stripe = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  stripe(0, 0, 1024, 256, '#fff');
  if (balloon) {
    for (let x = 0; x <= 1024; x += 64) stripe(x, 0, 2, 256, '#cba37a');
    for (const x of [96, 236, 788, 928]) {
      stripe(x - 30, 0, 60, 256, '#b17632');
      stripe(x - 24, 0, 48, 256, '#891630');
      stripe(x - 2, 0, 4, 256, '#e8ab50');
    }
  } else {
    for (const y of [84, 200]) {
      stripe(0, y - 14, 1024, 28, '#a14526');
      stripe(0, y - 11, 1024, 22, '#06484e');
      for (let x = 16; x < 1024; x += 32) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        stripe(-7, -7, 14, 14, '#ffcc68');
        stripe(-4, -4, 8, 8, '#9a2933');
        ctx.restore();
      }
    }
  }
  const p = geometry.attributes.position;
  const uv = new THREE.BufferAttribute(new Float32Array(p.count * 2), 2);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    uv.setXY(i, balloon ? .5 + x / 32 : .5 + Math.atan2(z, x) / (2 * Math.PI),
      balloon ? .5 + y / 14 : y / 9);
    if (!balloon && i % 3 === 2) {
      const start = i - 2;
      for (let j = start + 1; j <= i; j++) {
        uv.setX(j, uv.getX(j) + Math.round(uv.getX(start) - uv.getX(j)));
      }
    }
  }
  geometry.setAttribute('uv', uv);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  return map;
}

export function finishModel(object) {
  object.traverse(mesh => {
    if (!mesh.isMesh || !Object.hasOwn(colors, mesh.name)) return;
    const metal = ['brass', 'gold', 'bronze', 'dark'].includes(mesh.name);
    const fabric = ['silk', 'felt', 'linen', 'cream'].includes(mesh.name);
    for (const original of [].concat(mesh.material)) original.dispose();
    mesh.material = new THREE.MeshStandardMaterial({
      color: colors[mesh.name], side: THREE.DoubleSide,
      metalness: metal ? .78 : .03, roughness: metal ? .32 : .72,
      map: fabric ? textile(mesh.geometry, mesh.name === 'silk') : null,
    });
  });
}
