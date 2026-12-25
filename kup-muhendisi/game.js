// Küp Mühendisi: sahne, görevler ve kayıt. Soruları logic.js, binaları city.js üretir.
{
const $ = id => document.getElementById(id);
const T = window.THREE, L = window.Logic, B = window.BUILDINGS, C = window.CITY_COLORS;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LV = L.LEVELS, N = LV.length;
const use = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

// ---------- Kayıt ----------
const KEY = 'kup-muhendisi-v1';
const fresh = () => ({ v: 1, r: 0, s: Array(N).fill(0), b: {} });
const tidy = o => {
  const f = fresh();
  if (!o || typeof o !== 'object') return f;
  f.r = Number(o.r) || 0;
  f.s = f.s.map((_, i) => Math.max(0, Math.min(3, Number(o.s?.[i]) | 0)));
  for (const k of Object.keys(BADGES)) if (o.b?.[k]) f.b[k] = 1;
  return f;
};
// İki cihazın kaydı birleşince hiçbir yıldız kaybolmaz. "Baştan başla" daha yeni bir r verir ve öne geçer.
const merge = (a, b) => a.r !== b.r ? (a.r > b.r ? a : b) : { v: 1, r: a.r, s: a.s.map((v, i) => Math.max(v, b.s[i])), b: { ...a.b, ...b.b } };

const BADGES = {
  temel: { ad: 'İlk Temel', nasil: 'İlk yıldızını kazan', c: '#f0583f', d: 'M5 14h14v5H5zM8 8h8v5H8z' },
  goz: { ad: 'Keskin Göz', nasil: 'Üst üste 3 soruyu ilk denemede bil', c: '#2fb3bd', d: 'M12 5.5C6.5 5.5 3 12 3 12s3.5 6.5 9 6.500S21 12 21 12s-3.5-6.5-9-6.500zm0 10a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z' },
  pes: { ad: 'Pes Etmeyen', nasil: 'İki yanlıştan sonra doğruyu bul', c: '#ee7fae', d: 'M12 20C6 15.5 3.5 12.5 3.5 9.2 3.5 6.6 5.4 5 7.6 5c1.8 0 3.4 1 4.4 2.700C13 6 14.6 5 16.4 5c2.2 0 4.1 1.6 4.1 4.2 0 3.3-2.5 6.3-8.5 10.800z' },
  tutum: { ad: 'Tutumlu Mühendis', nasil: 'Bir yapıyı en az küple kur', c: '#56b05c', d: 'M4 20C3 10 9 4 20 4c0 11-6 17-13.5 15L5 21z' },
  cirak: { ad: 'Atölye Çırağı', nasil: 'Atölyede bir küpü adım adım aç, sonra kapat', c: '#f2a30f', d: 'M4 7.5L12 3l8 4.5-8 4.5zM3.5 9.5l7.5 4.300v7.700l-7.5-4.300zM20.5 9.500L13 13.800v7.700l7.5-4.300z' },
  kur: { ad: 'Kule Ustası', nasil: 'Bütün kurma binalarını bitir', c: '#ff8f3a', d: 'M9 3h6v5H9zM6 9h6v5H6zm7 0h5v5h-5zM4 15h5v5H4zm6 0h5v5h-5zm6 0h4v5h-4z' },
  say: { ad: 'Küp Dedektifi', nasil: 'Bütün sayma binalarını bitir', c: '#8a6bd8', d: 'M10.5 3.500a7 7 0 1 0 4.2 12.600l4.3 4.4 2-2-4.4-4.300A7 7 0 0 0 10.5 3.500zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
  katla: { ad: 'Katlama Ustası', nasil: 'Bütün katlama binalarını bitir', c: '#2f6fe0', d: 'M9.5 2.500h5v4.500h-5zM4 8h4.700v4.500H4zm5.5 0h5v4.500h-5zm5.8 0H20v4.500h-4.700zM9.5 13.300h5V17h-5zm0 4.500h5v4h-5z' },
  bas: { ad: 'Baş Mühendis', nasil: '36 yıldızın hepsini topla', c: '#e0a019', d: 'M12 3l2.7 5.7 6.3.7-4.7 4.3 1.3 6.200L12 16.8 6.4 19.900l1.3-6.200L3 9.400l6.3-.7z' },
};
const medal = b => `<svg viewBox="0 0 84 92" aria-hidden="true"><path d="M42 2l36 20.500v43L42 88 6 65.500v-43z" fill="${b.c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M42 45l34-19.500v39L42 85.500z" fill="#1b2a5c" opacity=".22"/><path d="M42 45L8 25.5 42 5l34 20.500z" fill="#fff" opacity=".28"/><g transform="translate(18 21) scale(2)"><path d="${b.d}" fill="#fff" fill-rule="evenodd" stroke="#1b2a5c" stroke-width=".9" stroke-linejoin="round" paint-order="stroke"/></g></svg>`;

let save = fresh(), mute = false;
try { save = tidy(JSON.parse(localStorage.getItem(KEY))); mute = localStorage.getItem(KEY + '-ses') === '0'; } catch { /* kayıtsız da oynanır */ }

let cloud = null, cloudReady = false, sending = false, unsent = false;
function store() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* gizli pencere */ }
  unsent = true; send();
}
async function send() {
  if (!cloudReady || sending || !unsent) return;
  sending = true; unsent = false;
  try { await cloud.set(JSON.parse(JSON.stringify(save))); } catch { unsent = true; }
  sending = false;
}
async function connect() {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = await user?.id?.();
    if (!db || !id) return;
    cloud = db.doc('data/users/' + id + '/kayit');
    cloud.onSnapshot(snap => {
      if (snap.metadata?.fromCache && !snap.exists) return;
      const theirs = snap.exists ? tidy(snap.data()) : fresh(), mine = JSON.stringify(save);
      const both = merge(save, theirs);
      const changed = JSON.stringify(both) !== mine;
      save = both;
      if (changed) { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* yok */ } if (mode === 'home') refreshCity(true); }
      if (!snap.metadata?.fromCache) {
        cloudReady = true;
        $('saveInfo').textContent = 'Yıldızların hesabında saklanır, başka cihazda da görünür.';
        if (JSON.stringify(both) !== JSON.stringify(theirs)) { unsent = true; send(); }
      }
    }, () => { cloudReady = false; });
  } catch { /* bulut yoksa bu cihazdaki kayıt yeter */ }
}

// ---------- Ses ----------
let ac = null;
function tone(f, at = 0, len = .12, type = 'triangle', vol = .16, to = f) {
  if (mute) return;
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + .02);
  } catch { /* ses yoksa oyun sürer */ }
}
const sfx = {
  put: y => tone(210 + y * 55, 0, .1, 'triangle', .22, 150 + y * 55),
  take: () => tone(300, 0, .1, 'sine', .15, 170),
  tap: () => tone(520, 0, .05, 'sine', .09),
  no: () => { tone(300, 0, .14, 'sine', .15, 250); tone(240, .13, .2, 'sine', .15, 200); },
  yes: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .22, 'triangle', .15)),
  win: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .28, 'triangle', .15)),
};

// ---------- Sahne ----------
const canvas = $('c');
let W = 1, H = 1, renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { $('loadMsg').textContent = 'Bu tarayıcı üç boyutlu sahneyi açamadı. Başka bir tarayıcı dene.'; }
if (!renderer) throw new Error('WebGL açılamadı');

renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .5, 220);
scene.add(new T.HemisphereLight(0xffffff, 0x8fc7e0, 1.9));
const sun = new T.DirectionalLight(0xfff0d2, 2.5);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
function sunFor(r) {
  sun.position.set(-r * .75, r * 1.7, r * 1.05);
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .1, far: r * 5 });
  sun.shadow.camera.updateProjectionMatrix();
}
const city = new T.Group(), desk = new T.Group();
scene.add(city, desk);

