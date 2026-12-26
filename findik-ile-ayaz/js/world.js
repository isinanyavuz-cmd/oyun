/* Dünya: Akköy ve çevresindeki dört diyar. Zemin, göl, evler, on iki sokak feneri, ağaçlar, izler ve savrulan kar.
   Diyarların yapıları diyar.js dosyasındadır; burada yalnız arazi, yollar ve ağaçlar var. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, W = (K.dunya = {});
  const S3 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const rnd = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20261231);

  /* ---- Yerleşim ---- */
  W.EV = {
    fin: { x: -4, z: 27, ad: 'Fındık’ın evi', gir: 'Eve gir' },
    saat: { x: -16.5, z: 11, ad: 'Saatçinin evi', gir: 'Saatçiye gir', parca: 'sapka' },
    firin: { x: 17.5, z: 14, ad: 'Fırın', gir: 'Fırına gir', parca: 'havuc' },
    bos: { x: -19.5, z: -9, ad: 'Boş ev', gir: 'Boş eve gir', parca: 'komur' },
    kedi: { x: 19, z: -6.5, ad: 'Kedili ev', gir: 'Kedili eve gir', parca: 'atki' },
    buz: { x: 0, z: -33.5, ad: 'Buz ev', gir: 'Buz eve gir', parca: 'kor' }
  };
  W.AYAZ = { x: 1.6, z: 7 };
  W.KULE = { x: -2.8, z: 3.2 };
  W.TOP0 = { x: 12.6, z: 6.6 };
  W.GOL = { x: 0, z: -14.5, rx: 11.5, rz: 6.6 };
  W.FENER = [[-1.2, 22.6], [1.2, 14.8], [-7.4, 9.6], [-12.4, 15.6], [8.8, 12.2], [13.6, 18.4], [-12.6, 1.4], [-15.6, -4.6], [11.6, 1.8], [14.6, -2.2], [-8.6, -21.6], [3.6, -26.8]];
  W.SINIR = { x0: -28, x1: 28, z0: -40.5, z1: 35 };

  /* ---- Diyarlar: batıda orman, doğuda dağ, kuzeyde donmuş deniz, güneyde kale ---- */
  W.DIS = { x0: -118, x1: 120, z0: -134, z1: 100 }; // yollar açılınca dünyanın yeni sınırı
  W.DENIZ = { x: 0, z: -98, rx: 56, rz: 27 };
  W.DAG = { x: 84, z: 0, R: 34, r0: 5, H: 17, F: 4.5 * Math.PI };
  W.YER2 = { // yarıçap: çevresindeki düzlük
    kamp: { x: -72, z: -4, r: 4, b: 'orman', ad: 'Kamp ateşi' }, baykus: { x: -88, z: 13, r: 3, b: 'orman', ad: 'Baykuş kütüğü' }, ulucam: { x: -100, z: -2, r: 6, b: 'orman', ad: 'Ulu Çam' },
    teleferik: { x: 45, z: 7, r: 10, b: 'tepe', ad: 'Teleferik' }, zirve: { x: 84, z: 0, r: 0, b: 'tepe', ad: 'Zirve' }, degirmen: { x: 54, z: 42, r: 5, b: 'tepe', ad: 'Yel değirmeni' }, kaplica: { x: 96, z: 47, r: 6, b: 'tepe', ad: 'Sıcak kaplıca' },
    iglu: { x: -6, z: -87, r: 0, b: 'deniz', ad: 'Paytaklar' }, gemi: { x: -36, z: -100, r: 0, b: 'deniz', ad: 'Donmuş gemi' }, dfener: { x: 40, z: -92, r: 0, b: 'deniz', ad: 'Deniz feneri' }, magara: { x: 8, z: -128, r: 5, b: 'deniz', ad: 'Buz mağarası' },
    kale: { x: 6, z: 61, r: 9, b: 'kale', ad: 'Kartopu Kalesi' }, heykel: { x: -38, z: 74, r: 7, b: 'kale', ad: 'Heykel bahçesi' }, dilek: { x: 40, z: 74, r: 5, b: 'kale', ad: 'Dilek ağacı' }
  };
  W.ARENA = { x: 6, z: 73, r: 9.5 };
  W.CALI = [[-64, 17], [-60, -22], [-84, -21], [-86, 28]]; // tilkinin saklandığı çalılar
  W.ADA = [[-6, -87, 9, 1.3], [40, -92, 8, 1.8], [-14, -110, 5, .9], [22, -80, 4.5, .8]];
  W.bolge = (x, z) => { const q = [[-x - 38, 'orman'], [x - 38, 'tepe'], [-z - 48, 'deniz'], [z - 42, 'kale']].sort((a, b) => b[0] - a[0])[0]; return q[0] > 0 ? q[1] : 'koy'; };
  const GECIT = [[[-13, 2], [-28, 1], [-54, 2]], [[14, 3], [26, 4], [47, 3]], [[13, -8], [15, -22], [15, -38], [6, -60], [0, -76]], [[1, 24], [4, 34], [-2, 46], [-12, 56], [-12, 70], [6, 74]]];
  const IC = [[[-54, 2], [-64, 17]], [[-64, 17], [-72, -4]], [[-72, -4], [-60, -22]], [[-60, -22], [-84, -21]], [[-84, -21], [-78, 6]], [[-78, 6], [-86, 28]], [[-86, 28], [-97, 4]], [[47, 3], [48, 24]], [[48, 24], [54, 45]], [[54, 45], [96, 51]], [[-12, 70], [-38, 78]], [[12, 78], [40, 78]], [[0, -120], [8, -124]]];
  const egri = (P, x, z) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  W.GECIT = GECIT;

  /* Dağ: koni ve çevresinden dolanarak inen pist. f: pistte 0 (zirve) … F (varış) açısı */
  const DG = W.DAG, dagR = f => DG.r0 + (DG.R - DG.r0) * f / DG.F;
  const pistYer = f => { const a = Math.PI - (DG.F - f), r = dagR(f); return [DG.x + Math.cos(a) * r, DG.z + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; };
  W.pist = { tablo: [[0, 0]], boy: 0 };
  for (let i = 1, o = pistYer(0); i <= 600; i++) { const f = DG.F * i / 600, n = pistYer(f); W.pist.boy += Math.hypot(n[0] - o[0], n[1] - o[1]); W.pist.tablo.push([W.pist.boy, f]); o = n; }
  W.pist.yer = (s, u) => { // s: zirveden metre, u: pist ortasından dışarı
    const L = W.pist.tablo; let a = 0, b = L.length - 1; s = Math.max(0, Math.min(W.pist.boy, s)); while (b - a > 1) { const m = a + b >> 1; L[m][0] <= s ? (a = m) : (b = m); }
    const f = L[a][1] + (L[b][1] - L[a][1]) * (s - L[a][0]) / (L[b][0] - L[a][0] || 1), q = pistYer(f), n = pistYer(f + .01), m = pistYer(f - .01), dx = n[0] - m[0], dz = n[1] - m[1], l = Math.hypot(dx, dz);
    return { x: q[0] + q[2] * u, z: q[1] + q[3] * u, dx: dx / l, dz: dz / l };
  };
  const TAU = Math.PI * 2;
  function dag(x, z) { // [yükseklik, düz araziyi bastırma payı, piste uzaklık]
    const dx = x - DG.x, dz = z - DG.z, r = Math.hypot(dx, dz); if (r > DG.R + 5) return null;
    const koni = DG.H * Math.max(0, Math.min(1, 1 - (r - DG.r0) / (DG.R - DG.r0))); let f0 = (Math.atan2(dz, dx) - Math.PI + DG.F) % TAU; if (f0 < 0) f0 += TAU; let en = 1e9, f = 0;
    for (; f0 <= DG.F; f0 += TAU) { const d = Math.abs(r - dagR(f0)); if (d < en) { en = d; f = f0; } }
    const t = (1 - S3(3.1, 5.4, en)) * S3(0, .5, f) * (1 - S3(DG.F - .25, DG.F, f)); return [koni + (DG.H * (1 - f / DG.F) - koni) * t, 1 - S3(DG.R - 5, DG.R + 5, r), en];
  }

  /* ---- Yükseklik ---- */
  const DUZ = [[W.AYAZ.x - 1, W.AYAZ.z - 1, 7.5], ...Object.values(W.EV).map(e => [e.x, e.z + .8, 5]), [0, -14.5, 13]];
  const h0 = (x, z) => {
    let y = .55 * Math.sin(x * .16 + 1) * Math.cos(z * .13) + .4 * Math.sin(x * .09 - z * .19 + 2) + .5;
    y += .16 * Math.sin(x * .7 + z * .3) * Math.sin(z * .55 - x * .2);
    let m = 1; for (const [a, b, r] of DUZ) m *= S3(r * .72, r * 1.6, Math.hypot(x - a, z - b));
    y *= m;
    y += 3.6 * (1 - S3(4.6, 13, Math.hypot(x - W.EV.buz.x, (z - W.EV.buz.z - .8))));
    const gx = (x - W.GOL.x) / W.GOL.rx, gz = (z - W.GOL.z) / W.GOL.rz, gd = Math.hypot(gx, gz);
    y = y * S3(.86, 1.2, gd) - .3 * (1 - S3(.92, 1.1, gd));
    // köyü saran tepeler; dört geçitte alçalır, ötesinde yeniden düzleşir
    const e = Math.max(Math.abs(x) / 31, z > 0 ? z / 38 : -z / 44); let sirt = 5.5 * S3(.86, 1.5, e) + .9 * S3(.8, .98, e);
    if (sirt > 0) { let g = 1e9; for (const P of GECIT) g = Math.min(g, egri(P, x, z)); sirt *= S3(2.2, 7, g) * (1 - S3(1.25, 1.75, e)); }
    const D = dag(x, z); if (D) { sirt *= 1 - D[1]; y *= 1 - D[1]; } y += sirt; if (e < .8) return y;
    y += 8 * S3(.9, 1.1, Math.max(Math.abs(x) / 124, z > 0 ? z / 104 : -z / 142));
    if (D) y += D[0];
    for (const k in W.YER2) { const q = W.YER2[k]; if (q.r) y *= S3(q.r * .8, q.r * 1.7, Math.hypot(x - q.x, z - q.z)); } y *= S3(W.ARENA.r * .9, W.ARENA.r * 1.5, Math.hypot(x - W.ARENA.x, z - W.ARENA.z));
    const dd = Math.hypot((x - W.DENIZ.x) / W.DENIZ.rx, (z - W.DENIZ.z) / W.DENIZ.rz) + .04 * Math.sin(Math.atan2(z - W.DENIZ.z, x - W.DENIZ.x) * 9);
    if (dd < 1.2) { y = y * S3(.92, 1.18, dd) - .5 * (1 - S3(.92, 1.08, dd)); for (const [a, b, r, h] of W.ADA) y += (h + .5) * (1 - S3(r * .45, r, Math.hypot(x - a, z - b))); }
    return y;
  };
  W.h = h0;
  const deniz = (x, z) => Math.hypot((x - W.DENIZ.x) / W.DENIZ.rx, (z - W.DENIZ.z) / W.DENIZ.rz) < 1.12 && h0(x, z) < 0;
  W.buzda = (x, z) => z < -60 ? deniz(x, z) : Math.hypot((x - W.GOL.x) / W.GOL.rx, (z - W.GOL.z) / W.GOL.rz) < .985;

  W.kur = function () {
    const s = (W.scene = new T.Scene()); s.background = new T.Color('#ffffff');
    W.engel = []; W.guncel = []; W.isik = []; W.ev = {}; W.fener = [];
    const kutu = (W.kutu = (x, z, w, d) => W.engel[W.engel.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 }) - 1]);
    const daire = (W.daire = (x, z, r) => W.engel[W.engel.push({ x, z, r }) - 1]);
    const nn = new T.Vector3();
    const koy = (W.koy = (m, x, z, ry, dy) => { m.position.set(x, h0(x, z) + (dy || 0), z); if (ry) m.rotation.y = ry; s.add(m); return m; });

    /* zemin */
    /* zemin karolara bölünür ki görünmeyen yer çizilmesin; normaller ortak ızgaradan gelir, ek yeri belli olmaz */
    const Q = .75, KN = 40, X0 = -135, Z0 = -150, NX = 9, NZ = 9, gw = NX * KN + 3, H = new Float32Array(gw * (NZ * KN + 3)), hh = (i, j) => H[(j + 1) * gw + i + 1];
    for (let j = -1; j <= NZ * KN + 1; j++) for (let i = -1; i <= NX * KN + 1; i++) H[(j + 1) * gw + i + 1] = h0(X0 + i * Q, Z0 + j * Q);
    W.uzak = []; // uzaktayken gizlenen parçalar: [nesne, x, z, yarıçap]
    for (let a = 0; a < NX; a++) for (let b = 0; b < NZ; b++) {
      const gg = new T.PlaneGeometry(KN * Q, KN * Q, KN, KN), p = gg.attributes.position, n = gg.attributes.normal; gg.deleteAttribute('uv');
      for (let j = 0, k = 0; j <= KN; j++) for (let i = 0; i <= KN; i++, k++) { const u = a * KN + i, w = b * KN + j; p.setXYZ(k, X0 + u * Q, hh(u, w), Z0 + w * Q); nn.set(hh(u - 1, w) - hh(u + 1, w), 2 * Q, hh(u, w - 1) - hh(u, w + 1)).normalize(); n.setXYZ(k, nn.x, nn.y, nn.z); }
      K.paint(gg, 'kar'); gg.computeBoundingSphere(); const m = new T.Mesh(gg, K.M.ground); m.receiveShadow = true; s.add(m); W.uzak.push([m, X0 + (a + .5) * KN * Q, Z0 + (b + .5) * KN * Q, 22]);
    }

    /* göl: buz levhası ve çizikleri */
    const gl = new K.Vox(), q = .25, rx = W.GOL.rx / q, rz = W.GOL.rz / q;
    for (let x = -Math.ceil(rx); x < rx; x++) for (let z = -Math.ceil(rz); z < rz; z++) {
      const u = (x + .5) / rx, w = (z + .5) / rz, r = Math.hypot(u, w) + .03 * Math.sin(Math.atan2(w, u) * 7);
      if (r > 1) continue; const a = (x * 2 + z * 5 + 400), str = ((x + z * 3 + 900) % 41 === 0 || (x * 2 - z + 900) % 57 === 0) && Math.sin(x * .3 + z * .2) > .1;
      gl.set(x, 0, z, r > .955 ? 'buz2' : str ? 'kar' : (Math.sin(a * .05) + Math.sin(x * .21) * Math.cos(z * .17) > .9 ? 'kar2' : 'buz'));
    }
    const golm = K.mesh(gl, q, { cast: false, ground: 0 }); golm.position.set(W.GOL.x, -.25, W.GOL.z); s.add(golm);

    /* donmuş deniz */
    const dn = new K.Vox(), DE = W.DENIZ, ax = DE.rx * 1.14, az = DE.rz * 1.14;
    for (let x = -Math.ceil(ax); x < ax; x++) for (let z = -Math.ceil(az); z < az; z++) {
      if (Math.hypot((x + .5) / ax, (z + .5) / az) > 1 || h0(DE.x + x + .5, DE.z + z + .5) > .6) continue;
      const c = Math.sin(x * .31 + Math.sin(z * .4) * 2) * Math.cos(z * .27 - x * .08), y = Math.abs(Math.sin(x * .11 + z * .23 + Math.sin(x * .3) * .8)); dn.set(x, 0, z, y < .06 ? 'buz2' : c > .72 ? 'kar2' : c < -.8 ? 'buz2' : 'buz');
    }
    const dm = K.mesh(dn, 1, { cast: false, ground: 0 }); dm.position.set(DE.x, -1, DE.z); s.add(dm);

    /* evler */
    for (const k in W.EV) {
      const e = W.EV[k], m = M.evler[k](), y = h0(e.x, e.z + .5); m.position.set(e.x, y, e.z); s.add(m);
      const u = m.userData; kutu(e.x, e.z, u.w, u.d);
      W.ev[k] = { m, x: e.x, z: e.z, y, kapi: new T.Vector3(e.x, y, e.z + u.front + .35), top: u.top, ad: e.ad, gir: e.gir, lit: false };
      W.ev[k].yak = a => { W.ev[k].lit = a; u.yak(a); };
    }
    const y1 = koy(M.odunluk(), -1.1, 27.6, 1.57); daire(-1.1, 27.6, .75);
    koy(M.kizak(), -7.2, 29.6, .5); daire(-7.2, 29.6, .7);

    /* büyük fener ve Ayaz */
    W.kule = koy(M.kule(), W.KULE.x, W.KULE.z); kutu(W.KULE.x, W.KULE.z, 2.2, 2.2);
    W.ayaz = koy(M.ayaz(), W.AYAZ.x, W.AYAZ.z, -.32); W.ayazEngel = daire(W.AYAZ.x, W.AYAZ.z, 1.15);
    koy(M.kuyu(), 6.2, 2.4, .4); daire(6.2, 2.4, .95);

    /* sokak fenerleri */
    W.FENER.forEach(([x, z], i) => { const m = koy(M.direk(), x, z, i % 2 ? .4 : -.3); daire(x, z, .3); W.fener.push({ m, x, z, y: h0(x, z), lit: false, i, yak(a) { this.lit = a; m.userData.yak(a); } }); });

    /* tabelalar */
    W.tabela = [[-1.7, 13.4, -.1], [-2.6, -5.9, .1]].map(([x, z, r]) => { daire(x, z, .25); return koy(M.tabela(), x, z, r); });

    /* serpiştirilenler: çakışmadan yerleştir */
    const bos = (x, z, r) => {
      if (W.engel.some(e => e.r ? Math.hypot(e.x - x, e.z - z) < e.r + r : x > e.x0 - r && x < e.x1 + r && z > e.z0 - r && z < e.z1 + r)) return false;
      if (Math.hypot((x - W.GOL.x) / (W.GOL.rx + 1.2), (z - W.GOL.z) / (W.GOL.rz + 1.2)) < 1) return false;
      if (Math.hypot(x - W.AYAZ.x, z - W.AYAZ.z) < 8.6 && r > .4) return false;
      return true;
    };
    // yollar: fenerlerin çevresi ve evler arası açık kalsın
    const YOL = [[[-4, 31], [-.4, 28.6]], [[-.4, 30], [0, 12]], [[0, 12], [1.6, 6]], [[-16.5, 14.6], [0, 11]], [[17.5, 17.6], [2, 10]], [[-19.5, -5], [-13.4, 3]], [[-13.4, 3], [0, 9]], [[19, -3], [12.6, 3]], [[12.6, 3], [2, 9]], [[-1, 4], [-1, -8]], [[-1, -8], [-13, -9]], [[-13, -9], [-10, -23]], [[-10, -23], [0, -29.6]], [[0, -20], [0, -29.6]], [[-19.5, -5], [-13, -9]], [[-1, -8], [13, -8]], [[13, -8], [13, -3]]];
    const yolda = (x, z, r) => YOL.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r + 1.5; });
    W.YOL = YOL.slice(); for (const P of GECIT) for (let i = 1; i < P.length; i++) YOL.push([P[i - 1], P[i]]); YOL.push(...IC); W.YOLLAR = YOL;
    if (W.diyarKur) W.diyarKur(s); // yapılar ağaçlardan önce yerini alır
    const inst = (geo, list, o) => {
      o = o || {}; const d = new T.Object3D(), C = 32, hucre = {}; list.forEach(a => { const k = Math.floor(a[0] / C) + ',' + Math.floor(a[1] / C); (hucre[k] || (hucre[k] = [])).push(a); });
      for (const k in hucre) {
        const L = hucre[k], m = new T.InstancedMesh(geo, o.mat || K.M.std, L.length), [a, b] = k.split(',').map(Number);
        L.forEach((a, i) => { d.position.set(a[0], h0(a[0], a[1]) - (o.sink || .04), a[1]); d.rotation.y = a[2]; d.scale.setScalar(a[3]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
        m.castShadow = o.cast !== false; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); W.uzak.push([m, (a + .5) * C, (b + .5) * C, 26]);
      }
    };
    const cam = [[], [], []], kuru = [], cali = [], top = [], sap = [], kaya = [], cit = [];
    let g = 0;
    for (let i = 0; i < 2600 && g < 215; i++) {
      const x = rnd() * 76 - 38, z = rnd() * 88 - 48, e = Math.max(Math.abs(x) / 29, z > 0 ? z / 35.5 : -z / 41.5), dis = e > .9;
      if (!dis && rnd() > .2) continue; if (e > 1.3 && rnd() > .45) continue;
      const r = .95 + (dis ? 0 : .5); if (!bos(x, z, r) || yolda(x, z, r)) continue;
      const sc = .75 + rnd() * .65, a = [x, z, rnd() * 6.28, sc]; (rnd() < .12 && !dis ? kuru : cam[rnd() * 3 | 0]).push(a); daire(x, z, .42 * sc + .1); g++;
    }
    for (let i = 0; i < 1100; i++) {
      const x = rnd() * 60 - 30, z = rnd() * 78 - 42, t = rnd();
      if (t < .03) { if (bos(x, z, .9) && !yolda(x, z, .6)) { kaya.push([x, z, rnd() * 6.28, .6 + rnd() * .7]); daire(x, z, .55); } }
      else if (t < .12) { if (bos(x, z, .6) && !yolda(x, z, .2)) cali.push([x, z, rnd() * 6.28, .6 + rnd() * .8]); }
      else if (t < .55) { if (bos(x, z, .1)) top.push([x, z, rnd() * 6.28, .6 + rnd() * .9]); }
      else if (t < .72) { if (bos(x, z, .3)) sap.push([x, z, rnd() * 6.28, .8 + rnd() * .8]); }
    }
    // diyarların ağaçları: orman sık, deniz ve pist açık, kalanı seyrek
    const pistte = (x, z) => { const q = dag(x, z); return !!q && (q[1] > .5 && (q[2] < 4.6 || Math.hypot(x - DG.x, z - DG.z) < 8)); };
    for (let i = 0, n = 0; i < 14000 && n < 1900; i++) {
      const x = -128 + rnd() * 258, z = -144 + rnd() * 252, b = W.bolge(x, z), e = Math.max(Math.abs(x) / 31, z > 0 ? z / 38 : -z / 44); if (e < 1.24) continue;
      const orman = b === 'orman', kenar = Math.max(Math.abs(x) / 120, z > 0 ? z / 100 : -z / 136) > .92; if (rnd() > (orman || kenar ? .95 : e < 1.7 ? .5 : .09)) continue;
      if (Object.values(W.YER2).some(q => Math.hypot(q.x - x, q.z - z) < Math.max(4, Math.min(7, q.r)) + 2.5 || (Math.abs(q.x - x) < 5 && z > q.z && z < q.z + 11)) || Math.hypot(x - W.ARENA.x, z - W.ARENA.z) < 13 || W.CALI.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.5 || (Math.abs(q[0] - x) < 4 && z > q[1] && z < q[1] + 8))) continue; // yerlerin önü kameraya açık kalsın
      if (h0(x, z) < .02 && z < -60 || !bos(x, z, 1.5) || yolda(x, z, orman ? .8 : 1.6) || pistte(x, z)) continue;
      const sc = (orman ? 1.05 : .8) + rnd() * .7; (rnd() < .07 ? kuru : cam[rnd() * 3 | 0]).push([x, z, rnd() * 6.28, sc]); daire(x, z, .42 * sc + .1); n++;
    }
    for (let i = 0; i < 3400; i++) {
      const x = -120 + rnd() * 242, z = -136 + rnd() * 236, t = rnd(); if (Math.max(Math.abs(x) / 31, z > 0 ? z / 38 : -z / 44) < 1 || pistte(x, z) || (z < -60 && h0(x, z) < .05)) continue;
      if (t < .025) { if (bos(x, z, .9) && !yolda(x, z, .6)) { kaya.push([x, z, rnd() * 6.28, .6 + rnd() * .9]); daire(x, z, .6); } }
      else if (t < .12) { if (bos(x, z, .6) && !yolda(x, z, .2)) cali.push([x, z, rnd() * 6.28, .6 + rnd() * .8]); }
      else if (t < .5) { if (bos(x, z, .1)) top.push([x, z, rnd() * 6.28, .6 + rnd() * .9]); }
      else if (t < .72) { if (bos(x, z, .3)) sap.push([x, z, rnd() * 6.28, .8 + rnd() * .8]); }
    }
    [[-7.9, 25.2, 0], [-9.4, 25.2, 0], [-10.2, 26, 1.57], [-10.2, 27.5, 1.57], [12.6, 10.8, 0], [14.1, 10.8, 0], [15.6, 10.8, 0], [22.6, -3.6, 1.57], [22.6, -5.1, 1.57], [22.6, -6.6, 1.57], [-21, 14.4, 1.57], [-21, 12.9, 1.57], [-21, 11.4, 1.57]].forEach(c => cit.push([c[0], c[1], c[2], 1]));
    inst(M.cam(3, 6.2), cam[0], { mat: K.M.cut }); inst(M.cam(4, 7), cam[1], { mat: K.M.cut }); inst(M.cam(3, 5), cam[2], { mat: K.M.cut });
    inst(M.kuru(), kuru, { mat: K.M.cut }); inst(M.cali(), cali, { cast: false }); inst(M.topaklar(), top, { cast: false }); inst(M.sap(), sap, { cast: false }); inst(M.kaya(), kaya); inst(M.cit(), cit);

    /* tavşanlar */
    W.tavsan = [[7, -4.5], [-9, 19], [22, 4], [-7, -26], [-70, 8], [-90, -10], [60, 46], [-24, 70], [24, 82]].map(([x, z]) => ({ m: koy(M.tavsan(), x, z, rnd() * 6), x, z, vx: 0, vz: 0, t: rnd() * 3, hop: 0 }));

    /* izler: halka tampon */
    const izMat = K.mat({ decal: 1, life: 70, offset: 2 }); izMat.uniforms.uTime = K.U.uTime;
    const izG = K.paint(new T.BoxGeometry(1, .02, 1), 'buz2'), IZ = 700;
    const born = new T.InstancedBufferAttribute(new Float32Array(IZ).fill(-999), 1); izG.setAttribute('aBorn', born);
    const iz = new T.InstancedMesh(izG, izMat, IZ); iz.frustumCulled = false; iz.receiveShadow = true; s.add(iz); iz.count = IZ;
    const d = new T.Object3D(), up = new T.Vector3(0, 1, 0), yuk = (x, z) => (W.zemin || h0)(x, z); let ii = 0; W.iz = iz; // W.zemin: bölüm haritasının yüksekliği
    W.izSil = () => { born.array.fill(-999); born.needsUpdate = true; };
    for (let i = 0; i < IZ; i++) { d.position.set(0, -50, 0); d.updateMatrix(); iz.setMatrixAt(i, d.matrix); }
    W.izBirak = (x, z, w, l, ry, buz) => {
      const e = .12; nn.set(yuk(x - e, z) - yuk(x + e, z), 2 * e, yuk(x, z - e) - yuk(x, z + e)).normalize();
      d.position.set(x, buz && !W.zemin ? .005 : yuk(x, z) + .012, z); d.quaternion.setFromUnitVectors(up, nn); d.rotateY(ry); d.scale.set(w, 1, l); d.updateMatrix();
      iz.setMatrixAt(ii, d.matrix); born.setX(ii, K.U.uTime.value);
      iz.instanceMatrix.needsUpdate = true; born.needsUpdate = true; ii = (ii + 1) % IZ;
    };
  };

  /* ---- Savrulan küp tanecikler: adım, duman, kıvılcım. Bütün sahnelerde ortak ---- */
  K.tozKur = function () {
    const N = 260, geo = K.paint(new T.BoxGeometry(1, 1, 1), 'kar2'), isi = K.paint(new T.BoxGeometry(1, 1, 1), 'kor'), yap = K.paint(new T.BoxGeometry(1, 1, 1), 'yaprak');
    const mk = g => { const m = new T.InstancedMesh(g, K.M.std, N); m.frustumCulled = false; m.castShadow = false; return { m, a: Array.from({ length: N }, () => ({ l: 0 })), i: 0 }; };
    const L = { kar: mk(geo), kor: mk(isi), yaprak: mk(yap) }, d = new T.Object3D();
    K.toz = {
      kok: new T.Group(),
      at(tip, x, y, z, n, o) {
        o = o || {}; const q = L[tip];
        for (let i = 0; i < n; i++) { const p = q.a[q.i]; q.i = (q.i + 1) % N; const s = o.s || .06, v = o.v || 1;
          p.x = x + (Math.random() - .5) * (o.yay || .2); p.y = y + Math.random() * .06; p.z = z + (Math.random() - .5) * (o.yay || .2);
          p.vx = (Math.random() - .5) * v + (o.vx || 0); p.vy = (o.vy === undefined ? 1 : o.vy) * (.6 + Math.random() * .7); p.vz = (Math.random() - .5) * v + (o.vz || 0);
          p.g = o.g === undefined ? 5 : o.g; p.s = s * (.6 + Math.random() * .8); p.l = p.L = (o.l || .5) * (.7 + Math.random() * .6); p.buyu = o.buyu || 0; }
      },
      guncel(dt) {
        for (const k in L) { const q = L[k]; for (let i = 0; i < N; i++) { const p = q.a[i]; if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const u = Math.max(0, p.l / p.L); d.position.set(p.x, p.y, p.z); d.scale.setScalar(p.l > 0 ? p.s * (p.buyu ? (1 + (1 - u) * p.buyu) * Math.min(1, u * 3) : Math.min(1, u * 1.8)) : 0); } else { d.position.set(0, -99, 0); d.scale.setScalar(0); } d.updateMatrix(); q.m.setMatrixAt(i, d.matrix); } q.m.instanceMatrix.needsUpdate = true; }
      }
    };
    K.toz.kok.add(L.kar.m, L.kor.m, L.yaprak.m);
  };

  /* ---- Çarpışma: daire ve kutu dışına it ---- */
  K.cozum = function (p, r, list) {
    let hit = null;
    for (const e of list) {
      if (e.kapali) continue;
      if (e.r) { const dx = p.x - e.x, dz = p.z - e.z, D = e.r + r, q = dx * dx + dz * dz; if (q < D * D) { const l = Math.sqrt(q) || .001; p.x = e.x + dx / l * D; p.z = e.z + dz / l * D; hit = e; } }
      else {
        const cx = Math.max(e.x0, Math.min(p.x, e.x1)), cz = Math.max(e.z0, Math.min(p.z, e.z1)), dx = p.x - cx, dz = p.z - cz, q = dx * dx + dz * dz;
        if (q >= r * r) continue; hit = e;
        if (q > 1e-8) { const l = Math.sqrt(q); p.x = cx + dx / l * r; p.z = cz + dz / l * r; }
        else { const a = p.x - e.x0, b = e.x1 - p.x, c = p.z - e.z0, f = e.z1 - p.z, m = Math.min(a, b, c, f); if (m === a) p.x = e.x0 - r; else if (m === b) p.x = e.x1 + r; else if (m === c) p.z = e.z0 - r; else p.z = e.z1 + r; }
      }
    }
    return hit;
  };
})();
