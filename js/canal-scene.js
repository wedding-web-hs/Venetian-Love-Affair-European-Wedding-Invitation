import * as THREE from '../vendor/three.module.min.js';

/**
 * Generates an editorial illustrated Venetian Palazzo facade texture on an HTML5 canvas
 * strictly harmonized with Powder Blue, Pearl, Lavender, Silver, and Champagne.
 */
function createPalazzoTexture(variant = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  const wallColors = ['#F7F4EF', '#EDE7DD', '#E6E1EC', '#E3EAF1'];
  const baseCol = wallColors[variant % wallColors.length];

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#FDFCF9');
  grad.addColorStop(0.55, baseCol);
  grad.addColorStop(1, '#D7D1C9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle limestone masonry courses
  ctx.strokeStyle = 'rgba(117, 123, 136, 0.16)';
  ctx.lineWidth = 1;
  for (let y = 0; y < canvas.height; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Cornices & Chateau Balustrade Cap
  ctx.fillStyle = '#EFE9DF';
  ctx.fillRect(0, 0, canvas.width, 34);
  ctx.strokeStyle = 'rgba(75, 86, 105, 0.35)';
  ctx.strokeRect(0, 0, canvas.width, 34);

  // Palladian arched windows across 3 floors
  const floors = 3;
  const cols = 4;
  const padX = 42;
  const colW = (canvas.width - padX * 2) / cols;
  const floorH = (canvas.height - 70) / floors;

  for (let f = 0; f < floors; f++) {
    // Floor stringcourse
    const fy = 46 + f * floorH;
    ctx.fillStyle = 'rgba(213, 190, 148, 0.32)';
    ctx.fillRect(0, fy - 8, canvas.width, 6);

    for (let c = 0; c < cols; c++) {
      const cx = padX + c * colW + colW * 0.5;
      const wy = fy + 22;
      const ww = colW * 0.58;
      const wh = floorH * 0.68;
      const r = ww * 0.5;
      const isLit = ((f + c + variant) % 3 !== 0);

      // Stone frame
      ctx.fillStyle = '#FAF8F3';
      ctx.strokeStyle = 'rgba(75, 86, 105, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - r, wy + wh);
      ctx.lineTo(cx - r, wy + r);
      ctx.arc(cx, wy + r, r, Math.PI, 0);
      ctx.lineTo(cx + r, wy + wh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glass fill (warm champagne candlelight vs powder-lavender reflection)
      const ir = r - 7;
      const wg = ctx.createLinearGradient(cx, wy, cx, wy + wh);
      if (isLit) {
        wg.addColorStop(0, '#F5E7CA');
        wg.addColorStop(0.6, '#D5BE94');
        wg.addColorStop(1, '#B39662');
      } else {
        wg.addColorStop(0, '#7B95AE');
        wg.addColorStop(0.6, '#B8CADB');
        wg.addColorStop(1, '#B6A4C9');
      }
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(cx - ir, wy + wh - 6);
      ctx.lineTo(cx - ir, wy + r + 2);
      ctx.arc(cx, wy + r + 2, ir, Math.PI, 0);
      ctx.lineTo(cx + ir, wy + wh - 6);
      ctx.closePath();
      ctx.fill();

      // Window mullions
      ctx.strokeStyle = 'rgba(247, 244, 239, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx, wy + 6);
      ctx.lineTo(cx, wy + wh - 6);
      ctx.moveTo(cx - ir, wy + r + 2);
      ctx.lineTo(cx + ir, wy + r + 2);
      ctx.moveTo(cx - ir, wy + wh * 0.65);
      ctx.lineTo(cx + ir, wy + wh * 0.65);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates soft delicate petal texture for 3D floating florals.
 */
function createPetalTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 30, 4, 32, 32, 28);
  g.addColorStop(0, 'rgba(255, 253, 249, 0.98)');
  g.addColorStop(0.6, 'rgba(247, 244, 239, 0.88)');
  g.addColorStop(1, 'rgba(182, 164, 201, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(32, 32, 18, 26, 0.25, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

function initCanalScene() {
  const canvas = document.getElementById('canal-canvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    console.warn('WebGL unavailable, falling back to CSS sky & water gradient.', err);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth || window.innerWidth, canvas.clientHeight || window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xDFDAE6, 0.0115);

  const camera = new THREE.PerspectiveCamera(
    48,
    (canvas.clientWidth || window.innerWidth) / (canvas.clientHeight || window.innerHeight),
    0.1,
    240
  );
  camera.position.set(0, 3.8, 24);
  camera.lookAt(0, 2.5, -35);

  // Atmospheric Sky Dome Shader (Powder Blue -> Pearl -> Lavender -> Champagne)
  const skyGeo = new THREE.SphereGeometry(160, 32, 24);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      varying vec3 vWorldPos;
      uniform float uTime;
      void main() {
        float h = clamp(normalize(vWorldPos).y * 1.45 + 0.12, 0.0, 1.0);
        vec3 powder = vec3(0.722, 0.792, 0.859);
        vec3 pearl = vec3(0.969, 0.957, 0.937);
        vec3 lavender = vec3(0.714, 0.643, 0.788);
        vec3 champagne = vec3(0.835, 0.745, 0.580);

        vec3 col = mix(champagne, pearl, smoothstep(0.0, 0.24, h));
        col = mix(col, lavender, smoothstep(0.18, 0.52, h) * 0.45);
        col = mix(col, powder, smoothstep(0.35, 0.88, h));

        // Soft glowing dusk sun haze near center horizon
        vec3 sunDir = normalize(vec3(0.05, 0.14, -1.0));
        float sunGlow = pow(max(dot(normalize(vWorldPos), sunDir), 0.0), 10.0);
        col += vec3(0.98, 0.93, 0.82) * sunGlow * 0.35;

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Lighting
  const hemiLight = new THREE.HemisphereLight(0xF7F4EF, 0x7A94AE, 1.25);
  scene.add(hemiLight);
  const dirLight = new THREE.DirectionalLight(0xEFE2CA, 1.35);
  dirLight.position.set(12, 22, 16);
  scene.add(dirLight);

  // ============================================================
  // CUSTOM GLSL VENETIAN CANAL WATER SHADER WITH REFLECTIONS
  // ============================================================
  const waterGeo = new THREE.PlaneGeometry(42, 180, 96, 160);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCamPos: { value: camera.position }
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying float vWave;
      void main() {
        vec3 pos = position;
        float w1 = sin(pos.x * 1.15 + uTime * 1.15) * cos(pos.z * 0.55 - uTime * 0.9) * 0.065;
        float w2 = sin(pos.x * 2.4 - uTime * 1.6 + pos.z * 0.9) * 0.025;
        pos.y += w1 + w2;
        vWave = w1 + w2;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCamPos;
      varying vec3 vWorldPos;
      varying float vWave;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0,0.0)), hash(i + vec2(1.0,0.0)), u.x),
          mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y
        );
      }

      void main() {
        vec2 uv = vWorldPos.xz;
        float n1 = noise(vec2(uv.x * 1.8, uv.y * 0.65 - uTime * 0.55));
        float n2 = noise(vec2(uv.x * 3.6 + 5.2, uv.y * 1.4 + uTime * 0.72));
        float ripple = (n1 * 0.65 + n2 * 0.35) - 0.5;

        vec3 N = normalize(vec3(ripple * 0.32, 1.0, (n2 - n1) * 0.28 + vWave * 1.4));
        vec3 V = normalize(uCamPos - vWorldPos);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);

        vec3 deepCanal = vec3(0.42, 0.54, 0.65);
        vec3 powderBlue = vec3(0.722, 0.792, 0.859);
        vec3 pearlSky = vec3(0.969, 0.957, 0.937);
        vec3 lavenderGlow = vec3(0.714, 0.643, 0.788);
        vec3 champagne = vec3(0.835, 0.745, 0.580);

        // Base water & sky reflection
        vec3 baseCol = mix(deepCanal, powderBlue, 0.48 + ripple * 0.35);
        vec3 reflCol = mix(lavenderGlow, pearlSky, 0.62 + sin(uv.y * 0.08) * 0.2);

        // Architectural bank reflection bands along canal edges
        float bankProximity = smoothstep(3.5, 9.5, abs(uv.x));
        float warmWindowReflect = pow(max(0.0, sin(uv.y * 0.7 + ripple * 4.5)), 6.0);
        reflCol = mix(reflCol, champagne, bankProximity * warmWindowReflect * 0.65);

        // Central golden champagne shimmer path from distant twilight sun
        vec3 L = normalize(vec3(0.05, 0.22, -1.0));
        vec3 H = normalize(L + V);
        float spec = pow(max(dot(N, H), 0.0), 42.0);
        float shimmerBand = smoothstep(5.5, 0.0, abs(uv.x + ripple * 1.8));

        vec3 col = mix(baseCol, reflCol, clamp(0.28 + fresnel * 0.72, 0.0, 0.95));
        col += champagne * (spec * 1.15 + shimmerBand * (0.12 + 0.14 * max(0.0, ripple + 0.3)));

        // Distance atmospheric fog blend
        float dist = length(uCamPos - vWorldPos);
        float fogFactor = 1.0 - exp(-pow(dist * 0.0115, 2.0));
        col = mix(col, vec3(0.875, 0.855, 0.902), clamp(fogFactor, 0.0, 1.0));

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(0, 0, -45);
  scene.add(waterMesh);

  // ============================================================
  // LAYERED ILLUSTRATED VENETIAN PALAZZI, BALUSTRADES & STATUES
  // ============================================================
  const canalGroup = new THREE.Group();
  scene.add(canalGroup);

  const palazzoTexs = [0, 1, 2, 3].map(createPalazzoTexture);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xF2EDE4, roughness: 0.75 });
  const statueMat = new THREE.MeshStandardMaterial({ color: 0xFAF8F3, roughness: 0.45 });
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x4E6882, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xD5BE94, metalness: 0.55, roughness: 0.35 });

  // Quay walkways along both sides
  for (const side of [-1, 1]) {
    const quay = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.9, 130), stoneMat);
    quay.position.set(side * 10.8, 0.25, -38);
    canalGroup.add(quay);
  }

  // Flanking Palazzi along the canal
  for (let i = 0; i < 11; i++) {
    const z = 14 - i * 10.4;
    for (const side of [-1, 1]) {
      const h = 8.8 + ((i * 3 + (side > 0 ? 1 : 2)) % 4) * 1.45;
      const w = 9.4;
      const d = 8.5;
      const tex = palazzoTexs[(i + (side > 0 ? 2 : 0)) % palazzoTexs.length];
      const facadeMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72 });
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(d, h, w), [
        side < 0 ? facadeMat : stoneMat,
        side > 0 ? facadeMat : stoneMat,
        stoneMat,
        stoneMat,
        facadeMat,
        stoneMat
      ]);
      bldg.position.set(side * 14.2, h * 0.5 + 0.5, z);
      canalGroup.add(bldg);

      // Classical plinth & marble statue along quay every 2 palazzi
      if (i % 2 === 0) {
        const px = side * 8.6;
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.95), stoneMat);
        plinth.position.set(px, 1.3, z + 2.2);
        canalGroup.add(plinth);
        const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.35, 12), statueMat);
        torso.position.set(px, 2.65, z + 2.2);
        canalGroup.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), statueMat);
        head.position.set(px, 3.48, z + 2.2);
        canalGroup.add(head);
      }

      // Striped mooring paline poles
      if (i % 2 === 1) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.2, 10), poleMat);
        pole.position.set(side * 7.2, 1.1, z - 1.5);
        canalGroup.add(pole);
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10), goldMat);
        finial.position.set(side * 7.2, 2.75, z - 1.5);
        canalGroup.add(finial);
      }
    }
  }

  // Distant Rialto-inspired Stone Arch Bridge & Basilica Dome
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(0, 0.2, -74);
  const archSpan = new THREE.Mesh(
    new THREE.TorusGeometry(6.8, 0.9, 12, 36, Math.PI),
    stoneMat
  );
  archSpan.position.y = 0.2;
  bridgeGroup.add(archSpan);
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(19, 0.9, 2.8), stoneMat);
  bridgeDeck.position.y = 6.9;
  bridgeGroup.add(bridgeDeck);

  // Distant Dome silhouette
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0xECE6DC, roughness: 0.65 })
  );
  dome.position.set(0, 6.2, -16);
  bridgeGroup.add(dome);
  canalGroup.add(bridgeGroup);

  // ============================================================
  // GLIDING GONDOLA WITH WARM CHAMPAGNE LANTERN
  // ============================================================
  const gondola = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0x222936, roughness: 0.35, metalness: 0.2 });
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 3.8, 8, 16), hullMat);
  hull.rotation.x = Math.PI / 2;
  hull.scale.set(0.85, 1, 0.48);
  gondola.add(hull);

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 1.1), goldMat);
  cushion.position.set(0, 0.22, 0.1);
  gondola.add(cushion);

  const ferro = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 8, 16, Math.PI * 0.8), statueMat);
  ferro.rotation.y = Math.PI / 2;
  ferro.position.set(0, 0.45, -2.1);
  gondola.add(ferro);

  const lanternGlow = new THREE.PointLight(0xF6DFAF, 2.4, 9);
  lanternGlow.position.set(0, 0.55, -1.75);
  gondola.add(lanternGlow);

  gondola.position.set(-1.6, 0.12, -10);
  scene.add(gondola);

  // ============================================================
  // FLOATING 3D FLORAL PETALS & CHAMPAGNE LIGHT MOTES
  // ============================================================
  const petalCount = 240;
  const petalPositions = new Float32Array(petalCount * 3);
  const petalColors = new Float32Array(petalCount * 3);
  const paletteChoices = [
    new THREE.Color(0xF7F4EF),
    new THREE.Color(0xB8CADB),
    new THREE.Color(0xB6A4C9),
    new THREE.Color(0xD5BE94)
  ];
  for (let i = 0; i < petalCount; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 26;
    petalPositions[i * 3 + 1] = 0.6 + Math.random() * 11;
    petalPositions[i * 3 + 2] = 20 - Math.random() * 90;
    const c = paletteChoices[i % paletteChoices.length];
    petalColors[i * 3] = c.r;
    petalColors[i * 3 + 1] = c.g;
    petalColors[i * 3 + 2] = c.b;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  petalGeo.setAttribute('color', new THREE.BufferAttribute(petalColors, 3));
  const petalMat = new THREE.PointsMaterial({
    size: 0.42,
    map: createPetalTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false
  });
  const petals = new THREE.Points(petalGeo, petalMat);
  scene.add(petals);

  // ============================================================
  // CAMERA TRAVEL THROUGH THE VENETIAN CANAL
  // ============================================================
  const camState = {
    travelZ: 24,
    pointerX: 0,
    pointerY: 0,
    cruising: true
  };

  // Gentle initial arrival travel down the canal
  if (window.gsap) {
    window.gsap.to(camState, {
      travelZ: 6,
      duration: 6.5,
      ease: 'power2.out'
    });
  } else {
    camState.travelZ = 8;
  }

  window.VenetianCanal = {
    cruiseForward() {
      if (window.gsap) {
        window.gsap.to(camState, {
          travelZ: -26,
          duration: 3.2,
          ease: 'power2.inOut'
        });
      }
    },
    resetCamera() {
      camState.travelZ = 24;
      if (window.gsap) {
        window.gsap.to(camState, {
          travelZ: 6,
          duration: 4.5,
          ease: 'power2.out'
        });
      }
    },
    setHoverTilt(nx, ny) {
      camState.pointerX = nx;
      camState.pointerY = ny;
    }
  };

  let rafId = null;
  let lastTime = performance.now();

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    const t = now * 0.001;

    skyMat.uniforms.uTime.value = t;
    waterMat.uniforms.uTime.value = t;

    // Gentle perpetual drift through canal + pointer look parallax
    const swayX = Math.sin(t * 0.28) * 0.55 + camState.pointerX * 1.1;
    const swayY = 3.55 + Math.cos(t * 0.42) * 0.12 - camState.pointerY * 0.55;
    camera.position.x += (swayX - camera.position.x) * 0.045;
    camera.position.y += (swayY - camera.position.y) * 0.045;
    camera.position.z += (camState.travelZ - Math.sin(t * 0.18) * 1.2 - camera.position.z) * 0.05;
    camera.lookAt(camState.pointerX * 1.8, 2.55 - camState.pointerY * 0.7, camera.position.z - 42);
    waterMat.uniforms.uCamPos.value.copy(camera.position);

    // Gondola glide
    gondola.position.z -= dt * 1.35;
    if (gondola.position.z < -68) gondola.position.z = 12;
    gondola.position.y = 0.12 + Math.sin(t * 2.1) * 0.035;
    gondola.rotation.z = Math.sin(t * 1.6) * 0.028;

    // Floating 3D petals
    const pos = petalGeo.attributes.position.array;
    for (let i = 0; i < petalCount; i++) {
      pos[i * 3 + 1] -= dt * (0.28 + (i % 5) * 0.05);
      pos[i * 3] += Math.sin(t * 0.9 + i) * dt * 0.35;
      if (pos[i * 3 + 1] < 0.25) {
        pos[i * 3 + 1] = 10.5;
        pos[i * 3] = (Math.random() - 0.5) * 26;
      }
    }
    petalGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
  }

  function handleResize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  window.addEventListener('resize', handleResize);
  animate(performance.now());
}

