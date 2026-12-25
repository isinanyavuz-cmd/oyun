/* Dünya: Akköy. Zemin, göl, evler, on iki sokak feneri, ağaçlar, izler ve savrulan kar. */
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
    const e = Math.max(Math.abs(x) / 31, z > 0 ? z / 38 : -z / 44); y += 5.5 * S3(.86, 1.5, e) + .9 * S3(.8, .98, e);
    return y;
  };
  W.h = h0;
  W.buzda = (x, z) => Math.hypot((x - W.GOL.x) / W.GOL.rx, (z - W.GOL.z) / W.GOL.rz) < .985;

  W.kur = function () {
    const s = (W.scene = new T.Scene()); s.background = new T.Color('#ffffff');
    W.engel = []; W.guncel = []; W.isik = []; W.ev = {}; W.fener = [];
    const kutu = (x, z, w, d) => W.engel.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
    const daire = (x, z, r) => W.engel.push({ x, z, r });
    const koy = (m, x, z, ry, dy) => { m.position.set(x, h0(x, z) + (dy || 0), z); if (ry) m.rotation.y = ry; s.add(m); return m; };

    /* zemin */
    const N = 190, gg = new T.PlaneGeometry(130, 130, N, N); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, -3);
    const p = gg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h0(p.getX(i), p.getZ(i)));
    gg.computeVertexNormals(); K.paint(gg, 'kar');
    const zemin = new T.Mesh(gg, K.M.ground); zemin.receiveShadow = true; s.add(zemin);

    /* göl: buz levhası ve çizikleri */
    const gl = new K.Vox(), q = .25, rx = W.GOL.rx / q, rz = W.GOL.rz / q;
    for (let x = -Math.ceil(rx); x < rx; x++) for (let z = -Math.ceil(rz); z < rz; z++) {
      const u = (x + .5) / rx, w = (z + .5) / rz, r = Math.hypot(u, w) + .03 * Math.sin(Math.atan2(w, u) * 7);
      if (r > 1) continue; const a = (x * 2 + z * 5 + 400), str = ((x + z * 3 + 900) % 41 === 0 || (x * 2 - z + 900) % 57 === 0) && Math.sin(x * .3 + z * .2) > .1;
      gl.set(x, 0, z, r > .955 ? 'buz2' : str ? 'kar' : (Math.sin(a * .05) + Math.sin(x * .21) * Math.cos(z * .17) > .9 ? 'kar2' : 'buz'));
    }
    const golm = K.mesh(gl, q, { cast: false, ground: 0 }); golm.position.set(W.GOL.x, -.25, W.GOL.z); s.add(golm);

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
    W.ayaz = koy(M.ayaz(), W.AYAZ.x, W.AYAZ.z, -.32); daire(W.AYAZ.x, W.AYAZ.z, 1.15);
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
    W.YOL = YOL;
    const inst = (geo, list, o) => {
      o = o || {}; const m = new T.InstancedMesh(geo, o.mat || K.M.std, list.length), d = new T.Object3D();
      list.forEach((a, i) => { d.position.set(a[0], h0(a[0], a[1]) - (o.sink || .04), a[1]); d.rotation.y = a[2]; d.scale.setScalar(a[3]); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
      m.castShadow = o.cast !== false; m.receiveShadow = true; m.frustumCulled = false; s.add(m); return m;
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
    [[-7.9, 25.2, 0], [-9.4, 25.2, 0], [-10.2, 26, 1.57], [-10.2, 27.5, 1.57], [12.6, 10.8, 0], [14.1, 10.8, 0], [15.6, 10.8, 0], [22.6, -3.6, 1.57], [22.6, -5.1, 1.57], [22.6, -6.6, 1.57], [-21, 14.4, 1.57], [-21, 12.9, 1.57], [-21, 11.4, 1.57]].forEach(c => cit.push([c[0], c[1], c[2], 1]));
    inst(M.cam(3, 6.2), cam[0], { mat: K.M.cut }); inst(M.cam(4, 7), cam[1], { mat: K.M.cut }); inst(M.cam(3, 5), cam[2], { mat: K.M.cut });
    inst(M.kuru(), kuru, { mat: K.M.cut }); inst(M.cali(), cali, { cast: false }); inst(M.topaklar(), top, { cast: false }); inst(M.sap(), sap, { cast: false }); inst(M.kaya(), kaya); inst(M.cit(), cit);

    /* tavşanlar */
    W.tavsan = [[7, -4.5], [-9, 19], [22, 4], [-7, -26]].map(([x, z]) => ({ m: koy(M.tavsan(), x, z, rnd() * 6), x, z, vx: 0, vz: 0, t: rnd() * 3, hop: 0 }));

    /* izler: halka tampon */
    const izMat = K.mat({ decal: 1, life: 70, offset: 2 }); izMat.uniforms.uTime = K.U.uTime;
    const izG = K.paint(new T.BoxGeometry(1, .02, 1), 'buz2'), IZ = 700;
    const born = new T.InstancedBufferAttribute(new Float32Array(IZ).fill(-999), 1); izG.setAttribute('aBorn', born);
    const iz = new T.InstancedMesh(izG, izMat, IZ); iz.frustumCulled = false; iz.receiveShadow = true; s.add(iz); iz.count = IZ;
    const d = new T.Object3D(), up = new T.Vector3(0, 1, 0), nn = new T.Vector3(); let ii = 0;
    for (let i = 0; i < IZ; i++) { d.position.set(0, -50, 0); d.updateMatrix(); iz.setMatrixAt(i, d.matrix); }
    W.izBirak = (x, z, w, l, ry, buz) => {
      const e = .12; nn.set(h0(x - e, z) - h0(x + e, z), 2 * e, h0(x, z - e) - h0(x, z + e)).normalize();
      d.position.set(x, buz ? .005 : h0(x, z) + .012, z); d.quaternion.setFromUnitVectors(up, nn); d.rotateY(ry); d.scale.set(w, 1, l); d.updateMatrix();
      iz.setMatrixAt(ii, d.matrix); born.setX(ii, K.U.uTime.value);
      iz.instanceMatrix.needsUpdate = true; born.needsUpdate = true; ii = (ii + 1) % IZ;
    };
  };

  /* ---- Savrulan küp tanecikler: adım, duman, kıvılcım. Bütün sahnelerde ortak ---- */
  K.tozKur = function () {
    const N = 260, geo = K.paint(new T.BoxGeometry(1, 1, 1), 'kar2'), isi = K.paint(new T.BoxGeometry(1, 1, 1), 'kor');
    const mk = g => { const m = new T.InstancedMesh(g, K.M.std, N); m.frustumCulled = false; m.castShadow = false; return { m, a: Array.from({ length: N }, () => ({ l: 0 })), i: 0 }; };
    const L = { kar: mk(geo), kor: mk(isi) }, d = new T.Object3D();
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
    K.toz.kok.add(L.kar.m, L.kor.m);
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
