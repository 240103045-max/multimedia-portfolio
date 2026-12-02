import * as THREE from '../assets/vendor/three.module.min.js';

import { OBJLoader } from '../assets/vendor/OBJLoader.js';

export function createStudio(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x2a2c29);
  const cards = [
    { size: [5.4, 2.7], position: [-3, 4, 3], color: 0xffdcc4, energy: 6.3 },
    { size: [1.1, 6], position: [4, 1, 1], color: 0xbbd6ff, energy: 5.2 },
    { size: [5.5, 1.1], position: [-1, -3, 2], color: 0xf6f3dc, energy: 3.0 },
    { size: [4, 3.2], position: [0, 2, -4], color: 0xe5c9ff, energy: 4.1 },
    { size: [.8, 5], position: [-4, -1, -1], color: 0xffffff, energy: 1.8 },
  ];
  for (const card of cards) {
    const light = new THREE.Mesh(new THREE.PlaneGeometry(...card.size),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(card.color).multiplyScalar(card.energy) }));
    light.position.set(...card.position);
    light.lookAt(0, 0, 0);
    studio.add(light);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .035);
  pmrem.dispose();
  studio.traverse((item) => {
    item.geometry?.dispose();
    item.material?.dispose();
  });
  return environment;
}

export async function mountScene(stage, signal, reducedMotion = false) {
  const response = await fetch(new URL('../assets/models/headphones.obj?v=3', import.meta.url), { signal });
  if (!response.ok) throw new Error('Headphone model unavailable');
  const source = await response.text();
  if (signal.aborted) return;
  const mount = stage.querySelector('.scene');
  const controls = stage.querySelector('.view-controls');
  const label = stage.querySelector('#scene-state');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.42;
  mount.append(renderer.domElement);

  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 25);
  const environment = createStudio(renderer);
  world.environment = environment.texture;
  const headphones = new OBJLoader().parse(source);
  const bounds = new THREE.Box3().setFromObject(headphones);
  const size = bounds.getSize(new THREE.Vector3());
  const scale = 3.65 / Math.max(size.x, size.y, size.z);
  const model = new THREE.Group();
  model.add(headphones);
  // Frame the headset itself, while accounting for the trailing cable.
  const headsetBounds = new THREE.Box3();
  for (const part of headphones.children) {
    if (/^(pCube[1-3]|pCylinder(3|7|8|10|11|21)|polySurface[12])$/.test(part.name)) {
      headsetBounds.expandByObject(part);
    }
  }
  const center = bounds.getCenter(new THREE.Vector3());
  if (!headsetBounds.isEmpty()) center.lerp(headsetBounds.getCenter(new THREE.Vector3()), .55);
  headphones.position.sub(center);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, metalness: .13, roughness: .49, clearcoat: .12,
  });
  headphones.traverse(item => {
    if (!item.isMesh) return;
    for (const original of [].concat(item.material)) original.dispose();
    item.material = material;
  });
  const fill = new THREE.DirectionalLight(0xffeadc, 2.4);
  fill.position.set(-2, 3, 5);
  world.add(model, fill, new THREE.HemisphereLight(0xe1ebff, 0x514355, 1.35));

  let zoom = 0;
  let spin = 0;
  let visible = true;
  let lost = false;
  let frame = 0;
  let firstFrame;
  const base = new THREE.Vector3(.04, .12, 0);
  model.rotation.set(base.x, base.y, base.z);

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    draw(performance.now());
  }

  function draw(now) {
    if (lost || signal.aborted) return;
    firstFrame ??= now;
    const elapsed = reducedMotion ? 0 : (now - firstFrame) / 1000;
    const entrance = 1 - Math.exp(-3.7 * elapsed);
    model.scale.setScalar(scale * (reducedMotion ? 1 : .89 + .11 * entrance));
    model.rotation.x += (base.x - model.rotation.x) * .085;
    model.rotation.y += (base.y + spin - model.rotation.y) * .085;
    model.rotation.z = base.z + Math.sin(elapsed * .48) * .065;
    model.position.y = Math.sin(elapsed * 1.1) * .08;
    camera.position.z = 7 / Math.min(camera.aspect, 1.04);
    camera.position.z -= zoom;
    renderer.render(world, camera);
  }

  function tick(now) {
    frame = 0;
    draw(now);
    schedule();
  }

  function schedule() {
    if (!reducedMotion && !frame && visible && !document.hidden && !lost && !signal.aborted) {
      frame = requestAnimationFrame(tick);
    }
  }

  stage.addEventListener('pointermove', (event) => {
    if (!reducedMotion && event.buttons && stage.hasPointerCapture(event.pointerId)) {
      spin += event.movementX * .014;
    }
  }, { signal });
  stage.addEventListener('pointerdown', event => {
    if (!event.target.closest('button')) stage.setPointerCapture(event.pointerId);
  }, { signal });
  controls.addEventListener('click', (event) => {
    const action = event.target.closest('button')?.dataset.view;
    if (action === 'rotate') spin += Math.PI / 3;
    if (action === 'in') zoom = Math.min(zoom + .4, 1.2);
    if (action === 'out') zoom = Math.max(zoom - .4, -1.2);
    if (reducedMotion) {
      model.rotation.y = base.y + spin;
      draw(performance.now());
    }
  }, { signal });

  function showPoster() {
    delete stage.dataset.renderer;
    controls.hidden = true;
    label.textContent = 'MODEL UNAVAILABLE';
  }

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    showPoster();
  }, { signal });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    stage.dataset.renderer = 'webgl';
    controls.hidden = false;
    label.textContent = 'INTERACTIVE 3D';
    resize();
    schedule();
  }, { signal });

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  resizeObserver.observe(stage);
  visibilityObserver.observe(stage);
  document.addEventListener('visibilitychange', schedule, { signal });
  signal.addEventListener('abort', () => {
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    headphones.traverse(item => item.geometry?.dispose());
    material.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    showPoster();
  }, { once: true });

  resize();
  stage.dataset.renderer = 'webgl';
  label.textContent = 'INTERACTIVE 3D';
  controls.hidden = false;
  schedule();
}