/**
 * Secondary layered animated water shimmer effect inside the Destination Venice banner.
 */
function initWaterDividerCanvas() {
  const c = document.getElementById('water-divider-canvas');
  if (!c) return;
  const ctx = c.getContext('2d');

  function resize() {
    c.width = c.offsetWidth || 900;
    c.height = c.offsetHeight || 240;
  }
  resize();
  window.addEventListener('resize', resize);

  let phase = 0;
  function draw() {
    requestAnimationFrame(draw);
    phase += 0.018;
    const w = c.width, h = c.height;
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#B8CADB');
    g.addColorStop(0.5, '#C9BFD9');
    g.addColorStop(1, '#D5BE94');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let layer = 0; layer < 5; layer++) {
      ctx.beginPath();
      const baseY = h * (0.22 + layer * 0.16);
      ctx.moveTo(0, baseY);
      for (let x = 0; x <= w; x += 24) {
        const y = baseY + Math.sin(x * 0.012 + phase * (1 + layer * 0.25) + layer) * (8 + layer * 2.5);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = layer % 2 === 0
        ? 'rgba(247, 244, 239, 0.22)'
        : 'rgba(123, 149, 174, 0.16)';
      ctx.fill();
    }

    // Sparkling champagne sun glints
    for (let i = 0; i < 24; i++) {
      const rx = ((i * 97 + phase * 32) % (w + 80)) - 40;
      const ry = h * (0.18 + ((i * 37) % 68) / 100);
      const len = 18 + Math.sin(phase * 2 + i) * 14;
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(rx - len, ry);
      ctx.lineTo(rx + len, ry);
      ctx.stroke();
    }
  }
  draw();
}

document.addEventListener('DOMContentLoaded', () => {
  initCanalScene();
  initWaterDividerCanvas();
});
