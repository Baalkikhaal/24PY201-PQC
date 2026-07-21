/* Interactive Bloch Sphere using Three.js
   Prepared states: |0>, |1>, |+>, |->, |+i>, superposition (animated) */

(function () {
  const container = document.getElementById('blochContainer');
  if (!container || typeof THREE === 'undefined') return;

  // Fallback dims so Three.js still initializes even if slide is hidden at load time
  const width = () => container.clientWidth || 500;
  const height = () => container.clientHeight || 340;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width() / height(), 0.1, 100);
  camera.position.set(2.6, 1.8, 3.4);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio || 1);
  renderer.setSize(width(), height());
  container.appendChild(renderer.domElement);

  // Ensure renderer resizes when slide becomes visible
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (w < 10 || h < 10) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  if (window.Reveal) {
    const tryResize = () => setTimeout(resize, 100);
    if (Reveal.on) Reveal.on('slidechanged', tryResize);
    if (Reveal.on) Reveal.on('ready', tryResize);
  }

  // Lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dl = new THREE.DirectionalLight(0x00c8ff, 0.9); dl.position.set(3, 4, 5); scene.add(dl);
  const dl2 = new THREE.DirectionalLight(0x7c4dff, 0.5); dl2.position.set(-3, -2, -1); scene.add(dl2);

  // Group for rotation
  const group = new THREE.Group();
  scene.add(group);

  // Wireframe sphere
  const sphereGeo = new THREE.SphereGeometry(1, 40, 30);
  const wireMat = new THREE.MeshBasicMaterial({ color: 0x00c8ff, wireframe: true, transparent: true, opacity: 0.18 });
  const sphere = new THREE.Mesh(sphereGeo, wireMat);
  group.add(sphere);

  // Solid translucent sphere
  const glassMat = new THREE.MeshPhongMaterial({ color: 0x0d1a30, transparent: true, opacity: 0.18, shininess: 60 });
  const glassSphere = new THREE.Mesh(new THREE.SphereGeometry(0.995, 40, 30), glassMat);
  group.add(glassSphere);

  // Equator + meridians
  function makeCircle(radius, color, rotation) {
    const pts = [];
    for (let i = 0; i <= 128; i++) {
      const t = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(t) * radius, 0, Math.sin(t) * radius));
    }
    const geom = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.4 });
    const line = new THREE.Line(geom, mat);
    if (rotation) line.rotation.set(rotation.x || 0, rotation.y || 0, rotation.z || 0);
    return line;
  }
  group.add(makeCircle(1, 0x6dd5fa));                                   // equator xy
  group.add(makeCircle(1, 0x7c4dff, { x: Math.PI / 2 }));                // xz
  group.add(makeCircle(1, 0x7c4dff, { z: Math.PI / 2 }));                // yz

  // Axes
  function makeAxis(dir, color) {
    const geom = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), dir.clone().multiplyScalar(1.25)]);
    return new THREE.Line(geom, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 }));
  }
  group.add(makeAxis(new THREE.Vector3(1,0,0), 0x6dd5fa));
  group.add(makeAxis(new THREE.Vector3(0,1,0), 0x00c8ff));
  group.add(makeAxis(new THREE.Vector3(0,0,1), 0x6dd5fa));

  // Axis labels via sprites
  function makeLabel(text, color) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 42px JetBrains Mono, monospace';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.scale.set(0.55, 0.28, 1);
    return sprite;
  }
  const topLabel = makeLabel('|0⟩', '#00C8FF'); topLabel.position.set(0, 1.35, 0); group.add(topLabel);
  const botLabel = makeLabel('|1⟩', '#7C4DFF'); botLabel.position.set(0, -1.35, 0); group.add(botLabel);
  const xLabel   = makeLabel('|+⟩', '#6DD5FA'); xLabel.position.set(1.4, 0, 0); group.add(xLabel);
  const nxLabel  = makeLabel('|−⟩', '#6DD5FA'); nxLabel.position.set(-1.4, 0, 0); group.add(nxLabel);
  const zLabel   = makeLabel('|+i⟩', '#6DD5FA'); zLabel.position.set(0, 0, 1.4); group.add(zLabel);

  // State vector arrow
  const arrowDir = new THREE.Vector3(0, 1, 0);
  const arrow = new THREE.ArrowHelper(arrowDir.clone().normalize(), new THREE.Vector3(0,0,0), 1, 0x00c8ff, 0.16, 0.09);
  group.add(arrow);

  // Trailing tip point
  const tipGeo = new THREE.SphereGeometry(0.05, 16, 16);
  const tipMat = new THREE.MeshBasicMaterial({ color: 0x00c8ff });
  const tip = new THREE.Mesh(tipGeo, tipMat);
  tip.position.copy(arrowDir);
  group.add(tip);

  // Interaction
  let isDown = false, lastX = 0, lastY = 0;
  let rotY = 0.4, rotX = 0.25;
  let autoRotate = true;

  container.addEventListener('pointerdown', (e) => {
    isDown = true; autoRotate = false; lastX = e.clientX; lastY = e.clientY;
    container.setPointerCapture(e.pointerId);
  });
  container.addEventListener('pointermove', (e) => {
    if (!isDown) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    rotY += dx * 0.008;
    rotX += dy * 0.008;
    rotX = Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, rotX));
    lastX = e.clientX; lastY = e.clientY;
  });
  container.addEventListener('pointerup', () => { isDown = false; });
  container.addEventListener('pointerleave', () => { isDown = false; });

  // States
  const STATES = {
    '0':     new THREE.Vector3(0, 1, 0),
    '1':     new THREE.Vector3(0, -1, 0),
    'plus':  new THREE.Vector3(1, 0, 0),
    'minus': new THREE.Vector3(-1, 0, 0),
    'i':     new THREE.Vector3(0, 0, 1),
    'super': null // animated
  };

  let targetVec = STATES['0'].clone();
  let superAnim = false;

  document.querySelectorAll('.bloch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bloch-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const key = btn.getAttribute('data-state');
      if (key === 'super') {
        superAnim = true;
      } else {
        superAnim = false;
        targetVec = STATES[key].clone();
      }
    });
  });
  // default active
  document.querySelector('.bloch-btn[data-state="0"]')?.classList.add('active');

  // Resize
  window.addEventListener('resize', resize);
  // Observe container size changes (e.g., when slide becomes active)
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // Animation loop
  const clock = new THREE.Clock();
  const currentVec = new THREE.Vector3(0, 1, 0);

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (autoRotate && !isDown) rotY += 0.003;
    group.rotation.y = rotY;
    group.rotation.x = rotX;

    // Determine target
    let goal;
    if (superAnim) {
      // Animated equatorial superposition
      goal = new THREE.Vector3(Math.cos(t * 1.2), Math.sin(t * 0.7) * 0.4, Math.sin(t * 1.2));
      goal.normalize();
    } else {
      goal = targetVec;
    }

    // Smooth lerp
    currentVec.lerp(goal, 0.08).normalize();

    arrow.setDirection(currentVec);
    arrow.setLength(1, 0.16, 0.09);
    tip.position.copy(currentVec);

    // Color shift based on Y
    const y = currentVec.y;
    const col = new THREE.Color().setHSL(0.55 + y * 0.15, 0.9, 0.55);
    arrow.line.material.color.copy(col);
    arrow.cone.material.color.copy(col);
    tip.material.color.copy(col);

    renderer.render(scene, camera);
  }
  animate();
})();
