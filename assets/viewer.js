// 3D viewer for STL files. To show a model on any page, add:
//
//   <figure class="viewer" data-model="model/part.stl">
//     <div class="stage"><img src="images/part.png" alt="Describe the part"></div>
//     <div class="controls" hidden></div>
//   </figure>
//
// The picture stays in place if the visitor's browser cannot show 3D.
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { STLLoader } from './vendor/three/STLLoader.js';

// View directions, with Z up as in Fusion.
const VIEWS = {
  Angle: [0.8, -1, 0.95],
  Top: [0, -0.0001, 1],
  Front: [0, -1, 0],
};

for (const figure of document.querySelectorAll('.viewer')) {
  start(figure).catch((error) => console.error('3D viewer:', error));
}

async function start(figure) {
  const stage = figure.querySelector('.stage');
  const bar = figure.querySelector('.controls');

  const geometry = await new STLLoader().loadAsync(figure.dataset.model);
  geometry.center();
  geometry.computeBoundingSphere();
  const radius = geometry.boundingSphere.radius;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const material = new THREE.MeshStandardMaterial({
    color: 0xd5dae3, roughness: 0.6, metalness: 0,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, // keeps the edge lines crisp
  });
  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x11183f });
  scene.add(new THREE.Mesh(geometry, material));
  scene.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 30), edgeMaterial));
  scene.add(new THREE.HemisphereLight(0xffffff, 0x7d88c0, 1.3));

  const camera = new THREE.PerspectiveCamera(30, 1, radius / 50, radius * 50);
  camera.up.set(0, 0, 1);
  const light = new THREE.DirectionalLight(0xffffff, 2.6);
  light.position.set(-3, 6, 0).multiplyScalar(radius); // above the viewer's left shoulder
  camera.add(light); // the light follows the viewer, so no side goes black
  scene.add(camera);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = radius * 1.6;
  controls.maxDistance = radius * 12;
  // Keep the page scrollable: the wheel zooms only after a click on the model,
  // and a vertical swipe on a phone still scrolls the page.
  controls.enableZoom = false;
  renderer.domElement.style.touchAction = 'pan-y';
  renderer.domElement.addEventListener('pointerdown', () => { controls.enableZoom = true; }, true);
  renderer.domElement.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') controls.enableZoom = false;
  });

  const draw = () => renderer.render(scene, camera);
  controls.addEventListener('change', draw);

  function look(direction) {
    camera.position.set(...direction).normalize().multiplyScalar(radius * 4.6);
    controls.update();
    draw();
  }

  function zoom(factor) {
    const distance = camera.position.length() * factor;
    camera.position.setLength(THREE.MathUtils.clamp(distance, controls.minDistance, controls.maxDistance));
    controls.update();
    draw();
  }

  function addButton(text, label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    if (label) button.setAttribute('aria-label', label);
    button.addEventListener('click', () => action(button));
    bar.append(button);
    return button;
  }

  for (const [name, direction] of Object.entries(VIEWS)) {
    addButton(name, `${name} view`, () => look(direction));
  }
  addButton('See through', '', (button) => {
    const on = !material.transparent;
    button.setAttribute('aria-pressed', on);
    material.transparent = on;
    material.opacity = on ? 0.35 : 1;
    material.depthWrite = !on;
    material.side = on ? THREE.DoubleSide : THREE.FrontSide;
    material.needsUpdate = true;
    edgeMaterial.color.set(on ? 0xffffff : 0x11183f);
    draw();
  }).setAttribute('aria-pressed', 'false');
  addButton('+', 'Zoom in', () => zoom(0.8));
  addButton('−', 'Zoom out', () => zoom(1.25));

  const picture = stage.querySelector('img');
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', picture ? picture.alt : '3D model');
  stage.append(renderer.domElement);
  if (picture) picture.hidden = true;
  bar.hidden = false;

  new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = stage;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  }).observe(stage);
  look(VIEWS.Angle);
}
