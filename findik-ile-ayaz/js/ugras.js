/* Uğraş: evlerin içinde kullanılan ortak iş parçaları. Her biri bir odaya (K.kabuk'tan dönen r) kurulur,
   oyuncu işi odada yürüyerek, taşıyarak ve dokunarak yapar. Soruları zihin.js üretir.

   const c = K.ugras.sec(r, {...});        odayı kurarken bir kez
   const yanlis = await c.sor({...});      iş bitince kaç kez yanılındığını verir
   c.birak();                              r.hazirla içinde: yarım kalan işi toplar

   Oyuncu odadan çıkarsa yarım kalan sor() hiç sonuçlanmaz; oda yeniden hazırlanınca aynı soru aynı hâliyle yeniden sorulur.
   Bunu U.yarim(anahtar) tutar: kaçıncı aşama (a), o aşamanın sorusu (s) ve sorunun yarım hâli (h) kaydın yarim alanında durur.
   sor()'a ...yarim.hal() verilirse parça her değişince hâlini yazar, yeniden sorulunca oradan dizilir.
   Parça vermek ve kaydetmek odanın işidir: G.al(...) ancak bütün işler bittikten sonra çağrılır. */
(function () {
  'use strict';
  const T = THREE, K = window.K, S8 = K.models.S, Vox = K.Vox, UI = K.ui, SES = K.ses, G = () => K.oyun, A = (K.ugras = {});

  /* ---- Küplerden rakamlar: işin sayısı eşyanın üstünde yazar ---- */
  const HARF = {
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'],
    5: ['###', '#..', '###', '..#', '###'], 6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
    '+': ['...', '.#.', '###', '.#.', '...'], x: ['...', '#.#', '.#.', '#.#', '...'], '?': ['###', '..#', '.##', '...', '.#.'], '.': ['...', '...', '...', '...', '.#.'],
    '-': ['...', '...', '###', '...', '...'], '/': ['..#', '..#', '.#.', '#..', '#..'], '=': ['...', '###', '...', '###', '...']
  };
  A.tabela = function (yazi, o) { // kameraya dönük küçük levha
    o = o || {}; const s = String(yazi), v = new Vox(), w = s.length * 4 + 1; v.box(0, 0, -1, w, 7, 1, o.zemin || 'kar').box(0, -1, -1, w, 1, 2, o.cerceve || 'komur2').box(0, 7, -1, w, 1, 1, o.cerceve || 'gri');
    [...s].forEach((c, i) => HARF[c].forEach((r, y) => [...r].forEach((q, x) => { if (q === '#') v.set(i * 4 + x + 1, 5 - y, 0, o.renk || 'goz'); })));
    const m = K.mesh(v, o.s || (s.length > 2 ? .125 : .145), { origin: [w / 2, 0, 0], cast: false }); m.rotation.order = 'YXZ'; m.rotation.set(-.42, -.34, 0); return m;
  };
  const at = m => { if (!m) return; if (m.parent) m.parent.remove(m); m.traverse(q => { if (q.geometry && !q.userData.ortak) q.geometry.dispose(); }); };
  A.at = at;
  const ekle = (r, f) => { const e = r.guncel; r.guncel = (dt, t) => { e(dt, t); f(dt, t); }; }, bekle = ms => UI.bekle(ms);

  /* Kilitliyken sakin bir yere yürüt ki izlerken önünü kapatmasın */
  A.kenara = async (x, z) => { const p = G().p; p.hedef = [x, z]; for (let i = 0; i < 24 && Math.hypot(p.x - x, p.z - z) > .25; i++) await bekle(100); p.hedef = null; };

  /* ---- Yarım kalan iş: evden çıkan ya da oyunu kapatan oyuncu aynı aşamadan sürdürür ---- */
  A.yarim = k => {
    const T_ = () => G().S.yarim || (G().S.yarim = {}), al = () => T_()[k] || null;
    return {
      al, kur: o => (T_()[k] = Object.assign({ a: 0 }, o)), bitir() { delete T_()[k]; },
      soru(f) { const d = al(); return d.s || (d.s = f()); }, hal() { const d = al(); return { h: d.h, an: h => { d.h = h; } }; },
      gec() { const d = al(); d.a++; delete d.s; delete d.h; G().hud(); G().kaydet(); }
    };
  };

  /* ---- Eşyalar ---- */
  const S = S8, mk = (v, o) => K.mesh(v, S, Object.assign({ ground: 0 }, o));
  A.esya = {
    cuval: () => mk(new Vox().ball(0, 3, 0, [4.4, 4.6, 3.6], 'kahve', (x, y) => y >= 0).box(-2, 7, -1, 4, 1, 3, 'mercan').box(-3, 8, -2, 6, 1, 4, 'ten')),
    agirlik: () => mk(new Vox().cyl(0, 0, 0, 3.4, 5, 'gri').cyl(0, 5, 0, 2.2, 1, 'komur2').box(-1, 6, -1, 2, 1, 2, 'komur').box(-2, 7, -1, 1, 2, 2, 'komur').box(1, 7, -1, 1, 2, 2, 'komur').box(-1, 8, -1, 2, 1, 2, 'komur')),
    tepsi: n => { const v = new Vox().box(-6, 0, -3, 12, 1, 7, 'komur2'); for (let i = 0; i < (n || 0); i++) { const c = n > 5 ? Math.ceil(n / 2) : n, k = i % c, q = i < c ? 1 : -2; v.box(Math.round(-5 + k * (10 / c)), 1, q, 1, 1, 2, 'havuc').box(Math.round(-5 + k * (10 / c)), 1, q, 2 - (c > 4 ? 1 : 0), 1, 2, 'havuc'); } return mk(v); },
    raf: () => mk(new Vox().box(-8, 0, -4, 1, 3, 1, 'komur').box(7, 0, -4, 1, 3, 1, 'komur').box(-8, 0, 4, 1, 3, 1, 'komur').box(7, 0, 4, 1, 3, 1, 'komur').box(-8, 2, -4, 16, 1, 9, 'komur')),
    /* boy 0-2, renk 0-2: mercan, sarı, mavi mum */
    mum: (boy, renk) => { const h = 3 + boy * 4, v = new Vox().box(-3, 0, -3, 6, 1, 6, 'komur').box(-2, 1, -2, 4, h, 4, ['mercan', 'altin', 'lacivert'][renk]).box(-1, h + 1, -1, 1, 1, 1, 'komur'); const g = new T.Group(), a = K.mesh(new Vox().box(-1, h + 2, -1, 2, 2, 2, 'isik').box(-1, h + 4, -1, 1, 1, 1, 'isik'), S, { cast: false }); g.add(mk(v), a); g.userData = { alev: a, yak: x => { a.visible = x; }, ust: (h + 5) * S }; return g; }
  };

  /* ================= Seç ve götür: doğru eşyayı bul, taşı, yerine ver =================
     o.yer: [[x,z],...], o.hedef: {x,z,r,ad}, o.al: 'Çuvalı al'
     sor({siklar:[{m: mesh, yazi, ad}], dogru: sıra, yanlis: async (kacinci, sik) => {}, ver: async m => {}}) */
  A.sec = function (r, o) {
    let q = null, el = null; const L = o.yer.map(([x, z]) => { const e = r.daire(x, z, o.cap || .38); e.kapali = true; return { x, z, e, g: null, s: null }; });
    const elde = () => el, birakEl = () => { if (el) { G().poz = null; el = null; } }, koy = a => { a.g.position.set(a.x, 0, a.z); a.g.rotation.y = 0; a.e.kapali = false; };
    const al = a => { if (el) koy(el); el = a; a.e.kapali = true; SES.tik(); SES.nota('E5', .1); G().hud(); };
    L.forEach(a => r.isler.push({ x: a.x, z: a.z, r: 1.2, serbest: true, ad: () => (o.al || 'Al') + (a.s && a.s.ad ? ': ' + a.s.ad : ''), kosul: () => !!q && !!a.g && el !== a, async yap() { al(a); } }));
    r.isler.push(Object.assign({}, o.hedef, {
      serbest: true, kosul: () => !!q && !!el, async yap() {
        const a = el, i = L.indexOf(a), s = q; G().kilit(true); birakEl(); const u = a.g, p = G().p, x0 = p.x, z0 = p.z, h = o.hedef;
        if (i === s.dogru) {
          SES.nota('C5'); await UI.anim(420, k => { u.position.set(x0 + ((h.gx || h.x) - x0) * k, 1.5 + Math.sin(k * 3.14) * .6 - k * (1.5 - (h.gy || .8)), z0 + ((h.gz === undefined ? h.z : h.gz) - z0) * k); u.scale.setScalar(1 - k * (h.kucul === 0 ? 0 : .5)); });
          if (s.ver) await s.ver(u); topla(); const y = s.yan; q = null; G().kilit(false); s.res(y); return;
        }
        s.yan++; SES.yanlis(); await UI.anim(480, k => { u.position.set(x0 + (a.x - x0) * k, 1.5 * (1 - k) + Math.sin(k * 3.14) * .8, z0 + (a.z - z0) * k); });
        if (s.yan > 1) { K.toz.at('kar', a.x, .4, a.z, 10, { v: 1.2, vy: 1.2 }); at(a.g); a.g = null; s.h = [...(s.h || []), i]; if (s.an) s.an(s.h); } else koy(a); // ikinci yanlıştan sonra denenen eşya kenara çekilir
        await s.yanlis(s.yan, s.siklar[i]); G().kilit(false); G().hud();
      }
    }));
    const topla = () => { birakEl(); L.forEach(a => { at(a.g); a.g = null; a.e.kapali = true; }); };
    ekle(r, (dt, t) => { if (el && el.g) { const p = G().p; if (!G().poz) G().poz = 'up'; el.g.position.set(p.x, 1.62 + Math.sin(t * 9) * .02 * p.hiz, p.z); el.g.rotation.y = 0; } });
    return {
      sor(s) { topla(); return new Promise(res => { q = Object.assign({ yan: 0, res }, s); s.siklar.forEach((k, i) => { if (s.h && s.h.includes(i)) return; const a = L[i]; a.s = k; a.g = new T.Group(); a.g.add(k.m); if (k.yazi !== undefined) { const l = A.tabela(k.yazi); l.scale.setScalar(k.yaziB || 1); l.position.set(0, k.y || 1.2, .1); a.g.add(l); } r.scene.add(a.g); koy(a); K.toz.at('kar', a.x, .3, a.z, 5, { v: 1, vy: .8 }); }); SES.pof(); G().hud(); }); },
      birak() { q = null; topla(); }, elde, soru: () => q, yerler: L
    };
  };

  /* ================= Tepsi diz: eşit gruplara bölme =================
     o.yigin: [x,z] boş tepsiler, o.esya: n => mesh (yoksa simit tepsisi), o.raf: [x,z], o.kur: {x,z,r,ad} bitti deme yeri
     sor({birim, dogru, yanlis: async (kacinci, dizilen) => {}, ver: async tepsiler => {}}) */
  A.tepsi = function (r, o) {
    let q = null, T_ = []; const [yx, yz] = o.yigin, [rx, rz] = o.raf, EN = 15, esya = o.esya || A.esya.tepsi, yigin = r.koy(esya(0), yx, yz), kat = [yigin]; for (let i = 1; i < 6; i++) kat.push(r.koy(esya(0), yx, yz, 0, i * .15));
    const raf = r.koy(A.esya.raf(), rx, rz), e1 = r.kutu(yx, yz, 1.5, .9), e2 = r.kutu(rx, rz, 1.9, 1.1), goster = a => { kat.forEach(m => { m.visible = a; }); raf.visible = a; e1.kapali = e2.kapali = !a; }, topla = () => { T_.forEach(at); T_ = []; };
    const yer = i => .38 + i * .27, say = () => { if (q.an) q.an(T_.length); }; goster(false);
    r.isler.push({ x: yx, z: yz + .5, r: 1.25, serbest: true, ad: () => o.al || 'Rafa tepsi diz', kosul: () => !!q, async yap() { if (T_.length >= EN) return UI.bildir('Rafta yer kalmadı.'); const m = r.koy(esya(q.birim), rx, rz, 0, yer(T_.length)); T_.push(m); SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][T_.length % 5], .12); SES.it(); m.userData.d = 1; say(); G().hud(); } });
    r.isler.push({ x: rx, z: rz + .6, r: 1.25, serbest: true, ad: () => o.indir || 'Bir tepsi geri al', kosul: () => !!q && T_.length > 0, async yap() { at(T_.pop()); say(); SES.it(); G().hud(); } });
    r.isler.push(Object.assign({}, o.kur, {
      serbest: true, kosul: () => !!q && T_.length > 0 && !(o.mesgul && o.mesgul()), async yap() {
        const s = q; G().kilit(true); if (T_.length !== s.dogru) { s.yan++; SES.yanlis(); await s.yanlis(s.yan, T_.length); G().kilit(false); G().hud(); return; }
        for (const m of T_) { SES.nota('G5', .1); const a = m.position.clone(); await UI.anim(Math.max(70, 200 - T_.length * 12), k => { m.position.set(a.x + (o.kur.gx - a.x) * k, a.y + (.9 - a.y) * k + Math.sin(k * 3.14) * .5, a.z + (o.kur.gz - a.z) * k); m.scale.setScalar(1 - k * .55); }); m.visible = false; }
        topla(); goster(false); q = null; G().kilit(false); s.res(s.yan);
      }
    }));
    ekle(r, dt => T_.forEach((m, i) => { if (m.userData.d > 0) { m.userData.d = Math.max(0, m.userData.d - dt * 6); m.position.y = yer(i) + m.userData.d * .8; } }));
    return { sor(s) { topla(); goster(true); return new Promise(res => { q = Object.assign({ yan: 0, res }, s); for (let i = 0; i < Math.min(EN, s.h || 0); i++) T_.push(r.koy(esya(s.birim), rx, rz, 0, yer(i))); G().hud(); }); }, birak() { q = null; topla(); goster(false); }, kac: () => T_.length, soru: () => q };
  };

  /* ================= Ağırlık as: toplamı tuttur =================
     o.yer: [[x,z],...] en az 6
     sor({agirliklar, lazim, asili, hedef, x, z, yanlis: async (kacinci, toplam, secili) => {}}) x,z: ağırlığın asıldığı yer */
  A.agirlik = function (r, o) {
    let q = null; const L = o.yer.map(([x, z]) => { const e = r.daire(x, z, .33); e.kapali = true; return { x, z, e, m: null, l: null, l2: null, n: 0, as: false, k: 0 }; });
    const topla = () => { L.forEach(a => { at(a.m); at(a.l); at(a.l2); a.m = a.l = a.l2 = null; a.e.kapali = true; a.as = false; a.k = 0; }); if (q && q.lev) at(q.lev); }, secili = () => L.filter(a => a.m && a.as), toplam = () => secili().reduce((t, a) => t + a.n, 0);
    L.forEach(a => r.isler.push({ x: a.x, z: a.z, r: 1.1, serbest: true, ad: () => (a.as ? 'Geri al: ' : o.as || 'As: ') + a.n + ' ' + (o.birim || 'gram'), kosul: () => !!q && !!a.m, async yap() { a.as = !a.as; a.e.kapali = a.as; a.l.visible = !a.as; a.l2.visible = a.as; if (q.an) q.an(L.map(e => e.as ? 1 : 0)); SES.tik(); SES.nota(a.as ? 'G5' : 'D5', .1); G().hud(); } }));
    const kur = { r: 1.15, serbest: true, ad: o.kur || 'Saati kur', kosul: () => !!q && secili().length > 0, get x() { return q ? q.x : 0; }, get z() { return q ? q.z + .35 : 0; }, async yap() {
      const s = q, t = toplam(); G().kilit(true); if (t !== s.lazim) { s.yan++; SES.yanlis(); await s.yanlis(s.yan, t, secili().map(a => L.indexOf(a))); G().kilit(false); G().hud(); return; }
      SES.basari(); await bekle(300); topla(); q = null; G().kilit(false); s.res(s.yan);
    } }; r.isler.push(kur);
    ekle(r, (dt, t) => { if (!q) return; let n = 0; L.forEach(a => { if (!a.m) return; const h = a.as ? 1 : 0; a.k += (h - a.k) * Math.min(1, dt * 9); if (a.as) a.yer = n++; const x = q.x - .45 + (a.yer || 0) % 3 * .45, y = .35 + ((a.yer || 0) / 3 | 0) * .4; a.m.position.set(a.x + (x - a.x) * a.k, y * a.k + Math.sin(a.k * 3.14) * .8, a.z + (q.z - a.z) * a.k); a.m.scale.setScalar(1 - .45 * a.k); a.m.rotation.y = a.k * 3; }); });
    return {
      sor(s) {
        topla(); return new Promise(res => {
          q = Object.assign({ yan: 0, res }, s); s.agirliklar.forEach((n, i) => { const a = L[i]; a.n = n; a.m = r.koy(o.esya ? o.esya(n) : A.esya.agirlik(), a.x, a.z); a.e.kapali = false; a.l = r.koy(A.tabela(n), a.x, a.z + .1, 0, 1.25); a.l2 = r.koy(A.tabela(n, { zemin: 'mercan', renk: 'isik' }), a.x, a.z + .1, 0, .35); for (const l of [a.l, a.l2]) l.rotation.set(-.42, -.34, 0); a.l2.visible = false; if (s.h && s.h[i]) { a.as = a.e.kapali = a.l2.visible = true; a.l.visible = false; } });
          q.lev = r.koy(A.tabela(s.hedef, { cerceve: 'mercan' }), s.x, s.z + .4, 0, s.ly || 1.85); q.lev.rotation.set(-.42, -.34, 0); SES.pof(); G().hud();
        });
      }, birak() { topla(); q = null; }, toplam, soru: () => q, yerler: L
    };
  };

  /* ================= Karşı yarıyı tamamla: aynadaki eşi =================
     o: {x, z, hucre} tahtanın sol arka köşesi
     sor({sol, sag, renk, satir: i => {}, yanlis: async kacinci => {}}) */
  A.simetri = function (r, o) {
    const H = o.hucre || .75, EN = 4, BOY = 5, n = Math.round(H / S), v = (c, y) => K.geo(new Vox().box(0, 0, 0, n, 1, n, 'buz3').box(1, 0, 1, n - 2, 1, n - 2, c).box(1, 1, 1, y ? n - 2 : 0, 1, n - 2, c), S, { origin: [n / 2, .7, n / 2] }), geo = [v('kar', 0), v('buzisi', 1), v('kor', 1)];
    const orta = r.koy(K.mesh(new Vox().box(0, 0, 0, 1, 1, n * BOY, 'mercan'), S, { origin: [.5, .3, 0], cast: false }), o.x + EN * H, o.z), im = r.koy(K.mesh(new Vox().box(-1, 0, -1, n + 2, 1, 1, 'mercan').box(-1, 0, n, n + 2, 1, 1, 'mercan').box(-1, 0, 0, 1, 1, n, 'mercan').box(n, 0, 0, 1, 1, n, 'mercan'), S, { origin: [n / 2, .2, n / 2], cast: false }), 0, 0);
    let q = null, son = null, sat = []; const L = []; const hepsi = [];
    for (let j = 0; j < BOY; j++) for (let i = 0; i < EN * 2; i++) { const m = new T.Mesh(geo[0], K.M.std); m.receiveShadow = true; m.userData.ortak = true; r.koy(m, o.x + (i + .5) * H, o.z + (j + .5) * H); const a = { m, i, j, v: 0, tit: 0, x: m.position.x, z: m.position.z }; hepsi.push(a); if (i >= EN) L.push(a); }
    const yaz = (a, k) => { a.v = k; a.m.geometry = geo[k]; }, goster = b => { orta.visible = b; im.visible = false; hepsi.forEach(a => { a.m.visible = b; }); }, eksik = () => L.filter(a => a.v !== q.sag[a.j][a.i - EN]);
    L.forEach(a => r.isler.push({
      x: a.x, z: a.z, r: H * .8, serbest: true, ad: 'Taşa dokun', kosul: () => !!q && !q.dur, async yap() {
        yaz(a, (a.v + 1) % (q.renk + 1)); if (q.an) q.an(L.map(e => e.v)); SES.nota(['C4', 'E5', 'A5'][a.v], .14); if (a.v) K.toz.at('kar', a.x, .2, a.z, 4, { v: .7, vy: .9, l: .4, s: .05 });
        const s = q, E = eksik(); for (let j = 0; j < BOY; j++) { const t = !E.some(e => e.j === j); if (t && !sat[j]) { SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][j], .18); } sat[j] = t; }
        if (!E.length) return tamamla(s);
        s.sus = 1.5; // biraz durunca bakılır: sayı dolmuş ama iki yan eşit değilse yanlış taş titrer
      }
    }));
    async function tamamla(s) { s.dur = true; G().kilit(true); SES.basari(); for (let j = 0; j < BOY; j++) { hepsi.filter(e => e.j === j).forEach(e => { e.tit = .35; if (e.v) K.toz.at('kar', e.x, .2, e.z, 3, { v: .8, vy: 1.4 }); }); await bekle(110); } if (q !== s) return; G().kilit(false); q = null; s.res(s.yan); }
    async function bak(s) { const dolu = s.sag.flat().filter(Boolean).length, var_ = L.filter(e => e.v).length; if (var_ < dolu) { s.soyle = false; return; } if (s.soyle) return; s.soyle = true; s.yan++; SES.yanlis(); await s.yanlis(s.yan); if (q !== s) return; const E = eksik(), w = E.find(e => e.v) || E[0]; if (w) w.tit = 2.2; }
    ekle(r, (dt, t) => { if (q && q.sus > 0 && !G().kilitli() && (q.sus -= dt) <= 0) bak(q).catch(G().hata); if (!q && !hepsi.some(a => a.tit > 0)) { im.visible = false; return; } hepsi.forEach(a => { a.tit = Math.max(0, a.tit - dt); a.m.position.y = a.tit > 0 ? Math.abs(Math.sin(t * 16)) * .09 : 0; }); const y = q && G().oda === r && G().test.yakin(), a = y && L.find(e => e.x === y.x && e.z === y.z); im.visible = !!a; if (a) im.position.set(a.x, .03, a.z); son = a; });
    goster(false);
    return {
      sor(s) { goster(true); sat = []; return new Promise(res => { q = Object.assign({ yan: 0, res }, s); hepsi.forEach(a => { yaz(a, a.i < EN ? s.sol[a.j][a.i] : 0); a.tit = 0; }); if (s.h) L.forEach((a, i) => yaz(a, s.h[i] || 0)); for (let j = 0; j < BOY; j++) sat[j] = !eksik().some(e => e.j === j); G().hud(); if (!eksik().length) tamamla(q).catch(G().hata); /* son taştan hemen sonra kapanmış oyun */ }); },
      ipucu() { if (!q) return null; const w = eksik()[0]; const es = hepsi.find(e => e.j === w.j && e.i === EN * 2 - 1 - w.i); es.tit = w.tit = 1.8; return w; },
      tamam(s) { goster(true); hepsi.forEach(a => yaz(a, a.i < EN ? s.sol[a.j][a.i] : s.sag[a.j][a.i - EN])); }, birak() { q = null; goster(false); }, taslar: L, soru: () => q, secili: () => son
    };
  };

  /* ================= Gözünü ayırma: eşyalar yer değiştirir, biri izlenir =================
     o: {a:[x,z], b:[x,z]} sıranın iki ucu, nesne: () => mesh (userData.yak(bool) içindekini gösterir), al: 'Bu kalıba bak', bekle:[x,z] izlerken durulan yer
     sor({uret: kolay => ({n,bas,takas,ms}), yanlis: async kacinci => {}}) sonuçta seçilen eşya {yan, m, x, z} */
  A.izle = function (r, o) {
    let q = null, L = [], sira = [], gor = false; const E = Array.from({ length: 5 }, () => { const e = r.daire(0, 0, o.cap || .42); e.kapali = true; return e; }), topla = () => { L.forEach(at); L = []; E.forEach(e => { e.kapali = true; }); }, yer = i => { const n = L.length, k = n > 1 ? i / (n - 1) : .5; return [o.a[0] + (o.b[0] - o.a[0]) * k, o.a[1] + (o.b[1] - o.a[1]) * k]; };
    async function karistir(s, ilk) {
      s.g = s.uret(s.yan); G().kilit(true); gor = true; if (o.bekle) await A.kenara(...o.bekle); if (L.length !== s.g.n) { topla(); L = Array.from({ length: s.g.n }, () => { const m = o.nesne(); r.scene.add(m); return m; }); }
      sira = L.map((_, i) => i); L.forEach((m, i) => { const [x, z] = yer(i); m.position.set(x, 0, z); m.userData.yak(false); }); s.kor = s.g.bas; await bekle(ilk ? 200 : 350);
      const m = L[s.kor]; for (let k = 0; k < 3; k++) { m.userData.yak(true); SES.nota('E5', .16); K.toz.at('kor', m.position.x, .9, m.position.z, 6, { v: .8, vy: 1.4 }); await bekle(420); m.userData.yak(false); await bekle(170); } await bekle(200);
      for (const [a, b] of s.g.takas) { const ma = L[sira[a]], mb = L[sira[b]], [ax, az] = yer(a), [bx, bz] = yer(b), y = .74; SES.it(); await UI.anim(s.g.ms, k => { const e = k * k * (3 - 2 * k), h = Math.sin(e * 3.1416) * y; ma.position.set(ax + (bx - ax) * e, 0, az + (bz - az) * e + h); mb.position.set(bx + (ax - bx) * e, 0, bz + (az - bz) * e - h); }); [sira[a], sira[b]] = [sira[b], sira[a]]; await bekle(70); }
      L.forEach((_, i) => { const [x, z] = yer(i); E[i].x = x; E[i].z = z; E[i].kapali = false; }); gor = false; G().kilit(false); UI.bildir(o.sira || 'Kor şimdi hangisinde?', 3000); G().hud();
    }
    for (let i = 0; i < 5; i++) r.isler.push({ get x() { return E[i].x; }, get z() { return E[i].z; }, r: 1.15, serbest: true, ad: o.al || 'Buna bak', kosul: () => !!q && !gor && i < L.length, async yap() {
      const s = q, k = sira[i], m = L[k]; G().kilit(true); const y0 = m.position.y; await UI.anim(420, p => { m.position.y = y0 + Math.abs(Math.sin(p * 9.42)) * .12 * (1 - p); }); m.position.y = y0;
      if (k === s.kor) { m.userData.yak(true); SES.fener(); K.toz.at('kor', m.position.x, .9, m.position.z, 18, { v: 1.8, vy: 1.8 }); await bekle(500); L.forEach((e, j) => { if (j !== k) e.visible = false; }); q = null; E.forEach(e => { e.kapali = true; }); G().kilit(false); s.res({ yan: s.yan, m, x: m.position.x, z: m.position.z }); return; }
      s.yan++; SES.yanlis(); const c = L[s.kor]; c.userData.yak(true); await bekle(900); c.userData.yak(false); await s.yanlis(s.yan); E.forEach(e => { e.kapali = true; }); await karistir(s);
    } });
    return { sor(s) { topla(); return new Promise(res => { q = Object.assign({ yan: 0, res }, s); karistir(q, true).catch(G().hata); }); }, birak() { q = null; gor = false; topla(); }, topla, soru: () => q, dogruYer: () => q ? sira.indexOf(q.kor) : -1, izliyor: () => gor };
  };

  /* ================= Aynı sırayla dokun: duy, gör, hatırla =================
     o.cal: [{x, z, r, vur: async ms => {}}], o.ad: 'Saate dokun', bos: i => {} iş yokken dokunulursa
     sor({sira:[...], yanlis: async kacinci => {}}); tekrar() bir daha çalar */
  A.sira = function (r, o) {
    let q = null, cal = false, n = 0; async function oynat() { const s = q; cal = true; n = 0; await bekle(500); for (const i of s.sira) { if (q !== s || G().oda !== r) return; await o.cal[i].vur(s.yan > 1 ? 560 : 430); await bekle(150); } if (q !== s) return; cal = false; UI.bildir('Sıra sende. Aynı sırayla dokun.', 3000); }
    o.cal.forEach((c, i) => r.isler.push({ x: c.x, z: c.z, r: c.r || 1, serbest: true, ad: o.ad || 'Dokun', kosul: () => !cal && (!!q || !!(o.bos && o.bosKosul && o.bosKosul())), async yap() {
      if (!q) return o.bos(i); const s = q; cal = true; await c.vur(240); if (q !== s) return; cal = false;
      if (s.sira[n] !== i) { s.yan++; SES.yanlis(); cal = true; await s.yanlis(s.yan); if (q === s) oynat(); return; }
      if (++n < s.sira.length) return; q = null; s.res(s.yan);
    } }));
    return { sor(s) { return new Promise(res => { q = Object.assign({ yan: 0, res }, s); G().hud(); oynat(); }); }, tekrar: () => q && !cal && oynat(), birak() { q = null; cal = false; }, caliyor: () => cal, soru: () => q };
  };
})();