const mats = {};
const mat = c => mats[c] ||= new T.MeshLambertMaterial({ color: c });
const toy = (c, more = {}) => new T.MeshStandardMaterial({ color: c, roughness: .5, metalness: 0, ...more });
const UNIT = new T.BoxGeometry(1, 1, 1);
function block(w, h, d, c, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(UNIT, typeof c === 'string' ? mat(c) : c);
  m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  return m;
}
// Kenarları yuvarlatılmış küp
function roundBox(s, r, k = 3) {
  const g = new T.BoxGeometry(1, 1, 1, k * 2 + 1, k * 2 + 1, k * 2 + 1), p = g.attributes.position, nn = g.attributes.normal;
  const h = s / 2, i = h - r, m = k * 2 + 1, v = new T.Vector3(), q = new T.Vector3();
  const spot = u => { const j = Math.round((u + .5) * m); return j <= k ? -i - r * Math.cos(j / k * Math.PI / 2) : i + r * Math.cos((m - j) / k * Math.PI / 2); };
  for (let n = 0; n < p.count; n++) {
    v.set(spot(p.getX(n)), spot(p.getY(n)), spot(p.getZ(n)));
    q.copy(v).clampScalar(-i, i); v.sub(q).normalize();
    nn.setXYZ(n, v.x, v.y, v.z); p.setXYZ(n, q.x + v.x * r, q.y + v.y * r, q.z + v.z * r);
  }
  return g;
}
const CUBE = roundBox(.97, .07);
function paint(w, h, draw, scale = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.scale(scale, scale); draw(x);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const HEAD = "'Baloo 2','Trebuchet MS',sans-serif";

// Hareketler
const tweens = new Set();
const ease = k => 1 - (1 - k) ** 3;
const bounce = k => { const n = 7.5625, d = 2.75; return k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + .75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + .9375 : n * (k -= 2.625 / d) * k + .984375; };
const smooth = k => k * k * (3 - 2 * k);
function tw(ms, fn, { e = ease, delay = 0, done } = {}) {
  const t = { t: -delay, ms: calm ? 1 : ms, fn, e, done };
  tweens.add(t); return t;
}
const wait = (ms, done) => tw(1, () => {}, { delay: ms, done });

// Kamera: hedefin çevresinde döner, serbest alanın ortasına oturur.
const orb = { az: .5, el: .6, d: 40, x: 0, y: 0, z: 0 }, aim = { ...orb };
let zoom = 1, fitPts = [], free = { x: 0, y: 0, w: 1, h: 1 }, dirty = 0;
const wake = (ms = 400) => { dirty = Math.max(dirty, ms); };
function fit() {
  // Verilen noktaların tamamı serbest alana sığsın diye gereken uzaklık
  const f = H / 2 / Math.tan(cam.fov * Math.PI / 360), ce = Math.cos(aim.el), se = Math.sin(aim.el), ca = Math.cos(aim.az), sa = Math.sin(aim.az);
  let d = 4;
  for (const [px, py, pz] of fitPts) {
    const x = px - aim.x, y = py - aim.y, z = pz - aim.z;
    const depth = x * sa * ce + y * se + z * ca * ce, rx = x * ca - z * sa, ry = -x * sa * se + y * ce - z * ca * se;
    d = Math.max(d, depth + Math.abs(rx) * f / (free.w / 2), depth + Math.abs(ry) * f / (free.h / 2));
  }
  aim.d = d * zoom;
}
function measure() {
  const pad = 10, box = r => r.getBoundingClientRect();
  if (mode === 'home') {
    const a = box(document.querySelector('.top')).bottom, b = box(document.querySelector('.next-card')).top;
    free = { x: pad, y: a, w: W - 2 * pad, h: Math.max(120, b - a) };
  } else if (mode === 'done') {
    const p = box(document.querySelector('#done .panel')), side = p.height > H * .9;
    free = side ? { x: pad, y: pad, w: Math.max(100, p.left - 2 * pad), h: H - 2 * pad } : { x: pad, y: pad, w: W - 2 * pad, h: Math.max(100, p.top - 2 * pad) };
  } else {
    const v = box($('view')), t = box($('tools'));
    free = { x: v.left + pad, y: v.top, w: v.width - 2 * pad, h: Math.max(100, (t.height ? t.top : v.bottom) - v.top - 6) };
  }
  cam.setViewOffset(W, H, W / 2 - (free.x + free.w / 2), H / 2 - (free.y + free.h / 2), W, H);
  fit(); wake();
}
function placeCam() {
  const c = Math.cos(orb.el);
  cam.position.set(orb.x + orb.d * Math.sin(orb.az) * c, orb.y + orb.d * Math.sin(orb.el), orb.z + orb.d * Math.cos(orb.az) * c);
  cam.up.set(0, 1, 0);
  if (orb.el > 1.5) cam.up.set(-Math.sin(orb.az), 0, -Math.cos(orb.az));
  cam.lookAt(orb.x, orb.y, orb.z);
  cam.updateMatrixWorld();
}
const snapCam = () => { Object.assign(orb, aim); placeCam(); };

// ---------- Şehir ----------
let mode = 'home', cols = 0, lots = [], vox = null, crane = null, usta3 = null, boat = null, clouds = [], cars = [], foam = null;
const PITCH = 3.4, U = .3, LOT = 2.6;
const shown = Array(N).fill(0);
const HIDE = new T.Matrix4().makeScale(0, 0, 0);
const partOf = i => Math.round(B[i].vox.length * [0, .34, .68, 1][save.s[i]]);

const roundRect = (w, h, r) => {
  const s = new T.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return s;
};
function slab(w, d, r, h, c, top) {
  const m = new T.Mesh(new T.ExtrudeGeometry(roundRect(w, d, r), { depth: h, bevelEnabled: false, curveSegments: 10 }), mat(c));
  m.rotation.x = -Math.PI / 2; m.position.y = top - h; m.receiveShadow = true; m.castShadow = false;
  return m;
}
const plates = {
  plan: paint(256, 256, g => {
    g.fillStyle = '#2f6fe0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffffff55'; g.lineWidth = 2;
    for (let i = 32; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.setLineDash([22, 13]); g.strokeRect(34, 34, 188, 188);
  }),
  soil: paint(256, 256, g => {
    g.fillStyle = '#d8b583'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c49d69';
    for (let i = 0; i < 46; i++) { g.beginPath(); g.arc((i * 73) % 256, (i * 131) % 256, 3 + i % 6, 0, 7); g.fill(); }
  }),
  pave: paint(256, 256, g => {
    g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#d9cbb0'; g.lineWidth = 3;
    for (let i = 0; i <= 256; i += 42.6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  }),
};
const plateMats = Object.fromEntries(Object.entries(plates).map(([k, t]) => [k, new T.MeshLambertMaterial({ map: t })]));

function tree(x, z, s, round) {
  const g = new T.Group();
  g.add(block(.12, .5, .12, C.brown, 0, .25, 0));
  if (round) { const b = new T.Mesh(new T.IcosahedronGeometry(.42, 1), mat('#5cb85f')); b.position.y = .8; b.castShadow = true; g.add(b); }
  else for (const [y, r] of [[.6, .42], [.95, .32], [1.25, .2]]) { const b = new T.Mesh(new T.ConeGeometry(r, .5, 7), mat('#3f9b58')); b.position.y = y; b.castShadow = true; g.add(b); }
  g.position.set(x, 0, z); g.scale.setScalar(s);
  return g;
}
function person() {
  const g = new T.Group(), face = paint(128, 128, x => {
    x.fillStyle = '#f0583f'; x.fillRect(0, 0, 128, 128);
    for (const e of [42, 86]) { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(e, 58, 14, 18, 0, 0, 7); x.fill(); x.fillStyle = '#1b2a5c'; x.beginPath(); x.arc(e + (e < 64 ? 3 : -3), 61, 9, 0, 7); x.fill(); }
    x.strokeStyle = '#1b2a5c'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.arc(64, 80, 19, .35, 2.8); x.stroke();
  });
  const skin = toy(C.coral), front = new T.MeshStandardMaterial({ map: face, roughness: .5 });
  const b = new T.Mesh(UNIT, [skin, skin, skin, skin, front, skin]); b.scale.setScalar(.62); b.position.y = .42; b.castShadow = true;
  const dome = new T.Mesh(new T.SphereGeometry(.33, 20, 10, 0, 7, 0, Math.PI / 2), toy(C.yellow)); dome.position.y = .7; dome.castShadow = true;
  g.add(b, dome, block(.76, .06, .76, C.yellow, 0, .72, 0), block(.1, .08, .62, '#ffe08a', 0, .98, 0).translateY(.02), block(.17, .12, .2, '#1b2a5c', -.16, .06, .04), block(.17, .12, .2, '#1b2a5c', .16, .06, .04));
  g.children[3].scale.set(.1, .1, .42);
  return g;
}

function makeCity() {
  city.clear(); lots = []; clouds = []; cars = [];
  const rows = N / cols, w = cols * PITCH, d = rows * PITCH, iw = w + 2.2, id = d + 2.2;
  city.userData = { w: iw, d: id };
  foam = slab(iw + 2.6, id + 2.6, 2.9, .02, '#c4f3f2', -.62); foam.material = new T.MeshBasicMaterial({ color: '#dffaf6', transparent: true, opacity: .55 }); foam.receiveShadow = false;
  city.add(foam, slab(iw + 1.3, id + 1.3, 2.3, .5, '#f6dfa6', -.25), slab(iw, id, 1.7, .34, '#7cc56b', 0));
  const road = '#5d6a85', street = (x, z, rw, rd) => { const m = block(rw, .03, rd, road, x, .012, z); m.castShadow = false; return m; };
  const dash = (x, z, a) => { const m = block(a ? .34 : .06, .02, a ? .06 : .34, '#ffffff', x, .032, z); m.castShadow = false; return m; };
  for (let r = 0; r <= rows; r++) {
    const z = (r - rows / 2) * PITCH; city.add(street(0, z, w + .62, .62));
    for (let x = -w / 2 + .85; x < w / 2; x += .85) if (Math.abs((x + w / 2) % PITCH) > .3) city.add(dash(x, z, 1));
  }
  for (let c = 0; c <= cols; c++) {
    const x = (c - cols / 2) * PITCH; city.add(street(x, 0, .62, d + .62));
    for (let z = -d / 2 + .85; z < d / 2; z += .85) if (Math.abs((z + d / 2) % PITCH) > .3) city.add(dash(x, z, 0));
  }
  let k = 0;
  for (let i = 0; i < N; i++) {
    const x = (i % cols - (cols - 1) / 2) * PITCH, z = ((rows - 1) / 2 - Math.floor(i / cols)) * PITCH;
    const plate = block(LOT, .1, LOT, C.stone, x, .04, z); plate.castShadow = false; city.add(plate);
    lots.push({ x, z, plate, from: k }); k += B[i].vox.length;
  }
  vox = new T.InstancedMesh(UNIT, new T.MeshLambertMaterial({ color: 0xffffff }), k);
  vox.castShadow = vox.receiveShadow = true; vox.frustumCulled = false;
  const col = new T.Color();
  B.forEach((b, i) => b.vox.forEach((v, j) => { col.set(v.c).multiplyScalar(.94 + ((v.x * 7 + v.y * 13 + v.z * 5) % 7) * .014); vox.setColorAt(lots[i].from + j, col); vox.setMatrixAt(lots[i].from + j, HIDE); }));
  city.add(vox);

  const ex = iw / 2 - .42, ez = id / 2 - .42, rs = [.9, 1.1, .8, 1, 1.15, .85];
  let t = 0;
  for (let x = -ex + 1.2; x <= ex - 1.1; x += 1.45, t++) { if (t % 4 !== 2) city.add(tree(x, -ez - .02, rs[t % 6], t % 3)); if (t % 5 === 1) city.add(tree(x + .3, ez + .05, .7, 1)); }
  for (let z = -ez + 1.3; z <= ez - 1.6; z += 1.6, t++) { city.add(tree(-ex - .02, z, rs[t % 6], t % 2)); if (t % 3) city.add(tree(ex + .02, z + .4, rs[(t + 2) % 6], t % 3)); }

  // İskele ve tekne
  const px = iw / 2 + 1.3;
  for (let i = 0; i < 6; i++) city.add(block(.3, .08, .9, i % 2 ? '#c98a52' : '#b87843', px - 1 + i * .32, -.2, id / 2 - 2.2));
  boat = new T.Group();
  boat.add(block(1.3, .32, .6, C.coral, 0, 0, 0), block(1.05, .1, .5, C.cream, 0, .2, 0), block(.5, .36, .4, C.white, -.2, .4, 0), block(.3, .16, .42, C.glass, -.1, .43, 0), block(.12, .4, .12, C.navy, -.3, .72, 0));
  city.add(boat);
  for (const [cx, cz, s] of [[-iw * .56, -id * .42, 1], [iw * .5, -id * .56, 1.25], [-iw * .08, -id * .78, .9]]) {
    const g = new T.Group();
    for (const [a, b, c, r] of [[0, 0, 0, .8], [.85, -.1, .1, .6], [-.85, -.12, 0, .55], [.3, .28, -.2, .6]]) { const m = new T.Mesh(new T.IcosahedronGeometry(r, 2), new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#9fc8d8', emissiveIntensity: .35 })); m.position.set(a, b, c); m.scale.y = .72; g.add(m); }
    g.position.set(cx, 3.6 + s, cz); g.scale.setScalar(s); g.userData.x = cx; city.add(g); clouds.push(g);
  }
  [[C.yellow, 1, 0], [C.teal, 2, .5], [C.pink, 1, .7]].forEach(([c, r, p], i) => {
    const g = new T.Group();
    g.add(block(.5, .17, .27, c, 0, .16, 0), block(.27, .15, .24, C.glass, -.02, .31, 0));
    const lane = i < 2 ? { z: (r - rows / 2) * PITCH, len: w } : { x: (r - cols / 2) * PITCH, len: d };
    g.userData = { ...lane, p, s: i % 2 ? -1 : 1 }; city.add(g); cars.push(g);
  });

  crane = new T.Group();
  crane.add(block(.5, .14, .5, C.dark, 0, .07, 0), block(.17, 3.5, .17, C.yellow, 0, 1.8, 0));
  const arm = new T.Group(); arm.position.y = 3.5;
  arm.add(block(2.5, .13, .13, C.yellow, .65, .1, 0), block(.36, .28, .3, C.coral, -.55, .02, 0), block(.3, .3, .3, C.cream, 0, -.05, .1), block(.03, 1.1, .03, C.dark, 1.6, -.5, 0), block(.34, .34, .34, C.coral, 1.6, -1.15, 0));
  crane.add(arm); crane.userData.arm = arm; city.add(crane);
  usta3 = person(); city.add(usta3);
  shown.fill(0);
}
const m4 = new T.Matrix4(), pos = new T.Vector3(), quat = new T.Quaternion(), scl = new T.Vector3();
function voxAt(i, j, lift = 0, s = 1) {
  const v = B[i].vox[j], l = lots[i];
  pos.set(l.x + (v.x - 3.5) * U, .09 + (v.y + .5) * U + lift, l.z + (v.z - 3.5) * U); scl.setScalar(U * .985 * s);
  vox.setMatrixAt(l.from + j, m4.compose(pos, quat, scl));
}
function grow(i, slow, done) {
  const a = shown[i], b = partOf(i), n = b - a;
  if (n < 0) for (let j = b; j < a; j++) vox.setMatrixAt(lots[i].from + j, HIDE);
  shown[i] = b; vox.instanceMatrix.needsUpdate = true;
  if (n <= 0) { done?.(); return; }
  if (!slow || calm) { for (let j = a; j < b; j++) voxAt(i, j); done?.(); return; }
  const ms = Math.min(2600, 700 + n * 9), fall = 420; let last = 0;
  tw(ms, k => {
    const t = k * ms;
    for (let j = a; j < b; j++) {
      const u = (t - (j - a) / n * (ms - fall)) / fall;
      if (u > 0) { const q = Math.min(1, u); voxAt(i, j, (1 - bounce(q)) * 1.6, Math.min(1, .3 + q)); }
    }
    const step = Math.floor(k * 14); if (step > last) { last = step; sfx.put(step / 2.5); }
    vox.instanceMatrix.needsUpdate = true;
  }, { e: k => k, done });
}
// Yarıda kesilen inşaat canlandırmasını tamamlar
function settle() { for (let i = 0; i < N; i++) for (let j = 0; j < shown[i]; j++) voxAt(i, j); vox.instanceMatrix.needsUpdate = true; }
const nextLevel = () => save.s.findIndex(s => s < 3);
function isOpen(i) {
  if (save.s[i] === 3) return true;
  let n = 0; for (let k = 0; k <= i; k++) if (save.s[k] < 3) n++;
  return n <= 3; // takılan çocuk başka türde bir göreve geçebilsin
}
const HOW = { kur: 'Görünüşlere bak, yapıyı kur', say: 'Gizlenen küpleri de say', katla: 'Şekilleri kafanda katla', usta: 'Üç görev türü bir arada' };
function refreshCity(animate) {
  const nx = nextLevel();
  for (let i = 0; i < N; i++) {
    const s = save.s[i];
    lots[i].plate.material = plateMats[s ? 'pave' : isOpen(i) ? 'plan' : 'soil'];
    grow(i, animate && partOf(i) > shown[i]);
  }
  crane.visible = usta3.visible = nx >= 0;
  if (nx >= 0) { const l = lots[nx]; crane.position.set(l.x - 1.05, .08, l.z - 1.08); usta3.userData.x = l.x + .95; usta3.userData.z = l.z + 1.12; usta3.position.set(l.x + .95, .08, l.z + 1.12); usta3.rotation.y = .25; }
  $('pins').innerHTML = LV.map((v, i) => {
    const s = save.s[i], open = isOpen(i);
    const cls = !open ? 'lock' : i === nx ? 'next' : s === 3 ? 'full' : '';
    const stars = open ? [1, 2, 3].map(k => use('yildiz', k <= s ? '' : 'no')).join('') : '';
    return `<button class="pin ${cls}" data-i="${i}" ${open ? '' : 'aria-disabled="true"'} aria-label="${i + 1}. bina: ${v.ad}. ${open ? s + ' yıldız' : 'Kilitli'}"><b>${open ? `<span>${i + 1}</span>` : use('kilit')}</b><i>${stars}</i></button>`;
  }).join('');
  $('starSum').textContent = save.s.reduce((a, b) => a + b, 0);
  if (nx >= 0) { $('nextName').textContent = LV[nx].ad; $('nextInfo').textContent = HOW[LV[nx].mod]; $('start').textContent = save.s[nx] ? 'Sürdür' : 'Başla'; }
  else { $('nextName').textContent = 'Şehrin tamam!'; $('nextInfo').textContent = 'Sertifikanı hak ettin, Baş Mühendis!'; $('start').textContent = 'Karışık soru'; }
  movePins(); wake(3000);
}
const pv = new T.Vector3();
function movePins() {
  const el = $('pins').children;
  for (let i = 0; i < el.length; i++) {
    pv.set(lots[i].x, .15 + (shown[i] ? B[i].vox[shown[i] - 1].y + 1 : 0) * U, lots[i].z).project(cam);
    el[i].style.transform = `translate(${((pv.x + 1) / 2 * W).toFixed(1)}px,${((1 - pv.y) / 2 * H).toFixed(1)}px)`;
  }
}
function lookHome(snap) {
  const { w, d } = city.userData, x = w / 2 + .3, z = d / 2 + .3;
  zoom = 1; Object.assign(aim, { az: cols === 3 ? .17 : .4, el: cols === 3 ? .98 : .7, x: 0, y: .6, z: 0 });
  fitPts = [[-x, 0, -z], [x, 0, -z], [-x, 0, z], [x, 0, z], [-x + 1, 4, -z + 1], [x - 1, 4, -z + 1]];
  sunFor(Math.hypot(x, z) + 1); measure(); if (snap) snapCam();
}

// ---------- Görev sahnesi ----------
let P = null, lvl = -1, streak = 0;
const VIEW = { front: { ad: 'Önden', c: '#ff8168', az: 0, el: .02 }, right: { ad: 'Sağdan', c: '#ffc53a', az: Math.PI / 2, el: .02 }, top: { ad: 'Üstten', c: '#7fe0bd', az: 0, el: 1.5706 } };
const LAYER = ['#f0583f', '#ffc53a', '#2fb3bd', '#8a6bd8'];

function board(n, labels) {
  const m = labels ? .95 : .6, s = n + 2 * m, px = 1024 / s;
  const tex = paint(1024, 1024, g => {
    g.fillStyle = '#2a62cf'; g.fillRect(0, 0, s, s); g.fillStyle = '#3f7ae6'; g.fillRect(m, m, n, n);
    g.strokeStyle = '#ffffffd0'; g.lineWidth = .035;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(m + i, m); g.lineTo(m + i, m + n); g.moveTo(m, m + i); g.lineTo(m + n, m + i); g.stroke(); }
    if (!labels) return;
    const tag = (t, c) => {
      g.fillStyle = c; g.beginPath(); g.roundRect(-.72, -.28, 1.44, .56, .16); g.fill();
      g.beginPath(); g.moveTo(-.2, -.26); g.lineTo(.2, -.26); g.lineTo(0, -.45); g.fill();
      g.save(); g.scale(.01, .01); g.fillStyle = '#1b2a5c'; g.font = '800 46px ' + HEAD; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 4); g.restore();
    };
    g.save(); g.translate(s / 2, m + n + .52); tag('ÖN', VIEW.front.c); g.restore();
    g.save(); g.translate(m + n + .52, s / 2); g.rotate(-Math.PI / 2); tag('SAĞ', VIEW.right.c); g.restore();
  }, px);
  const g = new T.Group(), top = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshLambertMaterial({ map: tex }));
  top.rotation.x = -Math.PI / 2; top.position.y = .002; top.receiveShadow = true;
  const base = block(s, .3, s, '#d99a5b', 0, -.151, 0), rim = block(s + .34, .2, s + .34, '#f3c98d', 0, -.25, 0);
  g.add(rim, base, top);
  g.userData.s = s;
  return g;
}
function table(rad) {
  const g = new T.Group(), disc = (r, h, c, y) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 64), mat(c)); m.position.y = y - h / 2; m.receiveShadow = true; m.castShadow = true; g.add(m); return m; };
  disc(rad, .16, '#f3c98d', -.14); disc(rad - .12, .16, '#d99a5b', -.03); disc(rad - .28, .1, '#3f7ae6', 0);
  const ring = new T.Mesh(new T.RingGeometry(rad - .5, rad - .45, 64), new T.MeshBasicMaterial({ color: '#cfe0ff' })); ring.rotation.x = -Math.PI / 2; ring.position.y = .004; g.add(ring);
  return g;
}
function clearDesk() {
  desk.traverse(o => { if (o.isMesh && o.material?.map && !Object.values(plates).includes(o.material.map)) o.material.map.dispose(); });
  desk.clear();
}
function lookDesk(r, h, y, snap) {
  zoom = 1; Object.assign(aim, { az: .55, el: .56, x: 0, y, z: 0 });
  fitPts = [];
  for (let a = 0; a < 12; a++) { const c = Math.cos(a * Math.PI / 6) * r, s = Math.sin(a * Math.PI / 6) * r; fitPts.push([c, -.3, s], [c * .72, h, s * .72]); }
  sunFor(r * 1.5 + h * .6); measure(); if (snap) snapCam();
}
const cellPos = (n, x, z) => [x - (n - 1) / 2, z - (n - 1) / 2];
function addCube(g, n, x, y, z, m) {
  const c = new T.Mesh(CUBE, m), [a, b] = cellPos(n, x, z);
  c.position.set(a, y + .5, b); c.castShadow = c.receiveShadow = true; c.userData = { x, y, z };
  g.add(c); return c;
}

