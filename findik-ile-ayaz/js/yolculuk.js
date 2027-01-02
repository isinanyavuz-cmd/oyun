/* Yolculuk bölümlerinin (8 ve sonrası) ortak takımı. Bölüm dosyası yalnız yeri, sözleri ve bulmacaların kurallarını yazar;
   yer şekli, aşamalı oyun, yerdeki levhalar, dost işleri ve rehberin konuşma akışı buradan gelir.
   const k = Y.takim(r, D);  (r: yil.js'teki açık harita, D: bölümün kaydı) */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, UI = K.ui, SES = K.ses, S = M.S, Y = K.yil, { V, v3, clamp } = Y, NOTA = ['C5', 'D5', 'E5', 'G5', 'A5'];
  Y.dis = (v, o) => K.mesh(v, S, Object.assign({ ground: 0, mat: K.M.cut }, o));
  /* Yatık silindir: eksen 'x' ya da 'z' */
  Y.boru = (v, e, a, b, bas, boy, c, renk) => { const q = Math.ceil(c); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) if (Math.hypot(i, j) <= c) { if (e === 'x') v.box(bas, b + j, a + i, boy, 1, 1, renk); else v.box(a + i, b + j, bas, 1, 1, boy, renk); } return v; };
  Y.enAz = L => L.reduce((a, b) => b[0] < a[0] ? b : a);
  Y.kar = (L, f) => { const a = L.slice(); f = f || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = f() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  Y.nota = (i, v) => SES.nota(NOTA[((i % 5) + 5) % 5], v || .2);

  /* En kısa çözüm: hamleler(durum) -> [[hamle, yeni durum], …]; hamle listesi, çözüm yoksa null */
  Y.bfs = (bas, hamleler, bitti, en) => { const K_ = JSON.stringify, g = new Map([[K_(bas), null]]), Q = [bas]; for (const a of Q) { if (bitti(a)) { const L = []; let k = K_(a); while (g.get(k)) { const [o, h] = g.get(k); L.unshift(h); k = o; } return L; } if (g.size > (en || 200000)) return null; for (const [h, b] of hamleler(a)) { const k = K_(b); if (!g.has(k)) { g.set(k, [K_(a), h]); Q.push(b); } } } return null; };
  /* Yere yazılan büyük harfler (5 x 7 küp); noktalı ve çengelli harfler gövdesine eklenir */
  const HF = { A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30], E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 14], H: [17, 17, 17, 31, 17, 17, 17], I: [4, 4, 4, 4, 4, 4, 4], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4], U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31] }, HE = { 'Ç': ['C', 0], 'Ş': ['S', 0], 'Ğ': ['G', 14, 17], 'İ': ['I', 4], 'Ö': ['O', 10], 'Ü': ['U', 10] }, harfler = {};
  Y.ALFABE = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
  Y.harf = (c, renk, b) => harfler[c + renk + b] || (harfler[c + renk + b] = (() => { const v = V(), e = HE[c], R = HF[e ? e[0] : c], yaz = (n, z) => { for (let x = 0; x < 5; x++) if (n >> (4 - x) & 1) v.box(x - 2, 0, z, 1, 1, 1, renk); }; R.forEach((n, i) => yaz(n, i - 3)); if (e) { if (!e[1]) { yaz(4, 4); yaz(12, 5); } else if (e[2]) { yaz(e[2], -6); yaz(e[1], -5); } else yaz(e[1], -5); } return K.geo(v, b || .11, { ground: 0, origin: [.5, 0, .5] }); })());

  /* Ağaç ve bitkiler: kar yerine o yerin rengiyle */
  Y.BITKI = {
    palmiye: (b, e) => { const v = V(), n = b || 16; for (let y = 0; y < n; y++) v.box(-1 + Math.round(Math.sin(y * .14) * 2), y, -1, 2, 1, 2, y % 3 ? 'kahve' : 'komur2'); const q = Math.round(Math.sin(n * .14) * 2) - 1; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + (e || 0); for (let j = 1; j < 10; j++) { const x = Math.round(q + .5 + Math.cos(a) * j), z = Math.round(Math.sin(a) * j), y = n + 1 + Math.round(1.6 - (j - 3) * (j - 3) * .11); v.box(x, y, z, j > 7 ? 1 : 2, 1, j > 7 ? 1 : 2, j % 3 ? 'yesil' : 'yosun'); } } return K.geo(v.box(q, n - 1, 1, 2, 2, 2, 'kahve').box(q + 2, n - 1, -1, 1, 2, 2, 'yaprak'), S, { ground: 0 }); },
    kaktus: () => K.geo(V().box(-1, 0, -1, 3, 12, 3, 'yesil').box(-5, 5, 0, 4, 2, 2, 'yesil').box(-5, 5, 0, 2, 6, 2, 'yesil').box(2, 3, 0, 4, 2, 2, 'yosun').box(4, 3, 0, 2, 5, 2, 'yosun').box(-1, 12, 0, 2, 1, 1, 'pembe'), S, { ground: 0 }),
    kumtasi: () => K.geo(V().ball(0, 0, 0, [6, 4, 5], 'kehribar', (x, y) => y >= 0).ball(3, 0, 2, [4, 2.6, 4], 'kum', (x, y) => y >= 0).snowTop('kum', (x, y) => y > 1), .15, { ground: 0 }),
    dikit: (h, c) => { const v = V(); for (let y = 0; y < h; y++) v.cyl(0, y, 0, Math.max(.8, 3.4 * (1 - y / h) + .4), 1, y % 4 === 3 ? 'gri' : c || 'gece'); return K.geo(v, .15, { ground: 0 }); },
    kristal: (c, h) => { const v = V(); for (const [x, z, b] of [[0, 0, h || 10], [-3, 1, (h || 10) * .6], [2, 2, (h || 10) * .5], [2, -2, (h || 10) * .7]]) { for (let y = 0; y < b; y++) v.box(x - 1, y, z - 1, y > b - 2 ? 1 : 2, 1, y > b - 2 ? 1 : 2, y > b - 3 ? 'kar' : c); } return K.geo(v, .13, { ground: 0 }); },
    agac: (c, c2, b) => { const v = V().box(-1, 0, -1, 3, b || 8, 3, 'kahve'); v.ball(.5, (b || 8) + 5, .5, [6.4, 5.4, 6], c).ball(-3, (b || 8) + 3, 2, [4, 3.4, 4], c2).ball(4, (b || 8) + 4, -1, [3.6, 3.2, 4], c2); return K.geo(v, .15, { ground: 0 }); },
    cali: (c, c2) => K.geo(V().ball(0, 0, 0, [4, 3.4, 3.4], c, (x, y) => y >= 0).ball(3, 0, 2, [2.6, 2.4, 2.4], c2 || c, (x, y) => y >= 0), .15, { ground: 0 }),
    ot: c => K.geo(V().box(0, 0, 0, 1, 4, 1, c).box(2, 0, 1, 1, 3, 1, c).box(-2, 0, 0, 1, 2, 1, c), .07, { ground: 0 }),
    cicek: c => K.geo(V().box(0, 0, 0, 1, 4, 1, 'yosun').box(-1, 4, 0, 3, 1, 1, c).box(0, 4, -1, 1, 1, 3, c).set(0, 5, 0, 'altin').set(1, 1, 0, 'yosun'), .09, { ground: 0 })
  };

  Y.takim = function (r, D) {
    const G = K.oyun, p = G.p, s = r.scene, k = { G, p, s, oyunlar: [] }, say = (k.say = () => D().is.filter(x => x >= 3).length);
    UI.kisiEkle('meltem', 'Meltem'); UI.kisiEkle('bugu', 'Buğu Hala');
    k.dik = () => innerWidth / innerHeight < .85;

    /* Yer şekli: ham(x, z) dalgalanır, duz: [x, z, yarıçap, (yükseklik)] daireleri düzlenir, kenar dik yükselir */
    k.yer = (duz, ham, o) => {
      o = o || {}; const q = r.sinir, mx = (q.x0 + q.x1) / 2, mz = (q.z0 + q.z1) / 2, rx = (q.x1 - q.x0) / 2, rz = (q.z1 - q.z0) / 2;
      const h = (x, z) => { let y = ham(x, z); for (const [a, b, c, e] of duz) { const w = 1 - Y.S3(c * .92, c * 1.45, Math.hypot(x - a, z - b)); if (w > 0) y += ((e || 0) - y) * w; } return y + (o.duvar || 5) * Y.S3(.97, 1.2, Math.max(Math.abs(x - mx) / rx, Math.abs(z - mz) / rz)); };
      r.zemin(h, { renk: o.renk || 'kar' }); return r.y;
    };
    k.lamba = (x, z, c) => { const m = r.koy(M.direk(), x, z), I = [x, r.y(x, z) + 2.7, z, c]; r.daire(x, z, .3); r.isik.push(I); m.userData.yak(c > 0); return { m, x, z, I, yak(a, q) { m.userData.yak(a); I[3] = a ? q || 5.5 : 0; } }; };
    k.uzak = (g, x, z, c) => { r.uzakL.push([g, x, z, c || 9]); return g; };

    /* Oyun kamerası: en x boy metrelik alan her ekrana sığar */
    k.kam = (x, z, en, boy, eg, o) => { o = o || {}; const a = innerWidth / innerHeight, t2 = 2 * Math.tan(.2094), b = boy * Math.sin(eg) + (o.h || 1.5); return { x: x + (o.dx || 0), y: r.y(x, z) + (o.y || .4), z: z + (o.dz || 0), d: Math.max(en / (t2 * a), b * (a < .85 ? 1.35 : 1.3) / t2) / (a < .85 ? 1.3 : 1), eg, az: 0 }; };

    /* Yerdeki levhalar: üstüne gelinen parlar, seçilen kızarır */
    const levG = {}, lev = (w, c, ic) => levG[w + c + ic] || (levG[w + c + ic] = K.geo(V().box(-6, 0, -6, 12, 1, 12, c).box(-5, 0, -5, 10, 1, 10, ic), w / 12.4, { ground: 0 }));
    k.levha = (L, w, o) => {
      o = o || {}; const ic = o.ic || 'kar', A = L.map(([x, z], i) => { const m = new T.Mesh(lev(w, o.c || 'buz3', ic), K.M.std); m.receiveShadow = true; m.position.set(x, r.y(x, z) + .01, z); s.add(m); return { x, z, i, m, hal: 0 }; }), geo = [lev(w, o.c || 'buz3', ic), lev(w, 'altin', ic), lev(w, 'mercan', ic)];
      A.sec = -1; A.acik = () => true; A.goster = a => { A.forEach(q => { q.m.visible = a; }); }; A.en = () => Y.enAz(A.map((q, i) => [q.m.visible && A.acik(i) ? Math.hypot(q.x - p.x, q.z - p.z) : 1e9, i]));
      A.guncel = () => { const [u, n] = A.en(); A.forEach((q, i) => { const h = i === A.sec ? 2 : i === n && u < w * .85 ? 1 : 0; if (h !== q.hal) { q.hal = h; q.m.geometry = geo[h]; } }); }; A.temiz = () => { A.sec = -1; A.forEach(q => { q.hal = 0; q.m.geometry = geo[0]; }); }; return A;
    };
    /* Üstüne gelinen yuvarlak düğme; simgesi beş satırlık küçük resimdir */
    const dugG = {}, SIM = { sag: [4, 2, 31, 2, 4], sol: [4, 8, 31, 8, 4], yuk: [4, 14, 21, 4, 4], asa: [4, 4, 21, 14, 4], yine: [14, 17, 16, 19, 15], tamam: [1, 2, 20, 8, 0], soru: [14, 17, 6, 0, 4], arti: [4, 4, 31, 4, 4], eksi: [0, 0, 31, 0, 0], top: [14, 31, 31, 31, 14] };
    k.dugme = (x, z, simge, renk, b) => { const n = simge + renk + (b || 1), g = dugG[n] || (dugG[n] = K.geo((() => { const v = V().cyl(0, 0, 0, 6.4, 2, 'komur2').cyl(0, 2, 0, 5.4, 1, renk); SIM[simge].forEach((q, j) => { for (let i = 0; i < 5; i++) if (q >> (4 - i) & 1) v.box(i - 3, 3, j - 3, 1, 1, 1, 'kar'); }); return v; })(), .1 * (b || 1), { ground: 0 })), m = k.parca(g, x, r.y(x, z), z); m.userData.at = [x, z]; return m; };
    /* Kareli tahta: Fındık'ın altındaki kareyi bulur ve çevresini parlatır. xz(i) karenin ortasıdır, i: bulunulan kare ya da -1 */
    let izgG = null; k.izgara = (X, Z) => {
      const m = k.parca(izgG || (izgG = K.geo(V().box(-7, 0, -7, 15, 1, 15, 'altin'), .1, { ground: 0 })), X, -90, Z); m.castShadow = false; m.visible = false;
      const q = { n: 1, m: 1, B: 1.5, i: -1, position: { x: 999, z: Z }, kur(n, b, B) { q.n = n; q.m = b; q.B = B; q.i = -1; m.scale.set(B / 1.5, 1, B / 1.5); }, xz: i => [X + (i % q.n - (q.n - 1) / 2) * q.B, Z + ((i / q.n | 0) - (q.m - 1) / 2) * q.B], kare(x, z) { const a = Math.round((x - X) / q.B + (q.n - 1) / 2), b = Math.round((z - Z) / q.B + (q.m - 1) / 2); return a >= 0 && b >= 0 && a < q.n && b < q.m ? b * q.n + a : -1; },
        bul(acik) { q.i = q.kare(p.x, p.z); m.visible = q.i >= 0 && (!acik || !!acik(q.i)); if (!m.visible) { q.position.x = 999; return -1; } const [x, z] = q.xz(q.i); q.position.x = x; q.position.z = z; m.position.set(x, r.y(X, Z) + .02, z); return q.i; }, sakla() { m.visible = false; q.i = -1; q.position.x = 999; } }; return q;
    };
    /* İki nokta arasına gerilen ip: [x, y, z] uçlar */
    const ipG = {}; k.ip = renk => { const g = ipG[renk] || (ipG[renk] = K.geo(V().box(0, 0, 0, 10, 1, 1, renk), .1, { origin: [0, .5, .5] })), m = k.parca(g); m.castShadow = false; return { m, ger(a, b, kal) { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz); m.visible = l > .01; m.position.set(a[0], a[1], a[2]); m.rotation.set(0, -Math.atan2(dz, dx), Math.asin(dy / (l || 1)), 'YXZ'); m.scale.set(l, kal || 1, kal || 1); }, renk(c) { m.geometry = ipG[c] || (ipG[c] = K.geo(V().box(0, 0, 0, 10, 1, 1, c), .1, { origin: [0, .5, .5] })); } }; };
    /* Sayı levhası: aynı yazının geometrisi bir kez kurulur */
    const sayG = {}; k.sayi = (x, y, z, o) => {
      o = Object.assign({ eg: -.7, b: 1 }, o); const m = new T.Mesh(undefined, K.M.std); m.castShadow = false; m.position.set(x, y, z); m.rotation.set(o.eg, 0, 0); m.scale.setScalar(o.b); m.visible = false; (o.grup || s).add(m); let son = null;
      return { m, yaz(v, stil) { if (v === null || v === undefined) { m.visible = false; son = null; return; } const a = v + '|' + (stil || ''); if (a !== son) { son = a; m.geometry = sayG[a] || (sayG[a] = K.ugras.tabela(v, stil === 'sec' ? { zemin: 'mercan', renk: 'isik' } : stil === 'iyi' ? { zemin: 'altin', renk: 'goz', cerceve: 'kehribar' } : stil === 'bos' ? { zemin: 'buz2', renk: 'komur2' } : {}).geometry); } m.visible = true; } };
    };
    /* Aynı biçimden değişen sayıda parça */
    k.coklu = (geo, n, o) => { const m = new T.InstancedMesh(geo, (o && o.mat) || K.M.std, n), q = new T.Object3D(); m.frustumCulled = false; m.castShadow = !(o && o.cast === false); m.receiveShadow = true; s.add(m); for (let i = 0; i < n; i++) { q.position.set(0, -90, 0); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } return { m, koy(i, x, y, z, ry, b, by) { q.position.set(x, y, z); q.rotation.set(0, ry || 0, 0); q.scale.set(b || 1, by || b || 1, b || 1); q.updateMatrix(); m.setMatrixAt(i, q.matrix); m.instanceMatrix.needsUpdate = true; }, sil(i) { this.koy(i, 0, -90, 0); }, hepsiniSil() { for (let i = 0; i < n; i++) this.sil(i); } }; };

    /* Aşamalı oyun. o = { ad, yer: [x, z] başlama yeri, is, yine, giris, devam, sart(): söz ya da null, bas: [x, z, yön], ara: [2 söz], son: sözler,
       sinir: [x0, x1, z0, z1], kam(): k.kam(…), kur(b), gorev(), guncel(dt, t), bitti(b): kutlama, temiz(): oyun dışındaki görünüş, cik: [x, z] }
       Aşama çözülünce q.tamam() çağrılır: önce kaydedilir, sonra kutlanır. */
    k.oyun = (i, o) => {
      const n = o.asama || 3, q = { ad: o.ad, b: 0, d: true, o, hedef: () => o.hedef ? o.hedef() : null, gorev: () => o.gorev() + (n > 1 ? ' (' + (q.b + 1) + '/' + n + ')' : ''),
        kur(b) { q.b = b; q.d = false; if (o.bas) G.isinla(o.bas[0], o.bas[1], o.bas[2] === undefined ? Math.PI : o.bas[2]); o.kur(b); G.hud(); },
        sinirla(u, ex, ez, dt) { if (o.sinir) { u.x = clamp(u.x, o.sinir[0], o.sinir[1]); u.z = clamp(u.z, o.sinir[2], o.sinir[3]); } if (o.sinirla) o.sinirla(u, ex, ez, dt); },
        guncel(dt, t) { if (o.kam) G.kovala = o.kam(); if (o.guncel) o.guncel(dt, t); }, bitince() { q.d = true; if (o.temiz) o.temiz(); },
        async tamam() {
          if (q.d) return; q.d = true; const b = q.b; r.isBitti(i, b + 1 >= n ? 3 : b + 1); G.kilit(true); SES.basari(); if (o.bitti) await o.bitti(b); else await UI.bekle(800); if (r.oyun !== q) { G.kilit(false); return; }
          if (b < n - 1) { UI.bildir(o.ara[b], 3600); q.kur(b + 1); G.kilit(false); return; } r.oyunBitir(); G.isinla(o.yer[0], o.yer[1], 0); await UI.say(o.son); G.kilit(false); if (k.tane) k.tane(); G.hud();
        } };
      r.is(o.yer[0], o.yer[1], o.r || 2.4, () => r.tamam(i) ? o.yine : o.is, async () => {
        const e = o.sart && !r.tamam(i) ? o.sart() : null; if (e) return UI.say(e); const b = r.tamam(i) ? 0 : D().is[i]; if (!r.tamam(i)) await UI.say(b ? o.devam : o.giris); r.oyunBasla(q); q.kur(b); G.hud();
      }, () => D().basla);
      if (o.cik) { const t = r.koy(M.tabela(), o.cik[0], o.cik[1], .2); t.scale.setScalar(.8); r.daire(o.cik[0], o.cik[1], .25); r.is(o.cik[0], o.cik[1] + .5, 1.05, 'Sonra oyna', () => { r.oyunBitir(); G.isinla(o.yer[0], o.yer[1], 0); G.hud(); }, () => !q.d, { oyun: o.ad }); }
      q.is = (x, z, c, ad, yap, kosul, ek) => r.is(x, z, c, ad, yap, () => !q.d && (!kosul || kosul()), Object.assign({ oyun: o.ad }, ek)); q.i = i; k.oyunlar[i] = q; return q;
    };

    /* Dost işleri. o = { tahta: [x, z], model, mry, ad, baslik, bak: görev yazısı, kim: [{ k, ad, yer: [x, z, yön], laf: [önce, sonra] }], is: [{ dogru, soru, laf: [3 söz dizisi], git, donus, rapor }] } */
    k.dost = o => {
      const [tx, tz] = o.tahta; r.koy(o.model, tx, tz - 1, o.mry || 0); r.daire(tx, tz - 1, .7); k.tahta = { x: tx, z: tz, bak: o.bak };
      o.kim.forEach((q, i) => r.dostModel(q.k, Y.KISI[q.k], q.yer[0], q.yer[1], q.yer[2], () => [[q.k, q.laf[D().dost[o.is.findIndex(w => w.dogru === q.k)] === 2 ? 1 : 0]]]));
      o.is.forEach((w, i) => r.dostIs(i, { x: tx, z: tz, ad: o.ad, baslik: o.baslik || 'Bu işi kime vereyim?', dogru: w.dogru, acilir: () => i ? D().dost[i - 1] > 0 && say() >= i : D().basla, biter: () => say() >= i + 2, soru: [['not', w.soru]], kimler: o.kim.map((q, j) => ({ k: q.k, ad: q.ad, laf: w.laf[j] })), git: w.git, donus: w.donus, rapor: w.rapor }));
    };

    /* Rehber: karşılar, sıradaki işi söyler, sonunda bölümü bitirir. o = { m, x, z, ry, kim, konus, haber, giris, ipucu: [4 söz], beklet, isVar, bos, gorev, son: async () => {} } */
    k.rehber = o => {
      const hazir = () => say() === 4 && r.dostTamam(), m = (k.reh = r.kisi(o.m, o.x, o.z, o.ry, () => D().basla && hazir() ? o.haber : o.konus, async () => {
        if (!D().basla) return giris(); if (hazir()) return o.son(); if (r.evKaldi()) return UI.say(r.evKaldi().soz);
        const L = k.oyunlar.filter(q => !r.tamam(q.i) && !(q.o.sart && q.o.sart())).map(q => o.ipucu[q.i]); return UI.say([[o.kim, L.length ? L[0] : o.beklet], [o.kim, r.dostlar.some(q => q.hal() === 0 && q.o.acilir()) ? o.isVar : o.bos]]);
      })), giris = async () => { G.kilit(true); G.bak(m.position, 13); await UI.say(o.giris); D().basla = 1; G.bak(null); G.kilit(false); G.hud(); G.kaydet(); };
      r.girince = async () => { if (!D().basla) await giris(); };
      r.gorev = () => !D().basla ? o.konus : say() === 4 ? r.dostTamam() ? o.haber : k.tahta.bak : o.gorev + ': ' + say() + '/4';
      r.hedef = () => { if (!D().basla || hazir()) return m.position; if (say() === 4) return k.tahta; const L = k.oyunlar.filter(q => !r.tamam(q.i) && !(q.o.sart && q.o.sart())).map(q => ({ x: q.o.yer[0], z: q.o.yer[1] })); return L.sort((a, b) => Y.uz(a, p) - Y.uz(b, p))[0] || null; }; return m;
    };
    k.hal = i => () => r.tamam(i) ? 'bitti' : k.oyunlar[i].o.sart && k.oyunlar[i].o.sart() ? '' : 'hedef'; k.halBas = () => !D().basla || (say() === 4 && r.dostTamam()) ? 'hedef' : '';
    /* Boş yerlere iki renk küçük bitki serper */
    k.serpis = (tohum, L, n) => { const c = Y.rnd(tohum), q = r.sinir, A = L.map(() => []); let m = 0; for (let i = 0; i < 800 && m < (n || 90); i++) { const x = q.x0 + 2 + c() * (q.x1 - q.x0 - 4), z = q.z0 + 2 + c() * (q.z1 - q.z0 - 4); if (r.bosMu(x, z, .3)) A[m++ % L.length].push([x, z, c() * 6, .8 + c() * .6]); } A.forEach((B, i) => r.dizi(L[i], B, { cast: false })); };
    k.parca = (g, x, y, z) => { const m = new T.Mesh(g, K.M.std); m.castShadow = true; m.receiveShadow = true; if (x !== undefined) m.position.set(x, y, z); s.add(m); return m; };
    /* Tek satırlık keşif: yere bir model koyar */
    k.kesif = (i, ad, m, x, z, c, isAd, yap, o) => { if (m) { r.koy(m, x, z, (o && o.ry) || 0); if (c) r.daire(x, z, c); } r.kesif(i, ad, x, z + (c || 0) + .6, (o && o.r) || 2, isAd, typeof yap === 'function' ? yap : () => UI.say(yap)); };
    k.manzara = async (x, z, d, L) => { G.kilit(true); G.bak(v3(x, r.y(x, z) + 1, z), d, .55, .2); await UI.bekle(1700); await UI.say(L); G.bak(null); G.kilit(false); };
    r._t = { k, oyun: k.oyunlar }; return k;
  };

  /* Kulübe içi: ortak düzen. o = { w, ad, hali, tezgah: genişlik, soba, duvar: Vox, esya(r), is: [[x, z, r, ad, sözler]], gez } */
  Y.odaKur = (k, o) => {
    K.odalar[k] = function () {
      const r = K.kabuk({ w: o.w || 8, d: 6.5, kapi: 4, ad: o.ad, h: 3.4 }), E = M.esya; r.gorevYaz = () => o.gez; r.hazirla = () => { K.U.uGece.value = 0; K.U.uGok.value.set('#ffffff'); }; r.koy(E.hali(38, 24, o.hali), 4, 3.9, 0, .005);
      if (o.soba) { r.koy(E.soba(), 6.9, .9); r.kutu(6.9, .9, 1.5, 1.3); r.isik.push([6.9, .7, 1.7, 3.8]); } r.koy(E.tezgah(24), .5, .9); r.kutu(2, 1.3, 3.2, .9); r.isik.push([2, 1.8, 1.8, 3], [4, 2.6, 3.4, 2.6]); r.pen(5, 1.4); if (o.duvar) r.koy(K.mesh(o.duvar(), .1), 2, .04, 0, 1.3); if (o.esya) o.esya(r);
      o.is.forEach(([x, z, c, ad, L]) => r.isler.push({ x, z, r: c, ad, async yap() { await UI.say(L); } })); return r;
    };
  };
})();
