import * as THREE from '../assets/vendor/three.module.min.js';
import { OBJLoader } from '../assets/vendor/OBJLoader.js';
import { createStudio } from './scene3d.js?v=3';

export function mountModel(stage, source, signal) {
  const object = new OBJLoader().parse(source);
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3()).length();
  if (!Number.isFinite(size) || size <= 0) throw new Error('Empty model');

  object.position.sub(bounds.getCenter(new THREE.Vector3()));
  const pivot = new THREE.Group();
  pivot.add(object);
  pivot.scale.setScalar(3 / size);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const studio = createStudio(renderer);
  scene.environment = studio.texture;
  scene.add(new THREE.HemisphereLight(0xf7edff, 0x48435b, 1.8), pivot);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 30);
  camera.position.z = 3.45;
  pivot.rotation.set(.09, .18, 0);
  if (stage.closest('[data-model]')?.dataset.model.includes('headphones.obj')) {
    object.traverse(part => {
      if (!part.isMesh) return;
      for (const old of [].concat(part.material)) old.dispose();
      part.material = new THREE.MeshPhysicalMaterial({
        vertexColors: true, metalness: .13, roughness: .49, clearcoat: .12,
      });
    });
    const fill = new THREE.DirectionalLight(0xffeadc, 2.4);
    fill.position.set(-2, 3, 5);
    scene.add(fill);
  }

  const controls = document.createElement('div');
  controls.className = 'model-controls';
  const actions = [
    ['Rotate left', () => { pivot.rotation.y -= .3; }],
    ['Rotate right', () => { pivot.rotation.y += .3; }],
    ['Zoom in', () => { camera.position.z = Math.max(2.6, camera.position.z - .4); }],
    ['Zoom out', () => { camera.position.z = Math.min(9, camera.position.z + .4); }],
  ];
  function render() { renderer.render(scene, camera); }
  for (const [label, update] of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => { update(); render(); }, { signal });
    controls.append(button);
  }
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', 'Interactive model preview');
  let drag;
  canvas.addEventListener('pointerdown', event => {
    drag = [event.clientX, event.clientY];
    canvas.setPointerCapture(event.pointerId);
  }, { signal });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !canvas.hasPointerCapture(event.pointerId)) return;
    pivot.rotation.y += (event.clientX - drag[0]) * .01;
    pivot.rotation.x += (event.clientY - drag[1]) * .01;
    drag = [event.clientX, event.clientY];
    render();
  }, { signal });
  stage.replaceChildren(canvas, controls);
  stage.hidden = false;
  const observer = new ResizeObserver(() => {
    const width = stage.clientWidth;
    if (!width) return;
    const height = Math.round(width * .70);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  });
  observer.observe(stage);
  signal.addEventListener('abort', () => {
    observer.disconnect();
    object.traverse(node => {
      node.geometry?.dispose();
      for (const material of [].concat(node.material || [])) material.dispose();
    });
    studio.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    stage.replaceChildren();
    stage.hidden = true;
  }, { once: true });
}