const say = html => { $('msg').innerHTML = html; };
const plain = {
  build: q => q.budget ? `Üç görünüşe uyan yapıyı en çok <b>${q.budget} küple</b> kur.` : q.live ? 'Üç görünüşe de uyan yapıyı kur. Kareye dokun, küp gelsin. Karta dokun, oradan bak.' : 'Üç görünüşe de uyan yapıyı kur. Bu kez kartlar sen kontrol edince boyanır.',
  count: q => q.missing ? `Bu kutuya ${q.n} × ${q.n} × ${q.H} küp sığar. Dolması için kaç küp daha gerekir?` : 'Bu yapıda kaç küp var? Çevirip arkaya saklananları da say.',
  net: q => q.odd ? 'Dikkat, bu kez tersi: Katlanınca küp <b>olmayan</b> şekli bul. Önce tahmin et, sonra katlayıp bak.' : 'Hangi şekil katlanınca küp olur? Önce tahmin et, sonra katlayıp kontrol et.',
  opposite: q => `${markSvg(q.ask)} taban olsun. Küp kapanınca tam karşısına hangisi gelir? Önce tahmin et.`,
};

// Yüz işaretleri
const poly = (n, a, b) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = i * Math.PI / n - Math.PI / 2; return (12 + r * Math.cos(t)).toFixed(2) + ' ' + (12 + r * Math.sin(t)).toFixed(2); }).join('L') + 'z';
const MARKS = [
  { ad: 'yıldız', c: '#f2a30f', d: poly(5, 10.5, 4.6) }, { ad: 'ay', c: '#7657c9', d: 'M20.5 14.500A9.2 9.2 0 1 1 9.5 3.300a7.4 7.4 0 0 0 11 11.200z' },
  { ad: 'güneş', c: '#e8452c', d: poly(10, 10.8, 7.2) }, { ad: 'kalp', c: '#e0559a', d: 'M12 21C5 15.8 2.2 12.3 2.2 8.5 2.2 5.5 4.5 3.5 7.1 3.500c2 0 3.8 1.1 4.9 3.1 1.1-2 2.9-3.1 4.9-3.1 2.6 0 4.9 2 4.9 5 0 3.8-2.8 7.3-9.8 12.500z' },
  { ad: 'yaprak', c: '#3f9b4b', d: 'M3.5 21.500C1.5 10 8.5 2.8 21.5 2.500c.6 12.5-6.5 19.5-15 17.500l-1.3 2z' }, { ad: 'damla', c: '#2374d8', d: 'M12 1.800c4.5 5.6 7.3 9 7.3 12.800a7.3 7.3 0 0 1-14.6 0c0-3.8 2.8-7.2 7.3-12.800z' },
];
const markSvg = m => `<svg viewBox="0 0 24 24" role="img" aria-label="${MARKS[m].ad}"><rect x="-1" y="-1" width="26" height="26" rx="5" fill="#fff6e4"/><path transform="translate(2.4 2.4) scale(.8)" d="${MARKS[m].d}" fill="${MARKS[m].c}"/></svg>`;
const markTex = {};
const markMat = m => markTex[m] ||= toy('#ffffff', { map: paint(192, 192, g => { g.fillStyle = '#fff6e4'; g.fillRect(0, 0, 24, 24); g.translate(4, 4); g.scale(.667, .667); g.fillStyle = MARKS[m].c; g.fill(new Path2D(MARKS[m].d)); }, 8) });

