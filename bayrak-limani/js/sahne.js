// Liman / kale burcu: deniz, gökyüzü, dört direk ve rüzgârda dalgalanan bayraklar.
(function () {
  const T = window.THREE;
  const S = (window.BayrakSahne = {});

  const FLAG_VS = `
    uniform float uTime;
    uniform float uWind;
    uniform float uUnfurl;
    varying vec2 vUv;
    varying float vFold;
    void main() {
      vUv = uv;
      vec3 p = position;
      float open = smoothstep(0.0, 1.0, uUnfurl);
      p.x *= mix(0.06, 1.0, open);
      p.y *= mix(0.42, 1.0, open);
      float u = uv.x;
      float v = uv.y;
      float pin = smoothstep(0.0, 0.06, u);
      float w = max(uWind, 0.0);
      float wave =
        sin(u * 8.5 - uTime * (1.35 + w * 1.4) + v * 1.6) * 0.16 * w +
        sin(u * 16.0 - uTime * (2.1 + w * 1.8) - v * 2.4) * 0.07 * w +
        sin(u * 27.0 - uTime * 3.2 + v * 4.0) * 0.03 * w +
        sin(v * 7.0 + uTime * 0.9) * 0.025 * w;
      float lift = sin(u * 5.5 - uTime * (1.1 + w)) * 0.045 * w;
      p.z += wave * pin * (0.25 + 0.75 * u);
      p.y += lift * pin * u;
      p.x += sin(u * 11.0 - uTime * 1.7) * 0.012 * w * pin;
      vFold = wave;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `;

  const FLAG_FS = `
    uniform sampler2D uMap;
    uniform float uReady;
    varying vec2 vUv;
    varying float vFold;
    void main() {
      if (uReady < 0.5) {
        gl_FragColor = vec4(0.75, 0.72, 0.66, 1.0);
        return;
      }
      vec4 tex = texture2D(uMap, vUv);
      float shade = 0.78 + 0.34 * clamp(vFold * 2.4 + 0.45, 0.0, 1.0);
      float rim = smoothstep(0.0, 0.04, vUv.x) * smoothstep(0.0, 0.03, vUv.y) * smoothstep(0.0, 0.03, 1.0 - vUv.y);
      vec3 col = tex.rgb * shade;
      col *= mix(0.92, 1.0, rim);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const WATER_VS = `
    uniform float uTime;
    varying vec3 vWorld;
    varying vec3 vN;
    void main() {
      vec3 p = position;
      float w1 = sin(p.x * 0.18 + uTime * 0.7) * 0.32;
      float w2 = sin(p.z * 0.23 - uTime * 0.55) * 0.24;
      float w3 = sin((p.x + p.z) * 0.41 + uTime * 1.1) * 0.10;
      p.y += w1 + w2 + w3;
      float dx = cos(p.x * 0.18 + uTime * 0.7) * 0.18 * 0.18 + cos((p.x + p.z) * 0.41 + uTime * 1.1) * 0.06 * 0.41;
      float dz = cos(p.z * 0.23 - uTime * 0.55) * 0.14 * 0.23 + cos((p.x + p.z) * 0.41 + uTime * 1.1) * 0.06 * 0.41;
      vN = normalize(vec3(-dx, 1.0, -dz));
      vec4 world = modelMatrix * vec4(p, 1.0);
      vWorld = world.xyz;
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `;

  const WATER_FS = `
    uniform vec3 uSunDir;
    uniform vec3 uCam;
    uniform float uTime;
    varying vec3 vWorld;
    varying vec3 vN;
    void main() {
      vec3 N = normalize(vN);
      vec3 V = normalize(uCam - vWorld);
      vec3 L = normalize(uSunDir);
      float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
      vec3 deep = vec3(0.02, 0.16, 0.32);
      vec3 mid = vec3(0.05, 0.38, 0.58);
      vec3 col = mix(deep, mid, clamp(vWorld.z * -0.01 + 0.45, 0.0, 1.0));
      float spec = pow(max(dot(reflect(-L, N), V), 0.0), 80.0);
      float spark = pow(max(dot(N, normalize(L + V)), 0.0), 40.0);
      col += vec3(1.0, 0.86, 0.55) * spec * 1.4;
      col += vec3(1.0, 0.95, 0.8) * spark * 0.25;
      col = mix(col, vec3(0.95, 0.72, 0.42), fres * 0.35);
      float fog = smoothstep(40.0, 120.0, length(uCam - vWorld));
      col = mix(col, vec3(0.98, 0.72, 0.46), fog);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  const SKY_VS = `
    varying vec3 vP;
    void main() {
      vP = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const SKY_FS = `
    varying vec3 vP;
    uniform vec3 uSunDir;
    void main() {
      vec3 d = normalize(vP);
      float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 zenith = vec3(0.18, 0.42, 0.78);
      vec3 horizon = vec3(0.99, 0.70, 0.38);
      vec3 col = mix(horizon, zenith, pow(h, 0.85));
      float sun = pow(max(dot(d, normalize(uSunDir)), 0.0), 180.0);
      float glow = pow(max(dot(d, normalize(uSunDir)), 0.0), 8.0);
      col += vec3(1.0, 0.9, 0.65) * sun;
      col += vec3(1.0, 0.62, 0.28) * glow * 0.35;
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  let renderer, scene, camera, clock, lastT = 0;
  let poles = [];
  let water, sky;
  let sunDir = new T.Vector3(-0.45, 0.38, 0.55).normalize();
  let wind = 0.85;
  let textures = {};
  let raycaster = new T.Raycaster();
  let pointer = new T.Vector2();
  let orbit = { theta: 0.0, phi: 1.22, radius: 18.2, target: new T.Vector3(0, 3.6, 0) };
  let drag = null;
  let canvas;
  let ready = false;

  function stoneTex() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#8d8174";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 256, y = Math.random() * 256;
      const s = 2 + Math.random() * 7;
      g.fillStyle = Math.random() > 0.5 ? "rgba(70,62,54,0.18)" : "rgba(210,198,180,0.16)";
      g.fillRect(x, y, s, s * 0.6);
    }
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(4, 3);
    return tex;
  }

  function makePole(x) {
    const g = new T.Group();
    g.position.set(x, 0, 0);
    const stone = new T.MeshStandardMaterial({ map: stoneTex(), roughness: 0.92, metalness: 0.04, color: 0xcbbba6 });
    const metal = new T.MeshStandardMaterial({ color: 0xb7c0c6, metalness: 0.82, roughness: 0.28 });
    const brass = new T.MeshStandardMaterial({ color: 0xd4a24a, metalness: 0.9, roughness: 0.28 });
    const ropeM = new T.MeshStandardMaterial({ color: 0xcbb892, roughness: 0.85 });

    const base = new T.Mesh(new T.CylinderGeometry(0.62, 0.74, 0.42, 20), stone);
    base.position.y = 0.21;
    base.castShadow = base.receiveShadow = true;
    g.add(base);
    const collar = new T.Mesh(new T.CylinderGeometry(0.28, 0.34, 0.18, 16), brass);
    collar.position.y = 0.5;
    g.add(collar);

    const pole = new T.Mesh(new T.CylinderGeometry(0.055, 0.09, 7.4, 14), metal);
    pole.position.y = 4.15;
    pole.castShadow = true;
    g.add(pole);

    const finial = new T.Mesh(new T.SphereGeometry(0.13, 16, 12), brass);
    finial.position.y = 7.95;
    g.add(finial);
    const spike = new T.Mesh(new T.ConeGeometry(0.05, 0.22, 10), brass);
    spike.position.y = 8.16;
    g.add(spike);

    const rope = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 6.6, 6), ropeM);
    rope.position.set(0.12, 4.3, 0.02);
    g.add(rope);

    const flag = {
      id: null,
      hoist: 0,
      hedefHoist: 0,
      unfurl: 0,
      mesh: null,
      mat: null,
      group: new T.Group(),
    };
    g.add(flag.group);
    g.userData.flag = flag;
    g.userData.pick = true;
    return g;
  }

  function flagMesh(oran) {
    const hoistH = 1.95;
    const fly = hoistH * (oran[1] / oran[0]);
    const geo = new T.PlaneGeometry(fly, hoistH, 48, 28);
    geo.translate(fly / 2, 0, 0);
    const mat = new T.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uWind: { value: wind },
        uUnfurl: { value: 0 },
        uMap: { value: null },
        uReady: { value: 0 },
      },
      vertexShader: FLAG_VS,
      fragmentShader: FLAG_FS,
      side: T.DoubleSide,
    });
    const mesh = new T.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.userData.pick = true;
    return { mesh, mat, fly, hoistH };
  }

  function loadTex(id) {
    if (textures[id]) return Promise.resolve(textures[id]);
    return new Promise((resolve, reject) => {
      new T.TextureLoader().load(
        "bayraklar/" + id + ".webp",
        (tex) => {
          tex.colorSpace = T.SRGBColorSpace;
          tex.anisotropy = 8;
          tex.minFilter = T.LinearMipmapLinearFilter;
          textures[id] = tex;
          resolve(tex);
        },
        undefined,
        reject
      );
    });
  }

  function buildWorld() {
    scene = new T.Scene();
    scene.fog = new T.Fog(0xf0b57a, 38, 130);

    const hemi = new T.HemisphereLight(0xffe2b8, 0x3a4a62, 0.72);
    scene.add(hemi);
    const sun = new T.DirectionalLight(0xffd2a0, 1.55);
    sun.position.copy(sunDir.clone().multiplyScalar(30));
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 70;
    sun.shadow.camera.left = -18;
    sun.shadow.camera.right = 18;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -8;
    scene.add(sun);
    const fill = new T.DirectionalLight(0x9ec4ff, 0.28);
    fill.position.set(8, 6, 10);
    scene.add(fill);

    sky = new T.Mesh(
      new T.SphereGeometry(140, 32, 20),
      new T.ShaderMaterial({
        uniforms: { uSunDir: { value: sunDir } },
        vertexShader: SKY_VS,
        fragmentShader: SKY_FS,
        side: T.BackSide,
        depthWrite: false,
        toneMapped: false,
        fog: false,
      })
    );
    scene.add(sky);

    water = new T.Mesh(
      new T.PlaneGeometry(220, 220, 90, 90),
      new T.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: sunDir },
          uCam: { value: new T.Vector3() },
        },
        vertexShader: WATER_VS,
        fragmentShader: WATER_FS,
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, -1.15, -16);
    scene.add(water);

    const stone = new T.MeshStandardMaterial({ map: stoneTex(), roughness: 0.94, metalness: 0.03, color: 0xd2c3ae });
    const deck = new T.Mesh(new T.BoxGeometry(22, 0.7, 10), stone);
    deck.position.set(0, -0.35, 1.2);
    deck.receiveShadow = true;
    scene.add(deck);

    const wall = new T.Mesh(new T.BoxGeometry(22.4, 1.5, 0.7), stone);
    wall.position.set(0, 0.55, -3.5);
    wall.castShadow = wall.receiveShadow = true;
    scene.add(wall);

    for (let i = -5; i <= 5; i++) {
      const merlon = new T.Mesh(new T.BoxGeometry(1.15, 0.85, 0.72), stone);
      merlon.position.set(i * 2.0, 1.55, -3.5);
      merlon.castShadow = true;
      scene.add(merlon);
    }

    for (let i = 0; i < 6; i++) {
      const bollard = new T.Mesh(new T.CylinderGeometry(0.22, 0.28, 0.7, 12), stone);
      bollard.position.set(-9 + i * 3.6, 0.35, 4.4);
      bollard.castShadow = true;
      scene.add(bollard);
      const cap = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), stone);
      cap.position.set(-9 + i * 3.6, 0.78, 4.4);
      scene.add(cap);
    }

    const xs = [-6.3, -2.1, 2.1, 6.3];
    poles = xs.map((x, i) => {
      const p = makePole(x);
      p.userData.pole = i;
      scene.add(p);
      return p;
    });
  }

  function applyCamera() {
    const { theta, phi, radius, target } = orbit;
    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(target);
  }

  S.kur = function (cv) {
    canvas = cv;
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.setClearColor(0xe8a86a, 1);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    camera = new T.PerspectiveCamera(42, 1, 0.1, 220);
    clock = new T.Clock();
    buildWorld();
    S.boyut();
    applyCamera();
    bindInput();
    ready = true;
    window.addEventListener("resize", S.boyut);
  };

  S.boyut = function () {
    if (!renderer) return;
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };

  function bindInput() {
    canvas.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      if (drag.moved && S.orbitAcik) {
        orbit.theta -= dx * 0.005;
        orbit.phi = Math.min(1.42, Math.max(0.72, orbit.phi + dy * 0.004));
        drag.x = e.clientX;
        drag.y = e.clientY;
        applyCamera();
      }
    });
    canvas.addEventListener("pointerup", (e) => {
      const was = drag;
      drag = null;
      if (!was || was.moved) return;
      const hit = S.sec(e.clientX, e.clientY);
      if (hit != null && S.onPick) S.onPick(hit);
    });
    canvas.addEventListener(
      "wheel",
      (e) => {
        if (!S.orbitAcik) return;
        e.preventDefault();
        orbit.radius = Math.min(24, Math.max(8.5, orbit.radius + e.deltaY * 0.012));
        applyCamera();
      },
      { passive: false }
    );
  }

  S.orbitAcik = true;
  S.onPick = null;

  S.ruzgar = function (v) {
    wind = v;
  };

  S.bayrakKoy = async function (index, id, hemen) {
    const pole = poles[index];
    const flag = pole.userData.flag;
    const ulke = window.Bayraklar.bul(id);
    if (flag.mesh) {
      flag.group.remove(flag.mesh);
      flag.mesh.geometry.dispose();
      flag.mat.dispose();
    }
    const built = flagMesh(ulke.oran);
    flag.mesh = built.mesh;
    flag.mat = built.mat;
    flag.id = id;
    flag.group.add(built.mesh);
    built.mesh.userData.pole = index;
    pole.userData.pole = index;
    const tex = await loadTex(id);
    built.mat.uniforms.uMap.value = tex;
    built.mat.uniforms.uReady.value = 1;
    if (hemen) {
      flag.hoist = 1;
      flag.hedefHoist = 1;
      flag.unfurl = 1;
    } else {
      flag.hoist = 0;
      flag.hedefHoist = 0;
      flag.unfurl = 0;
    }
  };

  S.cek = function (index, up) {
    const flag = poles[index].userData.flag;
    flag.hedefHoist = up ? 1 : 0;
  };

  S.hepsiniCek = function (up) {
    poles.forEach((_, i) => S.cek(i, up));
  };

  S.acikMi = function () {
    return poles.every((p) => {
      const f = p.userData.flag;
      return f.mesh && f.hoist > 0.98 && f.unfurl > 0.98;
    });
  };

  S.durum = function () {
    return poles.map((p) => {
      const f = p.userData.flag;
      return { id: f.id, hoist: f.hoist, unfurl: f.unfurl, hedef: f.hedefHoist };
    });
  };

  S.sec = function (clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const objs = [];
    poles.forEach((p) => {
      objs.push(p);
      if (p.userData.flag.mesh) objs.push(p.userData.flag.mesh);
    });
    const hits = raycaster.intersectObjects(objs, true);
    for (const h of hits) {
      let o = h.object;
      while (o) {
        if (o.userData && o.userData.pole != null) return o.userData.pole;
        if (o.userData && o.userData.flag) return poles.indexOf(o);
        o = o.parent;
      }
    }
    return null;
  };

  S.kare = function () {
    if (!ready) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, t - lastT));
    lastT = t;
    poles.forEach((p) => {
      const f = p.userData.flag;
      if (!f.mesh) return;
      const adim = dt / 0.85;
      if (f.hoist < f.hedefHoist) f.hoist = Math.min(f.hedefHoist, f.hoist + adim);
      else if (f.hoist > f.hedefHoist) f.hoist = Math.max(f.hedefHoist, f.hoist - adim);
      const wantUnfurl = f.hoist > 0.78 ? 1 : f.hoist < 0.25 ? 0 : f.unfurl;
      const uAdim = dt / 0.55;
      if (f.unfurl < wantUnfurl) f.unfurl = Math.min(wantUnfurl, f.unfurl + uAdim);
      else if (f.unfurl > wantUnfurl) f.unfurl = Math.max(wantUnfurl, f.unfurl - uAdim);
      const y = 1.15 + f.hoist * 5.15;
      f.group.position.set(0.08, y, 0.02);
      f.mat.uniforms.uTime.value = t;
      f.mat.uniforms.uWind.value = wind * (0.35 + 0.65 * f.unfurl);
      f.mat.uniforms.uUnfurl.value = f.unfurl;
    });
    water.material.uniforms.uTime.value = t;
    water.material.uniforms.uCam.value.copy(camera.position);
    renderer.render(scene, camera);
  };

  S.hazir = function () {
    return ready;
  };
})();
