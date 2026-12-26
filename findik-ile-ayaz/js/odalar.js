/* Odalar: altı küçük ev, beş küçük iş. Her oda beyaz boşlukta duran kesit bir maket. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, E = M.esya, S = M.S, Vox = K.Vox, O = (K.odalar = {});
  const UI = K.ui, SES = K.ses, G = () => K.oyun;

  /* Ortak kabuk: döşeme, iki duvar, paspas. x sağa, z kameraya doğru, zemin y=0 */
  function kabuk(o) {
    const w = o.w * 8, d = o.d * 8, h = (o.h || 3.25) * 8, kx = Math.round(o.kapi * 8), v = new Vox();
    for (let x = 0; x < w; x++) for (let z = 0; z < d; z++) { v.set(x, -1, z, x % 4 === 3 ? 'buz' : 'kar2'); }
    v.box(0, -5, 0, w, 4, d, 'buz2');
    const duvar = (x, y, z) => v.set(x, y, z, o.buz ? (((x + z + 90 >> 2) * 3 + (y + 8 >> 2) * 5) % 7 < 2 ? 'buz' : y < 8 ? 'buz3' : 'buz2') : y < 1 ? 'komur2' : y < 8 ? (y === 7 ? 'buz2' : 'buz') : 'kar2');
    for (let y = -5; y < h; y++) { for (let x = -3; x < w + 3; x++) for (let z = -3; z < 0; z++) duvar(x, y, z); for (let z = 0; z < d; z++) for (let x = w; x < w + 3; x++) duvar(x, y, z); }
    v.box(-3, h, -3, w + 6, 1, 3, 'kar').box(w, h, 0, 3, 1, d, 'kar');
    v.box(-3, -5, -3, 1, h + 5, 1, 'komur2').box(w + 2, -5, d - 1, 1, h + 5, 1, 'komur2');
    // eşik ve dışarıdaki kar yastığı
    v.box(kx - 6, -5, d, 12, 4, 7, 'buz2').box(kx - 6, -1, d, 12, 1, 7, 'kar').box(kx - 5, -1, d + 1, 10, 1, 4, 'mercan').box(kx - 4, -1, d + 2, 8, 1, 2, 'mercan2');
    v.box(kx - 8, -1, d - 1, 2, 5, 1, 'komur2').box(kx + 6, -1, d - 1, 2, 5, 1, 'komur2').box(kx - 8, 4, d - 1, 2, 1, 1, 'kar').box(kx + 6, 4, d - 1, 2, 1, 1, 'kar');
    for (let i = 0; i < 26; i++) { const a = i / 26, px = a < .5 ? -4 + a * 2 * w : -4, pz = a < .5 ? d + 2 : (a - .5) * 2 * d; if (Math.abs(px - kx) < 12 && pz > d) continue; v.ball(px + (i * 13 % 5), -5, pz, [4 + i % 3, 2 + i % 2, 4 + i % 2], 'kar', (x, y, z) => !(x >= 0 && x < w && z >= 0 && z < d)); }
    const g = new T.Scene(); g.background = new T.Color('#ffffff');
    g.add(K.mesh(v, S));
    const r = { scene: g, w: o.w, d: o.d, h: o.h || 3.25, kapi: o.kapi, bas: [o.kapi, o.d - .55], engel: [], isler: [], isik: [], karanlik: 0, guncel() {}, hazirla() {}, girince() {}, ad: o.ad }; // hazirla: perde kapalıyken dizilir; girince: perde açılınca başlar
    r.koy = (m, x, z, ry, y) => { m.position.set(x, y || 0, z); if (ry) m.rotation.y = ry; g.add(m); return m; };
    r.kutu = (x, z, a, b) => { const e = { x0: x - a / 2, x1: x + a / 2, z0: z - b / 2, z1: z + b / 2 }; r.engel.push(e); return e; };
    r.daire = (x, z, c) => { const e = { x, z, r: c }; r.engel.push(e); return e; };
    r.pen = (x, y) => r.koy(E.pencere(), x, .02, 0, y || 1.35);
    r.penSag = (z, y) => r.koy(E.pencere(), o.w - .02, z, -Math.PI / 2, y || 1.35);
    return r;
  }
  K.kabuk = kabuk;
  const bekle = ms => UI.bekle(ms);

  /* ---------------- Fındık'ın evi ---------------- */
  O.fin = function () {
    const r = kabuk({ w: 7, d: 5.75, kapi: 3.4, ad: 'Fındık’ın evi', h: 3 });
    r.koy(E.yatak(), 1.15, 1.5); r.kutu(1.15, 1.5, 1.3, 2.3);
    r.koy(E.soba(), 5.9, .75); r.kutu(5.9, .75, 1.5, 1.2);
    r.koy(E.masa(12, 8), 3.6, .85); r.kutu(3.6, .85, 1.5, 1);
    r.koy(E.tabure(), 4.75, 2.6); r.daire(4.75, 2.6, .35);
    r.koy(E.hali(30, 18), 3.5, 3.5, 0, .005);
    r.pen(3.6, 1.35); r.koy(E.raf(12), .55, .02, 0, 1.75); r.penSag(3.6);
    r.isik.push([5.9, .6, 1.5, 3.6]);
    const f = r.koy(M.fener(.08), 3.6, .8, .4, .88 + .64); const isi = [3.6, 1.2, .9, 1.9]; r.isik.push(isi);
    r.isler.push({
      x: 3.6, z: 1.3, r: 1.3, ad: 'Feneri al', kosul: () => !G().S.fener,
      async yap() { G().S.fener = 1; f.visible = false; isi[3] = 0; SES.fener(); G().fenerTak(); G().hud(); await UI.say([['findik', 'Tamam. Sönmüş fenerleri yakarım, yolda üşümem.'], ['findik', 'Meydana gideyim. Ayaz ne olduğunu bilir.']]); G().kaydet(); }
    });
    r.isler.push({ x: 5.9, z: 1.4, r: 1.1, ad: 'Isın', kosul: () => G().S.fener, async yap() { await UI.say([['findik', G().S.isiklar > 5 ? 'Ellerim ısındı. Köy de ısınıyor.' : 'Oh. Burnum yerine geldi.']]); } });
    r.isler.push({ x: 1.6, z: 2.4, r: 1, ad: 'Yatağa bak', kosul: () => G().S.fener, async yap() { await UI.say([['findik', G().S.son ? 'Yeni yıl geldi. Artık uyuyabilirim. Az sonra.' : 'Uyku bekler. Yeni yıl beklemez.']]); } });
    r.hazirla = () => { if (G().S.fener) { f.visible = false; isi[3] = 0; } };
    r.guncel = (dt, t) => { f.rotation.y = .4 + Math.sin(t * 1.3) * .05; };
    return r;
  };

  /* ---------------- Zemberek Nine: saatlerin şarkısı ---------------- */
  O.saat = function () {
    const r = kabuk({ w: 9, d: 6.75, kapi: 4.4, ad: 'Zemberek Nine', h: 4.4 });
    const N = ['C5', 'E5', 'G5', 'A5'], H = [12, 17, 14, 20], X = [1.35, 3.4, 5.45, 7.5], C = [];
    X.forEach((x, i) => { const m = r.koy(E.saat(H[i]), x, .5); r.kutu(x, .5, 1.3, .9); C.push({ m, y: 0, a: 0 }); });
    const sap = r.koy(M.parca.sapka(), X[3], .5, .3, C[3].m.userData.top); sap.scale.setScalar(1.1);
    r.koy(E.hali(34, 22), 4.4, 4, 0, .005); r.koy(E.masa(10, 8), 7.7, 5.4); r.kutu(7.7, 5.4, 1.25, 1);
    r.koy(E.tabure(), .8, 5.2); r.daire(.8, 5.2, .35); r.penSag(3.2, 1.9);
    const nine = r.koy(M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz', trim: 'kar' }), 7.6, 3.6, -1.1); r.daire(7.6, 3.6, .4);
    const mum = r.koy(E.mum(), 7.7, 5.4, 0, .88); mum.scale.setScalar(.5); r.isik.push([7.7, 1.6, 5.4, 3]);
    let sira = [], idx = 0, tur = 0, cal = false, basladi = false, giris = 0; const burada = g => g === giris && G().oda === r; // oyuncu çıktıysa şarkı yarıda kalır
    const vur = async (i, ms) => { const c = C[i]; c.a = 1; c.m.userData.yak(true); SES.nota(N[i], .24); await bekle(ms || 430); c.m.userData.yak(false); };
    async function oynat(g) { if (!burada(g)) return; cal = true; idx = 0; UI.bildir('Dinle ve izle: ' + (tur + 1) + '/3', 2600); await bekle(550); for (const i of sira.slice(0, 3 + tur)) { if (!burada(g)) return; await vur(i); await bekle(150); } if (!burada(g)) return; cal = false; UI.bildir('Sıra sende. Saatlere aynı sırayla dokun.', 3600); }
    const yeni = () => { sira = []; for (let i = 0; i < 5; i++) { let k; do k = Math.random() * 4 | 0; while (k === sira[i - 1]); sira.push(k); } };
    const bitti = () => G().S.parca.sapka;
    r.isler.push({
      x: 7.2, z: 3.8, r: 1.35, ad: () => bitti() ? 'Konuş' : basladi ? 'Bir daha dinle' : 'Konuş', kosul: () => !cal,
      async yap() {
        if (bitti()) return UI.say([['nine', G().S.verilen.sapka ? 'Dört saat, dört ayrı dakika. Olsun, hepsi çalışıyor ya.' : 'Şapkayı Ayaz’a götür evladım. Başı üşümesin.']]);
        if (!basladi) {
          basladi = true;
          await UI.say([['nine', 'Kapıyı kapat evladım, dakikalar üşüyor.'], ['findik', 'Zemberek Nine, silindir bir şapka arıyorum.'], ['nine', 'En uzun saatin tepesinde. Kapı bir açıldı, rüzgârla içeri uçtu, oraya kondu.'], ['nine', 'Ama saatlerim rüzgârdan şaştı, şarkılarını unuttular. Hatırlatırsan şapkayı kendileri indirir.']]);
          yeni();
        }
        oynat(giris);
      }
    });
    X.forEach((x, i) => r.isler.push({
      x, z: 1.3, r: 1.0, ad: 'Saate dokun', kosul: () => !cal && !bitti(), serbest: true,
      async yap() {
        if (!basladi) { vur(i, 260); return UI.bildir('Saat tek bir nota çaldı. Belki Nine bir şey biliyordur.'); }
        const g = giris; cal = true; await vur(i, 260); if (!burada(g)) return; cal = false;
        if (sira[idx] !== i) { SES.yanlis(); UI.bildir('Sıra karıştı. Olsun, baştan dinleyelim.'); cal = true; await bekle(2000); return oynat(g); }
        idx++;
        if (idx < 3 + tur) return;
        tur++; if (tur < 3) { UI.bildir('Hatırlıyorlar! Biraz daha uzunu geliyor.'); cal = true; await bekle(1900); return oynat(g); }
        cal = true; G().kilit(true); for (let k = 0; k < 8; k++) { vur(k % 4, 120); await bekle(110); }
        await UI.anim(700, p => { sap.position.y = C[3].m.userData.top * (1 - p) + 1.0 * p + Math.sin(p * 3.14) * .5; sap.position.z = .5 + p * 1.4; sap.rotation.y = p * 9; });
        sap.visible = false; await G().al('sapka');
        await UI.say([['nine', 'Duydun mu? Tik tak. Gece yarısı yolunu buldu bile.'], ['nine', 'Ayaz’a söyle, şapkayı bu sefer iyi tutsun.']]); cal = false; G().kilit(false); G().kaydet();
      }
    }));
    r._test = { sira: () => sira.slice(0, 3 + tur), cal: () => cal };
    r.hazirla = () => { giris++; sap.visible = !bitti(); cal = false; if (!bitti()) { basladi = false; tur = 0; } };
    r.guncel = (dt, t) => {
      C.forEach((c, i) => { c.a = Math.max(0, c.a - dt * 2.6); c.m.position.y = Math.sin(c.a * Math.PI) * .22; c.m.rotation.z = bitti() ? Math.sin(t * 3 + i * 1.4) * .02 : 0; });
      M.poz(nine, t, 0, { nod: cal }); nine.rotation.y = -1.1 + Math.sin(t * .5) * .1;
    };
    return r;
  };

  /* ---------------- Somun Usta: üç kütük ---------------- */
  O.firin = function () {
    const r = kabuk({ w: 9, d: 8, kapi: 4.5, ad: 'Fırın', h: 3.75 });
    const L = ['###OOO###', '#..OOO...', '...TTT...', '..#......', '..L..L#..', '....L....', '#..#...#.', '....D....'];
    const dolu = new Set(), hed = [], kut = []; let yanik = false;
    const fr = r.koy(E.firin(), 4.5, 1); r.kutu(4.5, .95, 3, 1.95);
    L.forEach((s, j) => [...s].forEach((c, i) => {
      const x = i + .5, z = j + .5;
      if (c === '#' || c === 'O') dolu.add(i + ',' + j);
      if (c === '#' && j > 0) { r.koy(E.fici(i % 2 ? 'kar2' : 'buz'), x, z, i); r.kutu(x, z, .86, .86); }
      if (c === 'T') { const m = K.mesh(new Vox().box(-3, 0, -3, 6, 1, 6, 'mercan').box(-2, 0, -2, 4, 1, 4, 'kar2'), S, { origin: [0, .8, 0], cast: false }); r.koy(m, x, z, 0, .005); hed.push(i + ',' + j); }
      if (c === 'L') { const m = r.koy(E.kutuk(), x, z); const e = r.kutu(x, z, .9, .9); kut.push({ m, e, i, j, i0: i, j0: j, a: 0 }); }
    }));
    dolu.add('7,1'); dolu.add('8,7'); // usta ve zil
    r.koy(E.tezgah(20), 0, .05); r.kutu(1.25, .45, 2.5, .8); r.koy(E.tezgah(20), 6.5, .05); r.kutu(7.75, .45, 2.5, .8);
    r.pen(1.4, 1.7); r.koy(E.raf(14), 6.9, .02, 0, 1.7); r.penSag(5.2, 1.7);
    const usta = r.koy(M.kisi({ coat: 'buz', coat2: 'buz2', hood: false, chef: 1, mustache: 'komur', apron: 1, trim: 'kar' }), 7.5, 1.5, -.5); r.daire(7.5, 1.5, .42);
    const atesI = [4.5, .9, 2.2, 0]; r.isik.push(atesI, [7.6, 2.2, .5, 2.2]);
    const bitti = () => G().S.parca.havuc; let konustu = false, it = 0, mes = false;
    const kutukAt = (i, j) => kut.find(q => q.i === i && q.j === j);
    const yer = q => { q.e.x0 = q.i + .05; q.e.x1 = q.i + .95; q.e.z0 = q.j + .05; q.e.z1 = q.j + .95; };
    const sifirla = () => { kut.forEach(q => { q.i = q.i0; q.j = q.j0; q.a = 0; q.m.position.set(q.i + .5, 0, q.j + .5); yer(q); }); };
    async function kontrol() {
      if (yanik || !hed.every(h => { const [i, j] = h.split(',').map(Number); return kutukAt(i, j); })) return;
      yanik = true; G().kilit(true); await bekle(250);
      kut.forEach(q => { q.e.kapali = true; }); SES.pof();
      await UI.anim(600, p => kut.forEach(q => { q.m.position.z = q.j + .5 - p * 1.4; q.m.position.y = p * .5; q.m.scale.setScalar(1 - p * .75); })); kut.forEach(q => { q.m.visible = false; });
      fr.userData.yak(true); atesI[3] = 5; SES.fener(); K.toz.at('kor', 4.5, 1, 1.8, 24, { v: 2, vy: 2, l: .9 });
      await UI.say([['usta', 'Yandı! Köyün yarısı bu gece sıcak ekmek yiyecek.'], ['usta', 'Al bakalım havucu. Çorbaya koyacaktım ama bir kardan adama daha çok yakışır.']]);
      await G().al('havuc'); G().kilit(false); G().kaydet();
    }
    r.isler.push({
      x: 7.5, z: 1.9, r: 1.35, ad: 'Konuş', async yap() {
        if (bitti()) return UI.say([['usta', G().S.son ? 'Buyur, yeni yılın ilk simidi. Dikkat et, sıcak.' : 'Simitler sabaha hazır. Yeni yılın ilk simidi senin.']]);
        if (!konustu) { konustu = true; return UI.say([['usta', 'Aman dikkat, odunlara takılma! Rüzgâr kapıyı bir açtı, ortalık birbirine girdi.'], ['findik', 'Somun Usta, buraya bir havuç düştü mü?'], ['usta', 'Düştü, düştü. Ama fırın söndü, elim yüzüm una bulandı.'], ['usta', 'Üç kütüğü ocağın önündeki taşlara it. Yalnız kütük itilir, çekilmez. Sıkışırsan zile bas, baştan dizerim.']]); }
        return UI.say([['usta', 'Üç kütük, üç taş. Sıkışırsan kapının yanındaki zile bas.']]);
      }
    });
    const zil = r.koy(K.mesh(new Vox().box(-2, 0, -2, 4, 6, 4, 'komur2').cyl(0, 6, 0, 2, 2, 'mercan').box(-1, 8, -1, 1, 1, 1, 'komur'), S, { ground: 0 }), 8.5, 7.5); r.daire(8.5, 7.5, .3);
    r.isler.push({ x: 8.3, z: 7.3, r: 1.05, ad: 'Zile bas, baştan diz', kosul: () => !yanik && !bitti(), async yap() { SES.nota('E5'); sifirla(); UI.bildir('Kütükler yerine döndü.'); } });
    r.hazirla = () => { const b = bitti(); yanik = !!b; fr.userData.yak(b); atesI[3] = b ? 5 : 0; kut.forEach(q => { q.m.visible = !b; q.e.kapali = !!b; }); if (!b) sifirla(); };
    r.guncel = (dt, t) => {
      M.poz(usta, t, 0, { nod: Math.sin(t * .8) > .6 }); atesI[3] = yanik ? 5 + Math.sin(t * 9) * .12 : 0;
      kut.forEach(q => { if (q.a > 0) { q.a = Math.max(0, q.a - dt / .2); const e = q.a * q.a; q.m.position.set(q.i + .5 - q.dx * e, 0, q.j + .5 - q.dz * e); if (q.a === 0) kontrol(); } });
      // itme: basılan ana yön kütüğe bakıyorsa
      const o = G(), p = o.p; mes = false; if (yanik || o.kilitli()) { it = 0; return; }
      const v = o.girdi; if (Math.hypot(v.x, v.z) < .4) { it = 0; return; }
      const dx = Math.abs(v.x) > Math.abs(v.z) ? Math.sign(v.x) : 0, dz = dx ? 0 : Math.sign(v.z);
      const q = kut.find(q => q.a === 0 && (dx ? Math.abs(p.z - q.j - .5) < .5 && Math.abs((q.i + .5 - p.x) * dx - .73) < .12 : Math.abs(p.x - q.i - .5) < .5 && Math.abs((q.j + .5 - p.z) * dz - .73) < .12));
      if (!q) { it = 0; return; } mes = true; it += dt; if (it < .16) return; it = 0;
      const ni = q.i + dx, nj = q.j + dz; if (ni < 0 || nj < 0 || ni > 8 || nj > 7 || dolu.has(ni + ',' + nj) || kutukAt(ni, nj)) { return; }
      q.i = ni; q.j = nj; q.dx = dx; q.dz = dz; q.a = 1; yer(q); SES.it(); K.toz.at('kar', q.i + .5 - dx, .05, q.j + .5 - dz, 5, { v: .8, vy: .7, l: .35, s: .05 });
    };
    r.itiyor = () => mes; r._test = { kut, sifirla, hed };
    return r;
  };

  /* ---------------- Boş ev: mum halkası ---------------- */
  O.bos = function () {
    const r = kabuk({ w: 8, d: 7.25, kapi: 4, ad: 'Boş ev', h: 3.25 });
    const cx = 4, cz = 3.7, R = 2.05, A = []; const bitti = () => G().S.parca.komur;
    const hal = new Vox(); for (let i = 0; i < 160; i++) { const a = i / 160 * 6.283; hal.set(Math.round(Math.cos(a) * R / S), 0, Math.round(Math.sin(a) * R / S), 'buz3'); }
    r.koy(K.mesh(hal, S, { origin: [0, .85, 0], cast: false }), cx, cz, 0, .004);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 6.2832 / 5, x = cx + Math.cos(a) * R, z = cz + Math.sin(a) * R, m = r.koy(E.mum(), x, z); r.daire(x, z, .28); const I = [x, 1.5, z, 0]; r.isik.push(I); A.push({ m, x, z, on: false, I }); }
    const san = r.koy(E.sandik(), 7, 1.1, -.35); r.kutu(7, 1.1, 1.3, 1);
    const not = r.koy(E.not(), 3, .03, 0, 1.3); r.pen(1.6, 1.4); r.pen(6.2, 1.5); r.koy(E.raf(10), 7.96, 4.6, -Math.PI / 2, 1.2);
    r.koy(E.fici('buz'), .7, .8); r.daire(.7, .8, .48); r.koy(E.tabure(), 1, 6.1, .4).rotation.z = 1.4; r.daire(1, 6.1, .35);
    const kur = () => { const on = [1, 1, 1, 1, 1]; [1, 4].forEach(i => [i, (i + 1) % 5, (i + 4) % 5].forEach(k => (on[k] ^= 1))); A.forEach((c, i) => { c.on = !!on[i]; c.m.userData.yak(c.on); }); };
    let ac = 0, son = false;
    r.isler.push({ x: 3, z: .8, r: 1.15, ad: 'Notu oku', async yap() { await UI.say([['not', '“Taşındık. Sandıkta dört parça kömür kaldı, ihtiyacı olan alsın.”'], ['not', '“Sandık, beş mum aynı anda yanınca açılır. Bir muma dokununca iki yanındaki de değişir: yanan söner, sönük olan yanar.”']]); } });
    A.forEach((c, i) => r.isler.push({
      x: c.x, z: c.z, r: .95, ad: 'Muma dokun', kosul: () => !bitti() && !son, serbest: true,
      async yap() {
        [i, (i + 1) % 5, (i + 4) % 5].forEach(k => { const m = A[k]; m.on = !m.on; m.m.userData.yak(m.on); K.toz.at(m.on ? 'kor' : 'kar', m.x, 1.6, m.z, 6, { v: .6, vy: .9, g: -.4, l: .7, s: .05 }); });
        const n = A.filter(q => q.on).length; SES.nota(['C4', 'D4', 'E4', 'G4', 'A4', 'C5'][n], .2);
        if (n < 5) return;
        son = true; G().kilit(true); await bekle(400); SES.kapi(); await UI.anim(600, p => { ac = p; }); K.toz.at('kar', 7, .8, 1.2, 14, { v: 1, vy: 1.4 });
        await G().al('komur'); await UI.say([['findik', 'Dört parça. İki göz, iki düğme. Tam bir kardan adamlık.']]); G().kilit(false); G().kaydet();
      }
    }));
    r.isler.push({ x: 6.6, z: 1.7, r: 1.05, ad: 'Sandığa bak', kosul: () => !bitti() && !son, async yap() { SES.tik(); await UI.say([['findik', 'Kilitli. Duvarda bir not var.']]); } });
    r.isler.push({ x: 6.6, z: 1.7, r: 1.05, ad: 'Sandığa bak', kosul: () => bitti(), async yap() { await UI.say([['findik', 'Boş. Ama artık ev boş gibi değil.']]); } });
    r.hazirla = () => { if (bitti()) { A.forEach(c => { c.on = true; c.m.userData.yak(true); }); ac = 1; son = true; } else kur(); };
    r.guncel = (dt, t) => {
      let n = 0; A.forEach((c, i) => { n += c.on; c.I[3] += ((c.on ? 2.7 + Math.sin(t * 7 + i * 2) * .1 : 0) - c.I[3]) * Math.min(1, dt * 7); c.m.userData.alev.scale.y = 1 + Math.sin(t * 11 + i) * .03; });
      r.karanlik += ((1 - n / 5) * .95 - r.karanlik) * Math.min(1, dt * 3); san.userData.kapak.rotation.x = -ac * 1.5;
    };
    r._test = { A };
    return r;
  };

  /* ---------------- Kedili ev: sessiz tahtalar ---------------- */
  O.kedi = function () {
    const r = kabuk({ w: 8.5, d: 8, kapi: 3.5, ad: 'Kedili ev', h: 3.25 });
    const YOL = [[2, 5], [1, 5], [1, 4], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [2, 1], [2, 0]], ok = new Set(YOL.map(a => a + ''));
    const bitti = () => G().S.parca.atki, tah = {};
    for (let c = 0; c < 5; c++) for (let q = 0; q < 6; q++) { const m = K.mesh(new Vox().box(0, 0, 0, 8, 1, 8, (c + q) % 2 ? 'kar' : 'buz').box(0, 0, 0, 8, 1, 1, 'buz2').box(0, 0, 0, 1, 1, 8, 'buz2'), S, { origin: [4, .6, 4], cast: false }); r.koy(m, c + 1.5, q + 1.5); tah[c + ',' + q] = { m, d: 0 }; }
    const SB = r.koy(E.sepet(), 3.5, .5); r.kutu(3.5, .3, 1.2, .5); const atk = r.koy(M.parca.atki(), 3.5, .5, .4, .32);
    r.koy(E.fici('buz'), .5, 6.3); r.koy(E.fici('kar2'), .5, 5.4); r.koy(E.fici('buz'), .5, 1.6); r.koy(E.masa(6, 14), .5, 3.5); r.engel.push({ x0: 0, x1: .95, z0: 0, z1: 7 });
    r.engel.push({ x0: 1, x1: 2.6, z0: 0, z1: .8 }, { x0: 4.4, x1: 8.5, z0: 0, z1: .8 }); r.koy(E.raf(9), 1.1, .05, 0, 0); r.koy(E.tezgah(14), 4.6, .02);
    r.koy(E.yatak(), 7.4, 2.8); r.koy(E.soba(), 7.6, 5.6, -Math.PI / 2); r.engel.push({ x0: 6.05, x1: 8.5, z0: 0, z1: 7 }); r.isik.push([7.0, .6, 5.6, 2.8]);
    r.pen(3.5, 1.6); r.penSag(4.2, 1.5);
    const dede = r.koy(K.mesh(new Vox().box(-3, 0, -3, 6, 5, 6, 'ten').box(-4, 0, -4, 8, 5, 2, 'buz2').box(-2, 0, 3, 4, 1, 1, 'buz2').box(-3, 5, -3, 6, 1, 6, 'mercan').box(-2, 6, -2, 4, 2, 4, 'mercan').box(-1, 8, -1, 2, 2, 2, 'kar').box(-2, 3, 3, 2, 1, 1, 'komur').box(1, 3, 3, 1, 1, 1, 'komur').box(0, 2, 3, 1, 1, 1, 'havuc'), .085), 7.4, 2.15, 0, .82); dede.rotation.x = -1.2;
    const kedi = r.koy(M.kedi(), 3.5, .55, 0, .18); let k = { x: 3.5, z: .55, w: 0, uyan: 0 }, gos = false, hata = 0, bas = 0, son = null, dondu = false, konustu = false;
    const izler = []; const izG = K.mesh(new Vox().set(-2, 0, 0, 'gri').set(1, 0, 0, 'gri').set(-1, 0, 2, 'gri').set(2, 0, 2, 'gri'), .07, { origin: [.5, .4, .5], cast: false }).geometry;
    YOL.forEach(([c, q], i) => { const n = YOL[i + 1] || [2, -1], a = Math.atan2(n[0] - c, n[1] - q); for (const e of [-.22, .22]) { const m = new T.Mesh(izG, K.M.std); m.visible = false; r.koy(m, c + 1.5 + Math.sin(a) * e, q + 1.5 + Math.cos(a) * e, a, .06); izler.push({ m, i, t: 0 }); } });
    async function goster() { // Pamuk kapıdan sepete kadar yürür, pati izi bırakır
      gos = true; G().kilit(true); SES.miyav(); const P = [[3.5, 7.35], ...YOL.map(([c, q]) => [c + 1.5, q + 1.5]), [3.5, .55]];
      kedi.position.set(P[0][0] + .7, 0, P[0][1]); k.x = P[0][0] + .7; k.z = P[0][1]; let py = 0;
      for (let i = 0; i < P.length; i++) {
        const [tx, tz] = P[i], sx = k.x, sz = k.z, D = Math.hypot(tx - sx, tz - sz); k.w = .8;
        await UI.anim(D * 300 + 40, p => { k.x = sx + (tx - sx) * p; k.z = sz + (tz - sz) * p; k.a = Math.atan2(tx - sx, tz - sz); py = i === P.length - 1 ? .18 * p + Math.sin(p * 3.14) * .25 : 0; kedi.position.y = py; });
        izler.forEach(z => { if (z.i === i - 1) { z.m.visible = true; z.t = 4.2; } }); if (i && i < P.length - 1) SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][i % 5], .05);
      }
      k.w = 0; k.a = 0; gos = false; G().kilit(false);
    }
    r.goster = goster;
    r.isler.push({ x: 3.5, z: 7.4, r: .8, ad: 'Patilere bir daha bak', kosul: () => konustu && !gos && !bitti(), async yap() { await goster(); } });
    r.isler.push({
      x: 3.5, z: .95, r: .85, ad: 'Atkıyı al', kosul: () => !bitti() && !gos, async yap() {
        G().kilit(true); atk.visible = false; await G().al('atki');
        await UI.say([['kedi', 'Mırr.'], ['findik', 'Atkıyı ısıttığın için sağ ol Pamuk.'], ['not', 'Pamuk gözlerini yumdu. Tahtalar da sustu; dönüş yolu serbest.']]); G().kilit(false); G().kaydet();
      }
    });
    r.isler.push({ x: 3.5, z: .95, r: .85, ad: 'Pamuk’u sev', kosul: () => bitti(), async yap() { SES.miyav(); K.toz.at('kor', 3.5, .8, .6, 5, { v: .4, vy: .8, g: -.3, l: 1, s: .05 }); } });
    r.hazirla = () => {
      const b = bitti(); atk.visible = !b; hata = 0; k.x = 3.5; k.z = .55; k.w = 0; k.a = 0; kedi.position.y = .18; bas = 0; izler.forEach(z => { z.t = 0; z.m.visible = false; }); if (!b) konustu = false;
    };
    r.girince = async () => {
      if (bitti()) return; G().kilit(true); await bekle(350);
      await UI.say([['not', 'Horul Dede uyuyor. Atkı, sepette Pamuk’un altında.'], ['findik', 'Bu tahtalar gıcırdar. Hangisi gıcırdamaz, bir tek Pamuk bilir. Nereye bastığına bakayım.']]); konustu = true; await goster();
    };
    r.hiz = .62;
    r.guncel = (dt, t) => {
      kedi.position.x = k.x; kedi.position.z = k.z; let da = (k.a || 0) - kedi.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); kedi.rotation.y += da * Math.min(1, dt * 14);
      kedi.userData.poz(t, k.w); k.uyan = Math.max(0, k.uyan - dt); kedi.userData.H.rotation.x = k.w ? 0 : (k.uyan > 0 ? -.3 : .35 + Math.sin(t * 1.6) * .03);
      dede.position.y = .82 + Math.sin(t * 1.5) * .02; if (Math.floor(t / 2.6) !== Math.floor((t - dt) / 2.6)) K.toz.at('kar', 7.4, 1.5, 2.6, 2, { v: .1, vy: .5, g: -.1, l: 1.6, s: .07, buyu: .8 });
      izler.forEach(z => { if (z.t > 0) { z.t -= dt; if (hata >= 3) z.t = Math.max(z.t, 1); z.m.visible = z.t > 0 && (z.t > 1.2 || (z.t * 8 | 0) % 2 === 0 || hata >= 3); } });
      for (const a in tah) { const q = tah[a]; q.d = Math.max(0, q.d - dt * 2.4); q.m.position.y = -Math.sin(q.d * 3.14) * .1; }
      if (bitti() || gos || dondu || G().kilitli()) { bas = 0; return; }
      // ayağın değdiği tahtalar: biri sessizse adım sessizdir, hepsi gıcırtılıysa gıcırdar
      const p = G().p, hucre = (x, z) => Math.floor(x - 1) + ',' + Math.floor(z - 1), orta = hucre(p.x, p.z);
      const bastigi = [orta]; for (const x of [-.13, .13]) for (const z of [-.13, .13]) bastigi.push(hucre(p.x + x, p.z + z));
      const deg = bastigi.filter(a => tah[a]), iyi = deg.filter(a => ok.has(a)); if (!deg.length) { son = null; bas = 0; return; }
      if (iyi.length) { bas = 0; if (!iyi.includes(son)) { son = iyi[0]; tah[son].d = .5; SES.adim(1); } }
      else { bas += dt; if (bas > .12) { dondu = true; hata++; bas = 0; tah[deg[0]].d = 1; SES.gicir(); k.uyan = 1.4; geri(); } }
    };
    async function geri() {
      G().kilit(true); K.toz.at('kar', G().p.x, .1, G().p.z, 8, { v: 1.2, vy: 1 }); UI.bildir(hata >= 3 ? 'Pamuk pati izlerini bu sefer silmedi.' : 'Gıcırt! Pamuk başını kaldırdı. Kapıya geri.', 3000); await bekle(750);
      await UI.perde(() => { G().isinla(3.5, 7.45); }, 260); dondu = false; G().kilit(false); await goster();
    }
    r._test = { YOL, hata: () => hata };
    return r;
  };

  /* ---------------- Buz ev: ışığı buza taşı ---------------- */
  O.buz = function () {
    const r = kabuk({ w: 9, d: 7.75, kapi: 4.5, ad: 'Buz ev', h: 4 });
    const AY = [[2, 6], [2, 1], [6, 1], [6, 4], [4, 4], [4, 6]], BAS = [1, 0, 0, 0, 1, 0], HED = [8, 6], src = [0, 6], A = []; let erime = 0, son = false, konustu = false;
    const bitti = () => G().S.parca.kor;
    r.koy(E.mercek(), .55, 6.5); r.kutu(.5, 6.5, .9, .85); const mum = r.koy(E.mum(), .45, 5.4); r.daire(.45, 5.4, .28); r.isik.push([.45, 1.5, 5.4, 2.4]);
    AY.forEach(([i, j], n) => { const m = r.koy(E.ayna(), i + .5, j + .5); r.daire(i + .5, j + .5, .36); A.push({ m, i, j, s: BAS[n], a: 0 }); });
    const buz = r.koy(E.buzkup(), 8.35, 6.5); const be = r.kutu(8.35, 6.5, 1.1, 1.05); const kor = r.koy(E.korTas(), 8.35, 6.5, 0, .55); const kI = [8.35, .8, 6.5, 1.6]; r.isik.push(kI);
    r.koy(E.pusula(), 1.1, 2.9, -.9); r.daire(1.1, 2.9, .62); r.pen(4.4, 1.7); r.penSag(4.5, 1.9); r.koy(E.raf(16), 6.2, .02, 0, 1.9); r.koy(E.fici('buz'), 8.45, .55); r.daire(8.45, .55, .46);
    const dede = r.koy(M.kisi({ coat: 'komur', coat2: 'komur', hood: false, beard: 'kar', cap: 'komur2', trim: 'buz2', boots: 'komur' }), 7.9, 2.9, -.9); r.daire(7.9, 2.9, .42);
    const isinG = K.paint(new T.BoxGeometry(1, 1, 1), 'kor'), isin = Array.from({ length: 12 }, () => { const m = new T.Mesh(isinG, K.M.std); m.visible = false; r.scene.add(m); return m; });
    const bakis = s => (s ? -Math.PI / 4 : Math.PI / 4); A.forEach(q => { q.m.rotation.y = q.a = bakis(q.s); });
    function iz() { // ışını hücre hücre izle
      let x = 0, z = 6, dx = 1, dz = 0; const seg = []; let sx = .95, sz = 6.5; const gor = new Set();
      for (let n = 0; n < 60; n++) {
        x += dx; z += dz; if (x === HED[0] && z === HED[1]) { seg.push([sx, sz, 7.85, 6.5]); return { seg, vur: true }; }
        if (x < 0 || z < 0 || x > 8 || z > 7 || (x === src[0] && z === src[1])) { seg.push([sx, sz, Math.max(0, Math.min(9, x + .5 - dx * .5)), Math.max(0, Math.min(7.75, z + .5 - dz * .5))]); return { seg, vur: false }; }
        const q = A.find(q => q.i === x && q.j === z);
        if (q) { seg.push([sx, sz, x + .5, z + .5]); sx = x + .5; sz = z + .5; const k = x + ',' + z + ',' + dx + ',' + dz; if (gor.has(k)) return { seg, vur: false }; gor.add(k); [dx, dz] = q.s ? [dz, dx] : [-dz, -dx]; }
      }
      return { seg, vur: false };
    }
    let ish = iz();
    const ciz = () => { ish = iz(); isin.forEach((m, i) => { const s = ish.seg[i]; m.visible = !!s && !bitti(); if (!m.visible) return; const [a, b, c, d] = s; m.position.set((a + c) / 2, .76, (b + d) / 2); m.scale.set(Math.abs(c - a) + .07, .07, Math.abs(d - b) + .07); }); };
    A.forEach(q => r.isler.push({ x: q.i + .5, z: q.j + .5, r: 1.15, ad: 'Aynayı çevir', kosul: () => !son && !bitti(), serbest: true, async yap() { q.s ^= 1; SES.nota(q.s ? 'E5' : 'G5', .12); SES.tik(); ciz(); if (ish.vur) { G().kilit(true); SES.fener(); } } }));
    r.isler.push({
      x: 7.7, z: 3.2, r: 1.25, ad: 'Konuş', async yap() {
        if (bitti()) return UI.say([['kandil', G().S.son ? 'Selamımı almış, duydum. Seneye yine beklerim.' : 'Git evladım. Kor bekler de gece yarısı beklemez.']]);
        konustu = true; return UI.say([['kandil', 'Eski yılın son korunu buzun içine sakladım, rüzgâr çalmasın diye.'], ['kandil', 'Şimdi ben de çıkaramıyorum. Yaşlılık.'], ['kandil', 'Mercekten çıkan ışığı aynalarla buza düşür. Aynaya dokun, döner.']]);
      }
    });
    async function erit() {
      son = true; G().kilit(true); SES.basari(); be.kapali = true;
      await UI.anim(1500, p => { buz.scale.set(1 + p * .25, Math.max(.02, 1 - p), 1 + p * .25); if (Math.random() < .3) K.toz.at('kar', 8.35, .5, 6.5, 2, { v: 1, vy: 1 }); }); buz.visible = false; kor.visible = false; kI[3] = 0; isin.forEach(m => { m.visible = false; });
      await G().al('kor');
      await UI.say([['kandil', 'Ayaz bunun ne olduğunu biliyor, değil mi?'], ['findik', 'Biliyor galiba. Sorunca konuyu değiştirdi.'], ['kandil', 'Hep değiştirir. Selam söyle ona. Her yıl aynı selam.']]); G().kilit(false); G().kaydet();
    }
    r.hazirla = () => { const b = bitti(); buz.visible = kor.visible = !b; be.kapali = !!b; kI[3] = b ? 0 : 1.6; son = !!b; erime = 0; buz.scale.set(1, 1, 1); if (!b) A.forEach((q, n) => { q.s = BAS[n]; }); ciz(); };
    r.girince = async () => { if (bitti() || konustu) return; G().kilit(true); await bekle(300); await r.isler[r.isler.length - 1].yap(); G().kilit(false); };
    r.guncel = (dt, t) => {
      A.forEach(q => { q.a += (bakis(q.s) - q.a) * Math.min(1, dt * 12); q.m.rotation.y = q.a; }); M.poz(dede, t, 0, {}); kor.rotation.y = t; kor.position.y = .55 + Math.sin(t * 2) * .04;
      if (ish.vur && !son) { erime += dt; if (Math.random() < dt * 14) K.toz.at('kar', 7.9, .7, 6.5, 1, { v: 1, vy: 1.4 }); if (erime > .9) erit(); }
    };
    r._test = { A, iz };
    return r;
  };
})();
