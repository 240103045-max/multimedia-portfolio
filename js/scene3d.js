import * as THREE from '../assets/vendor/three.module.min.js';

const TAU = Math.PI * 2;

function makeRibbon() {
  const rings = 256;
  const sides = 24;
  const vertices = [];
  const faces = [];
  const centerline = (t) => {
    const radius = 1.13 + .43 * Math.cos(3 * t + .35) + .09 * Math.sin(t);
    return new THREE.Vector3(radius * Math.cos(2 * t), radius * Math.sin(2 * t), .53 * Math.sin(3 * t + .35));
  };

  for (let ring = 0; ring < rings; ring++) {
    const t = TAU * ring / rings;
    const point = centerline(t);
    const tangent = centerline(t + .001).sub(centerline(t - .001)).normalize();
    const normal = new THREE.Vector3(0, 0, 1).cross(tangent).normalize();
    const binormal = tangent.clone().cross(normal);
    const twist = .72 * Math.sin(3 * t + .65) + t;
    const wide = normal.clone().multiplyScalar(Math.cos(twist)).addScaledVector(binormal, Math.sin(twist));
    const narrow = normal.clone().multiplyScalar(-Math.sin(twist)).addScaledVector(binormal, Math.cos(twist));
    const width = .28 + .11 * Math.sin(3 * t + 1) + .07 * Math.sin(2 * t);
    for (let side = 0; side < sides; side++) {
      const angle = TAU * side / sides;
      const vertex = point.clone()
        .addScaledVector(wide, width * Math.cos(angle))
        .addScaledVector(narrow, (.10 + .025 * Math.cos(2 * t)) * Math.sin(angle));
      vertices.push(vertex.x, vertex.y, vertex.z);
      const nextRing = (ring + 1) % rings;
      const nextSide = (side + 1) % sides;
      faces.push(ring * sides + side, ring * sides + nextSide, nextRing * sides + side,
        ring * sides + nextSide, nextRing * sides + nextSide, nextRing * sides + side);
    }
  }

  const mesh = new THREE.BufferGeometry();
  mesh.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  mesh.setIndex(faces);
  mesh.computeVertexNormals();
  return mesh;
}

function createStudio(renderer) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x2a2c29);
  const cards = [
    { size: [5.4, 2.7], position: [-3, 4, 3], color: 0xfff6e0, energy: 5.5 },
    { size: [1.1, 6], position: [4, 1, 1], color: 0xe7f0ff, energy: 4.8 },
    { size: [5.5, 1.1], position: [-1, -3, 2], color: 0xf6f3dc, energy: 3.0 },
    { size: [4, 3.2], position: [0, 2, -4], color: 0xd9edb0, energy: 3.5 },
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

export function mountScene(stage, signal) {
  const mount = stage.querySelector('.scene');
  const controls = stage.querySelector('.view-controls');
  const label = stage.querySelector('#scene-state');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.45));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  mount.append(renderer.domElement);

  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 25);
  const environment = createStudio(renderer);
  world.environment = environment.texture;
  const geometry = makeRibbon();
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xe0e0db, metalness: 1, roughness: .22, clearcoat: .36, clearcoatRoughness: .24,
    side: THREE.DoubleSide,
  });
  const ribbon = new THREE.Mesh(geometry, material);
  world.add(ribbon);

  const pointer = { x: 0, y: 0 };
  let zoom = 0;
  let spin = 0;
  let visible = true;
  let lost = false;
  let frame = 0;
  let firstFrame;
  const base = new THREE.Vector3(.43, -.28, -.37);
  ribbon.rotation.set(base.x, base.y, base.z);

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
    const elapsed = (now - firstFrame) / 1000;
    const entrance = 1 - Math.exp(-3.7 * elapsed);
    ribbon.scale.setScalar(.89 + .11 * entrance);
    ribbon.rotation.x += (base.x + pointer.y * .58 - ribbon.rotation.x) * .085;
    ribbon.rotation.y += (base.y + spin + pointer.x * .72 - ribbon.rotation.y) * .085;
    ribbon.rotation.z = base.z + Math.sin(elapsed * .48) * .065;
    ribbon.position.y = Math.sin(elapsed * 1.1) * .08;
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
    if (!frame && visible && !document.hidden && !lost && !signal.aborted) {
      frame = requestAnimationFrame(tick);
    }
  }

  function resetPointer() {
    pointer.x = 0;
    pointer.y = 0;
  }

  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch' || event.target.closest('button')) return;
    const rect = stage.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointer.y = (event.clientY - rect.top) / rect.height * 2 - 1;
  }, { signal });
  stage.addEventListener('pointerleave', resetPointer, { signal });
  controls.addEventListener('click', (event) => {
    const action = event.target.closest('button')?.dataset.view;
    if (action === 'rotate') spin += Math.PI / 3;
    if (action === 'in') zoom = Math.min(zoom + .4, 1.2);
    if (action === 'out') zoom = Math.max(zoom - .4, -1.2);
  }, { signal });

  function showPoster() {
    delete stage.dataset.renderer;
    controls.hidden = true;
    label.textContent = 'CHROME STUDY';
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
    label.textContent = 'LIVE 3D';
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
    geometry.dispose();
    material.dispose();
    environment.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    showPoster();
  }, { once: true });

  resize();
  stage.dataset.renderer = 'webgl';
  label.textContent = 'LIVE 3D';
  controls.hidden = false;
  schedule();
}