// --- Kurma ---
function viewCard(k, q) {
  const want = q.views[k], rows = want.length, cs = want[0].length, got = P.show ? L.views(P.h, q.H)[k] : null, v = VIEW[k];
  let s = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cs; c++) {
    const w = want[r][c], g = got?.[r][c], x = c * 10, y = r * 10;
    s += `<rect x="${x}" y="${y}" width="10" height="10" fill="${w ? (g ? v.c : '#e9f1ff') : 'none'}" stroke="#a9c6ff" stroke-width=".7" ${w ? '' : 'stroke-dasharray="1.5 1.5" opacity=".6"'}/>`;
    if (!w && g) s += `<path d="M${x + 2.2} ${y + 2.2}l5.6 5.600m0-5.600l-5.6 5.6" stroke="#ff8f7c" stroke-width="2" stroke-linecap="round"/>`;
  }
  if (k !== 'top') s += `<path d="M-2 ${rows * 10}h${cs * 10 + 4}" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
  const big = Math.max(rows, cs, 3) * 10;
  return `<svg viewBox="${(cs * 10 - big) / 2 - 3} ${rows * 10 - big - 3} ${big + 6} ${big + 6}" aria-hidden="true">${s}</svg>`;
}
function drawViews() {
  const q = P.q;
  $('work').innerHTML = `<div class="views">${Object.entries(VIEW).map(([k, v]) => `<button class="card" data-view="${k}" style="--c:${v.c}" aria-pressed="${P.look === k}" aria-label="${v.ad} görünüş. O yönden bak.">${viewCard(k, q)}<span><i></i>${v.ad}</span></button>`).join('')}</div>`;
  const n = L.total(P.h), c = document.querySelector('.count');
  if (c) { c.textContent = q.budget ? `${n} / ${q.budget} küp` : `${n} küp`; c.classList.toggle('over', !!q.budget && n > q.budget); }
}
function startBuild(q) {
  P.h = L.empty(q.n); P.meshes = L.empty(q.n).map(r => r.map(() => [])); P.tool = 'koy'; P.log = []; P.show = !!q.live;
  const b = board(q.n, true); desk.add(b); P.g = new T.Group(); desk.add(P.g);
  P.ghost = new T.Mesh(CUBE, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .4, depthWrite: false })); P.ghost.visible = false; desk.add(P.ghost);
  $('tools').innerHTML = `<div class="seg" role="group" aria-label="Araç"><button data-tool="koy" aria-pressed="true">Koy</button><button data-tool="al" aria-pressed="false">Al</button></div><button class="ico" data-act="undo" aria-label="Geri al">${use('undo')}</button><button class="ico" data-act="clear" aria-label="Hepsini kaldır">${use('cop')}</button><span class="count" role="status">0 küp</span>`;
  drawViews(); return [b.userData.s * .72, q.H + .1, q.H * .36];
}
function change(x, z, up, log = true) {
  const q = P.q, y = P.h[x][z];
  if (P.solved) return;
  if (up ? y >= q.H : !y) { if (up) { sfx.no(); say(`En çok ${q.H} kat çıkabilirsin.`); const m = P.meshes[x][z][y - 1]; tw(260, k => { m.rotation.z = Math.sin(k * 12) * .06 * (1 - k); }); } return; }
  if (up) {
    const m = addCube(P.g, q.n, x, y, z, toy(LAYER[y])); P.meshes[x][z].push(m); P.h[x][z]++;
    const to = m.position.y; tw(300, k => { m.position.y = to + (1 - bounce(k)) * .9; m.scale.setScalar(Math.min(1, .6 + k)); }, { e: k => k }); sfx.put(y);
  } else {
    const m = P.meshes[x][z].pop(); P.h[x][z]--; sfx.take();
    tw(180, k => { m.scale.setScalar(1 - k); m.position.y += .02; }, { done: () => P?.g.remove(m) });
  }
  if (log) P.log.push([x, z, up]);
  P.show = !!q.live; P.ring?.removeFromParent();
  P.ghost.visible = false; drawViews(); wake();
}
function tapBuild(px, py, alt) {
  const c = cellAt(px, py); if (c) change(c.x, c.z, alt ? false : P.tool === 'koy');
}
const ray = new T.Raycaster(), ndc = new T.Vector2(), hitP = new T.Vector3(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0);
function cellAt(px, py) {
  ndc.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(ndc, cam);
  const hit = ray.intersectObjects(P.g.children, false)[0];
  if (hit) return hit.object.userData;
  if (!ray.ray.intersectPlane(floor, hitP)) return null;
  const n = P.q.n, x = Math.floor(hitP.x + n / 2), z = Math.floor(hitP.z + n / 2);
  return x >= 0 && z >= 0 && x < n && z < n ? { x, z } : null;
}
function hover(px, py) {
  if (P?.q.t !== 'build' || P.solved) return;
  const c = cellAt(px, py), g = P.ghost, was = g.visible;
  canvas.classList.toggle('point', !!c);
  const y = c ? P.h[c.x][c.z] - (P.tool === 'al' ? 1 : 0) : 0;
  g.visible = !!c && y >= 0 && y < P.q.H;
  if (g.visible) { const [a, b] = cellPos(P.q.n, c.x, c.z); g.position.set(a, y + .5, b); g.scale.setScalar(P.tool === 'al' ? 1.04 : 1); }
  if (was || g.visible) wake(60);
}
function goView(k) {
  P.look = P.look === k ? null : k;
  if (P.look) Object.assign(aim, { az: VIEW[k].az + Math.round((orb.az - VIEW[k].az) / (2 * Math.PI)) * 2 * Math.PI, el: VIEW[k].el });
  else Object.assign(aim, { az: aim.az + (k === 'right' ? -.6 : .55), el: .56 });
  document.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === P.look));
  fit(); wake(900);
}
function checkBuild() {
  const r = L.checkBuild(P.q, P.h);
  if (r.ok) { if (r.least) award('tutum'); return success(r.least && !P.q.budget ? 'Üstelik en az küple kurdun!' : ''); }
  P.show = true; drawViews();
  if (!L.total(P.h)) return wrong('Alan bomboş. Mavi karelere dokunup küp koy.');
  if (r.why === 'budget') return wrong(`Görünüşler tamam! Ama ${r.used} küp kullandın, ${P.q.budget} küp yetiyor. Hangi küpler fazla?`);
  if (r.why === 'topMissing') return wrong('Üstten bakınca dolu olması gereken bir kare boş kalmış. “Üstten” kartına bak.');
  if (r.why === 'topExtra') return wrong('Üstten bakınca boş kalması gereken bir karede küp var. Çarpıya bak.');
  const v = VIEW[r.view].ad; wrong(`${v} bakınca soldan ${r.col}. sıra ${r.want} küp yüksek olmalı. Seninki ${r.got}.`);
}
function hintBuild() {
  const { q } = P;
  if (P.hints === 1) { if (P.look !== 'top') goView('top'); return say('“Üstten” kartından başla: Dolu görünen her kareye bir küp koy. Yüksekliklere sonra bakarız.'); }
  if (P.hints === 2) { if (P.look) goView(P.look); return say('“Önden” ve “Sağdan” kartlarına bak: Her sıranın en yüksek kulesi kaç küp? Kuleler bu sayıyı geçemez.'); }
  const bad = []; for (let x = 0; x < q.n; x++) for (let z = 0; z < q.n; z++) if (P.h[x][z] !== q.sol[x][z]) bad.push([x, z]);
  if (!bad.length) return say('Yapın hazır görünüyor. Kontrol et!');
  const [x, z] = bad.sort((a, b) => q.sol[b[0]][b[1]] - q.sol[a[0]][a[1]])[0], want = q.sol[x][z], [a, b] = cellPos(q.n, x, z);
  P.ring?.removeFromParent();
  P.ring = new T.Mesh(new T.TorusGeometry(.62, .06, 10, 4), new T.MeshBasicMaterial({ color: '#ffffff' })); P.ring.rotation.set(Math.PI / 2, 0, Math.PI / 4, 'YXZ'); P.ring.position.set(a, .06, b);
  P.ring.scale.set(1.14, 1.14, 1); desk.add(P.ring);
  if (P.look) goView(P.look);
  say(want ? `Beyaz çerçeveli kareye bak: Orada ${want} küp olabilir.` : 'Beyaz çerçeveli kare boş kalabilir.'); wake(900);
}

// --- Sayma ---
function startCount(q) {
  P.val = '';
  const b = board(q.n, false); desk.add(b); P.g = new T.Group(); desk.add(P.g); P.cubes = [];
  for (let x = 0; x < q.n; x++) for (let z = 0; z < q.n; z++) for (let y = 0; y < q.h[x][z]; y++) P.cubes.push(addCube(P.g, q.n, x, y, z, toy(['#ffc53a', '#ffcb4d', '#fbbd2e'][(x * 2 + y + z) % 3])));
  P.cubes.forEach(c => { const y = c.position.y; c.scale.setScalar(.01); tw(380, k => { c.position.y = y + (1 - bounce(k)) * 1.4; c.scale.setScalar(Math.min(1, .2 + k * 1.4)); }, { e: k => k, delay: c.userData.y * 130 + (c.userData.x + c.userData.z) * 35 }); });
  if (q.missing) {
    P.frame = new T.Group(); const n = q.n + .06, h = q.H + .04, m = new T.MeshBasicMaterial({ color: '#ffffff' }), t = .055;
    for (const s of [-1, 1]) for (const u of [-1, 1]) for (const [w, a, d, x, y, z] of [[n, t, t, 0, u > 0 ? h : .03, s * n / 2], [t, t, n, s * n / 2, u > 0 ? h : .03, 0], [t, h, t, s * n / 2, h / 2, u * n / 2]]) { const e = block(w, a, d, m, x, y, z); e.castShadow = e.receiveShadow = false; P.frame.add(e); }
    desk.add(P.frame);
  }
  $('work').innerHTML = `<div class="pad"><output id="out" aria-label="Cevabın">?</output><button class="ghost" data-key="del" aria-label="Sil">${use('sil')}</button>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<button data-key="${k}">${k}</button>`).join('')}</div>`;
  $('tools').innerHTML = ''; return [b.userData.s * .72, q.H + .1, q.H * .4];
}
function key(k) {
  if (P?.q.t !== 'count' || P.solved) return;
  P.val = k === 'del' ? P.val.slice(0, -1) : P.val.length < 2 ? (P.val === '0' ? k : P.val + k) : P.val;
  $('out').textContent = P.val || '?'; sfx.tap();
}
function checkCount() {
  const q = P.q;
  if (!P.val) return say('Önce sayını yaz, sonra kontrol et.');
  const v = +P.val; if (v === q.answer) return success(q.missing ? `${q.box} − ${q.count} = ${q.answer}` : q.layers.length > 1 ? `${q.layers.join(' + ')} = ${q.count}` : '');
  P.val = ''; $('out').textContent = '?';
  if (q.missing && v === q.count) return wrong('Bu, yapıdaki küplerin sayısı. Soru boş kalan yerleri soruyor.');
  wrong(v > q.answer ? `${v} biraz fazla. Aynı küpü iki kez saymış olabilirsin.` : `${v} az geldi. Alttaki ve arkadaki küpleri unutma.`);
  aim.az += Math.PI / 2; wake(900);
}
function hintCount() {
  const q = P.q;
  if (P.hints === 1) { Object.assign(aim, { el: 1.1 }); wake(900); return say(q.missing ? `Kutuya ${q.n} × ${q.n} × ${q.H} = ${q.box} küp sığar. Yapıdakileri say, ${q.box} sayısından çıkar.` : 'Üstten bak ve her kuleye tek tek say: Bu kule kaç katlı? Sonra hepsini topla.'); }
  if (!P.open) {
    P.open = true; if (P.frame) P.frame.visible = false;
    P.cubes.forEach(c => { const { y } = c.userData, from = c.position.y; c.material = toy(LAYER[y]); tw(700, k => { c.position.y = from + y * 1.05 * k; }, { e: smooth }); });
    const h = q.layers.length * 2.05; aim.y = h * .42; aim.el = .5; fitPts = fitPts.map(([a, b, c]) => [a, b > 0 ? h : b, c]); fit(); wake(1200);
    return say(`Katları ayırdım. Her renk bir kat. ${q.missing ? 'Hepsini topla, sonra ' + q.box + ' sayısından çıkar.' : 'Kat kat sayıp topla.'}`);
  }
  say(`${q.layers.map((n, i) => `${i + 1}. katta ${n}`).join(', ')} küp var. ${q.missing ? `Topla ve ${q.box} sayısından çıkar.` : 'Şimdi topla!'}`);
}

