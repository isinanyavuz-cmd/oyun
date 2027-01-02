/* Üçüncü ve sonraki bölümlerin ortak altyapısı.
   Köydeki takvim bölümleri sırayla açar. Her bölüm kendi haritasında geçer; haritalar K.odalar'da durur ama açık havadır (acik: 1).
   Bir bölüm dosyası (bolum3.js, …) K.yil.bolum(anahtar, { … }) çağırır. Yeni bölüm eklemek için kayit.js'teki YIL listesine anahtarı,
   buraya da bölümün dosyasını eklemek yeter. İlerleme G.S.yil[anahtar] içindedir ve haritalar hep bu kayda göre dizilir:
   oyun nerede kapanırsa kapansın aynı yer yeniden kurulur, ödül kayıttan önce verilmiş sayılmaz. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, W = K.dunya, UI = K.ui, SES = K.ses, KY = K.kayit, S8 = M.S, B2 = K.bolum2, Vox = K.Vox, V = () => new Vox();
  const Y = (K.yil = {}), $ = id => document.getElementById(id), D = document, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), v3 = (x, y, z) => new T.Vector3(x, y, z), uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  Y.deneme = /[?&]deneme/.test(location.search) || D.documentElement.hasAttribute('data-deneme');
  const S3 = (Y.S3 = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); });
  Y.rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let G, p, yil = KY.yeniYil(), t = 0, takvim, takvimE, nine;
  Y.kulube = {}; // bölümün kulübesindeki iş (kulube.js): anahtar -> { gorev, soz }
  const TANIM = {}, SIRA = ['Üçüncü', 'Dördüncü', 'Beşinci', 'Altıncı', 'Yedinci', 'Sekizinci', 'Dokuzuncu', 'Onuncu', 'On birinci', 'On ikinci', 'On üçüncü', 'On dördüncü', 'On beşinci', 'On altıncı', 'On yedinci', 'On sekizinci', 'On dokuzuncu', 'Yirminci', 'Yirmi birinci', 'Yirmi ikinci', 'Yirmi üçüncü', 'Yirmi dördüncü', 'Yirmi beşinci', 'Yirmi altıncı', 'Yirmi yedinci', 'Yirmi sekizinci', 'Yirmi dokuzuncu', 'Otuzuncu', 'Otuz birinci', 'Otuz ikinci', 'Otuz üçüncü', 'Otuz dördüncü', 'Otuz beşinci', 'Otuz altıncı', 'Otuz yedinci', 'Otuz sekizinci', 'Otuz dokuzuncu', 'Kırkıncı', 'Kırk birinci', 'Kırk ikinci', 'Kırk üçüncü', 'Kırk dördüncü', 'Kırk beşinci', 'Kırk altıncı', 'Kırk yedinci', 'Kırk sekizinci', 'Kırk dokuzuncu', 'Ellinci', 'Elli birinci', 'Elli ikinci', 'Elli üçüncü', 'Elli dördüncü', 'Elli beşinci'];

  /* ================= Bölümler ================= */
  Y.bolum = (k, o) => { // o: { ad, ay, mevsim, sahne(r, d), kilik, yapi }
    const i = KY.YIL.indexOf(k); TANIM[k] = Object.assign({ k, no: i + 3, sira: SIRA[i] || i + 3 + '.' }, o);
    K.odalar[k] = () => { const r = acikYer(TANIM[k]); o.sahne(r, () => yil[k]); r.bitirKur(); return r; };
    if (o.kilik) B2.KILIK[6 + i] = { ad: o.kilik.ad, n: 0, r: o.kilik.r, o: o.kilik.o, nerede: o.ad, ac: S => S.yil[k].topla.length >= KY.TOPN };
  };
  const hazir = () => KY.YIL.filter(k => TANIM[k]), siradaki = () => hazir().find(k => !yil[k].son) || null;
  Y.siradaki = siradaki; Y.tanim = TANIM; Y.basladi = () => KY.YIL.some(k => yil[k].basla); Y.d = k => yil[k];
  const bittiler = () => hazir().filter(k => yil[k].son);

  /* ================= Mevsim: köyde karın çekilişi ve kar yağışı ================= */
  const MEVSIM = { kis: [1, 1, 1, 0, 1], bahar: [.90, .95, .86, .42, .25], yaz: [.84, .92, .78, .86, 0], guz: [.97, .90, .78, .72, 0] };
  const mevsimAyar = m => { const q = MEVSIM[m || 'kis']; K.U.uMevsim.value.set(q[0], q[1], q[2], q[3]); return q[4]; }; let kar = 1;
  const koyMevsimi = () => { const b = bittiler(), s = b.length && TANIM[b[b.length - 1]]; return s && s.sonra || 'kis'; };
  Y.karOrani = () => G && G.oda && G.oda.acik ? G.oda.kar : kar;
  Y.saat = () => { const r = G.oda && (G.oda.bolum || G.oda); return r && r.ay ? r.ay : yil.takvim && bittiler().length ? TANIM[bittiler().pop()].ay : null; };

  /* ================= Köy: takvim, dostların kurduğu yapılar ================= */
  const TK = (Y.TAKVIM = { x: -6.4, z: 3.6 });
  function takvimModel() { // Zemberek Nine'nin ay ay dönen takvimi
    const v = V().box(-9, 0, -2, 2, 22, 2, 'komur').box(7, 0, -2, 2, 22, 2, 'komur').box(-10, 21, -3, 20, 2, 4, 'komur2').box(-10, 23, -3, 20, 1, 4, 'kar').box(-7, 5, -1, 14, 15, 1, 'komur2').box(-6, 6, 0, 12, 13, 1, 'kar').box(-6, 16, 1, 12, 3, 1, 'mercan').box(-4, 19, 1, 1, 3, 1, 'gri').box(3, 19, 1, 1, 3, 1, 'gri');
    for (let i = 0; i < 12; i++) v.box(-5 + (i % 4) * 3, 13 - (i / 4 | 0) * 3, 1, 1, 1, 1, i ? 'buz3' : 'kor'); return K.mesh(v, S8, { ground: 0, mat: K.M.cut });
  }
  const yapilar = {};
  Y.kur = function (g, L) {
    G = g; p = g.p; takvim = W.koy(takvimModel(), TK.x, TK.z, .25); takvimE = W.daire(TK.x, TK.z, .8);
    nine = M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz', trim: 'kar' }); W.koy(nine, TK.x - 1.9, TK.z + .9, .5);
    L.push({ x: TK.x, z: TK.z + .9, r: 2, ad: () => siradaki() ? yil.takvim ? 'Takvimin yaprağını çevir' : 'Zemberek Nine’yle konuş' : 'Takvime bak', kosul: () => !!G.S.b2.son && !!hazir().length, yap: takvimeBak });
    for (const k of hazir()) { const q = TANIM[k].yapi; if (!q) continue; const o = (yapilar[k] = { q, m: null, e: null }); L.push({ x: q.x + (q.ix || 0), z: q.z + (q.iz || 1.8), r: q.r || 2, ad: q.is, kosul: () => !!yil[k].son && !!o.m, yap: () => q.yap(yil[k]) }); }
  };
  function yapiDiz() { // biten bölümün yapısı ve yerleşen dost köyde durur
    for (const k in yapilar) {
      const o = yapilar[k], a = !!yil[k].son; if (a && !o.m) { o.m = o.q.model(); W.koy(o.m, o.q.x, o.q.z, o.q.ry || 0); o.e = (o.q.engel || [[0, 0, 1.4]]).map(([x, z, r]) => W.daire(o.q.x + x, o.q.z + z, r)); if (o.q.kisi) { o.dost = o.q.kisi(); W.koy(o.dost, o.q.x + (o.q.kx || 1.6), o.q.z + (o.q.kz || 1.4), o.q.kry || .3); } }
      if (o.m) { o.m.visible = a; if (o.dost) o.dost.visible = a; o.e.forEach(e => { e.kapali = !a; }); }
    }
  }
  Y.uygula = function (S) {
    yil = S.yil || (S.yil = KY.yeniYil()); const a = !!S.b2.son; takvim.visible = nine.visible = a; takvimE.kapali = !a; yapiDiz(); kar = mevsimAyar(koyMevsimi());
    if (Y.basladi()) { W.ayaz.position.set(TK.x + 3.1, W.h(TK.x + 3.1, TK.z + 3), TK.z + 3); W.ayaz.rotation.y = .2; } // yeni bölümlerde Fındık yolda tek başınadır, Ayaz köyde kalır
  };
  Y.sifirla = () => { mevsimAyar('kis'); kar = 1; W.zemin = null; if (G.oda && G.oda.sifirla) G.oda.sifirla(); G.asili = false; $('secim').hidden = true; };
  async function takvimeBak() {
    if (!yil.takvim) { await UI.say([['nine', 'Bu benim yeni takvimim. Günleri değil, ayları gösteriyor.'], ['nine', 'Yaprağını çevirdiğinde o aya gidiyorsun. Köy her ay biraz daha büyüyecek.'], ['findik', 'Çevirmeyi çok isterim.'], ['ayaz', 'Ben köyde kalıp işleri düzenlerim. Yolda ihtiyacın olursa bana iş verebilirsin.']]); yil.takvim = 1; G.hud(); G.kaydet(); return; }
    const k = siradaki(); if (!k) return UI.say([['nine', 'Şimdilik bütün yaprakları çevirdin. Yeni yaprakları yazmaya başladım bile.'], ['nine', 'İstediğin bölümü mola ekranından yeniden oynayabilirsin.']]);
    SES.kapi(); await UI.anim(500, q => { takvim.rotation.x = Math.sin(q * 3.14) * .12; }); takvim.rotation.x = 0; await Y.gir(k);
  }
  /* Bir bölüme girer. Bitmiş bölüm yeniden açılırsa baştan oynanır, bitmişliği silinmez. */
  Y.gir = async function (k, bastan) {
    G.kilit(true); G.binili = false; const T_ = TANIM[k]; if (yil[k].son && bastan) { yil.donus = null; const e = yil[k]; if (G.S.yarim) delete G.S.yarim['k_' + k]; Object.assign(e, KY.yeniBolum(), { son: 1, kesif: e.kesif, topla: e.topla }); }
    const ilk = !yil[k].basla; await UI.perde(() => { ac(k); }); if (ilk) await UI.kart(T_.sira + ' bölüm: ' + T_.ad, 3400); G.kilit(false); G.kaydet(); await Y.sonra();
  };
  /* Bölümün ortasında eve gidilince yeri hatırlanır; uyanınca, kapıdan çıkınca ya da oyun yeniden açılınca oraya dönülür */
  const ayakBasar = (r, x, z) => { const n = r.sinir; return x >= n.x0 && x <= n.x1 && z >= n.z0 && z <= n.z1 && (!r.yurunur || r.yurunur(x, z)) && (!r.adalar || r.adalar.some(a => !(a.kapali && a.kapali()) && Math.hypot(x - a.x, z - a.z) < a.r)) && !r.engel.some(e => !e.kapali && (e.r ? Math.hypot(x - e.x, z - e.z) < e.r + .25 : x > e.x0 - .25 && x < e.x1 + .25 && z > e.z0 - .25 && z < e.z1 + .25)); };
  Y.evden = r => { const o = r.oyun && r.oyun.o && r.oyun.o.yer, e = r !== G.oda && r.kapiYeri, y = o || (e ? [e.x, e.z + .5] : [p.x, p.z]); yil.donus = { k: r.k, y: y.map(v => +v.toFixed(2)) }; yil.nerde = ''; }; // oyunun ortasıysa başlama yerine, kulübedeyse kapısına
  Y.donusVar = () => !!(yil && yil.donus && TANIM[yil.donus.k] && G.S.b2.son);
  Y.donusAc = () => ac(yil.donus.k);
  Y.donusSor = async () => { const c = await Y.sec('Nereye gidelim? ' + TANIM[yil.donus.k].ad + ' seni bekliyor.', ['Bölüme dön'], 'Köyde kal'); if (c < 0) { yil.donus = null; return false; } return true; };
  function ac(k) { const y = yil.donus && yil.donus.k === k ? yil.donus.y : null; yil.donus = null; yil.nerde = k; G.sahneAc(k); const r = G.oda; r.hazirla(); const b = y && ayakBasar(r, y[0], y[1]) ? [y[0], y[1], 0] : r.baslangic(); G.isinla(b[0], b[1], b[2] === undefined ? Math.PI : b[2]); G.anlik(); G.hud(); }
  Y.devam = () => { const k = yil.nerde || (Y.donusVar() ? yil.donus.k : ''); if (k && TANIM[k] && G.S.b2.son) { ac(k); return true; } yil.nerde = ''; return false; }; // oyun bölüm haritasında kapanmışsa
  Y.sonra = async () => { if (G.oda && G.oda.acik) await G.oda.girince(); };
  Y.don = async function () { G.kilit(true); await UI.perde(() => { if (G.oda && G.oda.sifirla) G.oda.sifirla(); yil.nerde = ''; G.sahneAc(null); G.test.durumUygula(); G.isinla(TK.x + 1.2, TK.z + 2.6, .4); G.bak(null); G.anlik(); }); G.kilit(false); G.hud(); G.kaydet(); };
  /* Bölümü bitirir: kayıt, köye dönüş ve yeni yapının gösterilmesi. son yazılmadan kapanırsa bölümün son konuşması yeniden yapılabilir. */
  Y.bitir = async function (k, sozler) {
    const T_ = TANIM[k], ilk = !yil[k].son; yil[k].son = 1; yil.takvim = 1; G.kaydet(); SES.basari(); await Y.don(); const q = T_.yapi;
    if (ilk && q) { G.kilit(true); G.bak(v3(q.x, 1, q.z), q.d || 17, .5); await UI.bekle(500); K.toz.at('kar', q.x, W.h(q.x, q.z) + 1, q.z, 50, { v: 6, vy: 3, yay: 3 }); SES.fener(); await UI.bekle(900); }
    if (sozler) await UI.say(sozler); await UI.kart(T_.sira + ' bölüm tamamlandı.', 2600); G.bak(null); G.kilit(false); G.hud(); G.kaydet();
  };
  /* Denemeler ve "3. bölümden başla" için önceki bölümleri bitmiş say */
  Y.atla = (S, n) => { Object.assign(S.b2, { basla: 2, kizak: 1, ani: 4, kalp: 2, son: 1, tilki: 5, yavru: [0, 1, 2, 3, 4, 5], tane: { orman: 2, tepe: 2, deniz: 2, kale: 2 } }); S.yil = KY.yeniYil(); if (n > 3) S.yil.takvim = 1; KY.YIL.slice(0, n - 3).forEach(k => { const b = S.yil[k]; b.basla = b.son = b.ev = 1; b.is = b.is.map(() => 3); b.dost = b.dost.map(() => 2); }); };
  Y.denemeKur = f => { const e = $('alt2'); $('b-bolum3').hidden = true; for (const k of hazir()) { const b = D.createElement('button'); b.className = 'metin'; b.textContent = TANIM[k].no + '. bölüm'; b.addEventListener('click', () => f(TANIM[k].no)); e.appendChild(b); } };

  /* ================= Ekran bilgisi ================= */
  Y.gorev = o => { if (G.oda && G.oda.gorevYaz) return G.oda.gorevYaz(); if (o || !G.S.b2.son) return null; if (!siradaki()) return Y.basladi() ? G.S.b2.isilti.length < KY.ISILTI ? 'Köyde dolaş, dostlarına uğra, kalan ışıltıları topla' : 'Köyde dolaş, dostlarına uğra' : null; return yil.takvim ? 'Meydandaki takvimin yaprağını çevir' : 'Meydandaki yeni takvime bak'; };
  Y.hedef = () => { if (G.oda) return G.oda.hedefBul ? G.oda.hedefBul() : null; return G.S.b2.son && siradaki() ? { x: TK.x, z: TK.z + 1 } : undefined; };
  Y.isik = (L, h) => { for (const k in yapilar) { const q = yapilar[k].q; if (yil[k].son && q.isik) L.push([Math.hypot(q.x - h.x, q.z - h.z), q.x + q.isik[0], W.h(q.x, q.z) + q.isik[1], q.z + q.isik[2], q.isik[3]]); } };
  Y.hud = () => { const r = G.oda && (G.oda.bolum || (G.oda.acik && G.oda)); if (r) { $('ikutu').hidden = false; $('isay').textContent = r.d().topla.length + '/' + KY.TOPN; } }; // haritada ışıltı yerine bölümün topladıkları
  let ekle_ = null, bolge_ = null; const etiketli = new Set();
  Y.yerKur = (ek, bolge) => { ekle_ = ek; bolge_ = bolge; ek('takvim', 'Takvim', () => [TK.x, W.h(TK.x, TK.z) + 3, TK.z], () => [TK.x, W.h(TK.x, TK.z), TK.z + 1], () => G.oda || bolge() !== 'koy' || !G.S.b2.son ? null : siradaki() ? 'hedef' : ''); for (const k in yapilar) { const q = yapilar[k].q; ek('yapi-' + k, q.ad, () => [q.x, W.h(q.x, q.z) + (q.top || 3.4), q.z], () => [q.x, W.h(q.x, q.z), q.z + 1.5], () => G.oda || bolge() !== 'koy' || !yil[k].son ? null : ''); } };
  function etiketle(r) { if (etiketli.has(r.k)) return; etiketli.add(r.k); const simdi = () => (G.odaAd === r.k ? G.oda : null); r.yerler.forEach((y, i) => { if (y.ad) ekle_(r.k + '-' + i, y.ad, () => [y.x, y.y + y.top, y.z], () => [y.x, y.y, y.z + 1.4], () => { const o = simdi(); if (!o || o.oyun) return null; const e = o.yerler[i]; return e.hal ? e.hal() : ''; }); }); }

  Y.mola = function () {
    const S = G.S; $('m-yil').hidden = !S.b2.son; if (!S.b2.son) return; const e = $('bolumler'); e.textContent = ''; const s = siradaki(), y = G.oda && (G.oda.acik || G.oda.cikis);
    hazir().forEach(k => { const T_ = TANIM[k], ac_ = yil[k].son || k === s, b = D.createElement('button'); b.type = 'button'; b.disabled = !ac_ || !!y; b.textContent = T_.no + '. ' + (ac_ ? T_.ad : 'Sırası gelince açılır'); let z = 0; b.addEventListener('click', () => { if (yil[k].son && !z) { z = 1; b.textContent = 'Baştan oynansın mı?'; return; } $('m-devam').click(); if (!G.kilitli()) Y.gir(k, true).catch(G.hata); }); e.appendChild(b); });
    const q = $('m-koy'); q.hidden = !y; $('m-sayi').hidden = !!y; if (y) { const d = yil[(G.oda.bolum || G.oda).k]; $('m-sayi').hidden = false; const T_ = TANIM[(G.oda.bolum || G.oda).k]; $('m-sayi').textContent = T_.ad + ': ' + T_.toplaAd + ' ' + d.topla.length + '/' + KY.TOPN + ', keşif ' + d.kesif.length + '/' + KY.KESN + '.'; }
  };
  $('m-koy').addEventListener('click', () => { $('m-devam').click(); if (!G.kilitli()) Y.don().catch(G.hata); });
  Y.harita = function () { // molada bölümün piksel haritası
    const r = G.oda && (G.oda.bolum || (G.oda.acik && G.oda)); if (!r) return false; const s = r.sinir, C = Math.max(1, Math.ceil(Math.max(s.x1 - s.x0, s.z1 - s.z0) / 100)), a = Math.ceil((s.x1 - s.x0) / C), b = Math.ceil((s.z1 - s.z0) / C), n = 3, cv = $('harita'); cv.width = a * n; cv.height = b * n; const g = cv.getContext('2d'), P = (x, z, w, c) => { g.fillStyle = c; g.fillRect(Math.round((x - s.x0) / C - w / 2) * n, Math.round((z - s.z0) / C - w / 2) * n, w * n, w * n); };
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const x = s.x0 + (i + .5) * C, z = s.z0 + (j + .5) * C, h = r.y(x, z); g.fillStyle = r.haritaRenk ? r.haritaRenk(x, z, h) : h > 6 ? '#c3d9ee' : h > 3 ? '#dbe7f3' : h > 1.2 ? '#eaf2fb' : '#fbfcfe'; g.fillRect(i * n, j * n, n, n); }
    r.yollar.forEach(L => { for (let k = 1; k < L.length; k++) { const [u, w] = [L[k - 1], L[k]], l = Math.hypot(w[0] - u[0], w[1] - u[1]); for (let i = 0; i < l; i += 3) P(u[0] + (w[0] - u[0]) * i / l, u[1] + (w[1] - u[1]) * i / l, 1, '#b9b9b1'); } });
    r.engel.forEach(e => { if (e.r && e.r < .95) P(e.x, e.z, 1, '#c3d9ee'); }); r.yerler.forEach(y => { if (y.ad) P(y.x, y.z, 3, '#8f8f87'); }); const h = r === G.oda ? r.hedefBul() : null; if (h) { P(h.x, h.z, 5, '#fff'); P(h.x, h.z, 3, '#f2b877'); } const q = r === G.oda ? p : r.kapiYeri || p; P(q.x, q.z, 5, '#4e4e48'); P(q.x, q.z, 3, '#cc6c58');
    cv.setAttribute('aria-label', r.ad + ' haritası'); $('mola').classList.add('buyuk'); return true;
  };

  /* ================= Seçim: bir işi kime vereceğini seçmek için düğmeler ================= */
  Y.sec = (baslik, adlar, son) => new Promise(res => { // seçilenin sırası, vazgeçilirse -1
    const e = $('secim'); e.textContent = ''; const h = D.createElement('p'); h.textContent = baslik; e.appendChild(h); const bit = i => { e.hidden = true; D.body.classList.remove('seciyor'); G.kilit(eski); res(i); }, eski = G.kilitliMi ? G.kilitliMi() : false; G.kilit(true);
    adlar.concat(son || 'Sonra').forEach((a, i) => { const b = D.createElement('button'); b.type = 'button'; b.textContent = a; if (i === adlar.length) b.className = 'ikinci'; b.addEventListener('click', () => bit(i === adlar.length ? -1 : i)); e.appendChild(b); }); e.hidden = false; D.body.classList.add('seciyor'); e.children[1].focus({ preventScroll: true });
  });

  /* ================= Sahne değişince: gökyüzü, mevsim, izler ================= */
  Y.sahne = function (o) {
    const ac_ = o && o.acik ? o : null; W.zemin = ac_ ? ac_.y : null; if (W.iz.parent !== G.sahne) { W.izSil(); G.sahne.add(W.iz); }
    if (ac_) { K.U.uGece.value = ac_.gece; K.U.uGok.value.set(ac_.gok); ac_.scene.background.copy(K.U.uGok.value); mevsimAyar(ac_.mevsim); K.U.uWarm.value = 1; G.karRengi(new T.Color(ac_.karRenk || (ac_.gece > .5 ? '#f2f7ff' : '#999990'))); etiketle(ac_); }
    else if (o) { if (o.bolum) { K.U.uGece.value = 0; mevsimAyar('kis'); } } else if (G.S.b2) { B2.geceAyar(G.S.b2.gece ? 1 : 0); mevsimAyar(koyMevsimi()); }
  };
  Y.guncel = function (dt, zaman) {
    t = zaman; if (G.oda) { if (G.oda.acik) B2.kizakYer(); return; } if (nine.visible) M.poz(nine, t, 0, { nod: Math.sin(t * .6) > .6 });
    for (const k in yapilar) { const o = yapilar[k]; if (o.m && o.m.visible) { if (o.q.guncel) o.q.guncel(o.m, t, dt); if (o.dost) poz(o.dost, t, 0); } }
  };
  const poz = (Y.poz = (m, t, w, o) => { if (m.userData.p) M.poz(m, t, w * 3, o || {}); else if (m.userData.poz) m.userData.poz(t, w); });

  /* ================= Açık bölüm haritası ================= */
  const std = () => K.M.std;
  function acikYer(T_) {
    const s = new T.Scene(); s.background = new T.Color('#ffffff');
    const r = { acik: 1, k: T_.k, ad: T_.ad, ay: T_.ay, scene: s, w: 9, d: 9, h: 3, kapi: 4, gok: '#ffffff', gece: 0, mevsim: 'kis', kar: 1, karanlik: 0, sis: null, kizak: false, engel: [], isler: [], isik: [], uzakL: [], yerler: [], yollar: [], canli: [], sinir: { x0: -40, x1: 40, z0: -40, z1: 40 }, bas: [0, 0, Math.PI], oyun: null, y: () => 0 }, d = () => yil[T_.k];
    r.d = d; r.koy = (m, x, z, ry, dy) => { m.position.set(x, r.y(x, z) + (dy || 0), z); if (ry) m.rotation.y = ry; s.add(m); return m; };
    r.daire = (x, z, c) => { const e = { x, z, r: c }; r.engel.push(e); return e; }; r.kutu = (x, z, a, b) => { const e = { x0: x - a / 2, x1: x + a / 2, z0: z - b / 2, z1: z + b / 2 }; r.engel.push(e); return e; };
    r.uzak = (m, c) => { r.uzakL.push([m, m.position.x, m.position.z, c || 9]); return m; };
    r.yer = (ad, x, z, o) => { const y = Object.assign({ ad, x, z, y: r.y(x, z), top: 4 }, o); r.yerler.push(y); return y; };
    r.baslangic = () => r.bas; r.hazirla = () => {}; r.girince = async () => {}; r.sifirla = () => { r.oyunBitir(); }; r.guncelle = () => {}; r.gorev = () => ''; r.hedef = () => null;

    /* Zemin: h(x, z) yüksekliğinden örülen karolar */
    r.zemin = (h, o) => {
      o = Object.assign({ q: .75, renk: 'kar' }, r.sinir, o); r.y = o.y || h; const q = o.q, N = 32, x0 = o.x0 - 9, z0 = o.z0 - 9, nx = Math.ceil((o.x1 + 9 - x0) / (q * N)), nz = Math.ceil((o.z1 + 9 - z0) / (q * N)), n = v3(0, 0, 0);
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        const g = new T.PlaneGeometry(N * q, N * q, N, N), P = g.attributes.position, R = g.attributes.normal, gw = N + 3, H = new Float32Array(gw * gw); g.deleteAttribute('uv');
        for (let j = -1; j <= N + 1; j++) for (let i = -1; i <= N + 1; i++) H[(j + 1) * gw + i + 1] = h(x0 + (a * N + i) * q, z0 + (b * N + j) * q); const hh = (i, j) => H[(j + 1) * gw + i + 1];
        for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k++) { P.setXYZ(k, x0 + (a * N + i) * q, hh(i, j), z0 + (b * N + j) * q); n.set(hh(i - 1, j) - hh(i + 1, j), 2 * q, hh(i, j - 1) - hh(i, j + 1)).normalize(); R.setXYZ(k, n.x, n.y, n.z); }
        K.paint(g, o.renk); g.computeBoundingSphere(); const m = new T.Mesh(g, K.M.ground); m.receiveShadow = true; s.add(m); r.uzakL.push([m, x0 + (a + .5) * N * q, z0 + (b + .5) * N * q, N * q * .75]);
      }
    };
    /* Çok sayıda aynı model: [[x, z, ry, ölçek], …] */
    r.dizi = (geo, L, o) => { o = o || {}; const H = {}, C = 30, q = new T.Object3D(); L.forEach(a => { const k = Math.floor(a[0] / C) + ',' + Math.floor(a[1] / C); (H[k] || (H[k] = [])).push(a); }); for (const k in H) { const A = H[k], m = new T.InstancedMesh(geo, o.mat || std(), A.length); A.forEach((a, i) => { q.position.set(a[0], r.y(a[0], a[1]) + (o.dy || -.04), a[1]); q.rotation.y = a[2] || 0; q.scale.setScalar(a[3] || 1); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }); m.castShadow = o.cast !== false; m.receiveShadow = true; m.computeBoundingSphere(); s.add(m); const [x, z] = k.split(',').map(Number); r.uzakL.push([m, (x + .5) * C, (z + .5) * C, 24]); } };
    const yolda = (x, z, c) => r.yollar.some(L => { for (let i = 1; i < L.length; i++) { const [a, b] = [L[i - 1], L[i]], dx = b[0] - a[0], dz = b[1] - a[1], k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k) < c) return true; } return false; });
    r.bosMu = (x, z, c) => !r.engel.some(e => e.r ? Math.hypot(e.x - x, e.z - z) < e.r + c : x > e.x0 - c && x < e.x1 + c && z > e.z0 - c && z < e.z1 + c) && !r.yerler.some(y => Math.hypot(y.x - x, y.z - z) < (y.r || 5) + c || (Math.abs(y.x - x) < 4 && z > y.z && z < y.z + 9)) && !yolda(x, z, c + 1.4); // yerlerin önü kameraya açık kalır
    /* Ağaç, kaya, çalı ve ot serpiştirir; yolları ve yerleri boş bırakır */
    r.serp = (tohum, o) => {
      const R = Y.rnd(tohum), q = r.sinir; o = Object.assign({ agac: 160, kaya: 18, cali: 40, ot: 160, olur: () => true, kenar: 7, modeller: [[M.cam(3, 6.2), K.M.cut], [M.cam(4, 7), K.M.cut], [M.cam(3, 5), K.M.cut]] }, o); const A = o.modeller.map(() => []), kaya = [], cali = [], ot = [];
      const at = (n, c, f, katı) => { for (let i = 0, k = 0; i < n * 14 && k < n; i++) { const x = q.x0 - 3 + R() * (q.x1 - q.x0 + 6), z = q.z0 - 3 + R() * (q.z1 - q.z0 + 6); if (!o.olur(x, z) || !r.bosMu(x, z, c)) continue; f(x, z, katı); k++; } };
      if (o.kenar) for (let i = 0; i < o.agac * 1.2; i++) { const e = R() * 4 | 0, u = R(), w = R() * o.kenar - 2, x = e < 2 ? (e ? q.x1 + w - 3 : q.x0 - w + 3) : q.x0 + u * (q.x1 - q.x0), z = e < 2 ? q.z0 + u * (q.z1 - q.z0) : e === 2 ? q.z0 - w + 3 : q.z1 + w - 3; if (!o.olur(x, z) || !r.bosMu(x, z, 1)) continue; const sc = .9 + R() * .6; A[R() * A.length | 0].push([x, z, R() * 6.28, sc]); r.daire(x, z, .5 * sc); }
      at(o.agac, 1.5, (x, z) => { const sc = .8 + R() * .65; A[R() * A.length | 0].push([x, z, R() * 6.28, sc]); r.daire(x, z, .42 * sc + .1); }); at(o.kaya, 1, (x, z) => { const sc = .6 + R() * .8; kaya.push([x, z, R() * 6.28, sc]); r.daire(x, z, .6 * sc + .1); }); at(o.cali, .6, (x, z) => cali.push([x, z, R() * 6.28, .6 + R() * .8])); at(o.ot, .2, (x, z) => ot.push([x, z, R() * 6.28, .7 + R() * .8]));
      A.forEach((L, i) => L.length && r.dizi(o.modeller[i][0], L, { mat: o.modeller[i][1] })); if (kaya.length) r.dizi(o.kayaM || M.kaya(), kaya); if (cali.length) r.dizi(o.caliM || M.cali(), cali, { cast: false }); if (ot.length) r.dizi(o.otM || M.sap(), ot, { cast: false });
    };

    /* Yapılacak iş. Bir oyun sürerken yalnız o oyunun işleri açıktır (o.oyun). */
    r.is = (x, z, c, ad, yap, kosul, ek) => { const q = Object.assign({ x, z, r: c, ad, yap, kosul: () => (ek && ek.oyun ? r.oyun === ek.oyun || (typeof ek.oyun === 'string' && r.oyun && r.oyun.ad === ek.oyun) : !r.oyun) && (!kosul || kosul()) }, ek && ek.serbest ? { serbest: true } : {}); if (ek && ek.kim) { Object.defineProperty(q, 'x', { get: () => ek.kim.position.x }); Object.defineProperty(q, 'z', { get: () => ek.kim.position.z }); } r.isler.push(q); return q; };
    /* Kişi: yerinde durur, kıpırdar; yap verilirse konuşulur */
    r.kisi = (m, x, z, ry, ad, yap, kosul) => { r.koy(m, x, z, ry); const e = r.daire(x, z, .4), o = { m, w: 0, o: {} }; r.canli.push((dt, t) => { e.kapali = !m.visible; if (m.visible) poz(m, t + x, o.w, o.o); }); if (yap) r.is(x, z, 2, ad, yap, () => m.visible && (!kosul || kosul()), { kim: m }); m.userData.engel = e; m.userData.hal = o; return m; };
    /* Kişiyi noktalar boyunca yürütür */
    r.yurut = async (m, L, hiz) => { const o = m.userData.hal || {}; for (const [x, z] of L) { const a = m.position.x, b = m.position.z, l = Math.hypot(x - a, z - b); if (l < .05) continue; m.rotation.y = Math.atan2(x - a, z - b); o.w = 1; await UI.anim(l / (hiz || 5) * 1000, q => { m.position.set(a + (x - a) * q, r.y(a + (x - a) * q, b + (z - b) * q), b + (z - b) * q); }); } o.w = 0; if (m.userData.engel) { m.userData.engel.x = m.position.x; m.userData.engel.z = m.position.z; } };

    /* Keşif yerleri: altı tane, sırası kayıtta durur */
    r.kesifler = []; r.kesif = (i, ad, x, z, c, isAd, yap, o) => { r.kesifler[i] = { ad, x, z }; r.is(x, z, c, isAd, async () => { const ilk = !d().kesif.includes(i); if (ilk) { d().kesif.push(i); SES.nota('A5', .12); UI.bildir('Keşfettin: ' + ad + ' (' + d().kesif.length + '/' + KY.KESN + ')', 3000); G.kaydet(); } await yap(ilk); G.hud(); }, o && o.kosul); };
    /* Toplanan on küçük şey */
    r.topla = (geo, L, ses) => { const m = new T.InstancedMesh(geo, std(), L.length), q = new T.Object3D(); m.frustumCulled = false; s.add(m); r.toplaL = L; r.canli.push((dt, t) => { for (let i = 0; i < L.length; i++) { const [x, z, dy] = L[i], al = d().topla.includes(i); q.position.set(x, al ? -90 : r.y(x, z) + (dy || .65) + Math.sin(t * 2.4 + i) * .09, z); q.rotation.y = t * 1.6 + i; q.updateMatrix(); m.setMatrixAt(i, q.matrix); if (!al && dt && !r.oyun && !G.kilitli() && Math.hypot(x - p.x, z - p.z) < 1.2) { d().topla.push(i); const n = d().topla.length; SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][n % 5], .2); SES.nota('C6', .1); K.toz.at('kor', x, r.y(x, z) + .7, z, 20, { v: 2.2, vy: 2, l: .8 }); if (n === KY.TOPN) { SES.basari(); B2.giydir(6 + KY.YIL.indexOf(T_.k)); UI.bildir('Hepsini buldun! Yeni kılık: ' + T_.kilik.ad + '. Moladan değiştirebilirsin.', 5200); } else UI.bildir((ses || T_.toplaAd) + ' ' + n + '/' + KY.TOPN, 1600); G.hud(); G.kaydet(); } } m.instanceMatrix.needsUpdate = true; }); };

    /* Oyunlar: o = { ad, gorev(), guncel(dt, t), hedef(), sinirla(p), bitince() }. Aynı anda tek oyun sürer; hiçbiri kaydedilmeden ilerleme saymaz. */
    r.oyunBasla = o => { r.oyun = o; G.binili = false; G.hud(); return o; }; r.oyunBitir = () => { const o = r.oyun; r.oyun = null; G.kovala = null; G.surucu = null; G.asili = false; G.poz = null; p.yat = 0; if (o && o.bitince) o.bitince(); G.hud(); return o; };
    /* Bir görevi bitirir: önce kayıt, sonra sevinç. Sonrası hep kayda bakar. */
    r.isBitti = (i, v) => { d().is[i] = Math.max(d().is[i], v === undefined ? 3 : v); G.hud(); G.kaydet(); };
    r.tamam = i => d().is[i] >= 3;

    /* Dostlara iş vermek. o = { x, z, ad (düğme), soru, ipucu, kimler: [{ k, ad, m: () => model, x, z, ry, laf: [satırlar] }], dogru, acilir(), biter(), git: [[x, z]…], rapor: [satırlar], donus: [x, z], etki(hal) }
       Hal: 0 verilmedi, 1 dost işte, 2 dost haber verdi. Dostun işi Fındık başka bir işi bitirince biter; bekleme yoktur, kapanıp açılan oyunda da kaybolmaz. */
    r.dostlar = []; const dostM = {};
    r.dostModel = (k, f, x, z, ry, laf) => { const m = r.kisi(f(), x, z, ry, () => 'Konuş', () => UI.say(typeof laf === 'function' ? laf() : laf), () => !r.dostlar.some(q => q.kim === k && q.hal() === 1 && q.o.biter())); dostM[k] = { m, x, z, ry }; return m; };
    r.dostIs = (i, o) => {
      const q = { i, o, kim: o.dogru, hal: () => d().dost[i] }; r.dostlar[i] = q; const D_ = dostM[o.dogru];
      q.diz = () => { const h = q.hal(), m = D_.m, don = h === 1 && o.biter(); if (h === 1 && !don) { m.visible = false; } else { const y = don || h === 2 ? o.donus || [D_.x, D_.z] : [D_.x, D_.z]; if (h > 0 || !r.dostlar.some(w => w !== q && w && w.kim === q.kim && w.hal() > 0)) { m.position.set(y[0], r.y(y[0], y[1]), y[1]); m.visible = true; m.userData.engel.x = y[0]; m.userData.engel.z = y[1]; } } if (o.etki) o.etki(h); };
      r.is(o.x, o.z, o.r || 2.2, o.ad, async () => {
        await UI.say(o.soru); const c = await Y.sec(o.baslik, o.kimler.map(k => k.ad)); if (c < 0) return; const k = o.kimler[c]; if (k.k !== o.dogru) return UI.say(k.laf);
        await UI.say(k.laf); d().dost[i] = 1; G.hud(); G.kaydet(); const m = D_.m; if (o.git) { r.yurut(m, o.git, 6).then(() => { if (q.hal() === 1 && !o.biter()) m.visible = false; }).catch(G.hata); } else m.visible = false; if (o.etki) o.etki(1); UI.bildir(k.ad + ' işe koyuldu. Sen yoluna devam et.', 3600);
      }, () => q.hal() === 0 && o.acilir());
      r.is(0, 0, 2.2, () => dostAd(o) + ' haber getirdi', async () => { await UI.say(o.rapor); d().dost[i] = 2; SES.basari(); G.hud(); G.kaydet(); if (o.etki) o.etki(2); if (o.sonra) await o.sonra(); }, () => q.hal() === 1 && o.biter() && D_.m.visible, { kim: D_.m }); return q;
    };
    const dostAd = o => o.kimler.find(k => k.k === o.dogru).ad;
    r.dostDiz = () => r.dostlar.forEach(q => q && q.diz()); const dostHep = () => r.dostlar.every(q => !q || q.hal() === 2), evIs = Y.kulube[T_.k];
    r.dostTamam = () => dostHep() && (!evIs || !!d().ev); r.evKaldi = () => !!evIs && !d().ev && dostHep() && d().is.every(x => x >= 3) && evIs; // yalnız kulübedeki iş kaldı
    let dostHal = '';
    r.dostGuncel = () => { const h = r.dostlar.map(q => q ? q.hal() + (q.hal() === 1 && q.o.biter() ? 'b' : '') : '').join(); if (h === dostHal) return; const e = dostHal; dostHal = h; if (!e) return; r.dostlar.forEach(q => { if (q && q.hal() === 1 && q.o.biter() && !q.don) { q.don = 1; q.diz(); UI.bildir(dostAd(q.o) + ' işini bitirdi, seni bekliyor.', 4200); SES.nota('G5', .2); } }); G.hud(); };
    r.gorevYaz = () => { if (r.oyun) return r.oyun.gorev(); const q = r.dostlar.find(q => q && q.hal() === 1 && q.o.biter()); return q ? dostAd(q.o) + ' döndü. Onunla konuş.' : r.evKaldi() ? evIs.gorev : r.gorev(); };
    r.hedefBul = () => { if (r.oyun) return r.oyun.hedef ? r.oyun.hedef() : null; const q = r.dostlar.find(q => q && q.hal() === 1 && q.o.biter()); return q ? dostM[q.kim].m.position : r.evKaldi() && r.evKapi ? r.evKapi : r.hedef(); };

    /* Kulübe: haritadaki ev, kapısından girilir. icerisi: K.odalar'daki kapalı oda adı */
    r.ev = (o, x, z, odaAd, is) => {
      const m = r.koy(o.model ? o.model() : M.ev(o), x, z, o.ry || 0), u = m.userData; r.kutu(x, z, u.w, u.d); r.uzak(m, 6); const e = { m, x, z, kapi: { x, z: z + u.front + .35 }, yak: a => { e.lit = a; u.yak(a); }, lit: false, A: 0, chim: u.chim }; let bas = 0;
      r.canli.push((dt, t) => { u.kapi.rotation.y += ((e.A ? 1.25 : 0) - u.kapi.rotation.y) * Math.min(1, dt * 10); if (e.duman && e.chim && Math.hypot(x - G.kam.h.x, z - G.kam.h.z) < 30 && Math.random() < dt * 3.2) K.toz.at('kar', x + e.chim[0], m.position.y + e.chim[1], z + e.chim[2], 1, { v: .15, vy: .8, g: -.06, l: 3, s: .16, buyu: 1.5 });
        if (odaAd && dt && !r.oyun && !G.kilitli() && Math.abs(p.x - x) < .75 && p.z < e.kapi.z + .3 && p.z > e.kapi.z - .8 && G.girdi.z < -.3) { bas += dt; if (bas > .22) { bas = 0; e.gir().catch(G.hata); } } else bas = 0; }); // kapıya doğru yürüyünce de açılır
      e.gir = async () => { if (o.kosul && !o.kosul()) return UI.say(o.kapali); G.kilit(true); G.binili = false; e.A = 1; SES.kapi(); r.kapiYeri = { x, z: e.kapi.z }; await UI.perde(() => { G.sahneAc(odaAd); const i = G.oda; i.bolum = r; i.cikis = () => cikis(e, i); G.isinla(i.bas[0], i.bas[1], Math.PI); i.hazirla(); e.A = 0; G.hud(); }); G.kilit(false); G.hud(); await G.oda.girince(); };
      if (odaAd) r.evKapi = { x, z: e.kapi.z + .6 };
      if (odaAd) r.is(x, e.kapi.z + .2, 1.6, is || 'İçeri gir', e.gir); else if (is) r.is(x, e.kapi.z + .2, 1.6, is, o.yap, o.kosul); return e;
    };
    const cikis = async (e) => { G.kilit(true); SES.kapi(); await UI.perde(() => { G.sahneAc(r.k); r.hazirla(); G.isinla(e.kapi.x, e.kapi.z + .5, 0); G.anlik(); }); G.kilit(false); G.hud(); G.kaydet(); };

    /* Sınırlar: varsayılan dikdörtgen; r.adalar verilirse yalnız açık dairelerin içinde, r.yurunur(x, z) verilirse yalnız onun izin verdiği yerde yürünür */
    r.sinirla = (q, ex, ez, dt) => {
      if (r.oyun && r.oyun.sinirla) { r.oyun.sinirla(q, ex, ez, dt); if (r.oyun && r.oyun.serbest) return; }
      const bin = G.binili, n = r.sinir, bx = q.x, bz = q.z, hit = K.cozum(q, bin ? .45 : .3, r.engel); if (bin && hit && dt) { q.vx = (q.x - ex) / Math.max(dt, .001) * .8; q.vz = (q.z - ez) / Math.max(dt, .001) * .8; }
      if (r.adalar) { let en = 1e9, b = null; for (const a of r.adalar) { if (a.kapali && a.kapali()) continue; const u = Math.hypot(q.x - a.x, q.z - a.z) - a.r; if (u < en) { en = u; b = a; } } if (en > 0 && b) { const l = Math.hypot(q.x - b.x, q.z - b.z); q.x = b.x + (q.x - b.x) / l * b.r; q.z = b.z + (q.z - b.z) / l * b.r; } }
      else { if (r.yurunur && !r.yurunur(q.x, q.z) && r.yurunur(ex, ez)) { if (r.yurunur(q.x, ez)) q.z = ez; else if (r.yurunur(ex, q.z)) q.x = ex; else { q.x = ex; q.z = ez; } return; } q.x = clamp(q.x, n.x0, n.x1); q.z = clamp(q.z, n.z0, n.z1); if ((q.x !== bx || q.z !== bz) && !hit && (!q.uy || q.uy < t)) { q.uy = t + 6; UI.bildir(T_.kenar || 'Bölümün sonu burası. Ötesi hep kar.'); } }
    };
    r.guncel = (dt, tt) => { for (const f of r.canli) f(dt, tt); r.dostGuncel(); if (r.oyun && r.oyun.guncel) r.oyun.guncel(dt, tt); r.guncelle(dt, tt); };
    r.bitirKur = () => { const h = r.hazirla; r.hazirla = () => { dostHal = ''; r.dostlar.forEach(q => { if (q) q.don = q.hal() === 1 && q.o.biter() ? 1 : 0; }); h(); r.dostDiz(); }; };
    return r;
  }

  /* ================= Bölümlerin ortak eşyaları ve canlıları ================= */
  Y.V = V; Y.v3 = v3; Y.uz = uz; Y.clamp = clamp; Y.grp = (...a) => { const g = new T.Group(); a.forEach(m => m && g.add(m)); return g; };
  Y.KISI = { // köylüler ve dostlar, bölüm haritalarında da aynı görünür
    ayaz: () => { const m = M.ayaz(); m.userData.parts.kor.visible = false; m.scale.setScalar(.82); m.userData.poz = t => { m.userData.ust.rotation.z = Math.sin(t * 1.4) * .025; }; return m; },
    nine: () => M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz', trim: 'kar' }), usta: () => M.kisi({ coat: 'buz', hood: false, chef: 1, mustache: 'komur', apron: 1 }), kandil: () => M.kisi({ coat: 'komur', hood: false, beard: 'kar', cap: 'komur2', trim: 'buz2' }),
    poyraz: () => M.kisi({ coat: 'lacivert', coat2: 'lacivert', hood: false, hair: 'komur', cap: 'mercan', atki: 'mercan', trim: 'kar' }), tilki: () => M.diyar.tilki(), paytak: () => M.diyar.penguen(.13), kral: () => { const g = new T.Group(), m = M.diyar.cin(true); m.position.y = .02; g.add(m); g.userData.poz = t => { m.rotation.y = Math.sin(t) * .15; m.scale.y = 1 + Math.sin(t * 3) * .02; }; return g; }
  };
  Y.tabela = () => M.tabela();
})();
