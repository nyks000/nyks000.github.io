/* ==========================================================================
   /çakal — BLOK3 3D Kalp -> Güller & Çiçekler -> Kaçan Hayır -> Nah Sürprizi
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. DOM REFERANSLARI & DURUM
     ------------------------------------------------------------------------ */
  const bgMusic = document.getElementById('bg-music');
  const nahSfx = document.getElementById('nah-sfx');
  const musicToggleBtn = document.getElementById('music-toggle-btn');
  const musicToggleLabel = document.getElementById('music-toggle-label');
  const stageEl = document.getElementById('three-stage');
  const heartPrompt = document.getElementById('heart-prompt');
  const explodeBtn = document.getElementById('explode-heart-btn');
  const proposalCard = document.getElementById('proposal-card');
  const choiceArena = document.getElementById('choice-arena');
  const btnYes = document.getElementById('btn-yes');
  const btnNo = document.getElementById('btn-no');
  const nahOverlay = document.getElementById('nah-overlay');
  const nahModal = document.getElementById('nah-modal');
  const replaySfxBtn = document.getElementById('replay-sfx-btn');

  let trollTriggered = false;
  let manuallyPaused = false;
  let nahReplayAutoCount = 0;

  /* ------------------------------------------------------------------------
     2. ARKA PLAN MÜZİĞİ (BLOK3 - KAYIP KALP) & SES KONTROLÜ
     ------------------------------------------------------------------------ */
  function isMusicPlaying() {
    return Boolean(bgMusic && !bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0);
  }

  function syncMusicUI() {
    if (!musicToggleBtn || !musicToggleLabel) return;
    const playing = isMusicPlaying();
    musicToggleBtn.classList.toggle('is-paused', !playing);
    musicToggleBtn.setAttribute('aria-pressed', String(playing));
    musicToggleLabel.textContent = playing ? 'BLOK3 · Kayıp Kalp' : 'Müzik Kapalı';
  }

  function tryStartMusic() {
    if (!bgMusic || trollTriggered || manuallyPaused) return;
    bgMusic.muted = false;
    bgMusic.volume = 0.85;
    const p = bgMusic.play();
    if (p && typeof p.then === 'function') {
      p.then(syncMusicUI).catch(syncMusicUI);
    } else {
      syncMusicUI();
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', syncMusicUI);
    bgMusic.addEventListener('pause', syncMusicUI);
    bgMusic.addEventListener('volumechange', syncMusicUI);
    syncMusicUI();
    tryStartMusic();
  }

  if (musicToggleBtn && bgMusic) {
    musicToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (trollTriggered) {
        bgMusic.pause();
        syncMusicUI();
        return;
      }
      if (isMusicPlaying()) {
        manuallyPaused = true;
        bgMusic.pause();
      } else {
        manuallyPaused = false;
        tryStartMusic();
      }
      syncMusicUI();
    });
  }

  /* ------------------------------------------------------------------------
     3. THREE.JS 3D SAHNE: BLOK3 KALP, GÜLLER, ÇİÇEKLER & UÇAN YAPRAKLAR
     ------------------------------------------------------------------------ */
  let phase = 'idle'; // 'idle' | 'charging' | 'exploded'
  let chargeTime = 0;
  let explodeTime = 0;
  let proposalShown = false;

  let scene = null;
  let camera = null;
  let renderer = null;
  let heartGroup = null;
  let heartCoreMesh = null;
  let heartGlowLight = null;
  let heartParticleSys = null;
  let heartParticlePos = null;
  let heartParticleBase = null;
  let heartParticleVel = null;
  let heartParticleMat = null;
  let shockwaveRing = null;
  let shockwaveMat = null;
  let floralGroup = null;
  let ambientDust = null;

  const rosesList = [];
  const flowersList = [];
  const loosePetals = [];

  let isDragging = false;
  let dragMoved = false;
  let lastPointerX = 0;
  let targetFloralRotY = 0;
  let currentFloralRotY = 0;

  function sampleHeartXY(t) {
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    // Dikey ortalama (loblar +Y yukarıda, sivri uç -Y aşağıda)
    return { x: x * 0.082, y: (y + 2.4) * 0.082 };
  }

  function createGlowTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(255, 180, 200, 0.92)');
    grad.addColorStop(0.62, 'rgba(225, 29, 72, 0.38)');
    grad.addColorStop(1, 'rgba(225, 29, 72, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createCurvedPetalGeometry(width = 0.24, height = 0.3, curl = 0.12) {
    const geo = new THREE.PlaneGeometry(width, height, 6, 7);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const u = px / (width * 0.5);
      const v = Math.max(0, Math.min(1, (py + height * 0.5) / height)); // 0 taban, 1 uç

      // Gül yaprağı silueti: tabanda dar, ortada dolgun, uçta yumuşak kıvrımlı
      const shapeWidth = 0.28 + 0.88 * Math.sin(Math.pow(v, 0.72) * Math.PI * 0.94);
      const nx = px * shapeWidth;
      const ny = v * height;
      const cupZ = -(u * u) * 0.055 * (0.4 + v) - Math.pow(v, 2.2) * curl;

      pos.setXYZ(i, nx, ny, cupZ);
    }
    geo.computeVertexNormals();
    return geo;
  }

  function createHeartMeshGroup() {
    const group = new THREE.Group();
    const shape = new THREE.Shape();
    const steps = 96;
    for (let i = 0; i <= steps; i += 1) {
      const t = (i / steps) * Math.PI * 2;
      const pt = sampleHeartXY(t);
      if (i === 0) shape.moveTo(pt.x, pt.y);
      else shape.lineTo(pt.x, pt.y);
    }

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 7,
      steps: 2,
      bevelSize: 0.12,
      bevelThickness: 0.16
    });
    extrudeGeo.center();

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xdc143c,
      emissive: 0x5c061d,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.18,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16
    });

    heartCoreMesh = new THREE.Mesh(extrudeGeo, coreMat);
    group.add(heartCoreMesh);

    // 1.600 Parçacıklı 3D BLOK3 Kalp Kabuğu
    const particleCount = 1600;
    heartParticlePos = new Float32Array(particleCount * 3);
    heartParticleBase = new Float32Array(particleCount * 3);
    heartParticleVel = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const palette = [
      new THREE.Color(0xff1e56),
      new THREE.Color(0xfb7185),
      new THREE.Color(0xe11d48),
      new THREE.Color(0xfda4af),
      new THREE.Color(0xffffff)
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const t = Math.random() * Math.PI * 2;
      const pt = sampleHeartXY(t);
      const isShell = Math.random() < 0.72;
      const radialScale = isShell ? 0.94 + Math.random() * 0.2 : 0.3 + Math.random() * 0.68;
      const depthSpread = isShell ? 0.76 : 0.52;
      const px = pt.x * radialScale * 1.08;
      const py = pt.y * radialScale * 1.08;
      const pz = (Math.random() - 0.5) * depthSpread * (1 - Math.abs(Math.sin(t)) * 0.28);

      const idx = i * 3;
      heartParticlePos[idx] = px;
      heartParticlePos[idx + 1] = py;
      heartParticlePos[idx + 2] = pz;

      heartParticleBase[idx] = px;
      heartParticleBase[idx + 1] = py;
      heartParticleBase[idx + 2] = pz;

      // Dışa doğru patlama hız vektörleri
      const len = Math.hypot(px, py, pz) || 0.2;
      const speed = 2.6 + Math.random() * 5.2;
      heartParticleVel[idx] = (px / len) * speed + (Math.random() - 0.5) * 1.4;
      heartParticleVel[idx + 1] = (py / len) * speed + (Math.random() - 0.5) * 1.5;
      heartParticleVel[idx + 2] = (pz / len) * speed + (Math.random() - 0.5) * 2.4;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[idx] = c.r;
      colors[idx + 1] = c.g;
      colors[idx + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(heartParticlePos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    heartParticleMat = new THREE.PointsMaterial({
      size: 0.13,
      map: createGlowTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    heartParticleSys = new THREE.Points(pGeo, heartParticleMat);
    group.add(heartParticleSys);

    group.position.set(0, 0.55, 0);
    return group;
  }

  function create3DRose(petalGeo, leafGeo, leafMat, paletteHexList) {
    const rose = new THREE.Group();
    const petalPivots = [];
    const petalCount = 28;
    const goldenAngle = 137.508 * (Math.PI / 180);

    const mats = paletteHexList.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.42,
          metalness: 0.06,
          emissive: hex,
          emissiveIntensity: 0.12,
          side: THREE.DoubleSide
        })
    );

    for (let i = 0; i < petalCount; i += 1) {
      const frac = i / (petalCount - 1);
      const angle = i * goldenAngle;
      const radius = 0.015 + Math.pow(frac, 0.85) * 0.14;

      const pivot = new THREE.Group();
      pivot.position.set(Math.cos(angle) * radius, (1 - frac) * 0.05, Math.sin(angle) * radius);
      pivot.rotation.y = -angle + Math.PI / 2;

      const mat = mats[Math.min(mats.length - 1, Math.floor(frac * mats.length))];
      const mesh = new THREE.Mesh(petalGeo, mat);
      const s = 0.45 + frac * 0.78;
      mesh.scale.set(s, s, s);

      const closedTilt = 0.12 + frac * 0.18;
      const openTilt = 0.34 + frac * 0.95;
      mesh.rotation.x = closedTilt;

      pivot.add(mesh);
      rose.add(pivot);
      petalPivots.push({ mesh, closedTilt, openTilt, delay: frac * 0.25 });
    }

    // Alt yeşil yapraklar (çanak yaprakları)
    for (let j = 0; j < 5; j += 1) {
      const a = (j / 5) * Math.PI * 2;
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(Math.cos(a) * 0.16, -0.05, Math.sin(a) * 0.16);
      leaf.rotation.y = -a + Math.PI / 2;
      leaf.rotation.x = 1.15;
      rose.add(leaf);
    }

    return { group: rose, petalPivots };
  }

  function create3DBlossom(petalGeo, pistilGeo, leafGeo, leafMat, petalColor, pistilColor, petalCount = 5) {
    const blossom = new THREE.Group();
    const petalMat = new THREE.MeshStandardMaterial({
      color: petalColor,
      roughness: 0.36,
      metalness: 0.05,
      emissive: petalColor,
      emissiveIntensity: 0.14,
      side: THREE.DoubleSide
    });
    const pistilMat = new THREE.MeshStandardMaterial({
      color: pistilColor,
      emissive: pistilColor,
      emissiveIntensity: 0.22,
      roughness: 0.4
    });

    for (let i = 0; i < petalCount; i += 1) {
      const a = (i / petalCount) * Math.PI * 2;
      const pPivot = new THREE.Group();
      pPivot.rotation.y = -a + Math.PI / 2;

      const mesh = new THREE.Mesh(petalGeo, petalMat);
      mesh.position.set(0, 0, 0.06);
      mesh.rotation.x = 0.85;
      pPivot.add(mesh);
      blossom.add(pPivot);
    }

    const pistil = new THREE.Mesh(pistilGeo, pistilMat);
    pistil.position.y = 0.05;
    blossom.add(pistil);

    for (let j = 0; j < 2; j += 1) {
      const leaf = new THREE.Mesh(leafGeo, leafMat);
      leaf.position.set(j === 0 ? -0.18 : 0.18, -0.04, 0.02);
      leaf.rotation.z = j === 0 ? 0.5 : -0.5;
      leaf.rotation.x = 1.1;
      leaf.scale.setScalar(0.85);
      blossom.add(leaf);
    }

    return blossom;
  }

  function initThreeScene() {
    if (!stageEl || typeof THREE === 'undefined') return;

    scene = new THREE.Scene();

    const width = stageEl.clientWidth || window.innerWidth;
    const height = stageEl.clientHeight || window.innerHeight;
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.2, width < 520 ? 8.2 : 6.8);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    stageEl.appendChild(renderer.domElement);

    // Işıklandırma
    scene.add(new THREE.AmbientLight(0xffecef, 0.72));

    const keyLight = new THREE.DirectionalLight(0xfff5f0, 1.05);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf9a8d4, 0.65);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    heartGlowLight = new THREE.PointLight(0xff1e56, 2.2, 16);
    heartGlowLight.position.set(0, 0.6, 2.5);
    scene.add(heartGlowLight);

    // 3D BLOK3 Kalp
    heartGroup = createHeartMeshGroup();
    scene.add(heartGroup);

    // Patlama Şok Dalgası Halkası
    shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0xff6b8b,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    shockwaveRing = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.045, 16, 64), shockwaveMat);
    shockwaveRing.position.set(0, 0.55, 0);
    shockwaveRing.visible = false;
    scene.add(shockwaveRing);

    // Arka Plan İnce Yıldız Tozu
    const dustCount = 160;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i += 1) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      dustPos[i * 3 + 2] = -4 + Math.random() * 5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    ambientDust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        size: 0.075,
        map: createGlowTexture(),
        color: 0xffb3c6,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(ambientDust);

    // Çiçekler & Güller Grubu (patlayınca ortaya çıkar)
    floralGroup = new THREE.Group();
    floralGroup.visible = false;
    scene.add(floralGroup);

    const rosePetalGeo = createCurvedPetalGeometry(0.26, 0.3, 0.13);
    const blossomPetalGeo = createCurvedPetalGeometry(0.22, 0.34, 0.08);
    const loosePetalGeo = createCurvedPetalGeometry(0.2, 0.24, 0.1);
    const pistilGeo = new THREE.SphereGeometry(0.085, 10, 10);

    const leafGeo = new THREE.SphereGeometry(0.18, 8, 6);
    leafGeo.scale(0.58, 0.1, 1.45);
    const leafMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.52,
      emissive: 0x052e16,
      emissiveIntensity: 0.2,
      side: THREE.DoubleSide
    });

    const rosePalettes = [
      [0x9f1239, 0xe11d48, 0xf43f5e],
      [0x991b1b, 0xdc2626, 0xef4444],
      [0xbe185d, 0xec4899, 0xf9a8d4]
    ];

    const isMobile = width < 520;
    const spreadX = isMobile ? 2.55 : 3.55;

    // 18 Adet Çok Katmanlı Three.js 3D Gül
    for (let i = 0; i < 18; i += 1) {
      const { group, petalPivots } = create3DRose(
        rosePetalGeo,
        leafGeo,
        leafMat,
        rosePalettes[i % rosePalettes.length]
      );
      const angle = (i / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const ringBias = 0.55 + Math.random() * 0.55;
      const tx = Math.cos(angle) * spreadX * ringBias;
      const ty = 0.72 + Math.sin(angle) * 1.45 + (Math.random() - 0.4) * 0.75;
      const tz = -1.9 + Math.random() * 3.1;

      group.position.set(0, 0.55, 0);
      group.scale.setScalar(0.01);
      floralGroup.add(group);

      rosesList.push({
        group,
        petalPivots,
        target: new THREE.Vector3(tx, ty, tz),
        baseScale: 0.8 + Math.random() * 0.52,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.55,
          (Math.random() - 0.5) * 0.9,
          (Math.random() - 0.5) * 0.45
        ),
        phase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.22,
        bobAmp: 0.14 + Math.random() * 0.16,
        bobFreq: 0.85 + Math.random() * 0.65
      });
    }

    // 20 Adet Three.js 3D Çiçek / Papatya / Sakura
    const flowerColors = [
      { p: 0xf472b6, c: 0xfde047 },
      { p: 0xfb7185, c: 0xfef08a },
      { p: 0xfff1f2, c: 0xfacc15 },
      { p: 0xe879f9, c: 0xfde047 },
      { p: 0xfda4af, c: 0xfef08a }
    ];

    for (let i = 0; i < 20; i += 1) {
      const pal = flowerColors[i % flowerColors.length];
      const petalCount = i % 2 === 0 ? 5 : 6;
      const meshGroup = create3DBlossom(blossomPetalGeo, pistilGeo, leafGeo, leafMat, pal.p, pal.c, petalCount);

      const angle = (i / 20) * Math.PI * 2 + 0.16 + (Math.random() - 0.5) * 0.35;
      const ringBias = 0.45 + Math.random() * 0.68;
      const tx = Math.cos(angle) * (spreadX * 1.05) * ringBias;
      const ty = 0.6 + Math.sin(angle) * 1.7 + (Math.random() - 0.5) * 0.8;
      const tz = -2.2 + Math.random() * 3.3;

      meshGroup.position.set(0, 0.55, 0);
      meshGroup.scale.setScalar(0.01);
      floralGroup.add(meshGroup);

      flowersList.push({
        group: meshGroup,
        target: new THREE.Vector3(tx, ty, tz),
        baseScale: 0.65 + Math.random() * 0.45,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 0.8,
          (Math.random() - 0.5) * 1.25,
          (Math.random() - 0.5) * 0.65
        ),
        phase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.25,
        bobAmp: 0.18 + Math.random() * 0.18,
        bobFreq: 1.0 + Math.random() * 0.7
      });
    }

    // 150 Adet Uçuşan 3D Gül & Çiçek Yaprağı
    const loosePalette = [0xdc2626, 0xe11d48, 0xf43f5e, 0xec4899, 0xf9a8d4, 0xfff1f2];
    const looseMats = loosePalette.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          roughness: 0.46,
          metalness: 0.04,
          emissive: hex,
          emissiveIntensity: 0.12,
          side: THREE.DoubleSide
        })
    );

    for (let i = 0; i < 150; i += 1) {
      const m = new THREE.Mesh(loosePetalGeo, looseMats[i % looseMats.length]);
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 4.8;
      const elev = (Math.random() - 0.36) * 3.8;
      m.position.set(0, 0.55, 0);
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const sc = 0.65 + Math.random() * 0.72;
      m.scale.set(sc, sc, sc);
      floralGroup.add(m);

      loosePetals.push({
        mesh: m,
        vx: Math.cos(angle) * speed,
        vy: elev + 1.1,
        vz: Math.sin(angle) * speed * 0.85,
        rx: (Math.random() - 0.5) * 3.8,
        ry: (Math.random() - 0.5) * 3.8,
        rz: (Math.random() - 0.5) * 3.8,
        orbitRadius: 1.6 + Math.random() * 2.8,
        orbitAngle: angle,
        orbitSpeed: (Math.random() - 0.5) * 0.55 + 0.18,
        fallSpeed: 0.25 + Math.random() * 0.45,
        wobble: Math.random() * Math.PI * 2
      });
    }

    // Etkileşim: Dokunma (patlat) veya Sürükleme (3D gülleri çevir)
    stageEl.addEventListener('pointerdown', (e) => {
      isDragging = true;
      dragMoved = false;
      lastPointerX = e.clientX;
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      if (Math.abs(dx) > 4) dragMoved = true;
      lastPointerX = e.clientX;
      if (phase === 'exploded') {
        targetFloralRotY += dx * 0.008;
      }
    });

    window.addEventListener('pointerup', () => {
      isDragging = false;
    });

    stageEl.addEventListener('click', () => {
      if (dragMoved) return;
      if (phase === 'idle') {
        triggerHeartExplosion();
      }
    });

    window.addEventListener('resize', () => {
      const nw = stageEl.clientWidth || window.innerWidth;
      const nh = stageEl.clientHeight || window.innerHeight;
      camera.aspect = nw / nh;
      camera.position.z = nw < 520 ? 8.2 : 6.8;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });

    const clock = new THREE.Clock();

    function easeOutBack(x) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }

    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      if (ambientDust) {
        ambientDust.rotation.y = t * 0.025;
      }

      if (phase === 'idle' && heartGroup) {
        // Gerçekçi lub-dub kalp atışı
        const beatCycle = (t * 1.15) % 1;
        const lub = Math.exp(-Math.pow((beatCycle - 0.14) / 0.055, 2)) * 0.1;
        const dub = Math.exp(-Math.pow((beatCycle - 0.3) / 0.045, 2)) * 0.065;
        const s = 1 + lub + dub;

        heartGroup.scale.set(s, s, s);
        heartGroup.rotation.y = Math.sin(t * 0.65) * 0.42;
        heartGroup.position.y = 0.55 + Math.sin(t * 1.6) * 0.06;

        if (heartGlowLight) {
          heartGlowLight.intensity = 2.0 + (lub + dub) * 14;
        }
      } else if (phase === 'charging' && heartGroup) {
        chargeTime += dt;
        const p = Math.min(chargeTime / 0.72, 1);
        const fastPulse = Math.sin(chargeTime * (22 + p * 38)) * (0.04 + p * 0.09);
        const s = 1 + p * 0.34 + fastPulse;

        heartGroup.scale.set(s, s, s);
        heartGroup.rotation.y += dt * (2.5 + p * 8.5);
        heartGroup.position.x = (Math.random() - 0.5) * 0.08 * p;
        heartGroup.position.y = 0.55 + (Math.random() - 0.5) * 0.08 * p;

        if (heartGlowLight) {
          heartGlowLight.intensity = 2.6 + p * 7.5;
        }

        if (p >= 1) {
          enterExplodedPhase();
        }
      } else if (phase === 'exploded') {
        explodeTime += dt;

        // Şok dalgası halkası
        if (shockwaveRing && shockwaveMat && shockwaveRing.visible) {
          const sp = Math.min(explodeTime / 0.85, 1);
          const sc = 0.25 + sp * 6.4;
          shockwaveRing.scale.set(sc, sc, sc);
          shockwaveMat.opacity = Math.max(0, (1 - sp) * 0.85);
          if (sp >= 1) shockwaveRing.visible = false;
        }

        // Kalp parçacıkları 3D olarak dağılıp solar
        if (heartParticleSys && heartParticleMat && heartParticleSys.visible) {
          const drag = Math.pow(0.95, dt * 60);
          for (let i = 0; i < heartParticleVel.length; i += 3) {
            heartParticlePos[i] += heartParticleVel[i] * dt;
            heartParticlePos[i + 1] += heartParticleVel[i + 1] * dt;
            heartParticlePos[i + 2] += heartParticleVel[i + 2] * dt;
            heartParticleVel[i] *= drag;
            heartParticleVel[i + 1] *= drag;
            heartParticleVel[i + 2] *= drag;
            heartParticleVel[i + 1] -= 0.18 * dt;
          }
          heartParticleSys.geometry.attributes.position.needsUpdate = true;
          heartParticleMat.opacity = Math.max(0, 0.96 - explodeTime * 0.42);
          if (heartParticleMat.opacity <= 0.01) {
            heartParticleSys.visible = false;
          }
        }

        if (heartGlowLight) {
          heartGlowLight.intensity = 1.9 + Math.max(0, 2.2 - explodeTime * 1.4);
        }

        // Çiçekler & Güller grubu hafifçe dönsün (sürüklemeyle uyumlu)
        if (!isDragging) {
          targetFloralRotY += dt * 0.11;
        }
        currentFloralRotY += (targetFloralRotY - currentFloralRotY) * 0.08;
        floralGroup.rotation.y = currentFloralRotY;

        // 18 Gülün dışa saçılıp açılması
        for (let i = 0; i < rosesList.length; i += 1) {
          const r = rosesList[i];
          const localT = Math.max(0, explodeTime - r.delay);
          const p = Math.min(localT / 1.15, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const popScale = p > 0 ? Math.max(0.01, easeOutBack(Math.min(p, 1))) * r.baseScale : 0.01;

          r.group.position.set(
            r.target.x * eased,
            0.55 + (r.target.y - 0.55) * eased + Math.sin(t * r.bobFreq + r.phase) * r.bobAmp * eased,
            r.target.z * eased
          );
          r.group.scale.setScalar(popScale);
          r.group.rotation.x += r.rotSpeed.x * dt;
          r.group.rotation.y += r.rotSpeed.y * dt;
          r.group.rotation.z += r.rotSpeed.z * dt;

          // Gül yapraklarının açılma animasyonu
          for (let k = 0; k < r.petalPivots.length; k += 1) {
            const pt = r.petalPivots[k];
            const bp = Math.max(0, Math.min(1, (localT - pt.delay) / 1.0));
            pt.mesh.rotation.x = pt.closedTilt + (pt.openTilt - pt.closedTilt) * bp;
          }
        }

        // 20 Çiçeğin dışa saçılması
        for (let i = 0; i < flowersList.length; i += 1) {
          const f = flowersList[i];
          const localT = Math.max(0, explodeTime - f.delay);
          const p = Math.min(localT / 1.05, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          const popScale = p > 0 ? Math.max(0.01, easeOutBack(Math.min(p, 1))) * f.baseScale : 0.01;

          f.group.position.set(
            f.target.x * eased,
            0.55 + (f.target.y - 0.55) * eased + Math.sin(t * f.bobFreq + f.phase) * f.bobAmp * eased,
            f.target.z * eased
          );
          f.group.scale.setScalar(popScale);
          f.group.rotation.x += f.rotSpeed.x * dt;
          f.group.rotation.y += f.rotSpeed.y * dt;
          f.group.rotation.z += f.rotSpeed.z * dt;
        }

        // 150 Uçuşan 3D Gül & Çiçek Yaprağı
        for (let i = 0; i < loosePetals.length; i += 1) {
          const lp = loosePetals[i];
          if (explodeTime < 1.3) {
            const drag = Math.pow(0.955, dt * 60);
            lp.mesh.position.x += lp.vx * dt;
            lp.mesh.position.y += lp.vy * dt;
            lp.mesh.position.z += lp.vz * dt;
            lp.vx *= drag;
            lp.vy = lp.vy * drag - 0.72 * dt;
            lp.vz *= drag;
          } else {
            lp.orbitAngle += lp.orbitSpeed * dt;
            lp.mesh.position.x += (Math.cos(lp.orbitAngle) * lp.orbitRadius - lp.mesh.position.x) * 0.45 * dt;
            lp.mesh.position.z += (Math.sin(lp.orbitAngle) * lp.orbitRadius - lp.mesh.position.z) * 0.45 * dt;
            lp.mesh.position.y -= lp.fallSpeed * dt;
            lp.mesh.position.x += Math.sin(t * 1.4 + lp.wobble) * 0.18 * dt;
            if (lp.mesh.position.y < -3.1) {
              lp.mesh.position.y = 3.6;
            }
          }
          lp.mesh.rotation.x += lp.rx * dt;
          lp.mesh.rotation.y += lp.ry * dt;
          lp.mesh.rotation.z += lp.rz * dt;
        }

        // Teklif kartını altta göster (sadece bir kez, troll henüz tetiklenmemişse)
        if (!proposalShown && !trollTriggered && explodeTime >= 0.55) {
          proposalShown = true;
          if (proposalCard) {
            proposalCard.hidden = false;
            requestAnimationFrame(() => {
              proposalCard.classList.add('is-visible');
            });
          }
        }
      }

      renderer.render(scene, camera);
    }

    animate();
  }

  function enterExplodedPhase() {
    phase = 'exploded';
    explodeTime = 0;

    if (heartCoreMesh) heartCoreMesh.visible = false;
    if (heartGroup) {
      heartGroup.position.set(0, 0.55, 0);
      heartGroup.scale.set(1, 1, 1);
    }
    if (shockwaveRing) shockwaveRing.visible = true;
    if (floralGroup) floralGroup.visible = true;
  }

  function triggerHeartExplosion() {
    if (phase !== 'idle') return;
    // Kullanıcı etkileşimi anında senkron müzik başlatma
    tryStartMusic();

    phase = 'charging';
    chargeTime = 0;

    if (heartPrompt) {
      heartPrompt.classList.add('is-fading');
      setTimeout(() => {
        heartPrompt.hidden = true;
      }, 480);
    }
  }

  if (explodeBtn) {
    explodeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerHeartExplosion();
    });
  }

  /* ------------------------------------------------------------------------
     4. KAÇAN "HAYIR" BUTONU
     ------------------------------------------------------------------------ */
  let dodgeAttempts = 0;
  const noCaptions = [
    'Hayır',
    'Emin misin? 🥺',
    'Elim kaydı de ❤️',
    'Güllerin hatrına 🌹',
    'Kaçma benden…',
    'Yanlış buton 🙈'
  ];

  function dodgeNoButton(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!choiceArena || !btnNo || !btnYes) return;

    dodgeAttempts += 1;
    btnNo.textContent = noCaptions[Math.min(dodgeAttempts, noCaptions.length - 1) === 0 ? 1 : ((dodgeAttempts - 1) % (noCaptions.length - 1)) + 1];

    // "Evet" butonunu hafifçe büyüt
    const yesScale = Math.min(1.08, 1 + dodgeAttempts * 0.015);
    btnYes.style.transform = `scale(${yesScale})`;

    btnNo.style.position = 'absolute';
    const arenaRect = choiceArena.getBoundingClientRect();
    const yesRect = btnYes.getBoundingClientRect();
    const bw = btnNo.offsetWidth || 100;
    const bh = btnNo.offsetHeight || 38;
    const pad = 10;

    const minX = pad;
    const maxX = Math.max(pad + 4, arenaRect.width - bw - pad);
    const minY = pad;
    const maxY = Math.max(pad + 4, arenaRect.height - bh - pad);

    const yLeft = yesRect.left - arenaRect.left - 12;
    const yRight = yesRect.right - arenaRect.left + 12;
    const yTop = yesRect.top - arenaRect.top - 12;
    const yBottom = yesRect.bottom - arenaRect.top + 12;

    let ptrX = arenaRect.width * 0.5;
    let ptrY = arenaRect.height * 0.7;
    if (e) {
      const touch = e.touches && e.touches[0];
      const cx = typeof e.clientX === 'number' && e.clientX > 0 ? e.clientX : touch ? touch.clientX : null;
      const cy = typeof e.clientY === 'number' && e.clientY > 0 ? e.clientY : touch ? touch.clientY : null;
      if (cx !== null && cy !== null) {
        ptrX = cx - arenaRect.left;
        ptrY = cy - arenaRect.top;
      }
    }

    let bestX = minX;
    let bestY = maxY;
    let bestScore = -1e9;

    for (let i = 0; i < 30; i += 1) {
      const cx = minX + Math.random() * (maxX - minX);
      const cy = minY + Math.random() * (maxY - minY);
      const overlapsYes = !(cx + bw < yLeft || cx > yRight || cy + bh < yTop || cy > yBottom);
      const dist = Math.hypot(cx + bw * 0.5 - ptrX, cy + bh * 0.5 - ptrY);
      const score = (overlapsYes ? -10000 : 0) + dist;
      if (score > bestScore) {
        bestScore = score;
        bestX = cx;
        bestY = cy;
      }
    }

    btnNo.style.left = `${Math.round(bestX)}px`;
    btnNo.style.top = `${Math.round(bestY)}px`;
  }

  if (btnNo) {
    ['pointerenter', 'mouseenter', 'pointerdown', 'touchstart', 'focus', 'click'].forEach((evt) => {
      btnNo.addEventListener(evt, dodgeNoButton, { passive: false });
    });
  }

  /* ------------------------------------------------------------------------
     5. "EVET" -> MÜZİK DURUR, NAH FOTOĞRAFI BÜYÜR & GÜLEN KURBAĞA ÇALAR
     ------------------------------------------------------------------------ */
  function playNahSfxFromStart() {
    if (!nahSfx) return;
    nahSfx.pause();
    nahSfx.currentTime = 0;
    nahSfx.volume = 1.0;
    const p = nahSfx.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  }

  if (nahSfx) {
    nahSfx.addEventListener('ended', () => {
      if (nahReplayAutoCount < 1) {
        nahReplayAutoCount += 1;
        nahSfx.currentTime = 0;
        const p = nahSfx.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {});
        }
      } else if (nahModal) {
        nahModal.classList.remove('is-laughing');
      }
    });
  }

  if (btnYes) {
    btnYes.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      trollTriggered = true;

      if (bgMusic) {
        bgMusic.pause();
      }
      syncMusicUI();

      // Senkron ses efekti başlatma (iOS/mobil autoplay kilidi için)
      nahReplayAutoCount = 0;
      playNahSfxFromStart();

      if (proposalCard) {
        proposalCard.hidden = true;
      }
      if (nahOverlay && nahModal) {
        nahOverlay.hidden = false;
        requestAnimationFrame(() => {
          nahModal.classList.add('is-open', 'is-laughing');
        });
      }
    });
  }

  if (replaySfxBtn) {
    replaySfxBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      nahReplayAutoCount = 1; // Tekrar tuşuna basınca tek tam gülüş çalsın
      if (nahModal) {
        nahModal.classList.remove('is-laughing');
        void nahModal.offsetWidth;
        nahModal.classList.add('is-laughing');
      }
      playNahSfxFromStart();
    });
  }

  initThreeScene();
})();