// --- Katlama ---
// Taban masada durur. Yüzler gerçek bir kutu gibi tek tek kalkar, sıra tersine çevrilince tek tek açılır.
const TILE = (() => { const g = new T.ExtrudeGeometry(roundRect(.96, .96, .07), { depth: .05, bevelEnabled: false, curveSegments: 4 }); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / .96 + .5, .5 - p.getZ(i) / .96); return g; })();
const RED = toy('#d3122b', { emissive: '#d3122b', emissiveIntensity: .35 });
const PAPER = ['#ff8f7a', '#ff806a', '#f97560'].map(c => toy(c)), BASE = toy('#ffc53a');
const turned = new T.Quaternion(), core = new T.Vector3(), axis = new T.Vector3(), nudge = new T.Quaternion();
const HALF = Math.PI / 2, SNAP = 18 * Math.PI / 180, YUP = new T.Vector3(0, 1, 0);
const snapAng = a => a < SNAP ? 0 : a > HALF - SNAP ? HALF : a;
function foldable(cells, look, rootI = -1) {
  const key = (c, r) => c + ',' + r, at = new Map(cells.map((c, i) => [key(...c), i])), near = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const deg = cells.map(([c, r]) => near.filter(([a, b]) => at.has(key(c + a, r + b))).length);
  const mid = [0, 1].map(k => cells.reduce((s, c) => s + c[k], 0) / 6);
  if (rootI < 0) rootI = cells.map((c, i) => i).sort((a, b) => deg[b] - deg[a] || Math.hypot(cells[a][0] - mid[0], cells[a][1] - mid[1]) - Math.hypot(cells[b][0] - mid[0], cells[b][1] - mid[1]))[0];
  const g = new T.Group(), hold = new T.Group(), tiles = [], steps = [], seen = new Set([rootI]);
  const tile = (i, x, z) => { const m = new T.Mesh(TILE, look(i, i === rootI)); m.position.set(x, 0, z); m.castShadow = m.receiveShadow = true; m.userData.look = m.material; m.userData.i = i; tiles[i] = m; return m; };
  g.add(hold); hold.add(tile(rootI, 0, 0));
  const q = [{ i: rootI, node: hold, cx: 0, cz: 0 }];
  while (q.length) {
    const p = q.shift(), [c, r] = cells[p.i];
    for (const [a, b] of near) {
      const j = at.get(key(c + a, r + b)); if (j === undefined || seen.has(j)) continue;
      seen.add(j); const node = new T.Group(); node.position.set(p.cx + a / 2, 0, p.cz + b / 2); p.node.add(node);
      node.add(tile(j, a / 2, b / 2));
      const hinge = new T.Mesh(new T.CylinderGeometry(.03, .03, .9, 8), new T.MeshBasicMaterial({ color: 0x1b2a5c, transparent: true, opacity: 0, depthWrite: false }));
      hinge.quaternion.setFromUnitVectors(YUP, new T.Vector3(-b, 0, a).normalize()); hinge.userData.hinge = 1; node.add(hinge);
      steps.push({ i: j, node, a, b, parent: p.i, ang: 0, f: 0, hinge }); q.push({ i: j, node, cx: a / 2, cz: b / 2 });
    }
  }
  const [rc, rr] = cells[rootI], w = Math.max(...cells.map(c => c[0])), h = Math.max(...cells.map(c => c[1])), v = new T.Vector3();
  hold.position.set(rc - w / 2, .01, rr - h / 2);
  const u = g.userData = { t: 0, root: rootI, steps, tiles, base: hold.position, pts: [], tilt: new T.Quaternion(), manual: false,
    progress() { return steps.reduce((s, x) => s + x.f, 0); },
    shut() { return steps.every(s => s.ang >= HALF - 1e-3); },
    flat() { return steps.every(s => s.ang <= 1e-3); },
    stepOf(i) { return steps.findIndex(s => s.i === i); },
    apply() {
      steps.forEach(s => { const n = s.ang; s.f = n / HALF; s.node.rotation.set(-s.b * n, 0, s.a * n); if (s.clash) tiles[s.i].position.y = -.17 * s.f; });
      // Kapalı küp eldeki gibi her yöne döner. Açılırken kendiliğinden tabanına oturur.
      const t = this.t;
      if (t < 4.6) this.tilt.identity();
      turned.identity().slerp(this.tilt, smooth(Math.max(0, Math.min(1, (t - 4.6) / .4))));
      const a = 2 * Math.acos(Math.min(1, Math.abs(turned.w)));
      core.set(hold.position.x, .5, hold.position.z); g.quaternion.copy(turned);
      g.position.copy(core).sub(core.applyQuaternion(turned)); g.position.y += .45 * Math.min(1, a / .6);
      if (typeof wake === 'function') wake(160);
    },
    pose(t) {
      this.t = t; this.manual = false;
      steps.forEach((s, k) => { s.f = smooth(Math.max(0, Math.min(1, t - k))); s.ang = s.f * HALF; });
      this.apply();
    },
    setAng(k, ang) {
      const s = steps[k]; if (!s) return;
      s.ang = Math.max(0, Math.min(HALF, ang)); s.f = s.ang / HALF;
      this.manual = true; this.t = this.progress(); this.apply();
    },
  };
  // Kapanmış haldeki yerleri: taban, duvar, kapak. Aynı yere gelen ikinci yüz çakışmadır.
  for (let t = 0; t <= 5; t++) { u.pose(t); g.updateMatrixWorld(true); for (const m of tiles) for (const x of [-.5, .5]) for (const z of [-.5, .5]) { m.localToWorld(v.set(x, 0, z)); u.pts.push([v.x, v.y, v.z]); } }
  const home = tiles.map(m => m.localToWorld(new T.Vector3())), used = [home[rootI]]; let wall = 0;
  for (const s of steps) {
    const p = home[s.i], twin = home.findIndex((o, j) => j !== s.i && used.includes(o) && o.distanceTo(p) < .2);
    if (twin >= 0) { s.clash = true; s.twin = twin; } else { used.push(p); s.role = p.y > .8 ? 'top' : 'wall'; if (s.role === 'wall') s.n = ++wall; }
  }
  u.pose(0);
  return g;
}
// Masadaki şeklin tamamını, küp kapanınca da küpü yakından gösterir.
function frameFold() {
  const u = P.g.userData, shut = P.goal === 5, b = u.base;
  if (shut) { fitPts = []; for (let a = 0; a < 12; a++) { const c = Math.cos(a * Math.PI / 6) * 1.15, s = Math.sin(a * Math.PI / 6) * 1.15; fitPts.push([b.x + c, -.35, b.z + s], [b.x + c, 1.75, b.z + s]); } Object.assign(aim, { x: b.x, y: .5, z: b.z }); }
  else { fitPts = u.pts; const top = Math.max(...u.pts.map(p => p[1])); Object.assign(aim, { x: 0, y: top * .35, z: 0 }); }
  fit(); wake(900);
}
function paintFold() {
  const u = P.g.userData;
  u.tiles.forEach(m => { if (m) m.material = m.userData.look; });
  u.steps.forEach(s => { if (s.clash && s.f >= .92) u.tiles[s.i].material = u.tiles[s.twin].material = RED; });
}
function syncFoldBar() {
  const u = P.g.userData, t = u.t;
  const bar = $('fold'); if (bar && document.activeElement !== bar) bar.value = Math.max(0, Math.min(500, t * 100));
  const n = u.manual ? u.steps.filter(s => s.ang >= HALF - .05).length : Math.floor(t + 1e-6);
  const step = $('foldStep'); if (step) step.textContent = `${n} / 5`;
  if ($('open')) { $('open').disabled = u.flat(); $('close').disabled = u.shut(); }
}
function setFold(t) {
  const u = P.g.userData, from = u.t; u.pose(t);
  let news = null;
  u.steps.forEach((s, k) => { if (from < k + 1 && t >= k + 1) { news = [s, true]; sfx.put(s.clash ? -1 : k * .7); } });
  for (let k = 4; k >= 0; k--) if (from > k && t <= k) { news = [u.steps[k], false]; sfx.take(); }
  if (news || from === t) paintFold();
  syncFoldBar();
  wake(200);
  if (news && !P.quiet) tell(...news, t);
  if (t === 5 && from < 5) P.full?.(); if (t === 0 && from > 0) P.flat?.();
}
function refreshManual(check, wasShut, wasFlat) {
  const u = P.g.userData; paintFold(); syncFoldBar(); wake(200);
  if (!check) return;
  if (u.shut() && !wasShut) { P.goal = 5; frameFold(); if (!P.quiet) P.full?.(); }
  else if (u.flat() && !wasFlat) { P.goal = 0; frameFold(); if (!P.quiet) P.flat?.(); }
  else if (wasShut && !u.shut()) { P.goal = Math.min(4, u.t); frameFold(); }
}
function animateAng(k, goal, done) {
  const u = P.g.userData, from = u.steps[k].ang, wasShut = u.shut(), wasFlat = u.flat();
  P.anim && tweens.delete(P.anim);
  if (Math.abs(goal - from) < 1e-4) { u.setAng(k, goal); refreshManual(true, wasShut, wasFlat); done?.(); return; }
  P.anim = tw(520 * Math.abs(goal - from) / HALF, t => {
    if (!P?.g?.userData.steps) return;
    u.setAng(k, from + (goal - from) * t); refreshManual(false);
  }, { e: k => k, done: () => {
    if (P?.g?.userData.steps) { u.setAng(k, goal); if (goal >= HALF - 1e-3) sfx.put(u.steps[k].clash ? -1 : k * .7); else if (goal <= 1e-3) sfx.take(); refreshManual(true, wasShut, wasFlat); }
    done?.();
  } });
}
function tell(s, shut, t) {
  const m = P.q.marks ? markSvg(P.q.marks[s.i]) + ' ' : '';
  if (s.clash) return say(shut ? 'Dur! Bu yüz dolu bir yere geldi. Kırmızı yüzler üst üste.' : 'Çakışan yüz yeniden açıldı.');
  if (shut) say(s.role === 'top' ? `${m}Kapak üste kapandı.` : `${m}${s.n}. duvar yerine oturdu.`);
  else say(s.role === 'top' ? `${m}Kapak açıldı.` : `${m}${s.n}. duvar açıldı.`);
  if (t > 0 && t < 5) $('msg').insertAdjacentHTML('beforeend', shut ? ' Sırada hangi yüz var?' : ' Nasıl açıldığına bak.');
}
// Bir adım: 1 kapatır, -1 açar. Arka arkaya basılırsa adımlar sıraya girer.
function foldBy(d) {
  if (!P?.g?.userData.steps) return;
  const u = P.g.userData;
  if (u.manual) {
    if (d > 0) { const k = u.steps.findIndex(s => s.ang < HALF - .02); if (k >= 0) animateAng(k, HALF); }
    else { let k = -1; for (let i = u.steps.length - 1; i >= 0; i--) if (u.steps[i].ang > .02) { k = i; break; } if (k >= 0) animateAng(k, 0); }
    return;
  }
  foldTo(Math.max(0, Math.min(5, (tweens.has(P.anim) ? P.goal : d > 0 ? Math.floor(u.t + 1e-6) : Math.ceil(u.t - 1e-6)) + d)));
}
function foldTo(goal, done) {
  const from = P.g.userData.t; P.anim && tweens.delete(P.anim); P.goal = goal; frameFold();
  if (from === goal) { done?.(); return; }
  P.anim = tw(1250 * Math.abs(goal - from), k => { if (P?.g?.userData.steps) setFold(k === 1 ? goal : from + (goal - from) * k); }, { e: k => k, done });
}
function foldBar() {
  if (!$('fold')) $('tools').innerHTML = `<div id="foldbox"><button id="open" data-fold="-1">Aç</button><label><span class="off">Katlama</span><input type="range" id="fold" min="0" max="500" value="0"></label><output id="foldStep">0 / 5</output><button id="close" data-fold="1">Katla</button></div>`;
  $('fold').oninput = e => { if (!P?.g || P.busy) return; P.anim && tweens.delete(P.anim); const t = +e.target.value / 100; const g = t >= 5 ? 5 : Math.min(4, t); if ((P.goal === 5) !== (g === 5)) { P.goal = g; frameFold(); } P.goal = g; setFold(t); };
  setFold(P.g.userData.t); measure(); frameFold();
}
const noBar = () => { $('tools').innerHTML = ''; requestAnimationFrame(() => mode === 'play' && P && measure()); };

