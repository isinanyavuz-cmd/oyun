/* Diyarlar: köyün çevresindeki orman, dağ, donmuş deniz ve kar kalesindeki yapılar ile canlılar.
   Modeller burada örülür ve W.diyarKur içinde yerlerine konur. Oyun kuralları bolum2.js dosyasındadır. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, W = K.dunya, S = M.S, Vox = K.Vox, V = () => new Vox();
  const Y = (M.diyar = {}), dis = (v, o) => K.mesh(v, S, Object.assign({ ground: 0, mat: K.M.cut }, o));
  const grp = (...a) => { const g = new T.Group(); a.forEach(m => g.add(m)); return g; };

  /* ---------------- Toplananlar ---------------- */
  Y.tane = function (s) { // Ayaz'ın bir anısını taşıyan büyük kar tanesi: altı kollu kristal
    const v = V(), kol = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    kol.forEach(([a, b], n) => { const L = n < 4 ? 9 : 5; for (let i = 2; i < L; i++) v.set(a * i, b * i, 0, i % 3 ? 'buz2' : 'buz3'); if (n < 4) for (const i of [5, 7]) for (const j of [1, 2]) { v.set(a * i + (b ? j : 0), b * i + (a ? j : 0), 0, 'buz3'); v.set(a * i - (b ? j : 0), b * i - (a ? j : 0), 0, 'buz3'); } });
    v.box(-1, -1, 0, 3, 3, 1, 'kor').box(0, 0, -1, 1, 1, 3, 'isik'); return K.mesh(v, s || .085, { origin: [.5, .5, .5] });
  };
  Y.isilti = () => K.geo(V().box(0, -2, 0, 1, 5, 1, 'altin').box(-2, 0, 0, 5, 1, 1, 'altin').box(-1, -1, 0, 3, 3, 1, 'altin').set(0, 0, 1, 'isik').set(0, 0, -1, 'isik'), .1, { origin: [.5, .5, .5] });
  Y.buzkalp = () => K.mesh(V().box(-3, 1, 0, 3, 2, 2, 'buzisi').box(1, 1, 0, 3, 2, 2, 'buzisi').box(-3, -1, 0, 7, 2, 2, 'buzisi').box(-2, -2, 0, 5, 1, 2, 'buzisi').box(-1, -3, 0, 3, 1, 2, 'buzisi').set(0, -4, 0, 'buzisi').set(-2, 2, 2, 'kar').box(0, 0, 2, 1, 1, 1, 'isik'), .1, { origin: [.5, 0, 1] });
  Y.top = () => K.geo(V().ball(0, 0, 0, 2.3, 'kar2'), .09);
  Y.nisan = () => { const v = V(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283; v.set(Math.round(Math.cos(a) * 6), 0, Math.round(Math.sin(a) * 6), 'mercan'); } v.box(-1, 0, -1, 2, 1, 2, 'mercan'); return K.mesh(v, .1, { cast: false, origin: [0, .3, 0] }); };
  Y.bayrak = () => { const v = V().box(0, 0, 0, 1, 14, 1, 'komur').box(1, 9, 0, 6, 4, 1, 'mercan').set(6, 10, 0, null).set(6, 11, 0, null).set(0, 14, 0, 'kar'); return K.geo(v, S, { ground: 0 }); };

  /* ---------------- Orman ---------------- */
  Y.ulucam = function () {
    const v = V().box(-3, 0, -3, 6, 6, 6, 'komur'), on = V(), of = V(); let y = 4, R = 15;
    for (let t = 0; t < 6; t++) { for (let j = 0; j < 6; j++) v.cyl(0, y + j, 0, Math.max(1, R - j * R * .1), 1, j === 0 ? 'buz2' : j < 3 ? 'buz' : 'kar');
      for (let i = 0; i < 9 - t; i++) { const a = i / (9 - t) * 6.283 + t, r = R - .2, q = [Math.round(Math.cos(a) * r) - 1, y, Math.round(Math.sin(a) * r) - 1, 2, 2, 2]; on.box(...q, i % 3 ? 'altin' : 'kor'); of.box(...q, i % 3 ? 'gri' : 'mercan'); } y += 5; R *= .78; }
    v.box(-1, y, -1, 2, 3, 2, 'kar'); const yil = c => V().box(-1, y + 3, -1, 2, 7, 2, c).box(-4, y + 5, -1, 8, 2, 2, c).box(-2, y + 4, -1, 4, 4, 2, c), k = v => K.mesh(v, .22, { ground: 0, mat: K.M.cut });
    const a = grp(k(on), k(yil('altin'))), b = grp(k(of), k(yil('buz3'))), g = grp(k(v), a, b); a.visible = false; g.userData.yak = x => { a.visible = x; b.visible = !x; }; return g;
  };
  Y.kamp = function () {
    const v = V(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; v.box(Math.round(Math.cos(a) * 5) - 1, 0, Math.round(Math.sin(a) * 5) - 1, 2, 2, 2, i % 2 ? 'gri' : 'buz3'); }
    v.box(-4, 0, -1, 8, 1, 2, 'komur2').box(-1, 1, -4, 2, 1, 8, 'komur2'); for (const x of [-13, 9]) v.box(x, 0, -5, 4, 3, 10, 'komur2').box(x, 3, -5, 4, 1, 10, 'kar');
    const a = K.mesh(V().box(-2, 2, -2, 4, 3, 4, 'kor').box(-1, 5, -1, 2, 3, 2, 'altin').box(-1, 2, 1, 2, 2, 2, 'altin').set(0, 8, 0, 'kor'), S, { cast: false }), g = grp(dis(v), a); g.userData.alev = a; a.visible = false; g.userData.yak = x => { a.visible = x; }; return g;
  };
  Y.baykus = function () {
    const b = grp(K.mesh(V().box(-3, 0, -2, 6, 7, 5, 'kar2').box(-4, 1, -2, 1, 5, 4, 'buz3').box(3, 1, -2, 1, 5, 4, 'buz3').box(-2, 2, 3, 1, 1, 1, 'gri').box(1, 3, 3, 1, 1, 1, 'gri').box(-1, 1, 3, 1, 1, 1, 'gri').box(-2, -1, 1, 1, 1, 2, 'havuc').box(1, -1, 1, 1, 1, 2, 'havuc'), S)), h = K.mesh(V().box(-3, 0, -2, 6, 5, 5, 'kar').box(-3, 5, 0, 1, 2, 1, 'gri').box(2, 5, 0, 1, 2, 1, 'gri').box(-3, 1, 3, 2, 3, 1, 'altin').box(1, 1, 3, 2, 3, 1, 'altin').set(-2, 2, 4, 'goz').set(1, 2, 4, 'goz').box(-1, 1, 3, 2, 1, 2, 'havuc'), S);
    h.position.y = 7 * S; b.add(h); b.position.y = 8 * S; const g = grp(dis(V().cyl(0, 0, 0, 4.5, 7, 'komur2').cyl(0, 6, 0, 3.6, 1, 'ten').box(4, 2, 0, 3, 1, 1, 'komur2').box(-6, 0, 2, 3, 2, 2, 'komur2').snowTop('kar', (x, y) => y < 5)), b); g.userData = { h, b }; return g;
  };
  Y.buyukcali = () => K.mesh(V().ball(0, 2, 0, [8, 6, 5], 'kar', (x, y) => y >= 0).ball(5, 1, 2, [5, 4, 4], 'kar2', (x, y) => y >= 0).ball(-5, 1, -1, [5, 5, 4], 'kar2', (x, y) => y >= 0), .13, { ground: 0, mat: K.M.cut });
  Y.tilki = function () {
    const s = .085, c = 'mercan', b = V().box(-2, 3, -5, 5, 5, 10, c).box(-2, 3, -4, 5, 1, 8, 'kar'), h = V().box(-3, 0, 0, 7, 6, 5, c).box(-3, 0, 1, 7, 2, 4, 'kar').box(-1, 0, 5, 3, 2, 3, 'kar').box(0, 1, 8, 1, 1, 1, 'goz').box(-3, 6, 1, 2, 2, 2, c).box(2, 6, 1, 2, 2, 2, c).set(-3, 8, 1, 'komur').set(3, 8, 1, 'komur').box(-2, 3, 5, 1, 2, 1, 'goz').box(2, 3, 5, 1, 2, 1, 'goz'), q = V().box(-1, -1, -4, 3, 3, 4, c).box(-2, -2, -9, 5, 5, 5, c).box(-1, -1, -12, 3, 3, 3, 'kar');
    const g = new T.Group(), ic = new T.Group(), B = K.mesh(b, s), H = K.mesh(h, s), Q = K.mesh(q, s); H.position.set(0, 6 * s, 4 * s); Q.position.set(0, 7 * s, -5 * s); Q.rotation.x = .5;
    const L = [[-1, 3], [2, 3], [-1, -3], [2, -3]].map(([x, z]) => { const m = K.mesh(V().box(-1, -3, -1, 2, 3, 2, 'komur'), s); m.position.set(x * s, 3 * s, z * s); return m; }); ic.add(B, H, Q, ...L); g.add(ic);
    g.userData = { H, Q, poz(t, w) { L[0].rotation.x = L[3].rotation.x = Math.sin(t * 15) * w; L[1].rotation.x = L[2].rotation.x = -Math.sin(t * 15) * w; Q.rotation.y = Math.sin(t * (w ? 9 : 3)) * .5; ic.position.y = Math.abs(Math.sin(t * 15)) * .09 * w; H.rotation.z = w ? 0 : Math.sin(t * 1.3) * .12; } }; return g;
  };
  Y.pati = () => K.geo(V().set(-2, 0, 0, 'havuc').set(1, 0, 0, 'havuc').set(-1, 0, 2, 'havuc').set(2, 0, 2, 'havuc'), .085, { origin: [.5, .6, 1] });

  /* ---------------- Dağ ---------------- */
  Y.teleferik = () => dis(V().box(-14, 0, -8, 28, 2, 16, 'buz2').box(-12, 2, -6, 1, 16, 1, 'komur').box(11, 2, -6, 1, 16, 1, 'komur').box(-12, 2, 5, 1, 16, 1, 'komur').box(11, 2, 5, 1, 16, 1, 'komur').box(-14, 18, -8, 28, 1, 16, 'komur2').box(-14, 19, -8, 28, 2, 16, 'kar').box(-6, 14, 6, 12, 4, 1, 'mercan').box(-4, 15, 7, 8, 1, 1, 'kar').box(-10, 2, -5, 8, 4, 2, 'komur2').snowTop('kar', (x, y) => y < 3));
  Y.kabin = () => K.mesh(V().box(-5, 0, -4, 10, 1, 8, 'mercan').box(-5, 1, -4, 10, 3, 1, 'mercan').box(-5, 1, 3, 10, 3, 1, 'mercan').box(-5, 1, -4, 1, 3, 8, 'mercan2').box(4, 1, -4, 1, 3, 8, 'mercan2').box(-5, 4, -4, 1, 10, 1, 'komur').box(4, 4, -4, 1, 10, 1, 'komur').box(-5, 4, 3, 1, 10, 1, 'komur').box(4, 4, 3, 1, 10, 1, 'komur').box(-6, 14, -5, 12, 1, 10, 'mercan').box(-1, 15, -1, 2, 5, 2, 'komur').box(-6, 15, -5, 12, 1, 4, 'kar').box(-6, 15, 1, 12, 1, 4, 'kar'), S, { mat: K.M.cut });
  Y.zirve = () => dis(V().ball(0, 0, 0, [6, 3, 5], 'buz3', (x, y) => y >= 0).snowTop('kar').box(0, 0, 0, 1, 26, 1, 'komur').box(1, 19, 0, 9, 6, 1, 'mercan').box(4, 21, 0, 2, 2, 1, 'kar'));
  Y.kapi = () => dis(V().box(-26, 0, 0, 2, 20, 2, 'komur').box(24, 0, 0, 2, 20, 2, 'komur').box(-26, 17, 0, 52, 5, 1, 'mercan').box(-26, 22, -1, 52, 1, 4, 'kar').box(-20, 18, 1, 40, 1, 1, 'kar').box(-20, 20, 1, 40, 1, 1, 'kar'));
  Y.degirmen = function () {
    const v = V(); for (let y = 0; y < 34; y++) v.cyl(0, y, 0, 11 - y * .13, 1, y % 5 === 1 ? 'buz' : 'kar2'); v.box(-12, 0, -12, 24, 2, 24, 'buz2'); for (let j = 0; j < 8; j++) v.cyl(0, 34 + j, 0, 9 - j, 1, j ? 'mercan' : 'komur2'); v.snowTop('kar', (x, y) => y > 33 && y % 2 === 0);
    v.box(-5, 2, 9, 10, 13, 3, 'komur2').box(-4, 2, 11, 8, 12, 1, 'mercan').box(-3, 21, 7, 6, 5, 3, 'komur2').box(-2, 22, 9, 4, 3, 1, 'isik');
    const k = V().box(-1, -1, 0, 3, 3, 3, 'komur'); for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) for (let i = 2; i < 23; i++) { k.set(a * i, b * i, 1, 'komur'); if (i > 6) for (let j = 1; j < 5; j++) k.set(a * i + b * j, b * i - a * j, 1, i % 4 && j < 4 ? 'kar' : 'gri'); }
    const p = dis(k, { ground: undefined, origin: [.5, .5, 0] }); p.position.set(0, 31 * S, 11 * S); const g = grp(dis(v), p); g.userData.pervane = p; return g;
  };
  Y.kaplica = function () {
    const v = V(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; v.ball(Math.round(Math.cos(a) * 19), 0, Math.round(Math.sin(a) * 15), [4, 3 + i % 2, 3], i % 3 ? 'gri' : 'buz3', (x, y) => y >= 0); } v.snowTop('kar', (x, y, z) => (x * 7 + z * 3 & 3) > 0); v.cyl(0, 0, 0, 16, 1, 'buz3');
    const su = K.mesh(V().cyl(0, 1, 0, 15.5, 1, 'buz2'), S, { cast: false }), g = grp(dis(v), su); su.scale.set(1.1, 1, .88); g.userData.su = su; return g;
  };
  Y.kapibara = () => { const g = grp(K.mesh(V().box(-4, 0, -7, 8, 6, 13, 'kahve').box(-3, 3, 5, 6, 7, 7, 'kahve').box(-3, 3, 11, 6, 4, 2, 'komur2').box(-3, 10, 6, 1, 1, 2, 'komur2').box(2, 10, 6, 1, 1, 2, 'komur2').box(-4, 8, 8, 1, 1, 2, 'goz').box(3, 8, 8, 1, 1, 2, 'goz').box(-1, 10, 8, 3, 2, 3, 'mercan').set(0, 12, 9, 'komur'), .1)); return g; };

  /* ---------------- Donmuş deniz ---------------- */
  Y.penguen = function (s, bebek) {
    const g = new T.Group(), ic = new T.Group(), a = bebek ? 'gri' : 'komur', b = K.mesh(V().box(-3, 1, -2, 7, 7, 5, a).box(-2, 1, 3, 5, 6, 1, 'kar').box(-2, 8, -2, 5, 5, 5, a).box(-1, 8, 3, 3, 3, 1, 'kar').set(-1, 10, 3, 'goz').set(1, 10, 3, 'goz').box(0, 9, 4, 1, 1, 2, 'havuc').box(-2, 0, 0, 2, 1, 4, 'havuc').box(1, 0, 0, 2, 1, 4, 'havuc').box(0, 1, -3, 1, 2, 1, a), s, { origin: [.5, 0, .5] });
    const k = x => { const m = K.mesh(V().box(0, -5, -1, 1, 5, 3, a), s, { origin: [.5, 0, .5] }); m.position.set(x * 3.9 * s, 7.4 * s, 0); return m; }, L = k(-1), R = k(1); ic.add(b, L, R); if (!bebek) ic.add(K.mesh(V().box(-3, 7, -3, 7, 1, 7, 'mercan').box(1, 4, 4, 2, 3, 1, 'mercan'), s, { origin: [.5, 0, .5] })); g.add(ic);
    g.userData.poz = (t, w) => { ic.rotation.z = Math.sin(t * 12) * .2 * w; ic.position.y = Math.abs(Math.sin(t * 12)) * .06 * w; L.rotation.z = -.2 - (w ? .5 : .1) * Math.abs(Math.sin(t * (w ? 12 : 2))); R.rotation.z = -L.rotation.z; }; return g;
  };
  Y.iglu = () => K.mesh(V().ball(0, 0, 0, [13, 12, 12], 'kar2', (x, y) => y >= 0).ball(0, 0, 0, [13, 12, 12], 'buz', (x, y, z) => y >= 0 && (y % 4 === 3 || ((x + (y >> 2) * 3 + 60) % 6 === 0 && Math.abs(z) > 3))).box(-5, 0, 9, 10, 8, 7, 'kar').box(-3, 0, 6, 6, 6, 11, null).box(-3, 0, 8, 6, 6, 1, 'komur').box(-5, 8, 10, 10, 1, 6, 'buz'), .17, { ground: 0, mat: K.M.cut });
  Y.gemi = function () { // buza saplanmış yelkenli, burnu doğuya
    const v = V(); for (let x = -22; x < 24; x++) { const u = x > 6 ? (x - 6) / 18 : x < -16 ? (-16 - x) / 12 : 0, w = Math.max(1, Math.round(8 * (1 - u * u))), kal = x > 10 ? x - 10 >> 1 : 0; for (let y = Math.max(0, kal - 3); y < 10 + (x > 14 ? x - 14 >> 1 : x < -14 ? 3 : 0); y++) { const e = Math.max(1, w - (y < 3 ? 2 - (y >> 1) : 0)); v.box(x, y, -e, 1, 1, 2 * e, y === 8 ? 'mercan' : y % 3 === 0 ? 'komur' : 'komur2'); } }
    v.snowTop('kar'); for (const [x, h] of [[-8, 38], [6, 32]]) { v.box(x, 8, -1, 2, h, 2, 'komur'); for (const y of [h - 4, h - 18]) { v.box(x, y, -9, 1, 1, 18, 'komur'); for (let j = 1; j < 11; j++) for (let z = -8 + (j > 8 ? 2 : 0); z < 8; z++) if ((z * 5 + j * 3 + h) % 17) v.set(x + 1 + (j > 2 && j < 9 ? 1 : 0), y - j, z, j % 5 === 2 ? 'buz2' : 'kar'); } v.box(x + 1, 8 + h, 0, 5, 2, 1, 'mercan'); }
    v.box(-20, 13, -5, 7, 5, 10, 'komur2').box(-21, 18, -6, 9, 1, 12, 'kar').box(-18, 14, 5, 3, 3, 1, 'isik'); for (let i = 0; i < 14; i++) v.ball(-24 + i * 4, 0, i % 2 ? 9 : -9, [3, 2 + i % 3, 2], 'buz2', (x, y) => y >= 0); return K.mesh(v, .22, { ground: 0, mat: K.M.cut });
  };
  Y.dfener = function () {
    const v = V().box(-9, 0, -9, 18, 3, 18, 'buz3'); for (let y = 3; y < 44; y++) v.cyl(0, y, 0, 7 - y * .05, 1, (y - 3) % 14 < 7 ? 'kar' : 'mercan'); v.cyl(0, 44, 0, 7, 1, 'komur'); for (const [x, z] of [[-4, -4], [3, -4], [-4, 3], [3, 3]]) v.box(x, 45, z, 1, 7, 1, 'komur'); for (let j = 0; j < 5; j++) v.cyl(0, 52 + j, 0, 6 - j, 1, j ? 'mercan' : 'komur'); v.box(-2, 3, 6, 4, 8, 1, 'komur').snowTop('kar', (x, y) => y < 4 || y > 51);
    const c = n => K.mesh(V().box(-2, 45, -2, 4, 6, 4, n), .17, { mat: K.M.cut }), on = c('altin'), off = c('buz2'), hz = K.mesh(V().box(3, 47, -1, 46, 2, 2, 'altin').box(-49, 47, -1, 46, 2, 2, 'altin'), .17, { cast: false, mat: new K.mat({}) }); hz.material.uniforms.uFade.value = .72; on.visible = hz.visible = false;
    const g = grp(K.mesh(v, .17, { ground: 0, mat: K.M.cut }), on, off, hz); g.userData = { hz, yak(a) { on.visible = hz.visible = a; off.visible = !a; } }; return g;
  };
  Y.magara = function () { // kuzey kıyısındaki buz mağarasının ağzı
    const v = V().ball(0, 0, -4, [26, 24, 12], 'buz2', (x, y) => y >= 0).ball(-20, 0, -2, [12, 15, 9], 'buz3', (x, y) => y >= 0).ball(21, 0, -3, [13, 18, 9], 'buz3', (x, y) => y >= 0).ball(0, 0, 4, [9, 14, 14], null).ball(0, 0, -3, [10, 15, 5], 'lacivert', (x, y) => y >= 0); v.snowTop('kar', (x, y) => y > 5);
    for (const [x, h, z] of [[-13, 9, 8], [-10, 6, 10], [13, 11, 8], [16, 6, 10], [10, 5, 11]]) for (let j = 0; j < h; j++) v.box(x - (j < h / 2 ? 1 : 0), j, z, j < h / 2 ? 3 : 1, 1, j < h / 2 ? 2 : 1, j > h - 3 ? 'kar' : 'buz'); for (const x of [-6, -3, 2, 5]) v.box(x, 13 - (x & 1) * 2, 5, 1, 4, 1, 'buz'); return grp(K.mesh(v, .16, { ground: 0, mat: K.M.cut }));
  };

  /* ---------------- Kale ---------------- */
  Y.kale = function () {
    const v = V(), tug = (x, y) => (y % 4 === 3 || (x + (y >> 2) * 4 + 400) % 8 === 0 ? 'buz' : 'kar2'); for (let x = -60; x < 60; x++) for (let y = 0; y < 12; y++) for (let z = 0; z < 5; z++) v.set(x, y, z, tug(x, y)); for (let x = -60; x < 60; x++) if ((x + 60) % 16 < 5) v.box(x, 12, 0, 1, 4, 5, 'kar');
    for (const c of [-60, 60]) { for (let y = 0; y < 22; y++) v.cyl(c, y, 2, 8, 1, y % 4 === 3 ? 'buz' : 'kar2'); v.cyl(c, 22, 2, 9, 2, 'kar'); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; v.box(Math.round(c + Math.cos(a) * 8) - 1, 24, Math.round(2 + Math.sin(a) * 8) - 1, 2, 3, 2, 'kar2'); } v.box(c, 24, 2, 1, 16, 1, 'komur').box(c + 1, 34, 2, 8, 5, 1, 'mercan'); }
    v.box(-60, 0, -14, 120, 7, 14, 'buz').box(-60, 7, -14, 120, 1, 14, 'kar').box(-5, 0, 5, 10, 9, 1, 'komur2').box(-4, 0, 6, 8, 8, 1, 'mercan2').box(-4, 4, 6, 8, 1, 1, 'komur'); return dis(v);
  };
  Y.cin = function (kral) { // kartopçu: ufak, yuvarlak, miğferli kar cini
    const v = V().ball(0, 4, 0, [5, 4.6, 4.5], 'kar').box(-3, 5, 4, 2, 2, 1, 'goz').box(1, 5, 4, 2, 2, 1, 'goz').box(-1, 3, 4, 2, 1, 1, 'mercan').box(-7, 3, 0, 2, 2, 2, 'mercan').box(5, 3, 0, 2, 2, 2, 'mercan');
    if (kral) { v.box(-4, 9, -4, 8, 2, 8, 'altin'); for (const x of [-4, -1, 2]) for (const z of [-4, 2]) v.box(x, 11, z, 2, 2, 2, 'altin'); v.box(-2, 2, 4, 4, 1, 1, 'komur'); } else v.box(-4, 8, -4, 8, 2, 8, 'gri').box(-3, 10, -3, 6, 1, 6, 'gri').box(-1, 11, -1, 2, 2, 2, 'mercan'); return K.mesh(v, kral ? .17 : .11);
  };
  Y.heykel = n => { // buzdan yontulmuş heykeller
    const v = V().box(-7, 0, -7, 14, 3, 14, 'buz2');
    if (n === 0) v.ball(0, 8, 0, [6, 5, 5], 'buz').ball(0, 15, 2, 4, 'buz').box(-3, 18, 1, 2, 7, 2, 'buz').box(1, 18, 1, 2, 7, 2, 'buz').ball(0, 7, -5, 2, 'buz2');
    else if (n === 1) for (let y = 0; y < 14; y++) { const w = y < 8 ? 1 + y : y < 11 ? 9 : 14 - y + 3; if (y < 11) v.box(-w, 4 + y, -2, w * 2, 1, 4, 'buz'); else for (const s of [-1, 1]) v.box(s > 0 ? 2 : -2 - (15 - y) * 2 + 2, 4 + y, -2, (15 - y) * 2 - 2, 1, 4, 'buz'); }
    else if (n === 2) { v.box(-5, 3, -3, 10, 3, 6, 'buz3').box(-3, 6, -8, 6, 6, 15, 'buz').box(-2, 11, 6, 4, 8, 4, 'buz').box(-2, 16, 9, 4, 3, 4, 'buz').box(-2, 19, 6, 1, 3, 1, 'buz3').box(1, 19, 6, 1, 3, 1, 'buz3').box(-1, 9, -11, 2, 3, 3, 'buz3'); }
    else { v.ball(0, 9, 0, [6, 6, 6], 'buz').ball(0, 17, 0, 4, 'buz').box(-5, 20, -5, 10, 1, 10, 'buz3').box(-3, 21, -3, 6, 5, 6, 'buz3'); }
    v.snowTop('kar', (x, y) => y < 4); return dis(v);
  };
  Y.dilek = function () {
    const v = V().box(-1, 0, -1, 3, 16, 3, 'komur'), R = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .3, y = 9 + i % 4 * 2; for (let j = 1; j < 10; j++) { const x = Math.round(Math.cos(a) * j), z = Math.round(Math.sin(a) * j), q = y + (j * .8 | 0); v.box(x, q, z, 1, 1, 1, 'komur').set(x, q + 1, z, 'kar'); if (j === 6 || j === 9) R.push([x, q, z]); } }
    v.box(-1, 16, -1, 3, 1, 3, 'kar'); const r = V(); R.forEach(([x, y, z], i) => r.box(x, y - 4, z, 1, 4, 1, i % 3 ? 'mercan' : 'altin')); return grp(K.mesh(v, .2, { ground: 0, mat: K.M.cut }), K.mesh(r, .2, { mat: K.M.cut }));
  };
  Y.yigin = () => K.mesh(V().ball(0, 0, 0, [9, 9, 22], 'kar', (x, y) => y >= 0).ball(4, 0, 9, [8, 11, 9], 'kar2', (x, y) => y >= 0).ball(-3, 0, -10, [8, 12, 9], 'kar2', (x, y) => y >= 0), .2, { ground: 0 });

  /* ================= Yerleştirme (world.js zemin kurulduktan sonra çağırır) ================= */
  W.diyarKur = function (s) {
    const D = (W.d = {}), q = W.YER2, koy = (m, k, ry, dx, dz) => W.koy(m, q[k].x + (dx || 0), q[k].z + (dz || 0), ry);
    // geçitleri kapatan yığınlar: yalnız ilk gece durur
    D.yigin = [[-28, 1, 0], [28, 4, 0], [15, -36, Math.PI / 2], [3.5, 34, Math.PI / 2]].map(([x, z, r]) => ({ m: W.koy(Y.yigin(), x, z, r), e: W.daire(x, z, 4) }));
    // yol boyunca mercan flamalar
    const fl = []; W.GECIT.forEach(P => { let kal = 3; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (; kal < l; kal += 9) { const x = a[0] + (b[0] - a[0]) * kal / l + nx * 2, z = a[1] + (b[1] - a[1]) * kal / l + nz * 2; if (Math.max(Math.abs(x) / 24, z > 0 ? z / 30 : -z / 30) > 1 && !W.buzda(x, z) && Math.hypot(x - W.ARENA.x, z - W.ARENA.z) > 11) fl.push([x, z]); } kal -= l; } });
    const fm = new T.InstancedMesh(Y.bayrak(), K.M.std, fl.length), o = new T.Object3D(); fl.forEach(([x, z], i) => { o.position.set(x, W.h(x, z), z); o.updateMatrix(); fm.setMatrixAt(i, o.matrix); W.daire(x, z, .15); }); fm.castShadow = true; fm.computeBoundingSphere(); s.add(fm); D.flama = fm;

    D.kamp = koy(Y.kamp(), 'kamp', .2); W.daire(q.kamp.x, q.kamp.z, .9); D.baykus = koy(Y.baykus(), 'baykus', .2); W.daire(q.baykus.x, q.baykus.z, .75); D.ulucam = koy(Y.ulucam(), 'ulucam'); W.daire(q.ulucam.x, q.ulucam.z, 1.6);
    D.cali = W.CALI.map(([x, z], i) => { W.daire(x, z, 1); return W.koy(Y.buyukcali(), x, z, i % 2 ? .5 : -.4); });
    D.teleferik = koy(Y.teleferik(), 'teleferik', 0); W.kutu(q.teleferik.x, q.teleferik.z - .6, 3.6, .8); D.kabin = W.koy(Y.kabin(), q.teleferik.x, q.teleferik.z, 0, .3); D.zirve = koy(Y.zirve(), 'zirve'); W.daire(q.zirve.x, q.zirve.z, .8);
    const bit = W.pist.yer(W.pist.boy, 0), bas = W.pist.yer(7, 0); D.varis = W.koy(Y.kapi(), bit.x, bit.z, Math.atan2(bit.dx, bit.dz)); D.cikis = W.koy(Y.kapi(), bas.x, bas.z, Math.atan2(bas.dx, bas.dz)); D.cikis.scale.setScalar(.8);
    D.degirmen = koy(Y.degirmen(), 'degirmen', .1); W.daire(q.degirmen.x, q.degirmen.z, 1.7); D.kaplica = koy(Y.kaplica(), 'kaplica'); W.daire(q.kaplica.x, q.kaplica.z, 2.1); D.kapibara = koy(Y.kapibara(), 'kaplica', .5, .1, .1);
    D.iglu = koy(Y.iglu(), 'iglu', 0, -2.6, -2.6); W.daire(q.iglu.x - 2.6, q.iglu.z - 2.6, 2.4); D.gemi = koy(Y.gemi(), 'gemi', -.18); D.gemi.position.y = -.1; W.kutu(q.gemi.x, q.gemi.z, 9.8, 4.2); D.dfener = koy(Y.dfener(), 'dfener'); W.daire(q.dfener.x, q.dfener.z, 1.7);
    D.anne = koy(Y.penguen(.13), 'iglu', .2, 1.4, 1.6); W.daire(q.iglu.x + 1.4, q.iglu.z + 1.6, .5);
    D.kale = koy(Y.kale(), 'kale'); W.kutu(q.kale.x, q.kale.z - .5, 17, 2.8); D.heykel = [[-5, -1], [-1.7, -2.4], [1.8, -2.4], [5, -1]].map(([a, b], i) => { W.kutu(q.heykel.x + a, q.heykel.z + b, 1.8, 1.8); return koy(Y.heykel(i), 'heykel', -a * .05, a, b); }); D.dilek = koy(Y.dilek(), 'dilek'); W.daire(q.dilek.x, q.dilek.z, .6);

    // buz mağarası bir ev gibi girilir: kapısı, ışığı ve adı ev düzeninde tutulur. ic: oyuncunun kapıdan içeri yürüyebildiği derinlik
    const mm = koy(Y.magara(), 'magara'), y = W.h(q.magara.x, q.magara.z); W.kutu(q.magara.x - 3.2, q.magara.z, 3.6, 3.2); W.kutu(q.magara.x + 3.3, q.magara.z, 3.8, 3.2); W.kutu(q.magara.x, q.magara.z - 1.3, 3, 1.4);
    Object.assign(mm.userData, { kapi: new T.Group(), chim: null });
    W.ev.magara = { m: mm, x: q.magara.x, z: q.magara.z, y, kapi: new T.Vector3(q.magara.x, y, q.magara.z + 1.7), ic: 2.1, acik: () => K.bolum2.magaraHazir(), top: 3.6, ad: q.magara.ad, gir: 'Mağaraya gir', lit: false, b: 'deniz', yak(a) { this.lit = a; } };
    // uzaktayken çizilmesin
    for (const k in q) (Array.isArray(D[k]) ? D[k] : [D[k] || mm]).forEach(m => W.uzak.push([m, m.position.x, m.position.z, k === 'dfener' ? 12 : 9]));
  };
})();
