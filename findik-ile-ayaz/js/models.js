/* Modeller: kişiler, kardan adam, evler, ağaçlar, eşyalar. Hepsi küçük küplerden kurulur. */
(function () {
  'use strict';
  const T = THREE, K = window.K, Vox = K.Vox, S = .125;
  const M = (K.models = {});
  const V = () => new Vox();
  const grp = (...a) => { const g = new T.Group(); a.forEach(m => m && g.add(m)); return g; };
  M.S = S;

  /* ---------------- Kişiler ----------------
     Fındık ve köylüler aynı iskeleti kullanır: gövde, baş, iki kol, iki bacak. Yön: +z */
  M.kisi = function (o) {
    o = Object.assign({ coat: 'mercan', coat2: 'mercan2', hood: true, skin: 'ten', boots: 'komur', trim: 'kar', s: .085 }, o);
    const s = o.s, g = new T.Group();
    const b = V();
    // etekli palto
    b.box(-4, 3, -3, 8, 2, 6, o.coat).box(-3, 5, -3, 6, 4, 6, o.coat);
    b.box(-4, 3, -3, 8, 1, 6, o.trim);
    b.box(-3, 5, 2, 6, 4, 1, o.coat);
    b.set(-1, 6, 2, o.button || 'komur').set(-1, 8, 2, o.button || 'komur');
    if (o.apron) b.box(-3, 3, 2, 6, 5, 1, 'kar').box(-3, 3, 3, 6, 1, 1, 'kar');
    if (o.shawl) b.box(-4, 7, -3, 8, 2, 6, o.shawl);
    // kılıklar: karın, kuyruk, yıldız, atkı
    if (o.karin) b.box(-2, 4, 2, 4, 5, 1, o.karin).box(-2, 3, 2, 4, 1, 1, o.karin);
    if (o.kuyruk) b.box(-1, 4, -5, 2, 2, 2, o.kuyruk).box(-2, 4, -8, 4, 3, 3, o.kuyruk).box(-1, 5, -10, 2, 2, 2, 'kar');
    if (o.yildiz) [[-3, 4, 2], [2, 7, 2], [1, 4, 2], [-3, 7, -3], [1, 5, -3], [-1, 8, -3]].forEach(q => b.set(q[0], q[1], q[2], o.yildiz));
    if (o.atki) b.box(-4, 8, -3, 8, 1, 7, o.atki).box(1, 5, 3, 2, 4, 1, o.atki);
    const body = K.mesh(b, s, { origin: [0, 0, 0] });
    const h = V();
    if (o.hood) {
      h.box(-4, 9, -4, 8, 7, 7, o.coat).box(-3, 16, -4, 6, 1, 6, o.coat);
      if (o.kulak) h.box(-4, 16, -1, 3, 1, 2, o.coat).box(1, 16, -1, 3, 1, 2, o.coat).box(-4, 17, -1, 2, 2, 1, o.kulak).box(2, 17, -1, 2, 2, 1, o.kulak);
      else if (o.silindir) h.box(-5, 16, -5, 10, 1, 10, 'komur').box(-3, 17, -3, 6, 5, 6, 'komur').box(-3, 17, -3, 6, 1, 6, 'mercan');
      else if (o.tac) { h.box(-4, 16, -4, 8, 1, 7, o.tac); for (const x of [-4, -1, 2]) h.box(x, 17, -4, 2, 2, 1, o.tac).box(x, 17, 2, 2, 2, 1, o.tac); }
      else if (!o.duz) h.box(-2, 17, -4, 4, 1, 4, o.coat).box(-1, 18, -5, 2, 1, 3, o.coat).box(-1, 17, -7, 2, 2, 2, o.trim);
      h.box(-4, 9, 3, 8, 1, 1, o.trim).box(-4, 15, 3, 8, 1, 1, o.trim).box(-4, 10, 3, 1, 5, 1, o.trim).box(3, 10, 3, 1, 5, 1, o.trim);
      h.box(-3, 10, 3, 6, 5, 1, o.skin);
      h.box(-2, 12, 3, 1, 2, 1, 'goz').box(1, 12, 3, 1, 2, 1, 'goz');
      h.box(0, 11, 4, 1, 1, 1, 'havuc'); if (o.gaga) h.box(-1, 11, 4, 2, 1, 2, 'havuc');
    } else {
      h.box(-3, 9, -3, 6, 6, 6, o.skin);
      h.box(-2, 12, 2, 1, 1, 1, 'goz').box(1, 12, 2, 1, 1, 1, 'goz');
      h.box(0, 11, 3, 1, 1, 1, 'havuc');
      if (o.hair) { h.box(-4, 13, -4, 8, 3, 7, o.hair).box(-4, 10, -4, 8, 4, 3, o.hair); }
      if (o.bun) h.box(-2, 16, -4, 4, 3, 4, o.hair);
      if (o.glass) { h.box(-3, 11, 3, 2, 3, 1, 'komur').box(1, 11, 3, 2, 3, 1, 'komur').box(-1, 12, 3, 2, 1, 1, 'komur'); h.set(-2, 12, 3, 'isik').set(1, 12, 3, 'isik'); }
      if (o.mustache) h.box(-2, 10, 3, 5, 1, 1, o.mustache);
      if (o.beard) { h.box(-3, 7, 2, 6, 4, 2, o.beard).box(-2, 5, 2, 4, 2, 2, o.beard); }
      if (o.chef) { h.box(-3, 15, -3, 6, 2, 6, 'kar').box(-4, 17, -4, 8, 3, 8, 'kar'); }
      if (o.cap) { h.box(-4, 14, -4, 8, 2, 8, o.cap).box(-3, 16, -3, 6, 1, 6, o.cap); }
    }
    const head = K.mesh(h, s, { origin: [0, 9, 0] }); head.position.y = 9 * s;
    const arm = sx => {
      const a = V().box(-1, -5, -1, 2, 5, 3, o.coat).box(-1, -6, -1, 2, 2, 3, o.boots);
      const m = K.mesh(a, s); m.position.set(sx * 4 * s, 8.6 * s, 0); m.rotation.z = sx * .28; return m;
    };
    const leg = sx => {
      const a = V().box(-1, -4, -1, 2, 4, 2, o.boots).box(-1, -4, -1, 2, 1, 3, o.boots);
      const m = K.mesh(a, s); m.position.set(sx * 1.7 * s, 4 * s, 0); return m;
    };
    const p = { body, head, aL: arm(-1), aR: arm(1), lL: leg(-1), lR: leg(1) };
    const inner = grp(body, head, p.aL, p.aR, p.lL, p.lR);
    g.add(inner); g.userData.p = p; g.userData.inner = inner; g.userData.s = s;
    return g;
  };

  M.fener = function (s) { // el feneri
    s = s || .07;
    const f = V().box(-2, 0, -2, 4, 1, 4, 'komur').box(-2, 5, -2, 4, 1, 4, 'komur').box(-1, 6, -1, 2, 1, 2, 'komur');
    [[-2, -2], [1, -2], [-2, 1], [1, 1]].forEach(([x, z]) => f.box(x, 1, z, 1, 4, 1, 'komur'));
    f.box(-1, 1, -1, 2, 4, 2, 'isik'); f.set(-1, 8, 0, 'komur').set(0, 8, 0, 'komur').set(-2, 7, 0, 'komur').set(1, 7, 0, 'komur');
    return K.mesh(f, s, { origin: [0, 8, 0] });
  };

  /* Yürüyüş ve duruş canlandırması */
  M.poz = function (g, t, spd, o) {
    const p = g.userData.p, inn = g.userData.inner; o = o || {};
    const w = Math.min(spd / 3, 1), a = Math.sin(t * 11) * w;
    p.lL.rotation.x = a * .95; p.lR.rotation.x = -a * .95;
    p.aL.rotation.x = -a * .8; p.aR.rotation.x = o.hold ? -.55 + a * .12 : a * .8;
    if (o.push) { p.aL.rotation.x = p.aR.rotation.x = -1.45; }
    if (o.up) { p.aL.rotation.x = p.aR.rotation.x = -2.9; }
    if (o.at) p.aR.rotation.x = -2.6 + o.at * 2.2; // kartopu atarken sağ kol
    if (o.otur) { p.lL.rotation.x = p.lR.rotation.x = -1.45; p.aL.rotation.x = p.aR.rotation.x = -.85; }
    inn.position.y = Math.abs(Math.cos(t * 11)) * .06 * w + (w < .05 ? Math.sin(t * 2.2) * .008 : 0);
    inn.rotation.x = w * .09 + (o.push ? .16 : 0);
    inn.rotation.z = o.cold ? Math.sin(t * 46) * .022 : 0;
    p.head.rotation.x = o.nod ? Math.sin(t * 9) * .09 : (o.cold ? .16 : 0);
    if (o.esne) { p.aL.rotation.x = p.aR.rotation.x = -2.7 * o.esne; p.head.rotation.x = -.34 * o.esne; inn.rotation.x = -.1 * o.esne; inn.position.y += .05 * o.esne; } // gerinerek esner
  };

  /* ---------------- Ayaz, kardan adam ----------------
     Piksel çizimdeki düzen: üç katlı gövde, kare silindir şapka, yana bakan havuç, iki düğme */
  M.ayaz = function () {
    const g = new T.Group(), mk = (v, o) => K.mesh(v, S, Object.assign({ mat: K.M.cut }, o)); // Fındık arkasına geçince aralanır
    const govde = V();
    govde.ball(0, 4.5, 0, [9, 7, 8.5], 'kar2').box(-9, -2, -9, 18, 2, 18, null);
    govde.ball(0, 13, 0, [6.6, 5.6, 6.2], 'kar2');
    for (const k of [...govde.m.keys()]) { const y = ((k >> 10) & 1023) - 512; if (y < 0) govde.m.delete(k); }
    const bas = V().ball(0, 21, 0, [4.9, 4.6, 4.7], 'kar2');
    const komur = V().box(-3, 21, 4, 1, 2, 1, 'goz').box(2, 21, 4, 1, 2, 1, 'goz'), dugme = V().box(0, 14, 6, 1, 1, 1, 'goz').box(0, 11, 6, 1, 1, 1, 'goz');
    const havuc = V().box(-1, 19, 4, 2, 2, 2, 'havuc').box(-1, 19, 6, 2, 1, 2, 'havuc').box(0, 19, 8, 1, 1, 1, 'havuc');
    const sapka = V().box(-6, 25, -6, 12, 1, 12, 'komur').box(-4, 26, -4, 8, 7, 8, 'komur').box(-4, 27, -4, 8, 1, 8, 'mercan');
    const atki = V().cyl(0, 16, 0, 6, 2, 'mercan').box(2, 10, 5, 3, 7, 2, 'mercan').box(2, 10, 5, 3, 1, 2, 'mercan2').box(2, 12, 6, 3, 1, 1, 'mercan2');
    const kol = V().box(-13, 15, 0, 7, 1, 1, 'komur').set(-14, 16, 0, 'komur').set(-14, 14, 0, 'komur').set(-12, 16, 0, 'komur')
      .box(6, 15, 0, 7, 1, 1, 'komur').set(13, 16, 0, 'komur').set(13, 14, 0, 'komur').set(11, 16, 0, 'komur');
    const kor = V().box(-2, 11, 5, 4, 1, 1, 'kor').box(-3, 12, 5, 6, 2, 1, 'kor').box(-2, 10, 5, 4, 1, 1, 'kor').box(-1, 9, 5, 2, 1, 1, 'kor').box(-1, 14, 5, 2, 1, 1, null);
    const P = (g.userData.parts = {
      govde: mk(govde, { ground: 0 }), bas: mk(bas), komur: mk(komur), dugme: mk(dugme), havuc: mk(havuc), sapka: mk(sapka), atki: mk(atki), kol: mk(kol), kor: mk(kor)
    });
    const ust = (g.userData.ust = new T.Group()); // baş ve üstündekiler birlikte sallanır
    ['bas', 'havuc', 'sapka', 'komur'].forEach(n => ust.add(P[n])); // gözler başla döner, düğmeler gövdede kalır
    g.add(P.govde, P.dugme, P.atki, P.kol, P.kor, ust);
    return g;
  };

  M.topak = function (r, renk) { // yuvarlanan kar topu, r: voksel yarıçapı
    return K.geo(V().ball(0, 0, 0, r, renk || 'kar2'), S);
  };

  /* ---------------- Evler ---------------- */
  function pencere(v, x, y, z, w, h, side) { // çerçeve + cam boşluğu, cam ayrı örülür
    const P = [];
    for (let i = -1; i <= w; i++) for (let j = -1; j <= h; j++) {
      const edge = i < 0 || j < 0 || i === w || j === h, bar = (w > 3 && i === (w >> 1)) || (h > 4 && j === (h >> 1));
      const q = side ? [z, y + j, x + i] : [x + i, y + j, z];
      if (edge) { v.set(q[0], q[1], q[2], 'komur2'); if (j === -1 || j === h) v.set(q[0] + (side || 0), q[1], q[2] + (side ? 0 : 1), j === h ? 'kar' : 'kar'); }
      else if (bar) v.set(q[0], q[1], q[2], 'komur2');
      else { v.set(q[0], q[1], q[2], null); P.push([q[0] - (side || 0), q[1], q[2] - (side ? 0 : 1)]); }
    }
    return P;
  }

  M.ev = function (o) {
    o = Object.assign({ w: 30, d: 26, h: 20, roof: 'gable', wall: 'kar2', plank: 'buz', door: 'mercan', win: true, chim: [7, -6] }, o);
    const { w, d, h } = o, dam = o.dam || 'kar', x0 = -w / 2, z0 = -d / 2, v = V(), cam = [];
    // temel ve kalaslı duvar
    v.box(x0 - 1, 0, z0 - 1, w + 2, 2, d + 2, 'buz2');
    for (let y = 2; y < h; y++) v.box(x0, y, z0, w, 1, d, y % 4 === 1 ? o.plank : o.wall);
    [[x0, z0], [x0 + w - 1, z0], [x0, z0 + d - 1], [x0 + w - 1, z0 + d - 1]].forEach(([x, z]) => v.box(x, 0, z, 1, h, 1, o.post || 'komur2'));
    // çatı
    let top = h;
    if (o.roof === 'gable' || o.roof === 'kulak') {
      const e = 3, half = w / 2 + e, st = o.steep || 1;
      for (let j = 0; j < half * st; j++) {
        const i = Math.floor(j / st), ww = 2 * (half - i); if (ww <= 0) break;
        if (ww - 2 * e > 0) v.box(-(half - i) + e, h + j, z0, ww - 2 * e, 1, d, j % 4 === 1 ? o.plank : o.wall);
        v.box(-(half - i), h + j - 1, z0 - 2, 3, 2, d + 4, dam); v.box(half - i - 3, h + j - 1, z0 - 2, 3, 2, d + 4, dam);
        v.set(-(half - i), h + j - 1, z0 + d + 1, 'komur2'); v.set(half - i - 1, h + j - 1, z0 + d + 1, 'komur2');
        top = h + j;
      }
      if (o.roof === 'kulak') for (const sx of [-1, 1]) for (let j = 0; j < 9; j++) { // kedi kulakları
        const r = Math.max(1, 5 - Math.floor(j / 2)), cx = sx * (w / 2 - 5);
        v.box(cx - r, h + 6 + j, z0 + 4, 2 * r, 1, 3, 'kar'); if (r > 2 && j > 0) v.box(cx - r + 2, h + 6 + j, z0 + 7, 2 * r - 4, 1, 1, 'mercan');
      }
    } else if (o.roof === 'yan') { // sırtı x boyunca uzanan çatı
      const half = d / 2 + 3;
      for (let i = 0; i < half; i++) {
        if (half - i - 3 > 0) v.box(x0, h + i, -(half - i) + 3, w, 1, 2 * (half - i) - 6, o.wall);
        v.box(x0 - 2, h + i - 1, -(half - i), w + 4, 2, 3, dam); v.box(x0 - 2, h + i - 1, half - i - 3, w + 4, 2, 3, dam); top = h + i;
      }
      v.box(x0 - 2, h - 1, half - 1, w + 4, 1, 1, 'komur2');
    } else if (o.roof === 'kubbe') {
      v.box(x0 - 2, h, z0 - 2, w + 4, 2, d + 4, dam);
      v.ball(0, h + 2, 0, [w / 2, w / 2 + 1, d / 2], 'kar2', (x, y) => y >= h + 2);
      for (let y = h + 2; y < h + 2 + w / 2; y++) for (let x = -2; x < 2; x++) for (let z = 0; z < d / 2 + 1; z++) if (v.has(x, y, z) && !v.has(x, y, z + 1)) v.set(x, y, z, 'komur2');
      top = h + w / 2;
    }
    // baca
    if (o.chim) { v.box(o.chim[0], h, o.chim[1], 4, o.chimH || 15, 4, 'komur2'); v.box(o.chim[0] - 1, h + (o.chimH || 15), o.chim[1] - 1, 6, 2, 6, dam); }
    // kapı boşluğu ve pervazı
    const dz = z0 + d - 1, dw = 8, dh = 13;
    v.box(-dw / 2 - 1, 0, dz, dw + 2, dh + 2, 2, 'komur2'); v.box(-dw / 2 - 2, dh + 2, dz, dw + 4, 1, 3, 'kar');
    v.box(-dw / 2, 1, dz - 1, dw, dh, 3, null); v.box(-dw / 2, 1, dz - 2, dw, dh, 1, 'isik');
    v.box(-dw / 2 - 1, 0, dz + 1, dw + 2, 1, 3, 'kar');
    // pencereler
    if (o.win) {
      const wx = Math.floor(w / 2) - 8;
      cam.push(...pencere(v, -wx - 4, 7, dz, 5, 6), ...pencere(v, wx - 1, 7, dz, 5, 6));
      cam.push(...pencere(v, -3, 7, x0, 5, 6, -1), ...pencere(v, -3, 7, x0 + w - 1, 5, 6, 1));
    }
    if (o.gableWin) cam.push(...pencere(v, -2, h + 3, dz, 4, 4));
    if (o.extra) o.extra(v, { x0, z0, dz, h, top });
    v.snowTop(dam, (x, y, z) => y > h - 2 && v.has(x, y - 1, z));
    const g = new T.Group();
    g.add(K.mesh(v, S, { ground: 0, mat: K.M.cut }));
    const mkCam = c => { const q = V(); cam.forEach(p => q.set(p[0], p[1], p[2], c)); return q.m.size ? K.mesh(q, S, { cast: false, mat: K.M.cut }) : new T.Group(); };
    const on = mkCam('isik'), off = mkCam('buz3'); on.visible = false; g.add(on, off);
    // kapı ayrı parça: menteşe solda
    const kd = V().box(0, 0, 0, dw, dh, 1, o.door);
    kd.box(1, 1, 0, dw - 2, 5, 1, o.door === 'mercan' ? 'mercan2' : 'komur').box(1, 7, 0, dw - 2, 5, 1, o.door === 'mercan' ? 'mercan2' : 'komur');
    kd.set(dw - 2, 6, 1, 'komur');
    const kapi = K.mesh(kd, S, { mat: K.M.cut }); kapi.position.set(-dw / 2 * S, 1 * S, dz * S); g.add(kapi);
    g.userData = { on, off, kapi, w: (w + 2) * S, d: (d + 2) * S, top: top * S, chim: o.chim && [(o.chim[0] + 2) * S, (h + (o.chimH || 15) + 2) * S, (o.chim[1] + 2) * S], front: (dz + 3) * S };
    g.userData.yak = a => { on.visible = a; off.visible = !a; };
    return g;
  };

  /* Altı ev, altı ayrı silüet */
  M.evler = {
    fin: () => M.ev({ w: 24, d: 20, h: 15, chim: [4, -5], chimH: 14, steep: 1.25 }),
    saat: () => M.ev({
      w: 26, d: 22, h: 28, steep: 1.3, chim: null, door: 'komur',
      extra(v, q) { // alınlıkta kocaman saat
        for (let x = -6; x < 6; x++) for (let y = 0; y < 12; y++) { const r = Math.hypot(x + .5, y - 5.5); if (r < 6.2) v.set(x, q.h - 5 + y, q.dz + 1, r > 5.1 ? 'komur' : 'kar'); }
        v.box(-1, q.h + 1, q.dz + 2, 1, 4, 1, 'komur').box(-1, q.h, q.dz + 2, 4, 1, 1, 'mercan');
      }
    }),
    firin: () => M.ev({
      w: 36, d: 24, h: 17, roof: 'yan', chim: [9, -7], chimH: 24, door: 'komur',
      extra(v, q) { // simit tabelası ve tente
        for (let i = 0; i < 12; i++) v.box(-17 + i, 15 - (i > 10 ? 1 : 0), q.dz + 1, 1, 1, 5, i % 4 < 2 ? 'mercan' : 'kar');
        v.box(12, 15, q.dz + 1, 1, 1, 6, 'komur');
        for (let x = -4; x < 4; x++) for (let y = -4; y < 4; y++) { const r = Math.hypot(x + .5, y + .5); if (r < 4.1 && r > 1.7) v.set(12, 10 + y, q.dz + 5 + x, 'havuc'); }
      }
    }),
    bos: () => M.ev({
      w: 26, d: 22, h: 17, steep: .8, wall: 'buz', plank: 'buz2', chim: [6, -6], chimH: 9, door: 'komur',
      extra(v, q) { // çakılı tahtalar
        for (let i = 0; i < 9; i++) { v.set(-10 + i, 7 + (i >> 1), q.dz + 1, 'komur2'); v.set(-10 + i, 12 - (i >> 1), q.dz + 1, 'komur2'); v.set(3 + i, 8 + (i >> 1), q.dz + 1, 'komur2'); }
      }
    }),
    kedi: () => M.ev({
      w: 28, d: 22, h: 17, roof: 'kulak', steep: .75, chim: null, door: 'mercan',
      extra(v, q) { // kedi kapısı ve alınlıkta surat
        v.box(6, 0, q.dz + 1, 5, 5, 1, 'komur').box(7, 0, q.dz + 1, 3, 4, 1, 'buz3');
        v.box(-4, q.h + 2, q.dz + 1, 2, 2, 1, 'komur').box(2, q.h + 2, q.dz + 1, 2, 2, 1, 'komur').box(-1, q.h + 1, q.dz + 1, 2, 1, 1, 'mercan');
      }
    }),
    buz: () => M.ev({ w: 28, d: 28, h: 18, roof: 'kubbe', wall: 'buz', plank: 'buz2', chim: null, door: 'komur' })
  };

  /* ---------------- Ağaçlar ve dış eşyalar ---------------- */
  M.cam = function (tier, r) {
    const v = V().box(-1, 0, -1, 2, 3, 2, 'komur');
    let y = 2, R = r;
    for (let t = 0; t < tier; t++) {
      const hh = 4;
      for (let j = 0; j < hh; j++) v.cyl(0, y + j, 0, Math.max(.8, R - j * (R * .62 / hh)), 1, j === 0 ? 'buz2' : j < 2 ? 'buz' : 'kar');
      y += hh - 1; R *= .74;
    }
    v.box(-1, y + 1, -1, 2, 1, 2, 'kar');
    return K.geo(v, .2, { ground: 0 });
  };
  M.kuru = function () { // yapraksız ağaç
    const v = V().box(0, 0, 0, 1, 11, 1, 'komur');
    [[1, 0, 6], [-1, 0, 7], [0, 1, 5], [0, -1, 8]].forEach(([a, b, y]) => { for (let i = 1; i < 5; i++) { v.set(a * i, y + i, b * i, 'komur'); if (i > 1) v.set(a * i, y + i + 1, b * i, 'kar'); } v.set(a * 3 + b, y + 5, b * 3 + a, 'komur'); });
    v.set(0, 11, 0, 'kar');
    return K.geo(v, .2, { ground: 0 });
  };
  M.cali = () => K.geo(V().ball(0, 0, 0, [4, 2.6, 3], 'kar', (x, y) => y >= 0).ball(3, 0, 2, [2.4, 1.8, 2], 'kar', (x, y) => y >= 0), .15, { ground: 0 });
  M.topaklar = () => K.geo(V().box(0, 0, 0, 2, 1, 1, 'kar2').set(2, 0, 1, 'kar2').set(-2, 0, -1, 'kar2'), .1, { ground: 0 });
  M.sap = () => K.geo(V().box(0, 0, 0, 1, 4, 1, 'gri').box(2, 0, 1, 1, 3, 1, 'gri').set(0, 4, 0, 'kar').set(2, 3, 1, 'kar'), .06, { ground: 0 });
  M.cit = () => K.geo(V().box(-6, 0, 0, 1, 6, 1, 'komur2').box(5, 0, 0, 1, 6, 1, 'komur2').box(-6, 3, 0, 12, 1, 1, 'komur2').snowTop('kar'), S, { ground: 0 });
  M.kaya = () => K.geo(V().ball(0, 0, 0, [5, 4, 4], 'buz3', (x, y) => y >= 0).snowTop('kar'), .15, { ground: 0 });

  M.direk = function () { // sokak feneri
    const v = V().box(-2, 0, -2, 4, 1, 4, 'komur').box(-1, 1, -1, 2, 1, 2, 'komur').box(0, 2, 0, 1, 15, 1, 'komur');
    v.box(-2, 17, -2, 5, 1, 5, 'komur').box(-2, 23, -2, 5, 1, 5, 'komur').box(-1, 24, -1, 3, 1, 3, 'kar').box(-2, 24, -2, 5, 1, 5, 'kar').box(0, 25, 0, 1, 1, 1, 'kar');
    [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([x, z]) => v.box(x, 18, z, 1, 5, 1, 'komur'));
    const g = grp(K.mesh(v, S, { ground: 0, origin: [.5, 0, .5], mat: K.M.cut }));
    const c = n => K.mesh(V().box(-1, 18, -1, 3, 5, 3, n), S, { origin: [.5, 0, .5], cast: false, mat: K.M.cut });
    const on = c('isik'), off = c('buz2'); on.visible = false; g.add(on, off);
    g.userData.yak = a => { on.visible = a; off.visible = !a; };
    return g;
  };
  M.kule = function () { // meydandaki büyük fener
    const v = V().box(-9, 0, -9, 18, 2, 18, 'buz2').box(-7, 2, -7, 14, 2, 14, 'buz').box(-5, 4, -5, 10, 3, 10, 'buz2');
    [[-4, -4], [3, -4], [-4, 3], [3, 3]].forEach(([x, z]) => v.box(x, 7, z, 1, 24, 1, 'komur'));
    for (let y = 9; y < 31; y += 7) { v.box(-4, y, -4, 8, 1, 1, 'komur').box(-4, y, 3, 8, 1, 1, 'komur').box(-4, y, -4, 1, 1, 8, 'komur').box(3, y, -4, 1, 1, 8, 'komur'); }
    for (let i = 0; i < 6; i++) { v.set(-3 + i, 10 + i, 3, 'komur2').set(2 - i, 17 + i, 3, 'komur2').set(-4, 10 + i, -3 + i, 'komur2').set(-4, 17 + i, 2 - i, 'komur2'); }
    v.box(-6, 31, -6, 12, 1, 12, 'komur').box(-6, 43, -6, 12, 1, 12, 'komur');
    [[-5, -5], [4, -5], [-5, 4], [4, 4]].forEach(([x, z]) => v.box(x, 32, z, 1, 11, 1, 'komur'));
    for (let j = 0; j < 6; j++) v.box(-7 + j, 44 + j, -7 + j, 14 - 2 * j, 1, 14 - 2 * j, 'kar');
    v.box(-1, 50, -1, 2, 3, 2, 'komur');
    v.box(-7, 2, -7, 14, 2, 14, 'buz'); v.snowTop('kar', (x, y) => y < 7);
    const g = grp(K.mesh(v, S, { ground: 0, mat: K.M.cut }));
    const c = n => K.mesh(V().box(-3, 32, -3, 6, 10, 6, n), S, { cast: false });
    const on = c('isik'), off = c('buz2'); on.visible = false; g.add(on, off);
    g.userData.yak = a => { on.visible = a; off.visible = !a; };
    return g;
  };
  M.tabela = function () {
    const v = V().box(0, 0, 0, 1, 11, 1, 'komur').box(-4, 7, 1, 9, 3, 1, 'komur2').box(-4, 10, 0, 9, 1, 2, 'kar');
    return K.mesh(v, S, { ground: 0 });
  };
  M.kuyu = function () {
    const v = V().cyl(0, 0, 0, 6, 5, 'buz2').cyl(0, 1, 0, 4, 5, null).cyl(0, 0, 0, 4, 1, 'buz3').snowTop('kar', (x, y) => y > 3);
    v.box(-6, 5, 0, 1, 13, 1, 'komur').box(5, 5, 0, 1, 13, 1, 'komur').box(-5, 11, 0, 10, 1, 1, 'komur');
    for (let j = 0; j < 4; j++) { v.box(-7, 14 + j, -5 + j, 14, 1, 2, 'buz').box(-7, 14 + j, 4 - j, 14, 1, 2, 'buz'); }
    v.box(-7, 18, -1, 14, 1, 3, 'kar');
    return K.mesh(v, S, { ground: 0, mat: K.M.cut });
  };
  M.kizak = function () {
    const v = V().box(-4, 0, -8, 1, 1, 16, 'komur').box(3, 0, -8, 1, 1, 16, 'komur').box(-4, 3, -7, 8, 1, 14, 'mercan').set(-4, 1, 7, 'komur').set(3, 1, 7, 'komur');
    [-6, 5].forEach(z => v.box(-4, 1, z, 1, 2, 1, 'komur').box(3, 1, z, 1, 2, 1, 'komur')); v.box(-3, 4, -6, 6, 1, 9, 'kar');
    return K.mesh(v, S, { ground: 0 });
  };
  M.odunluk = function () {
    const v = V();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6 - j; i++) v.box(-9 + i * 3 + j * 1.5 | 0, j * 3, -3, 2, 2, 7, 'komur2').box(-9 + i * 3 + j * 1.5 | 0, j * 3, 4, 2, 2, 1, 'ten');
    return K.mesh(v.snowTop('kar', (x, y) => y > 8), .1, { ground: 0 });
  };

  /* ---------------- Hayvanlar ---------------- */
  M.kedi = function () {
    const s = .075, b = V().box(-3, 3, -5, 6, 5, 10, 'kar').box(-3, 7, -5, 6, 1, 4, 'komur2');
    const h = V().box(-3, 0, 0, 7, 6, 5, 'kar').box(-3, 6, 1, 2, 2, 2, 'komur2').box(2, 6, 1, 2, 2, 2, 'komur2').box(-2, 3, 5, 1, 1, 1, 'goz').box(2, 3, 5, 1, 1, 1, 'goz').box(0, 2, 5, 1, 1, 1, 'mercan');
    const k = V().box(0, 0, -1, 1, 1, 5, 'kar').box(0, 0, -5, 1, 4, 4, null).box(0, 0, -6, 1, 1, 6, 'kar').box(0, 1, -6, 1, 4, 1, 'komur2');
    const g = new T.Group(), in_ = new T.Group();
    const B = K.mesh(b, s), H = K.mesh(h, s), Q = K.mesh(k, s); H.position.set(0, 6 * s, 5 * s); Q.position.set(0, 7 * s, -5 * s);
    const L = [[-2, 3], [2, 3], [-2, -3], [2, -3]].map(([x, z]) => { const m = K.mesh(V().box(-1, -3, -1, 2, 3, 2, 'kar').box(-1, -3, -1, 2, 1, 2, 'buz2'), s); m.position.set(x * s, 3 * s, z * s); return m; });
    in_.add(B, H, Q, ...L); g.add(in_); g.userData = { H, Q, L, in: in_ };
    g.userData.poz = (t, w) => {
      L[0].rotation.x = L[3].rotation.x = Math.sin(t * 12) * w; L[1].rotation.x = L[2].rotation.x = -Math.sin(t * 12) * w;
      Q.rotation.y = Math.sin(t * 2.4) * .5; in_.position.y = Math.abs(Math.sin(t * 12)) * .03 * w;
    };
    return g;
  };
  M.tavsan = function () {
    const s = .07, v = V().box(-2, 0, -3, 4, 4, 6, 'kar').box(-2, 3, 1, 4, 4, 4, 'kar').box(-2, 7, 1, 1, 4, 1, 'kar').box(1, 7, 1, 1, 4, 1, 'kar').set(-2, 5, 4, 'goz').set(1, 5, 4, 'goz').set(0, 4, 5, 'mercan').set(-1, 4, 5, 'mercan').box(-1, 2, -4, 2, 2, 1, 'kar');
    return K.mesh(v, s, { ground: 0 });
  };

  /* ---------------- Oda eşyaları ---------------- */
  const E = (M.esya = {});
  const mk = (v, o) => K.mesh(v, S, Object.assign({ ground: 0 }, o));
  E.soba = () => mk(V().box(-5, 0, -4, 1, 2, 1, 'komur').box(4, 0, -4, 1, 2, 1, 'komur').box(-5, 0, 3, 1, 2, 1, 'komur').box(4, 0, 3, 1, 2, 1, 'komur')
    .box(-5, 2, -4, 10, 9, 8, 'komur').box(-6, 11, -5, 12, 1, 10, 'komur2').box(-3, 4, 3, 6, 5, 1, 'isik').box(0, 4, 3, 1, 5, 1, 'komur').box(-1, 12, -2, 3, 16, 3, 'komur2').box(2, 12, 1, 4, 3, 3, 'gri'));
  E.masa = (w, d) => mk(V().box(0, 6, 0, w, 1, d, 'kar').box(0, 5, 0, w, 1, d, 'buz2').box(0, 0, 0, 1, 5, 1, 'komur2').box(w - 1, 0, 0, 1, 5, 1, 'komur2').box(0, 0, d - 1, 1, 5, 1, 'komur2').box(w - 1, 0, d - 1, 1, 5, 1, 'komur2'), { origin: [w / 2, 0, d / 2] });
  E.tabure = () => mk(V().box(-2, 3, -2, 5, 1, 5, 'komur2').box(-2, 0, -2, 1, 3, 1, 'komur2').box(2, 0, -2, 1, 3, 1, 'komur2').box(-2, 0, 2, 1, 3, 1, 'komur2').box(2, 0, 2, 1, 3, 1, 'komur2'));
  E.yatak = () => mk(V().box(-5, 1, -9, 10, 3, 18, 'komur2').box(-5, 4, -8, 10, 2, 17, 'kar').box(-5, 5, -2, 10, 2, 11, 'mercan').box(-5, 5, -3, 10, 2, 2, 'kar').box(-4, 6, -8, 8, 2, 4, 'kar').box(-5, 0, -9, 10, 10, 1, 'komur2').box(-5, 0, -9, 1, 1, 1, 'komur2').box(-5, 0, 8, 10, 6, 1, 'komur2'));
  E.raf = (w) => { const v = V().box(0, 0, 0, w, 1, 3, 'komur2').box(0, 9, 0, w, 1, 3, 'komur2'); for (let i = 1; i < w - 1; i += 2) { const h = 3 + (i * 7 % 4); v.box(i, 1, 0, 1, h, 2, ['buz3', 'kar', 'gri', 'buz2'][i * 5 % 4]); if (i % 3) v.box(i, 10, 0, 1, 2 + (i * 5 % 3), 2, ['kar', 'buz3', 'mercan', 'gri'][i * 3 % 4]); } return mk(v, { ground: undefined }); };
  E.hali = (w, d, c) => { const v = V(); for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const e = Math.min(i, j, w - 1 - i, d - 1 - j); v.set(i, 0, j, e === 1 ? (c || 'mercan') : e < 1 ? 'kar' : ((i + j) % 6 === 0 ? 'buz2' : 'buz')); } return K.mesh(v, S, { origin: [w / 2, .72, d / 2], cast: false }); };
  E.saat = (h) => { // ayaklı saat
    const v = V().box(-5, 0, -3, 10, 2, 6, 'komur').box(-4, 2, -2, 8, h, 5, 'komur2').box(-5, h + 2, -3, 10, 9, 6, 'komur').box(-4, h + 11, -2, 8, 1, 5, 'komur').box(-2, h + 12, -1, 4, 1, 3, 'komur');
    v.box(-3, 4, 2, 6, h - 4, 1, 'buz').box(0, 6, 3, 1, h - 8, 1, 'gri').box(-1, 5, 3, 2, 2, 1, 'mercan');
    const g = grp(mk(v));
    const y = c => K.mesh(V().box(-4, h + 3, 3, 8, 7, 1, c), S, { cast: false });
    const off = y('kar'), on = y('isik'); on.visible = false; g.add(off, on);
    g.add(K.mesh(V().box(0, h + 6, 4, 1, 3, 1, 'komur').box(0, h + 6, 4, 3, 1, 1, 'komur'), S, { cast: false }));
    g.userData = { yak: a => { on.visible = a; off.visible = !a; }, top: (h + 13) * S };
    return g;
  };
  E.firin = () => { // taş fırın
    const v = V().box(-12, 0, -8, 24, 14, 13, 'buz2'); v.ball(0, 13, -2, [12, 9, 8], 'buz', (x, y) => y > 12);
    v.box(-5, 4, 0, 10, 8, 5, null).box(-4, 12, 0, 8, 1, 5, null).box(-6, 3, 4, 12, 1, 3, 'komur2').box(-6, 4, 4, 1, 9, 1, 'komur2').box(5, 4, 4, 1, 9, 1, 'komur2').box(-5, 12, 4, 10, 1, 1, 'komur2').box(-3, 22, -4, 6, 10, 5, 'komur2');
    const g = grp(mk(v)); const c = n => mk(V().box(-5, 4, 0, 10, 8, 1, n), { cast: false, ground: undefined });
    const on = c('isik'), off = c('komur'); on.visible = false; g.add(on, off); g.userData.yak = a => { on.visible = a; off.visible = !a; };
    return g;
  };
  E.kutuk = () => { const v = V(); for (let x = -3; x < 3; x++) for (let y = 0; y < 6; y++) { const r = Math.hypot(x + .5, y - 2.5); if (r < 3.3) v.box(x, y, -3, 1, 1, 7, r > 2.3 ? 'komur2' : 'ten'); } return mk(v); };
  E.fici = (c) => mk(V().cyl(0, 0, 0, 3.2, 7, c || 'kar2').cyl(0, 1, 0, 3.6, 1, 'komur2').cyl(0, 5, 0, 3.6, 1, 'komur2').cyl(0, 2, 0, 3.6, 3, c || 'kar2'));
  E.tezgah = (w) => mk(V().box(0, 0, 0, w, 7, 6, 'buz').box(0, 7, 0, w, 1, 6, 'komur2').box(2, 8, 1, 4, 2, 3, 'havuc').box(8, 8, 2, 4, 2, 3, 'havuc'), {});
  E.mum = () => { // mum ayağı
    const g = grp(mk(V().box(-2, 0, -2, 4, 1, 4, 'komur').box(-1, 1, -1, 2, 5, 2, 'komur').box(-2, 6, -2, 4, 1, 4, 'komur').box(-1, 7, -1, 2, 3, 2, 'kar')));
    const a = K.mesh(V().box(-1, 10, -1, 2, 2, 2, 'isik').box(0, 12, 0, 1, 1, 1, 'isik').set(-1, 12, -1, 'kor'), S, { cast: false }); g.add(a);
    g.userData.yak = x => { a.visible = x; }; g.userData.alev = a; return g;
  };
  E.sandik = () => { const g = grp(mk(V().box(-5, 0, -3, 10, 5, 7, 'komur2').box(-5, 2, 4, 10, 1, 1, 'komur'))); const k = K.mesh(V().box(-5, 0, 0, 10, 2, 7, 'komur').box(-1, 0, 7, 2, 2, 1, 'mercan'), S); k.position.set(0, 5 * S, -3 * S); g.add(k); g.userData.kapak = k; return g; };
  E.sepet = () => mk(V().cyl(0, 0, 0, 5, 3, 'komur2').cyl(0, 1, 0, 4, 3, null).cyl(0, 1, 0, 4, 1, 'mercan'));
  E.ayna = () => { const v = V().box(-1, 0, -1, 2, 1, 2, 'komur').box(-3, 1, -1, 6, 1, 2, 'komur').box(-4, 2, 0, 8, 8, 1, 'buz').box(-4, 2, 0, 1, 8, 1, 'buz3').box(3, 2, 0, 1, 8, 1, 'buz3').box(-4, 9, 0, 8, 1, 1, 'buz3').set(-2, 7, 1, 'kar').set(-1, 8, 1, 'kar').set(-2, 7, -1, 'kar'); return mk(v, { origin: [0, 0, .5] }); };
  E.mercek = () => { const v = V().box(-3, 0, -3, 5, 3, 6, 'komur').box(-2, 3, -1, 2, 1, 2, 'komur').box(-4, 4, -3, 6, 5, 6, 'komur2').box(2, 4, -2, 1, 5, 4, 'isik'); return mk(v); };
  E.buzkup = () => { const g = grp(mk(V().box(-4, 0, -4, 8, 8, 8, 'buz2').box(-3, 8, -3, 6, 1, 6, 'buz').box(-3, 2, 4, 6, 4, 1, 'buz').box(-5, 2, -3, 1, 4, 6, 'buz').box(-4, 5, 4, 2, 2, 1, 'kar'))); return g; };
  E.korTas = () => K.mesh(V().ball(0, 0, 0, 2.6, 'kor').box(-1, -1, -1, 2, 2, 2, 'isik'), .085);
  E.pusula = () => mk(V().box(-6, 0, -1, 1, 9, 1, 'komur').box(5, 0, -1, 1, 9, 1, 'komur').box(0, 0, 4, 1, 9, 1, 'komur').cyl(0, 9, 0, 2, 1, 'komur').box(-2, 10, -7, 4, 3, 13, 'komur2').box(-3, 9, 5, 6, 5, 3, 'komur').box(-2, 10, 8, 4, 3, 1, 'buz')); // teleskop
  E.pencere = () => { const v = V(); v.box(-6, 0, 0, 12, 12, 1, 'komur2').box(-5, 1, 0, 10, 10, 1, 'kar').box(-1, 1, 0, 2, 10, 1, 'komur2').box(-5, 5, 0, 10, 1, 1, 'komur2').box(-7, -1, 0, 14, 1, 3, 'kar'); return K.mesh(v, S, { cast: false }); };
  E.not = () => K.mesh(V().box(-3, 0, 0, 6, 7, 1, 'kar').box(-2, 5, 1, 4, 1, 1, 'gri').box(-2, 3, 1, 4, 1, 1, 'gri').box(-2, 1, 1, 3, 1, 1, 'gri').set(0, 7, 0, 'mercan'), .09, { cast: false });

  /* Ele geçen parçaların küçük hâlleri */
  M.parca = {
    komur: () => K.mesh(V().box(-4, 0, -3, 2, 2, 2, 'goz').box(0, 0, -3, 2, 2, 2, 'komur').box(-3, 0, 1, 2, 2, 2, 'komur').box(1, 0, 1, 2, 2, 2, 'goz'), .08),
    havuc: () => K.mesh(V().box(-1, 0, 0, 3, 3, 2, 'havuc').box(-1, 0, 2, 2, 2, 3, 'havuc').box(0, 0, 5, 1, 1, 3, 'havuc').box(-1, 1, -2, 2, 1, 2, 'komur2'), .08),
    sapka: () => K.mesh(V().box(-6, 0, -6, 12, 1, 12, 'komur').box(-4, 1, -4, 8, 7, 8, 'komur').box(-4, 2, -4, 8, 1, 8, 'mercan'), .055),
    atki: () => K.mesh(V().cyl(0, 0, 0, 5, 2, 'mercan').cyl(0, 0, 0, 3, 2, null).box(2, -3, 3, 3, 4, 2, 'mercan').box(2, -3, 3, 3, 1, 2, 'mercan2'), .07),
    kor: () => E.korTas()
  };
})();