function netSvg(cells) {
  const w = Math.max(...cells.map(c => c[0])) + 1, h = Math.max(...cells.map(c => c[1])) + 1, bw = Math.max(w, 5), bh = Math.max(h, 3.4);
  return `<svg viewBox="${-(bw - w) / 2 - .1} ${-(bh - h) / 2 - .1} ${bw + .2} ${bh + .2}" aria-hidden="true">${cells.map(([c, r]) => `<rect x="${c}" y="${r}" width="1" height="1" fill="#ff8f7a" stroke="#fff" stroke-width=".09" stroke-linejoin="round"/>`).join('')}</svg>`;
}
function wireCube() {
  const g = new T.Group(), m = new T.MeshBasicMaterial({ color: '#ffffff' }), t = .035;
  for (const s of [-1, 1]) for (const u of [-1, 1]) for (const [a, b, c, x, y, z] of [[1, t, t, 0, s / 2, u / 2], [t, 1, t, s / 2, 0, u / 2], [t, t, 1, s / 2, u / 2, 0]]) { const e = block(a, b, c, m, x, y + .52, z); e.castShadow = false; g.add(e); }
  g.scale.setScalar(1.3); return g;
}
const FLATVIEW = [3.35, 1.2, .1];
function netCards(nets, cls = '') { return `<div class="nets ${cls}">${nets.map((c, i) => `<button class="card" data-net="${i}" aria-pressed="false" aria-label="${i + 1}. şekil">${netSvg(c)}</button>`).join('')}</div>`; }
function startNet(q) {
  P.pick = -1; P.out = new Set(); desk.add(table(3.3)); P.ready = wireCube(); desk.add(P.ready); P.g = null;
  $('work').innerHTML = netCards(q.nets); $('tools').innerHTML = ''; $('go').textContent = 'Tahminim bu'; return FLATVIEW;
}
function showNet(i) {
  P.g?.removeFromParent(); P.anim && tweens.delete(P.anim); P.pick = i; P.goal = 0; P.phase = 'guess'; P.full = P.flat = null; P.quiet = false;
  P.g = P.q.t === 'lab' ? foldable(P.q.nets[i], k => markMat(P.q.marks[k])) : foldable(P.q.nets[i], (k, base) => base ? BASE : PAPER[k % 3]);
  desk.add(P.g); P.ready?.removeFromParent();
  document.querySelectorAll('[data-net]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.net === i));
  if (P.q.t === 'net') { noBar(); $('go').textContent = 'Tahminim bu'; if (!P.busy) say('Sarı kare taban. Gözünü kapat, öbür kareleri zihninde tek tek kaldır. Küp oluyor mu?'); }
  frameFold();
}
const outNet = i => { P.out.add(i); document.querySelector(`[data-net="${i}"]`)?.classList.add('out'); };
function checkNet() {
  if (P.pick < 0) return say('Önce bir şekil seç.');
  if (P.phase === 'fold') return foldBy(1);
  if (P.out.has(P.pick)) return say('Bu şekli denedin. Başka bir şekil seç.');
  const i = P.pick, ok = i === P.q.answer, good = L.folds(P.q.nets[i]);
  P.phase = 'fold'; $('go').textContent = 'Katla'; foldBar();
  say('Şimdi tahminini kontrol et. Bir yüzü tutup kendin katlayabilirsin. Katla ve Aç düğmeleri de duruyor.');
  P.full = () => {
    P.full = null;
    if (ok) { success(good ? 'Altı yüz de yerine oturdu, küp kapandı. Çevirip her yanına bak.' : 'Kırmızı yüzler üst üste geldi, küpün bir yanı açık kaldı.'); return; }
    outNet(i); P.phase = 'guess'; $('go').textContent = 'Tahminim bu';
    wrong(good ? 'Bu şekil küp oldu. Biz küp olmayanı arıyoruz. Başka bir şekil seç.' : 'Kırmızı yüzler üst üste, bir yan açık. Adım adım açıp nerede çakıştığına bak, sonra başka şekil seç.');
  };
}
function hintNet() {
  if (P.phase === 'fold') return say('Yüzü tutup katla veya aç. Katla ve Aç düğmeleri de aynı işi adım adım yapar. Alttaki çubuğu kaydırabilirsin.');
  if (P.hints === 1) return say('Bir kareyi taban yap, öbürlerini sırayla kaldır. İki kare aynı yere gelirse o şekilden küp olmaz.');
  const left = P.q.nets.map((_, i) => i).filter(i => i !== P.q.answer && !P.out.has(i));
  if (left.length < 2) return say('İki şekil kaldı. İkisini de zihninde adım adım katla, birini seç.');
  const i = L.pick(left), good = L.folds(P.q.nets[i]); P.busy = true; showNet(i); foldBar();
  say('İzle, bu şekli birlikte katlıyoruz.');
  foldTo(5, () => { P.busy = false; outNet(i); say(good ? 'Bu şekil küp oldu. Aradığımız bu değil, onu eledim.' : 'Kırmızı yüzler üst üste geldi. Bu şekli eledim.'); });
}
// --- Karşı yüz: sorulan yüz taban olur, karşısı en son kapak olur ---
function startOpposite(q) {
  P.pick = -1; P.goal = 0; P.out = new Set(); desk.add(table(3.3));
  P.g = foldable(q.net, i => markMat(q.marks[i]), q.marks.indexOf(q.ask)); desk.add(P.g);
  $('work').innerHTML = `<div class="marks">${q.choices.map(m => `<button class="card" data-mark="${m}" style="--c:var(--sun)" aria-pressed="false" aria-label="${MARKS[m].ad}">${markSvg(m)}</button>`).join('')}</div>`;
  $('tools').innerHTML = ''; $('go').textContent = 'Tahminim bu'; return FLATVIEW;
}
const outMark = m => { P.out.add(m); document.querySelector(`[data-mark="${m}"]`)?.classList.add('out'); };
function judgeOpposite() {
  const q = P.q, m = P.pick; P.full = null; P.phase = 'guess'; $('go').textContent = 'Tahminim bu';
  if (m === q.answer) return success(`${markSvg(q.ask)} tabanda, ${markSvg(m)} kapakta. Tam karşı karşıyalar.`);
  outMark(m); wrong(`${markSvg(m)} duvar oldu, tabandaki ${markSvg(q.ask)} ile yan yana. Karşı yüz, tabanın tam üstüne kapanan kapaktır.`);
}
function checkOpposite() {
  if (P.phase === 'fold') return foldBy(1);
  if (P.pick < 0) return say('Önce bir işaret seç.');
  if (P.out.has(P.pick)) return say('Bu işareti denedin. Başka birini seç.');
  if (P.g.userData.t === 5) return judgeOpposite();
  P.phase = 'fold'; $('go').textContent = 'Katla'; P.full = judgeOpposite; foldBar();
  say(`${markSvg(P.q.ask)} tabanda duruyor. Yüzleri tutup kaldır veya Katla düğmesine bas. Kapak hangisi olacak?`);
}
function hintOpposite() {
  const q = P.q;
  if (P.phase === 'fold') return say('Yüzü tutup kaldır veya Katla ile bir yüz aç. Kapağı görmek için küpü çevir.');
  if (P.hints === 1) return say(`${markSvg(q.ask)} taban olsun. Duvarları zihninde tek tek kaldır. En üste kapanan yüz, tabanın karşısıdır.`);
  if (P.hints === 2) return say('Düz bir sırada arada tek kare kalan iki yüz, küp kapanınca karşı karşıya gelir.');
  const left = q.choices.filter(m => m !== q.answer && !P.out.has(m));
  if (left.length < 2) return say('İki işaret kaldı. İkisini de zihninde kaldır: Hangisi kapak oluyor?');
  const m = L.pick(left); outMark(m); say(`${markSvg(m)} yüzü duvar oluyor, onu eledim.`);
}
// --- Atölye: soru yok, küpü açıp kapatarak öğrenme ---
function lab(then = -1) {
  veil(() => {
    screen('play'); clearDesk(); tweens.clear(); settle(); bits.visible = false; lvl = -1;
    P = { q: { t: 'lab', nets: LAB, marks: [0, 1, 2, 3, 4, 5] }, then, look: null, tries: 0, hints: 0 };
    $('lvName').textContent = 'Katlama Atölyesi'; $('lvStars').innerHTML = ''; $('hint').hidden = true;
    $('go').textContent = then >= 0 ? 'Sorulara geç' : 'Şehre dön'; $('tools').innerHTML = '';
    desk.add(table(3.3)); $('work').innerHTML = netCards(LAB, 'lab'); lookDesk(...FLATVIEW, true); labNet(0);
    say('Bu kapalı bir küp. Parmağınla çevir, altına da bak. Yüzü tutup açabilir veya Aç düğmesine basabilirsin.');
  });
}
// Küpün 11 açınımı, bildik artı şekli başta
const LAB = L.GOOD.map(c => Math.max(...c.map(p => p[0])) >= Math.max(...c.map(p => p[1])) ? c : c.map(([a, b]) => [b, a]));
LAB.unshift(...LAB.splice(LAB.findIndex(c => c.some(([a, b]) => c.filter(([x, y]) => Math.abs(x - a) + Math.abs(y - b) === 1).length === 4)), 1));
function labNet(i) {
  showNet(i); P.goal = 5; P.quiet = true; P.g.userData.pose(5); foldBar(); P.quiet = false; frameFold(); snapCam(); let opened = false;
  P.flat = () => { opened = true; say('Küp tamamen açıldı. Bu şekle açınım denir. Yüzleri tutup katlayabilir veya Katla düğmesine basabilirsin.'); };
  P.full = () => {
    const u = P.g.userData, lid = u.steps.find(s => s.role === 'top').i, m = k => markSvg(P.q.marks[k]);
    say(`Küp kapandı. Tabanda ${m(u.root)}, kapakta ${m(lid)} var, karşı karşıyalar. Çevir, altına da bak.`);
    if (opened) { sfx.yes(); award('cirak'); }
  };
}

const KIND = { build: [startBuild, checkBuild, hintBuild], count: [startCount, checkCount, hintCount], net: [startNet, checkNet, hintNet], opposite: [startOpposite, checkOpposite, hintOpposite] };

// ---------- Akış ----------
function veil(fn) { const v = $('veil'); v.classList.add('on'); setTimeout(() => { fn(); requestAnimationFrame(() => requestAnimationFrame(() => v.classList.remove('on'))); }, calm ? 0 : 230); }
function screen(m) {
  mode = m; $('home').hidden = m !== 'home'; $('play').hidden = m !== 'play'; $('done').hidden = m !== 'done';
  city.visible = m !== 'play'; desk.visible = m === 'play'; canvas.classList.remove('point');
}
const stars = (n, fresh = -1) => [0, 1, 2].map(i => use('yildiz', (i < n ? 'on' : '') + (i === fresh ? ' new' : ''))).join('');
function openLevel(i, step) {
  if (LV[i].mod === 'katla' && !save.b.cirak && step === undefined) return lab(i);
  lvl = i; const at = step ?? (save.s[i] === 3 ? 0 : save.s[i]);
  veil(() => { screen('play'); task(at); });
}
function task(at) {
  clearDesk(); tweens.clear(); settle(); bits.visible = false;
  const v = LV[lvl]; P = { at, q: L.make(v.is[at]), tries: 0, hints: 0, solved: false, look: null };
  $('lvName').textContent = v.ad; $('go').textContent = 'Kontrol et'; $('lvStars').innerHTML = stars(at); $('lvStars').setAttribute('aria-label', `${at} / 3 yıldız`);
  $('hint').hidden = false;
  say(plain[P.q.t](P.q));
  const view = KIND[P.q.t][0](P.q);
  lookDesk(...view, true); aim.az += .001;
  if (!calm) { orb.az = aim.az - .7; orb.d = aim.d * 1.15; }
}
function award(id) {
  if (save.b[id]) return; save.b[id] = 1; P && (P.won = [...(P.won || []), id]); freshBadges.push(id); store();
  const t = $('toast'); t.innerHTML = `${medal(BADGES[id])}<span>Yeni rozet: ${BADGES[id].ad}</span>`; t.classList.remove('gone');
  clearTimeout(award.t); award.t = setTimeout(() => t.classList.add('gone'), 3200);
}
let freshBadges = [];
const CHEER = ['Harika!', 'Tam isabet!', 'İşte bu!', 'Çok iyi!', 'Usta işi!'];
function success(extra) {
  P.solved = true; P.solvedAt = performance.now(); const at = P.at;
  save.s[lvl] = Math.max(save.s[lvl], at + 1); store();
  streak = P.tries || P.hints ? 0 : streak + 1;
  award('temel'); if (streak >= 3) award('goz'); if (P.tries >= 2) award('pes');
  for (const m of ['kur', 'say', 'katla']) if (LV.every((v, i) => v.mod !== m || save.s[i] === 3)) award(m);
  if (save.s.every(s => s === 3)) award('bas');
  $('lvStars').innerHTML = stars(at + 1, at); $('lvStars').setAttribute('aria-label', `${at + 1} / 3 yıldız`);
  say(`<b>${L.pick(CHEER)}</b> ${extra || ''}`);
  $('go').textContent = at < 2 ? 'Sonraki soru' : 'Binayı tamamla'; $('hint').hidden = true;
  if (P.ghost) P.ghost.visible = false; P.ring?.removeFromParent();
  sfx.yes(); confetti(); if (P.look) goView(P.look); $('go').focus({ preventScroll: true });
}
function wrong(html) {
  P.tries++; streak = 0; sfx.no(); say(html);
  if (P.g && !P.g.userData.steps) { const g = P.g; tw(380, k => { g.position.x = Math.sin(k * 18) * .07 * (1 - k); }, { e: k => k }); }
  if (P.tries === 2) { $('hint').animate?.([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], { duration: 500, iterations: calm ? 0 : 3 }); }
}
function forward() {
  if (P.at < 2) { const at = P.at + 1; return veil(() => task(at)); }
  const i = lvl; veil(() => finish(i));
}
function finish(i) {
  clearDesk(); tweens.clear(); settle(); P = null; screen('done');
  const old = shown[i]; refreshCityQuiet(i, old);
  $('doneName').textContent = `${LV[i].ad} tamam!`; $('doneFact').textContent = LV[i].bilgi; $('doneStars').innerHTML = stars(3);
  $('newBadges').innerHTML = freshBadges.map(b => `<div>${medal(BADGES[b])}<span>${BADGES[b].ad}</span></div>`).join(''); freshBadges = [];
  $('doneNext').textContent = nextLevel() < 0 ? 'Karışık soru' : 'Sıradaki bina';
  const l = lots[i], t = B[i].top * U, r = 1.7; zoom = 1;
  Object.assign(aim, { az: .5, el: .42, x: l.x, y: t * .45, z: l.z });
  fitPts = [[l.x - r, 0, l.z + r], [l.x + r, 0, l.z + r], [l.x - r, 0, l.z - r], [l.x + r, 0, l.z - r], [l.x, t + .5, l.z]];
  measure(); snapCam(); orb.d *= 1.25; orb.az -= .5;
  grow(i, true, () => { sfx.win(); confetti(l.x, t + .3, l.z, .45); }); $('doneNext').focus({ preventScroll: true });
}
function refreshCityQuiet(i, old) { // biten binayı en son büyütmek için önce eski haline alır
  refreshCity(false); if (old >= B[i].vox.length) old = Math.round(B[i].vox.length * .68);
  for (let j = old; j < shown[i]; j++) vox.setMatrixAt(lots[i].from + j, HIDE);
  shown[i] = old; vox.instanceMatrix.needsUpdate = true;
}
function goHome() { veil(() => { tweens.clear(); clearDesk(); settle(); P = null; lvl = -1; screen('home'); refreshCity(true); lookHome(true); movePins(); }); }
const playNext = () => { const n = nextLevel(); openLevel(n >= 0 ? n : L.rnd(0, N - 1), n >= 0 ? undefined : 0); };

// Konfeti
const bits = new T.InstancedMesh(UNIT, new T.MeshLambertMaterial({ color: 0xffffff }), 110); bits.frustumCulled = false; bits.visible = false; scene.add(bits);
const fly = Array.from({ length: 110 }, (_, i) => { bits.setColorAt(i, new T.Color([C.coral, C.yellow, C.teal, C.violet, C.pink, '#ffffff'][i % 6])); return { p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler() }; });
function confetti(x = 0, y = 2, z = 0, s = 1) {
  if (calm) return;
  fly.forEach(f => { f.p.set(x, y, z); const a = Math.random() * 7, h = 1 + Math.random() * 3.2; f.v.set(Math.cos(a) * h, 4 + Math.random() * 5, Math.sin(a) * h).multiplyScalar(s); f.r.set(a, a * 2, 0); });
  bits.visible = true; let last = 0;
  tw(2300, k => {
    const dt = (k - last) * 2.3; last = k;
    fly.forEach((f, i) => { f.v.y -= 9 * s * dt; f.p.addScaledVector(f.v, dt); f.r.x += dt * 7; f.r.z += dt * 5; const e = .13 * s * Math.min(1, (1 - k) * 4); bits.setMatrixAt(i, m4.compose(f.p, new T.Quaternion().setFromEuler(f.r), scl.set(e, e, e))); });
    bits.instanceMatrix.needsUpdate = true;
  }, { e: k => k, done: () => { bits.visible = false; } });
}

// ---------- Döngü ----------
let clock = 0, last = 0;
function ambient(dt) {
  clock += dt / 1000; const { w, d } = city.userData;
  const a = clock * .09 + 1.1, rx = w / 2 + 2.6, rz = d / 2 + 2.3;
  boat.position.set(Math.cos(a) * rx, -.5 + Math.sin(clock * 1.7) * .04, Math.sin(a) * rz); boat.rotation.set(Math.sin(clock * 1.3) * .04, -Math.atan2(Math.cos(a) * rz, -Math.sin(a) * rx), 0);
  clouds.forEach((c, i) => { c.position.x = c.userData.x + Math.sin(clock * .12 + i * 2) * 1.1; });
  cars.forEach(c => { const u = c.userData, t = ((clock * .055 * u.s + u.p) % 1 + 1) % 1, p = (t - .5) * u.len; if (u.x === undefined) { c.position.set(p, .02, u.z + .15 * u.s); c.rotation.y = u.s > 0 ? 0 : Math.PI; } else { c.position.set(u.x + .15 * u.s, .02, p); c.rotation.y = u.s > 0 ? -Math.PI / 2 : Math.PI / 2; } });
  crane.userData.arm.rotation.y = -.5 + Math.sin(clock * .5) * .75;
  usta3.position.y = .08 + Math.abs(Math.sin(clock * 3)) * .16; foam.scale.setScalar(1 + Math.sin(clock * 1.1) * .008);
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(50, now - last || 16); last = now;
  for (const t of [...tweens]) { t.t += dt; if (t.t < 0) { dirty = Math.max(dirty, 60); continue; } const k = Math.min(1, t.t / t.ms); t.fn(t.e(k)); if (k === 1) { tweens.delete(t); t.done?.(); } wake(80); }
  const g = calm ? 1 : 1 - Math.exp(-dt / 150); let far = 0;
  for (const k in orb) { const d = aim[k] - orb[k]; far = Math.max(far, Math.abs(d)); orb[k] += d * g; }
  const moving = far > .0015;
  if (city.visible && !calm) { ambient(dt); wake(60); }
  if (!moving && dirty <= 0) return;
  dirty -= dt; placeCam();
  if (mode === 'home') movePins();
  renderer.render(scene, cam);
}

// ---------- Girdiler ----------
const touch = new Map(); let moved = 0, gap = 0, foldDrag = null, hoverK = -1;
const canManualFold = () => !!(P?.g?.userData?.steps && !P.busy && $('fold'));
function tileHit(px, py) {
  if (!P?.g?.userData?.tiles) return null;
  placeCam();
  ndc.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(ndc, cam);
  return ray.intersectObjects(P.g.userData.tiles.filter(Boolean), false)[0] || null;
}
function hingeFrame(s) {
  const parent = s.node.parent; parent.updateMatrixWorld(true);
  const hinge = s.node.getWorldPosition(new T.Vector3());
  return {
    hinge,
    attach: new T.Vector3(s.a, 0, s.b).transformDirection(parent.matrixWorld).normalize(),
    up: new T.Vector3(0, 1, 0).transformDirection(parent.matrixWorld).normalize(),
    axis: new T.Vector3(-s.b, 0, s.a).transformDirection(parent.matrixWorld).normalize(),
  };
}
function ptrAngle(px, py, frame, planePoint) {
  placeCam();
  ndc.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(ndc, cam);
  const look = cam.getWorldDirection(new T.Vector3());
  if (Math.abs(look.dot(frame.axis)) < .16) return null;
  const plane = new T.Plane().setFromNormalAndCoplanarPoint(frame.axis, planePoint);
  if (!ray.ray.intersectPlane(plane, hitP)) return null;
  const v = hitP.clone().sub(frame.hinge);
  return Math.atan2(v.dot(frame.up), v.dot(frame.attach));
}
const wrapDelta = d => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
function toScreen(v) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H }; }
function setHoverFold(k) {
  const u = P?.g?.userData; if (!u?.steps) { hoverK = -1; canvas.classList.remove('fold'); return; }
  if (hoverK === k) return;
  u.steps.forEach(s => { s.hinge.material.opacity = 0; u.tiles[s.i].scale.setScalar(1); });
  hoverK = k;
  if (k >= 0) { u.steps[k].hinge.material.opacity = .88; u.tiles[u.steps[k].i].scale.setScalar(1.035); }
  canvas.classList.toggle('fold', k >= 0); wake(80);
}
function hoverFold(px, py) {
  if (!canManualFold() || foldDrag) { if (!foldDrag) setHoverFold(-1); return; }
  const hit = tileHit(px, py), i = hit?.object.userData.i, u = P.g.userData;
  setHoverFold(i !== undefined && i !== u.root ? u.stepOf(i) : -1);
}
function beginFold(px, py) {
  if (!canManualFold()) return false;
  const hit = tileHit(px, py); if (!hit) return false;
  const u = P.g.userData, i = hit.object.userData.i;
  if (i === u.root) return false;
  const k = u.stepOf(i); if (k < 0) return false;
  P.anim && tweens.delete(P.anim);
  const s = u.steps[k], frame = hingeFrame(s), grab = hit.point.clone();
  foldDrag = { k, startAng: s.ang, startPtr: ptrAngle(px, py, frame, grab), frame, grab, px, py, wasShut: u.shut(), wasFlat: u.flat() };
  canvas.classList.add('folding', 'drag'); setHoverFold(k); return true;
}
function moveFold(px, py) {
  if (!foldDrag || !P?.g?.userData.steps) return;
  const u = P.g.userData, s = u.steps[foldDrag.k];
  let ang = foldDrag.startAng;
  const now = foldDrag.startPtr == null ? null : ptrAngle(px, py, foldDrag.frame, foldDrag.grab);
  if (now != null) ang = foldDrag.startAng + wrapDelta(now - foldDrag.startPtr);
  else {
    const cur = s.ang, c0 = toScreen(u.tiles[s.i].getWorldPosition(new T.Vector3()));
    u.setAng(foldDrag.k, Math.max(0, Math.min(HALF, cur + .1)));
    const c1 = toScreen(u.tiles[s.i].getWorldPosition(new T.Vector3()));
    u.setAng(foldDrag.k, cur);
    const fx = c1.x - c0.x, fy = c1.y - c0.y, fl = Math.hypot(fx, fy);
    ang = fl > 4 ? foldDrag.startAng + ((px - foldDrag.px) * fx + (py - foldDrag.py) * fy) / fl * .1 / Math.max(fl, 18) * 18 : foldDrag.startAng + (foldDrag.py - py) * .012;
  }
  u.setAng(foldDrag.k, ang); refreshManual(false);
}
function endFold() {
  if (!foldDrag) return;
  const d = foldDrag; foldDrag = null; canvas.classList.remove('folding', 'drag');
  if (!P?.g?.userData.steps) return;
  const a = P.g.userData.steps[d.k].ang, snap = snapAng(a);
  if (Math.abs(snap - a) > 1e-4) animateAng(d.k, snap);
  else refreshManual(true, d.wasShut, d.wasFlat);
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture?.(e.pointerId); touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (touch.size === 1) { moved = 0; beginFold(e.clientX, e.clientY); }
  else { moved = 99; gap = 0; if (foldDrag) endFold(); }
});
canvas.addEventListener('pointermove', e => {
  const p = touch.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse' && mode === 'play') { hover(e.clientX, e.clientY); hoverFold(e.clientX, e.clientY); } return; }
  const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); touch.set(e.pointerId, [e.clientX, e.clientY]);
  if (foldDrag && touch.size === 1) { moveFold(e.clientX, e.clientY); return; }
  if (moved < 9) return;
  if (touch.size === 2) { const [a, b] = [...touch.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) { zoomBy(gap / d); } gap = d; return; }
  canvas.classList.add('drag'); if (P?.ghost) P.ghost.visible = false; spin(-dx * .0085, dy * .007);
});
const drop = e => { const had = touch.delete(e.pointerId); gap = 0; canvas.classList.remove('drag'); return had; };
canvas.addEventListener('pointerup', e => {
  if (foldDrag) { const tap = moved < 9; endFold(); drop(e); if (tap) hoverFold(e.clientX, e.clientY); return; }
  if (drop(e) && moved < 9 && P?.q.t === 'build' && !P.solved) tapBuild(e.clientX, e.clientY, e.button === 2);
});
canvas.addEventListener('pointercancel', e => { if (foldDrag) endFold(); drop(e); });
canvas.addEventListener('pointerleave', () => { if (P?.ghost?.visible) { P.ghost.visible = false; wake(60); } if (!foldDrag) setHoverFold(-1); });
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * .0022)); }, { passive: false });
function zoomBy(f) { const z = Math.max(.55, Math.min(1.5, zoom * f)); aim.d *= z / zoom; zoom = z; wake(); }
function spin(a, b = 0) {
  if (P?.look) { P.look = null; document.querySelectorAll('[data-view]').forEach(x => x.setAttribute('aria-pressed', false)); if (aim.el > 1.3) aim.el = 1.2; }
  const u = P?.g?.userData;
  if (b && u?.steps && u.t === 5) { u.tilt.premultiply(nudge.setFromAxisAngle(axis.set(Math.cos(orb.az), 0, -Math.sin(orb.az)), b * 1.4)); u.pose(5); b = 0; }
  aim.az += a; aim.el = Math.max(mode === 'play' ? .05 : .3, Math.min(mode === 'play' ? 1.45 : 1.25, aim.el + b)); wake(600);
}
$('turnL').onclick = () => { sfx.tap(); spin(-Math.PI / 4); };
$('turnR').onclick = () => { sfx.tap(); spin(Math.PI / 4); };
$('pins').onclick = e => {
  const b = e.target.closest('.pin'); if (!b) return; const i = +b.dataset.i;
  if (isOpen(i)) { sfx.tap(); return openLevel(i); }
  sfx.no(); const t = $('toast'); t.innerHTML = `${use('kilit')}<span>Önce ${LV[nextLevel()].ad} binasını bitir</span>`; t.classList.remove('gone'); clearTimeout(award.t); award.t = setTimeout(() => t.classList.add('gone'), 2200);
};
$('labOpen').onclick = () => { sfx.tap(); lab(); };
$('start').onclick = () => { sfx.tap(); playNext(); };
$('back').onclick = () => { sfx.tap(); goHome(); };
$('doneCity').onclick = () => { sfx.tap(); goHome(); };
$('doneNext').onclick = () => { sfx.tap(); playNext(); };
$('go').onclick = () => { if (!P || P.busy) return; if (P.q.t === 'lab') { sfx.tap(); return P.then >= 0 ? openLevel(P.then, save.s[P.then] % 3) : goHome(); } if (P.solved) { if (performance.now() - P.solvedAt < 700) return; sfx.tap(); return forward(); } KIND[P.q.t][1](); requestAnimationFrame(() => mode === 'play' && measure()); };
$('hint').onclick = () => { if (!P || P.solved || P.busy) return; if (P.phase !== 'fold') P.hints++; sfx.tap(); KIND[P.q.t][2](); requestAnimationFrame(() => mode === 'play' && measure()); };
$('work').onclick = e => {
  const b = e.target.closest('button'); if (!b || !P) return; const d = b.dataset;
  if (d.view) { sfx.tap(); goView(d.view); }
  else if (d.key) key(d.key);
  else if (d.net && !P.solved && !P.busy) { sfx.tap(); if (P.q.t === 'lab') { labNet(+d.net); say('Yeni bir küp. Yüzü tutarak veya Aç düğmesiyle bu kez başka bir şekle aç.'); } else showNet(+d.net); }
  else if (d.mark && !P.solved && !P.busy && P.phase !== 'fold') { sfx.tap(); P.pick = +d.mark; document.querySelectorAll('[data-mark]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
};
$('tools').onclick = e => {
  const b = e.target.closest('button'); if (b?.dataset.fold && !P?.busy) return foldBy(+b.dataset.fold);
  if (!b || P?.q.t !== 'build' || P.solved) return;
  if (b.dataset.tool) { P.tool = b.dataset.tool; sfx.tap(); document.querySelectorAll('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (b.dataset.act === 'undo') { const s = P.log.pop(); if (s) change(s[0], s[1], !s[2], false); }
  else if (b.dataset.act === 'clear') { for (let x = 0; x < P.q.n; x++) for (let z = 0; z < P.q.n; z++) while (P.h[x][z]) change(x, z, false); }
};
addEventListener('keydown', e => {
  if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey || e.target.id === 'fold') return;
  const turnBy = { ArrowLeft: [-.4, 0], ArrowRight: [.4, 0], ArrowUp: [0, .25], ArrowDown: [0, -.25] }[e.key];
  if (turnBy) { e.preventDefault(); spin(...turnBy); }
  else if (/^\d$/.test(e.key)) key(e.key);
  else if (e.key === 'Backspace') key('del');
  else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') $('go').click();
});
const showMute = () => document.querySelectorAll('.mute').forEach(b => { b.innerHTML = use(mute ? 'sessiz' : 'ses'); b.setAttribute('aria-label', mute ? 'Sesi aç' : 'Sesi kapat'); });
document.querySelectorAll('.mute').forEach(b => { b.onclick = () => { mute = !mute; showMute(); sfx.tap(); try { localStorage.setItem(KEY + '-ses', mute ? '0' : '1'); } catch { /* yok */ } }; });
$('openBadges').onclick = () => {
  sfx.tap(); $('reset').textContent = 'Baştan başla'; $('reset').dataset.sure = '';
  $('badgeList').innerHTML = Object.entries(BADGES).map(([k, b]) => `<li class="${save.b[k] ? '' : 'no'}">${medal(b)}<b>${b.ad}</b>${save.b[k] ? 'Kazandın!' : b.nasil}</li>`).join('');
  $('badges').showModal();
};
$('closeBadges').onclick = () => $('badges').close();
$('badges').onclick = e => { if (e.target === $('badges')) $('badges').close(); };
$('reset').onclick = e => {
  if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = 'Her şey silinsin mi? Evet, sil'; return; }
  save = { ...fresh(), r: Date.now() }; streak = 0; store(); $('badges').close(); refreshCity(false);
};

function resize() {
  W = innerWidth; H = innerHeight; if (!W || !H) return;
  renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  const want = W / H < .95 ? 3 : 4;
  if (want !== cols) { cols = want; makeCity(); refreshCity(false); if (mode === 'done') return goHome(); }
  if (mode === 'home') lookHome(true); else measure();
}
let sizing; addEventListener('resize', () => { cancelAnimationFrame(sizing); sizing = requestAnimationFrame(resize); });

function boot(data) {
  showMute(); resize(); ambient(0); snapCam(); requestAnimationFrame(frame); $('load').remove(); connect();
  if (data?.lvl >= 0 && data.lvl < N && isOpen(data.lvl)) openLevel(data.lvl, data.at);
  document.fonts?.ready.then(() => { if (mode === 'home') lookHome(false); });
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ lvl: mode === 'play' ? lvl : -1, at: P?.at >= 0 ? Math.min(2, P.at + (P.solved ? 1 : 0)) : 0 }));
let booted = false; const go = d => { if (!booted) { booted = true; boot(d); } };
if (hot?.ready) { hot.ready(go); setTimeout(go, 1500); } else go(hot?.data);

// Deneme için: ?test ile açılınca sorunun cevabı okunabilir.
if (location.search === '?test') window.__kup = { get P() { return P; }, get save() { return save; }, get mode() { return mode; }, get aim() { return aim; }, change: (x, z, up) => change(x, z, up), openLevel, lab, foldTo, foldable, snapAng, tweens, renderer, cam, tileHit, canManualFold };
}
