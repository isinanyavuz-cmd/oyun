/* İkinci bölüm: yeni yılın ilk günü. Yeniden yuvarlanan Ayaz hiçbir şey hatırlamaz; anıları dört diyara kar olup yağmıştır.
   Orman: tilkiyle saklambaç. Dağ: kızak yarışı. Deniz: penguen yavruları. Kale: kartopu savaşı. Sonra buz mağarası ve gece. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, Y = M.diyar, W = K.dunya, UI = K.ui, SES = K.ses, KY = K.kayit, S8 = M.S, B = (K.bolum2 = {});
  const $ = id => document.getElementById(id), D = document, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), v3 = (x, y, z) => new T.Vector3(x, y, z), uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const Q = W.YER2, DIYAR = KY.DIYAR, DAD = { orman: 'Fısıltı Ormanı', tepe: 'Kızak Dağı', deniz: 'Donmuş Deniz', kale: 'Kar Kalesi' };
  let G, p, d, s, b2 = KY.yeniB2(), t = 0, sahneKur = false;
  const yy = (x, z) => (W.buzda(x, z) ? 0 : W.h(x, z)), ekle = m => { W.scene.add(m); return m; }, kilitle = a => G.kilit(a), dokun = () => D.body.classList.contains('dokunmatik');

  /* ---- Kılıklar: ışıltı topladıkça açılır ---- */
  const KILIK = B.KILIK = [
    { ad: 'Mercan palto', n: 0, r: ['#cc6c58', '#ffffff'], o: {} },
    { ad: 'Penguen', n: 5, r: ['#4e4e48', '#ffffff'], o: { coat: 'komur', coat2: 'komur', trim: 'komur', karin: 'kar', gaga: 1, duz: 1, boots: 'havuc', button: 'kar' } },
    { ad: 'Tilki', n: 12, r: ['#dd8a78', '#4e4e48'], o: { coat: 'havuc', trim: 'kar', kulak: 'komur', karin: 'kar', kuyruk: 'havuc' } },
    { ad: 'Kardan adam', n: 20, r: ['#eaf2fb', '#4e4e48'], o: { coat: 'kar2', trim: 'buz', silindir: 1, atki: 'mercan', boots: 'komur' } },
    { ad: 'Buz kralı', n: 30, r: ['#b4cce3', '#f2b877'], o: { coat: 'buz3', trim: 'kar', tac: 'altin', boots: 'komur2', karin: 'buz' } },
    { ad: 'Gece göğü', n: 40, r: ['#36456a', '#ffd9a0'], o: { coat: 'lacivert', trim: 'altin', yildiz: 'altin', button: 'altin' } }
  ]; // sonraki bölümlerin kılıkları (ac: koşul, nerede: bölüm adı) yil.js'te sona eklenir
  /* ---- Kırk ışıltı: yerleri kayıtta sıra numarasıyla tutulur, sırayı değiştirme ---- */
  const IS = B.IS = [[-7, 30.5], [23, 9], [-23, -13], [10, -19], [-20, 16.5], [3, -10],
    [-47, 7], [-58, -9], [-69, 26], [-66, -30], [-79, -12], [-92, -14], [-106, 6], [-96, 24], [-78, 34], [-111, -20],
    [52, -14], [64, 28], [84, 6], [108, 22], [114, -12], [88, -38], [62, -34], [58, 48], [103, 52], [44, 34],
    [-20, -78], [-44, -108], [-12, -119], [28, -112], [47, -85], [-52, -92], [16, -91], [24, -126],
    [-22, 52], [-45, 82], [-31, 68], [22, 64], [46, 80], [30, 90]];

  /* ---- Durum ---- */
  const tane = k => b2.tane[k] || 0, elde = () => DIYAR.filter(k => tane(k) === 1), hepsi = () => b2.ani >= 4;
  const kesfet = k => { if (b2.kesif[k]) return; b2.kesif[k] = 1; const n = Object.keys(b2.kesif).length; UI.bildir('Keşfettin: ' + Q[k].ad + ' (' + n + '/' + KY.KESIF.length + ')', 3000); SES.nota('A5', .12); G.hud(); G.kaydet(); };
  B.saat = () => (b2.gece ? '21:00' : b2.kalp === 1 ? '16:40' : ['08:15', '09:50', '11:40', '13:30', '15:20'][b2.ani] || '15:20');
  B.magaraHazir = hepsi; B.magaraAcik = () => { if (hepsi()) return true; UI.say([['not', 'Mağaranın girişi buzla kapanmış. İçeriden kalp atışına benzeyen yavaş bir ses geliyor.'], ['findik', 'Önce Ayaz’ın kaybolan anılarını bulmam gerekiyor.']]); kesfet('magara'); return false; };

  /* ================= Kurulum ================= */
  let isM, isBul = [], tilki, pati, patiN = 0, kizak, kapiM, yavru = [], cin = [], topM = [], nisanM = [], nine, poyraz, tasM, ayazOrta = false, gok, taneG = {}, yildizlar;
  B.kur = function (g, L) {
    G = g; p = G.p; d = W.d;
    for (const k in Q) { const q = Q[k]; q.y = yy(q.x, q.z); q.top = { ulucam: 8.5, degirmen: 6, dfener: 9.5, gemi: 10, kale: 5, zirve: 4, teleferik: 3 }[k] || 2.4; }
    isM = new T.InstancedMesh(Y.isilti(), K.M.std, IS.length); isM.frustumCulled = false; isM.castShadow = false; ekle(isM);
    tilki = ekle(Y.tilki()); pati = new T.InstancedMesh(Y.pati(), K.mat({ offset: 2 }), 260); pati.frustumCulled = false; pati.castShadow = false; pati.count = 0; ekle(pati);
    kizak = ekle(M.kizak()); kizak.scale.setScalar(.9); kizak.visible = false;
    nine = ekle(M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz', trim: 'kar' })); nine.position.set(4.6, W.h(4.6, 8.4), 8.4); nine.rotation.y = -.5;
    poyraz = ekle(M.kisi({ coat: 'lacivert', coat2: 'lacivert', hood: false, hair: 'komur', cap: 'mercan', atki: 'mercan', trim: 'kar' })); const px = Q.teleferik.x + 2.6, pz = Q.teleferik.z + 1.2; poyraz.position.set(px, W.h(px, pz), pz); poyraz.rotation.y = -.4; W.daire(px, pz, .35);
    DIYAR.forEach(k => { const m = (taneG[k] = ekle(Y.tane(.1))); m.visible = false; }); yarisKur(); yavruKur(); savasKur(); gokKur();
    isler(L);
  };
  /* Kayda göre diz */
  B.uygula = function (S) {
    s = S; b2 = S.b2; const son = !!S.son; B.sifirla();
    d.yigin.forEach(y => { y.m.visible = !son; y.m.userData.sakli = 1; y.e.kapali = son; }); d.flama.visible = son; nine.visible = son && !b2.son;
    d.ulucam.userData.yak(!!tane('orman')); d.kamp.userData.yak(!!b2.kesif.kamp); d.dfener.userData.yak(!!b2.kesif.dfener); isBul = IS.map((_, i) => b2.isilti.includes(i));
    if (son) W.ayaz.scale.setScalar(boy()); W.ayaz.userData.parts.kor.visible = false; W.ayazEngel.kapali = !!b2.son; if (b2.son) { W.ayaz.position.set(W.AYAZ.x - .4, W.h(W.AYAZ.x - .4, W.AYAZ.z), W.AYAZ.z); kalpTak(); } else if (kalpM) kalpM.visible = false;
    tilkiYer(); yavruDiz(); geceAyar(b2.gece ? 1 : 0); giydir(b2.kilik, true); W.ev.magara.lit = hepsi();
  };
  B.sifirla = () => { yaris = savas = ucus = null; G.surucu = G.kovala = null; G.binili = false; G.atis = 0; takip.length = 0; bayrakM && (bayrakM.visible = false); [...topM, ...nisanM].forEach(m => { m.visible = false; }); toplar.length = 0; cin.forEach(c => { c.acik = 0; c.y = 0; }); };
  const boy = () => .62 + .095 * b2.ani; let kalpM = null;
  const kalpTak = () => { if (!kalpM) { kalpM = Y.buzkalp(); kalpM.position.set(-.02, 12.2 * S8, .84); W.ayaz.add(kalpM); } kalpM.visible = true; };
  function giydir(i, sessiz) { b2.kilik = i; G.kilik(KILIK[i].o); if (!sessiz) { K.toz.at('kar', p.x, p.y + .8, p.z, 26, { v: 2.4, vy: 1.8, yay: .8 }); SES.pof(); } }

  /* ================= Ekran bilgisi ================= */
  B.hud = function () {
    const S = G.S, acik = !!S.son && b2.basla > 1; $('taneler').hidden = !acik || !!b2.son; $('ikutu').hidden = !S.son || !b2.basla; $('parcalar').hidden = $('parcalar').hidden || !!S.son;
    if (acik) { const e = $('taneler'); if (!e.firstChild) DIYAR.forEach(k => { const a = D.createElement('span'); a.appendChild(D.createElement('canvas')); a.setAttribute('role', 'img'); e.appendChild(a); }); DIYAR.forEach((k, i) => { const a = e.children[i]; UI.icon(a.firstChild, 'tane', !!tane(k)); a.classList.toggle('verildi', tane(k) === 2); a.setAttribute('aria-label', DAD[k] + (tane(k) === 2 ? ': Ayaz hatırladı' : tane(k) ? ': sende' : ': aranıyor')); }); }
    $('isay').textContent = b2.isilti.length + '/' + IS.length; if (savas) $('isi').hidden = false; kizakDugme();
  };
  B.gorev = function (oda) {
    if (oda === 'magara') return b2.kalp ? 'Kapıdan çık' : 'Kayarak üç kristali de yak'; if (oda) return 'Köyde ve yeni açılan yollarda dolaşabilirsin.';
    if (yaris) return 'Kapılardan geç: ' + yaris.gec + '/' + KAPI.length; if (savas) return 'Kartopu savaşı ' + (savas.tur + 1) + '/3: ' + Math.max(0, savas.kalan) + ' isabet kaldı'; if (b2.basla < 2) return 'Meydandaki Ayaz’la konuş'; if (b2.son) return b2.isilti.length < IS.length ? 'Ayaz seninle geliyor. Kalan ışıltıları arayın.' : 'Bütün ışıltılar sende. Dilediğin gibi gez.';
    if (b2.kalp === 1) return 'Buz kalbi Ayaz’a götür'; if (hepsi()) return 'Donmuş denizin öbür kıyısındaki mağaraya git';
    const bl = W.bolge(p.x, p.z); if (takip.length && !tane('deniz')) return 'Yavruları Paytak Anne’ye götür (' + (b2.yavru.length + takip.length) + '/6)'; if (bl === 'orman' && !tane('orman')) return b2.tilki && b2.tilki < 5 ? 'Pati izlerini izle, tilkiyi bul (' + (b2.tilki - 1) + '/4)' : b2.tilki ? 'Ulu Çam’ın altındaki kar tanesini al' : 'Ormandaki tilkiye yaklaş';
    if (bl === 'tepe' && !tane('tepe')) return 'Teleferikle çık, kızakla in'; if (bl === 'deniz' && !tane('deniz')) return b2.yavru.length >= 6 ? 'Paytak Anne’yle konuş' : b2.yavru.length || b2.kesif.iglu ? 'Kayıp yavruları bul (' + b2.yavru.length + '/6)' : 'Buzun ortasındaki igluya git'; if (bl === 'kale' && !tane('kale')) return 'Kalenin önündeki alana çık';
    const k = DIYAR.filter(k => !tane(k)); return elde().length ? 'Kar tanesini Ayaz’a götür' + (k.length ? ' ya da gezmeye devam et' : '') : 'Ayaz’ın anılarını ara: ' + k.map(k => DAD[k]).join(', ');
  };
  const giris = { orman: { x: -54, z: 2 }, tepe: Q.teleferik, deniz: Q.iglu, kale: W.ARENA };
  const hedefD = k => k === 'orman' ? (b2.tilki >= 5 ? { x: Q.ulucam.x, z: Q.ulucam.z + 2.4 } : b2.tilki ? (iz.bekle > 45 ? tilki.position : null) : giris.orman) : k === 'deniz' && b2.kesif.iglu ? (takip.length + b2.yavru.length >= 6 ? d.anne.position : iz.deniz > 60 ? enYakinYavru() : null) : giris[k];
  B.hedef = function () {
    if (yaris || savas || !s) return null; if (b2.basla < 2) return b2.basla ? W.ayaz.position : null; if (b2.son) return null; if (b2.kalp === 1) return W.ayaz.position; if (hepsi()) return W.ev.magara.kapi;
    const bl = W.bolge(p.x, p.z), k = DIYAR.filter(k => !tane(k)); if (k.includes(bl)) return hedefD(bl); if (elde().length && (!k.length || bl === 'koy')) return W.ayaz.position; if (!k.length) return W.ayaz.position;
    return k.map(k => giris[k]).sort((a, b) => uz(a, p) - uz(b, p))[0];
  };
  /* Uzaktan bakınca görünen adlar */
  B.yerleri = b => (b === 'koy' ? Object.values(W.ev).filter(e => !e.b) : Object.values(Q).filter(q => q.b === b)).map(e => ({ x: e.x, z: e.z, y: e.y || 0, top: e.top }));
  const YK = { orman: [-34, 1], tepe: [35, 4], deniz: [15, -44], kale: [0, 42] };
  B.yerHal = k => (k === 'magara' ? (b2.kalp ? 'bitti' : hepsi() ? 'hedef' : '') : '');
  B.ayazHal = () => (b2.basla < 2 || elde().length || b2.kalp === 1 ? 'hedef' : '');
  B.yerKur = function (ek, bolge) {
    for (const k in Q) { if (k === 'magara') continue; const q = Q[k]; ek(k, q.ad, () => [q.x, q.y + q.top, q.z], () => [q.x, q.y, q.z + 1.6], () => !G.S.son || bolge() !== q.b ? null : tane(q.b) || b2.son ? '' : { ulucam: b2.tilki >= 5, teleferik: true, iglu: true, kale: true }[k] ? 'hedef' : ''); }
    DIYAR.forEach(k => { const [x, z] = YK[k], y = W.h(x, z); ek('yol-' + k, DAD[k], () => [x, y + 2, z], () => [x, y, z], () => !G.S.son || b2.basla < 2 || bolge() !== 'koy' ? null : tane(k) ? 'bitti' : elde().length ? 'olur' : 'hedef'); });
  };

  /* ================= Mola: harita, kılıklar ================= */
  let zeminC = null;
  B.mola = function () {
    const S = G.S; $('m-bolum2').hidden = !S.son; D.querySelectorAll('.kz').forEach(e => { e.hidden = !b2.kizak; }); if (!S.son) return;
    const n = b2.isilti.length, sir = KILIK.find(k => !k.ac && k.n > n); $('m-sayi').textContent = 'Işıltı ' + n + '/' + IS.length + ', keşif ' + Object.keys(b2.kesif).length + '/' + KY.KESIF.length + (b2.rekor ? ', kızak rekoru ' + sn(b2.rekor) : '') + '.' + (sir ? ' Yeni kılığa ' + (sir.n - n) + ' ışıltı kaldı.' : '');
    const e = $('kiliklar'); e.textContent = ''; KILIK.forEach((k, i) => { const x = D.createElement('button'), ac = k.ac ? k.ac(S) : n >= k.n; x.type = 'button'; x.disabled = !ac; x.setAttribute('aria-pressed', String(b2.kilik === i)); x.style.setProperty('--a', k.r[0]); x.style.setProperty('--b', k.r[1]); x.innerHTML = '<i></i><span></span>'; x.lastChild.textContent = ac ? k.ad : k.nerede || k.n + ' ışıltı'; x.addEventListener('click', () => { giydir(i); G.kaydet(); [...e.children].forEach((c, j) => c.setAttribute('aria-pressed', String(j === i))); }); e.appendChild(x); });
  };
  const sn = x => x.toFixed(1).replace('.', ',') + ' sn';
  B.harita = function () {
    const cv = $('harita'), C = 2, a = 122, b = 120, X0 = -122, Z0 = -137, n = 3; const P = (g, x, z, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round((x - X0) / C - w / 2) * n, Math.round((z - Z0) / C - h / 2) * n, w * n, h * n); };
    if (!zeminC) { // arazi bir kez çizilir: deniz, dağ, ağaçlar, yollar, evler
      zeminC = D.createElement('canvas'); zeminC.width = a * n; zeminC.height = b * n; const g = zeminC.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 999, 999);
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const x = X0 + i * C, z = Z0 + j * C, h = W.h(x, z); g.fillStyle = W.buzda(x, z) ? '#d3e3f2' : h > 11 ? '#c3d9ee' : h > 6 ? '#dbe7f3' : h > 3 ? '#eaf2fb' : '#fbfcfe'; g.fillRect(i * n, j * n, n, n); }
      W.engel.forEach(e => { if (e.r > .38 && e.r < .95) P(g, e.x, e.z, 1, 1, '#dbe7f3'); }); W.YOLLAR.forEach(([u, w]) => { const l = Math.hypot(w[0] - u[0], w[1] - u[1]); for (let i = 0; i < l; i += 4) P(g, u[0] + (w[0] - u[0]) * i / l, u[1] + (w[1] - u[1]) * i / l, 1, 1, '#b9b9b1'); });
      for (const k in W.ev) if (!W.ev[k].b) P(g, W.ev[k].x, W.ev[k].z, 3, 2, '#8f8f87');
    }
    cv.width = a * n; cv.height = b * n; const g = cv.getContext('2d'); g.drawImage(zeminC, 0, 0);
    for (const k in Q) { const q = Q[k]; if (b2.kesif[k]) P(g, q.x, q.z, 4, 4, '#4e4e48'); else { P(g, q.x, q.z, 4, 4, '#97978c'); P(g, q.x, q.z, 2, 2, '#fff'); } }
    const h = B.hedef(); P(g, W.ayaz.position.x, W.ayaz.position.z, 3, 3, '#86a7c7'); if (h) { P(g, h.x, h.z, 5, 5, '#fff'); P(g, h.x, h.z, 3, 3, '#f2b877'); } const e = G.odaAd ? W.ev[G.odaAd].kapi : p; P(g, e.x, e.z, 5, 5, '#4e4e48'); P(g, e.x, e.z, 3, 3, '#cc6c58');
    cv.setAttribute('aria-label', 'Köyün ve dört diyarın haritası'); $('mola').classList.add('buyuk');
  };

  /* ================= Hikâye ================= */
  B.giris = async function () {
    if (!G.S.son || b2.basla) return; kilitle(true); G.bak(v3(0, 1, 6), 30, .5); await UI.bekle(500);
    await UI.say([['not', 'Yeni yılın ilk günü geldi. Fırtına bitti ve köyün dört yanındaki yollar açıldı.'], ['findik', 'O yolların nereye gittiğini bilmiyorum. Ama önce Ayaz’ın yanına gideceğim.']]); b2.basla = 1; G.bak(null); kilitle(false); G.hud(); G.kaydet();
  };
  const ANI = [
    [['ayaz', 'Bir dakika, bir şey hatırlıyorum!'], ['ayaz', 'Bir çocuk elleriyle kar topu yapıyor. O kar topu benim! Bu benim ilk günüm.']],
    [['ayaz', 'Bir tepeden aşağı kayıyorum, şapkam da arkamdan yuvarlanıyor. Bütün köy gülüyor. En çok ben gülüyorum.']],
    [['ayaz', 'Bahar gelmiş ve ben eriyorum. Önce dereye, sonra denize karışıyorum. Hiç korkmuyorum, yalnızca nereye gittiğimi merak ediyorum.']],
    [['ayaz', 'Fırtınalı bir gece görüyorum. Bütün fenerler sönmüş, ben de dağılmışım. Sonra birisi elinde küçük bir ışıkla bana doğru geliyor.'], ['ayaz', 'O ışığı tutan kişi Fındık!'], ['findik', 'Evet, o bendim.'], ['ayaz', 'Fındık, beni sen yeniden bir araya getirdin! Ama ben seni unutmuşum.'], ['findik', 'Sorun değil. Ben seni hiç unutmadım.']]
  ];
  B.ayazla = async function () {
    if (b2.basla < 2) {
      kilitle(true); G.bak(W.ayaz.position, 10); await UI.say([['ayaz', 'Merhaba. Seninle daha önce tanıştık mı?'], ['findik', 'Evet, tanıştık. Dün gece büyük feneri birlikte yaktık. Hatırlamıyor musun?'], ['ayaz', 'Hayır, hiçbir şey hatırlamıyorum. Sanki anılarım kaybolmuş.'],
        ['nine', 'Ayaz dün gece erirken anıları da buhar olup buluta karıştı evladım. Sonra o anılar uzaklara kar olarak yağdı.'], ['nine', 'Dün gece gökyüzünde dört büyük kar tanesi gördüm. Taneler ormana, dağa, donmuş denize ve kar kalesine düştü.'], ['findik', 'Dördünü de bulup Ayaz’a getireceğim.'], ['nine', 'Yolun çok uzun. Daha hızlı gidebilmen için sana kızağını getirdim.']]);
      b2.basla = 2; b2.kizak = 1; SES.basari(); G.bak(null); kilitle(false); G.hud(); G.kaydet(); UI.bildir(dokun() ? 'Kızak düğmesine dokunup kızağa binebilirsin. İki parmağını yaklaştırırsan yolları görürsün.' : 'F tuşuna basıp kızağa binebilirsin. H tuşuna basarsan yolları görürsün.', 7000); return;
    }
    if (b2.kalp === 1) return final();
    const e = elde(); if (e.length) {
      kilitle(true); G.binili = false; G.bak(W.ayaz.position, 11);
      for (const k of e) {
        const h = W.ayaz.position.clone(); h.y += 14 * S8 * boy(); await G.ucur(Y.tane(.085), h); SES.ani(); K.toz.at('kar', h.x, h.y, h.z, 30, { v: 3, vy: 2, yay: 1 }); b2.tane[k] = 2; const a = boy(), n = b2.ani; b2.ani++;
        await UI.anim(900, q => W.ayaz.scale.setScalar(a + (boy() - a) * q + Math.sin(q * 3.14) * .06)); G.hud(); G.kaydet(); await UI.say(ANI[n]);
      }
      if (hepsi()) { W.ev.magara.lit = true; await UI.say([['ayaz', 'Artık her şeyi hatırlıyorum. Ama sıcak kor beni yine eritecek. Gelecek yıl seni yine unutacağım.'], ['findik', 'Kor yerine erimeyen bir kalbin olursa seni unutmaz mısın?'], ['nine', 'Donmuş denizin karşı kıyısında bir buz mağarası var. İçinde hiç erimeyen, kalp gibi atan bir buz olduğunu duydum.'], ['findik', 'Ben gidip o kalbi bulacağım Ayaz. Beni burada bekle.']]); }
      else UI.bildir(b2.ani + '/4 anı bulundu. Ayaz biraz büyüdü.', 3200);
      G.bak(null); kilitle(false); G.hud(); G.kaydet(); return;
    }
    if (b2.son) return UI.say([gezLaf()]); if (hepsi()) return UI.say([['ayaz', 'Mağara kuzeyde, donmuş denizin karşı kıyısında. Ben seni burada bekliyorum.']]);
    const L = [['ayaz', 'Şapkam gözlerimin önüne düşüyor. Ya şapkam çok büyük ya da ben çok küçüğüm.'], ['ayaz', 'Adımın Ayaz olduğunu senden öğrendim. Bu adı çok sevdim.'], ['ayaz', 'Aklıma bir şarkı geldi ama sonunu hatırlayamıyorum. Sen biliyor musun?']]; return UI.say([L[Math.random() * 3 | 0]]);
  };
  const LAF = { koy: ['Bu meydanda geceler boyunca hiç kıpırdamadan durdum. Seninle yürümek çok daha güzel.', 'Köyü ilk kez gezerek görüyorum. Çok güzel bir yermiş.'], orman: ['Galiba ağaçlar bizi konuşuyor. Yürüyen bir kardan adam görünce şaşırdılar.', 'Tilki saklanırken kuyruğunu gizleyemiyor. Ben saklansam göbeğim görünürdü.'], tepe: ['Buradan aşağı yuvarlanırsam kocaman bir kar topu olurum. O yüzden yanından ayrılmayacağım.', 'Rüzgâr burada çok sert esiyor. Şapkamı sıkı tutmam gerekiyor.'], deniz: ['Eridiğim zaman suyum bu denize karışmıştı. Burayı artık hatırlıyorum.', 'Penguenler beni de penguen sanıyor. Galiba onlara çok benziyorum.'], kale: ['Ben kartopu atmak istemiyorum. Kar topları bana çok benziyor.', 'Şu heykel bana benziyor ama o benden daha zayıf.'] };
  const gezLaf = () => { const L = LAF[W.bolge(p.x, p.z)]; return ['ayaz', L[Math.random() * L.length | 0]]; };
  function odul(k, m) { b2.tane[k] = 1; G.hud(); G.kaydet(); return toren(m || Y.tane(.085), 'Ayaz’ın anılarından birini buldun.'); }
  async function toren(m, yazi) { // elde yükseltme
    const sc = G.sahne; sc.add(m); G.poz = 'up'; SES.basari(); UI.bildir(yazi, 3000); K.toz.at('kor', p.x, p.y + 1.6, p.z, 18, { v: 2.2, vy: 1.8 });
    await UI.anim(1700, q => { m.position.set(p.x, p.y + 2.1 + Math.sin(q * 3.14) * .2, p.z); m.rotation.y = q * 6; m.scale.setScalar(Math.min(1, q * 6) * Math.min(1, (1 - q) * 8 + .001)); }); sc.remove(m); G.poz = null;
  }

  /* ================= Yerler ================= */
  function isler(L) {
    const son = () => !!G.S.son && !yaris && !savas, yer = (k, dx, dz, r, ad, yap, kosul) => L.push({ x: Q[k].x + dx, z: Q[k].z + dz, r, ad, kosul: () => son() && (!kosul || kosul()), yap });
    L.push({ x: 4.6, z: 8.4, r: 1.4, ad: 'Zemberek Nine', kosul: () => son() && nine.visible && b2.basla > 1, yap: () => UI.say([['nine', hepsi() ? 'Buz mağarasına gitmek için kuzeye yürü evladım. Mağara, donmuş denizin bittiği yerde.' : 'Batıda orman, doğuda dağ, kuzeyde deniz, güneyde kale var. Acele etme, istediğin yerden başlayabilirsin.']]) });
    yer('kamp', 0, 0, 2.1, () => b2.kesif.kamp ? 'Isın' : 'Ateşi yak', async () => { if (!b2.kesif.kamp) { d.kamp.userData.yak(true); SES.fener(); K.toz.at('kor', Q.kamp.x, Q.kamp.y + .6, Q.kamp.z, 26, { v: 1.6, vy: 2.4, g: 1, l: 1 }); kesfet('kamp'); } else await UI.say([['findik', 'Ateşin yanı çok sıcak. Keşke yanımızda pişirecek kestane de olsaydı.']]); });
    yer('baykus', 0, 0, 2, 'Baykuşa sor', async () => { kesfet('baykus'); const k = IS.map((q, i) => [Math.hypot(q[0] - p.x, q[1] - p.z), q, i]).filter(q => !isBul[q[2]]).sort((a, b) => a[0] - b[0])[0]; if (!k) return UI.say([['baykus', 'Kırk ışıltının hepsini bulmuşsun. Seni tebrik ederim!']]); const dx = k[1][0] - p.x, dz = k[1][1] - p.z, yon = ['doğuda', 'güneydoğuda', 'güneyde', 'güneybatıda', 'batıda', 'kuzeybatıda', 'kuzeyde', 'kuzeydoğuda'][(Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) + 8) % 8]; await UI.say([['baykus', 'Ben geceleri uyumuyorum, bu yüzden ormanda olan her şeyi görüyorum. Işıltıların yerini de biliyorum.'], ['baykus', 'En yakın ışıltı ' + yon + '. Oraya gitmek için yaklaşık ' + Math.max(5, Math.round(k[0] / .42 / 5) * 5) + ' adım atman gerekiyor.']]); });
    yer('ulucam', -.4, 2, 3.4, () => b2.tilki === 5 && !tane('orman') ? 'Dalın altındaki taneyi al' : 'Ulu Çam’a bak', async () => {
      kesfet('ulucam'); if (b2.tilki < 5) return UI.say([['findik', 'Bu ağaç çok büyük ama ışıkları sönmüş. Belki ormandaki tilki bunun nedenini biliyordur.']]); if (tane('orman')) return UI.say([['tilki', 'Ağacın ışıklarını senin için açık bıraktım. Çok güzel görünüyorlar.']]);
      kilitle(true); taneG.orman.visible = false; await odul('orman'); G.bak(v3(Q.ulucam.x, 4, Q.ulucam.z), 26, .3); await UI.bekle(700); d.ulucam.userData.yak(true); SES.fener(); for (let i = 0; i < 6; i++) { K.toz.at('kor', Q.ulucam.x, Q.ulucam.y + 2 + i, Q.ulucam.z, 12, { v: 5, vy: 1, g: 1, l: 1.2, yay: 3 }); SES.nota(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'][i], .14); await UI.bekle(190); } await UI.bekle(1300); G.bak(null);
      await UI.say([['tilki', 'Bu ağacın ışıkları yılda yalnızca bir kez, biri onun altındaki kar tanesini bulunca yanıyor.'], ['tilki', 'Seninle saklambaç oynamak çok eğlenceliydi. Ama artık dinlenmek istiyorum, çünkü kuyruğum üşüdü.']]); kilitle(false); G.kaydet();
    });
    L.push({ get x() { return tilki.position.x; }, get z() { return tilki.position.z; }, r: 2.3, ad: () => b2.tilki && b2.tilki < 5 ? 'Kuyruk! Çalının arkasına bak' : 'Tilkiyle konuş', kosul: () => son() && b2.basla > 1 && tilki.visible && !iz.kos, yap: tilkiyle });
    yer('teleferik', 0, .8, 2.6, () => b2.kesif.teleferik ? 'Teleferiğe bin' : 'Poyraz’la konuş', teleferik); yer('zirve', 0, 0, 2, 'Manzaraya bak', async () => { kesfet('zirve'); kilitle(true); G.bak(v3(48, 2, 4), 92, .42, 1.2); await UI.bekle(2600); await UI.say([['findik', 'Köyümüz buradan küçücük görünüyor. Çok yüksekteyim!']]); G.bak(null); kilitle(false); });
    const c = W.pist.yer(5, 0); L.push({ x: c.x, z: c.z, r: 3.2, ad: 'Yarışa başla', kosul: () => son() && b2.kizak, yap: () => yarisBasla() });
    yer('degirmen', 0, 1.4, 2.2, 'Pervaneyi döndür', async () => { hizP = 9; SES.it(); if (b2.kesif.degirmen) UI.bildir('Değirmenin pervanesi çok hızlı dönüyor!', 2200); else { UI.bildir('Pervaneyi döndürdün. Bu değirmen un yerine kar öğütüyor.'); kesfet('degirmen'); } });
    yer('kaplica', 0, 1.6, 2.4, 'Sıcak suya gir', async () => { kilitle(true); const a = [p.x, p.z]; G.bak(v3(Q.kaplica.x, .6, Q.kaplica.z), 11); await UI.perde(() => { p.film = null; suda = true; G.isinla(Q.kaplica.x - 1, Q.kaplica.z + .3, .9); }, 260); kesfet('kaplica'); await UI.say(b2.kaplicaLaf ? [['kapi', '…'], ['findik', '…'], ['not', 'Fındık ile kapibara sıcak suda sessizce dinlendi.']] : [['findik', 'Merhaba. Yanına gelebilir miyim?'], ['kapi', '…'], ['not', 'Kapibara gözünü kırptı. Fındık’a “hoş geldin” demek istedi.'], ['findik', 'Su çok sıcak. Kulaklarıma kadar ısındım.']]); b2.kaplicaLaf = 1; await UI.perde(() => { suda = false; G.isinla(a[0], a[1], 0); }, 260); G.bak(null); kilitle(false); });
    L.push({ get x() { return d.anne.position.x; }, get z() { return d.anne.position.z; }, r: 2.2, ad: 'Paytak Anne’yle konuş', kosul: () => son() && !takip.length, yap: anneyle });
    yer('gemi', .5, 2.4, 2.6, 'Çanı çal', async () => { SES.can(); K.toz.at('kar', Q.gemi.x, 4, Q.gemi.z, 20, { v: 4, vy: .5, yay: 5 }); if (b2.kesif.gemi) return UI.bildir('Dan dan! Çanın sesi bütün denizde duyuldu.'); kesfet('gemi'); await UI.say([['not', 'Geminin defterinde şöyle yazıyor: “Gemimiz buza sıkıştı. Buzlar eriyince yola devam edeceğiz. Yeterince çorbamız var.”']]); });
    yer('dfener', 0, 1.2, 2.6, () => b2.kesif.dfener ? 'Fenere bak' : 'Deniz fenerini yak', async () => { if (b2.kesif.dfener) return UI.say([['findik', 'Şimdi denizde yüzen gemi yok. Ama bir gemi gelirse bu ışık ona yolu gösterecek.']]); d.dfener.userData.yak(true); SES.fener(); K.toz.at('kor', Q.dfener.x, Q.dfener.y + 8, Q.dfener.z, 30, { v: 4, vy: 2, l: 1.2 }); kesfet('dfener'); });
    yer('kale', 0, 3, 4, () => tane('kale') ? 'Kral Topaç’a meydan oku' : 'Kaleye seslen', kaleye); L.push({ x: W.ARENA.x, z: W.ARENA.z, r: 3.2, ad: () => tane('kale') ? 'Kral Topaç’a meydan oku' : 'Kaleye seslen', kosul: son, yap: kaleye });
    L.push({ get x() { return savas && !savas.dur ? p.x : -999; }, get z() { return p.z; }, r: 1, serbest: true, ad: 'Kartopu at!', kosul: () => !!savas && !savas.dur, yap: firlat });
    yer('heykel', 0, 1, 5, 'Heykellere bak', async () => { const ilk = !b2.kesif.heykel; kesfet('heykel'); await UI.say(ilk ? [['findik', 'Burada tavşan, kalp ve geyik heykelleri var. Bu heykel de Ayaz’a benziyor.'], ['not', 'Heykelin altında şöyle yazıyor: “Bu heykelleri her kış yeniden yapıyoruz. Her yıl farklı oluyorlar.”']] : [['findik', 'Güneş vurunca buzdan heykellerin içi parlıyor. Çok güzel görünüyorlar.']]); });
    yer('dilek', 0, .3, 2.2, 'Dilek tut', async () => { kilitle(true); kesfet('dilek'); G.poz = 'up'; await UI.say([['findik', 'Gözlerimi kapattım ve bir dilek tuttum. Sen de içinden bir dilek tut.']]); for (let i = 0; i < 5; i++) { K.toz.at('kor', Q.dilek.x + (Math.random() - .5) * 3, Q.dilek.y + 2.5, Q.dilek.z, 6, { v: .8, vy: 1.6, g: -.5, l: 1.6 }); SES.nota(['E5', 'G5', 'A5', 'C6', 'G5'][i], .1); await UI.bekle(190); } G.poz = null; kilitle(false); UI.bildir('Dileğin ağaçtaki bir kurdeleye bağlandı.'); });
  }
  let hizP = 1, suda = false;

  /* ================= Orman: tilkiyle saklambaç ================= */
  const iz = { kos: null, bekle: 0, deniz: 0 }, YOL = [[[-54, 2], [-64, 15]], [[-64, 15], [-72, -1.5], [-60, -23]], [[-60, -23], [-84, -22]], [[-84, -22], [-78, 6], [-86, 27]], [[-86, 27], [-97, 4], [-96.4, .6]]];
  const patiT = new T.Object3D();
  function patiKoy(R) { // yol boyunca pati izleri; tilki bulunana kadar silinmez
    patiN = 0; let sol = 1; for (let i = 1; i < R.length; i++) { const [a, b] = [R[i - 1], R[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let q = 1; q < l - .5 && patiN < 260; q += .62) { sol = -sol; const x = a[0] + (b[0] - a[0]) * q / l + Math.cos(r) * .13 * sol, z = a[1] + (b[1] - a[1]) * q / l - Math.sin(r) * .13 * sol; patiT.position.set(x, W.h(x, z) + .015, z); patiT.rotation.set(0, r, 0); patiT.updateMatrix(); pati.setMatrixAt(patiN++, patiT.matrix); } } pati.instanceMatrix.needsUpdate = true;
  }
  function tilkiYer() { // kayda göre tilkinin yeri
    iz.kos = null; iz.bekle = 0; pati.count = 0; const n = b2.tilki; let x = -55, z = 2; if (n && n < 5) { [x, z] = W.CALI[n - 1]; z -= 1.25; x += .5; patiKoy(YOL[n - 1]); pati.count = patiN; } else if (n >= 5) { x = Q.ulucam.x + 3.6; z = Q.ulucam.z + 2.6; }
    tilki.position.set(x, W.h(x, z), z); tilki.rotation.y = n && n < 5 ? .9 : .5; tilki.visible = !!G.S.son; taneG.orman.visible = n >= 5 && !tane('orman'); taneG.orman.position.set(Q.ulucam.x + .6, Q.ulucam.y + 1.5, Q.ulucam.z + 2);
  }
  async function kac(R) { // tilki yol boyunca koşar, gözden kaybolunca saklanır
    pati.count = 0; patiKoy(R); const N = patiN, uzun = R.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - R[i][0], q[1] - R[i][1]), 0); iz.kos = 1; G.bak(tilki.position, 15); let git = 0, kir = 1, a = R[0], say = 0;
    await UI.anim(2600, q => { const hed = Math.min(uzun, q * q * 24); while (git < hed && kir < R.length) { const b = R[kir], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(l, hed - git); if (l < .01) { kir++; continue; } tilki.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); a = [a[0] + (b[0] - a[0]) * k / l, a[1] + (b[1] - a[1]) * k / l]; git += k; } tilki.position.set(a[0], W.h(a[0], a[1]), a[1]); pati.count = Math.min(N, git / .62 | 0); if (++say % 3 === 0) K.toz.at('kar', a[0], tilki.position.y + .1, a[1], 3, { v: 1.4, vy: 1.3 }); G.bak(tilki.position, 15); });
    iz.kos = null; tilkiYer(); pati.count = N; G.bak(null);
  }
  async function tilkiyle() {
    const n = b2.tilki; if (n >= 5) return UI.say([['tilki', tane('orman') ? 'Bir daha oynarsak kuyruğumu da saklayacağım.' : 'Kar tanesini Ulu Çam’ın dalının altına astım. Gidip alabilirsin.']]); kilitle(true); G.bak(tilki.position, 10);
    if (!n) await UI.say([['tilki', 'Dur bakalım! Sen köyden gelen küçük adamsın, değil mi?'], ['findik', 'Buraya büyük bir kar tanesi düştü mü?'], ['tilki', 'Evet, düştü. Onu ben buldum ve sakladım.'], ['tilki', 'Seninle saklambaç oynayalım. Ben dört kez saklanacağım. Pati izlerimi takip edip her seferinde beni bulursan kar tanesini sana vereceğim.']]);
    else { SES.basari(); K.toz.at('kar', tilki.position.x, tilki.position.y + .6, tilki.position.z, 30, { v: 3, vy: 2.4, yay: 1 }); await UI.say([['tilki', ['Beni buldun! Şimdi daha zor bir yere saklanacağım.', 'Beni yine buldun! Kuyruğum mu görünüyordu?', 'Beni üçüncü kez buldun. Demek ki kuyruğumu iyi saklayamıyorum.', 'Beni dört kez buldun, oyunu sen kazandın! Benimle gel, sana kar tanesini göstereceğim.'][n - 1]]]); }
    b2.tilki = n + 1; G.hud(); G.kaydet(); await kac(YOL[n]); kilitle(false); UI.bildir(b2.tilki >= 5 ? 'Tilki Ulu Çam’a gitti.' : 'Pati izlerini takip et.', 3600);
  }

  /* ================= Dağ: teleferik ve kızak yarışı ================= */
  const KAPI = [22, 40, 58, 76, 95, 114, 133, 152, 171, 190, 209, 228, 246].map((x, i) => ({ s: x, u: [0, 1.5, -1.4, 1.1, -1.7, .3, 1.8, -1.2, 1.6, -1.8, 0, 1.7, -1][i] })), TUMSEK = [[49, -1.2], [67, 1.4], [86, .4], [104, -1.6], [123, 1.6], [142, -.2], [161, 1.5], [180, -1.4], [199, .9], [218, -.9], [237, .5]], GEREK = 8; let yaris = null, bayrakM = null, tasMesh = null;
  B.KAPI = KAPI;
  function yarisKur() {
    const o = new T.Object3D(), g = Y.bayrak(); bayrakM = new T.InstancedMesh(g, K.M.std, KAPI.length * 2); KAPI.forEach((k, i) => [-1.25, 1.25].forEach((e, j) => { const q = W.pist.yer(k.s, k.u + e); o.position.set(q.x, W.h(q.x, q.z), q.z); o.rotation.y = Math.atan2(q.dx, q.dz) + (j ? 0 : Math.PI); o.scale.setScalar(1); o.updateMatrix(); bayrakM.setMatrixAt(i * 2 + j, o.matrix); })); bayrakM.castShadow = true; bayrakM.computeBoundingSphere(); ekle(bayrakM); bayrakM.visible = false;
    tasMesh = new T.InstancedMesh(M.kaya(), K.M.std, TUMSEK.length); TUMSEK.forEach(([a, u], i) => { const q = W.pist.yer(a, u); o.position.set(q.x, W.h(q.x, q.z) - .05, q.z); o.rotation.y = i * 2; o.scale.setScalar(.62); o.updateMatrix(); tasMesh.setMatrixAt(i, o.matrix); W.daire(q.x, q.z, .4); }); tasMesh.castShadow = true; tasMesh.computeBoundingSphere(); ekle(tasMesh); taneG.tepe.visible = false;
  }
  let ucus = null;
  async function teleferik() {
    if (!b2.kesif.teleferik) { kilitle(true); await UI.say([['poyraz', 'Merhaba, ben Poyraz. Bu dağda en hızlı kızak kayan kişi benim. Gerçi burada benden başka kimse yok.'], ['findik', 'Buraya büyük bir kar tanesi düştü mü?'], ['poyraz', 'Evet, dağın zirvesine düştü. Kar tanesini, kızak yarışını kazanan kişiye vereceğim.'], ['poyraz', 'Teleferikle yukarı çık ve kızakla aşağı in. Yolda bayraklı on üç kapı var. En az sekizinden geçersen kar tanesini kazanırsın.']]); kesfet('teleferik'); kilitle(false); return; }
    kilitle(true); G.binili = false; const a = v3(Q.teleferik.x, Q.teleferik.y + .3, Q.teleferik.z), son = W.pist.yer(1.5, -1.5), b = v3(son.x, W.h(son.x, son.z) + .3, son.z); ucus = true; SES.kapi(); G.isinla(a.x, a.z, Math.PI / 2);
    await UI.anim(5200, q => { const e = q * q * (3 - 2 * q); d.kabin.position.lerpVectors(a, b, e); d.kabin.position.y = a.y + (b.y - a.y) * e + Math.sin(e * 3.14) * 5; d.kabin.rotation.z = Math.sin(q * 14) * .03; p.x = d.kabin.position.x; p.z = d.kabin.position.z; ucusY = d.kabin.position.y + .1; G.bak(d.kabin.position.clone().add(v3(3, 2.2, 0)), 21, .3, -.75); });
    ucus = null; const c = W.pist.yer(3.4, 0); G.isinla(c.x, c.z, Math.atan2(c.dx, c.dz)); d.kabin.position.copy(a); d.kabin.rotation.z = 0; G.bak(null); kilitle(false); kesfet('zirve');
  }
  let ucusY = 0;
  async function yarisBasla() {
    kilitle(true); const Z = (yaris = { s: 7, u: 0, v: 0, t: 0, gec: 0, i: 0, carp: 0, yok: false, dur: true, dum: 0 }); G.binili = false; kizak.visible = true; bayrakM.visible = true; G.surucu = yarisSur; yarisSur(0); G.anlik(); G.hud(); UI.bildir(dokun() ? 'Parmağını sağa sola kaydırarak yönlendir.' : 'Sağ ve sol tuşlarla yönlendir.', 3600); await UI.bekle(900);
    for (const n of ['3', '2', '1']) { vur(n); SES.nota('E5', .2); await UI.bekle(650); } vur('Kay!'); SES.nota('C6', .26); if (yaris !== Z) return; Z.dur = false; Z.v = 6; kilitle(false);
  }
  const vur = x => { const e = $('vurus'); e.textContent = x; e.classList.remove('gor'); void e.offsetWidth; e.classList.add('gor'); };
  function yarisSur(dt) {
    const Z = yaris; if (!Z) return; if (!Z.dur) {
      Z.t += dt; Z.dum += (G.dumen() - Z.dum) * Math.min(1, dt * 9); const hed = 10.4 + (Z.hiz > 0 ? 3.2 : 0); Z.hiz = Math.max(0, (Z.hiz || 0) - dt); Z.v += (hed - Z.v) * Math.min(1, dt * (Z.v < hed ? .9 : .7)); const o = Z.s; Z.s += Z.v * dt; Z.u -= Z.dum * 5.4 * dt; if (Math.abs(Z.u) > 2.9) { Z.u = clamp(Z.u, -2.9, 2.9); Z.v *= 1 - dt * 1.6; if (Math.random() < .4) K.toz.at('kar', p.x, p.y, p.z, 3, { v: 1.6, vy: 1.8 }); }
      const k = KAPI[Z.i]; if (k && Z.s >= k.s) { Z.i++; if (Math.abs(Z.u - k.u) < 1.35) { Z.gec++; Z.hiz = 1.3; SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][Z.gec % 5], .2); K.toz.at('kor', p.x, p.y + .8, p.z, 12, { v: 2.4, vy: 2 }); } else SES.tik(); G.hud(); }
      for (const [a, u] of TUMSEK) if (o < a && Z.s >= a && Math.abs(Z.u - u) < .72) { Z.v *= .35; Z.hiz = 0; Z.carp = .6; SES.pof(); SES.yanlis(); K.toz.at('kar', p.x, p.y + .5, p.z, 26, { v: 3.4, vy: 2.6 }); } Z.carp = Math.max(0, Z.carp - dt); if (Math.random() < dt * 9) SES.kay(Z.v);
      if (Z.s >= W.pist.boy - 1.2) { Z.dur = true; yarisBitti().catch(G.hata); }
    }
    const q = W.pist.yer(Z.s, Z.u), r = Math.atan2(q.dx, q.dz); p.x = q.x; p.z = q.z; const h = W.h(p.x, p.z); p.ry = r - Z.dum * .38 + Math.sin(Z.carp * 26) * Z.carp * .7; p.yat = Z.dum * .22; p.y = h + .34 + Math.sin(Z.carp * 5) * .3; p.vx = p.vz = 0; p.hiz = Z.v;
    if (!Z.dur && dt) { const c = Math.cos(p.ry) * .4, e = -Math.sin(p.ry) * .4; W.izBirak(p.x + c, p.z + e, .1, .5, p.ry); W.izBirak(p.x - c, p.z - e, .1, .5, p.ry); if (Math.random() < .6) K.toz.at('kar', p.x - q.dx * .8, h + .1, p.z - q.dz * .8, 2, { v: 1.4 + Math.abs(Z.dum) * 2, vy: 1.3, l: .5 }); }
    G.kovala = { x: p.x + q.dx * 3.4, y: h + 1.2, z: p.z + q.dz * 3.4, d: 19 + Z.v * .35, eg: .4, az: r + Math.PI };
  }
  async function yarisBitti() {
    const Z = yaris; kilitle(true); SES.basari(); G.poz = 'up'; await UI.bekle(700); G.poz = null; const rek = Z.gec >= GEREK && (!b2.rekor || Z.t < b2.rekor); if (rek) b2.rekor = +Z.t.toFixed(1); const kazan = Z.gec >= GEREK;
    await UI.perde(() => { yaris = null; G.surucu = G.kovala = null; bayrakM.visible = false; p.yat = 0; G.isinla(Q.teleferik.x + 1.2, Q.teleferik.z + 2.6, 2.6); G.anlik(); });
    await UI.say([['poyraz', Z.gec + ' kapıdan geçtin, süren ' + sn(Z.t) + '. ' + (kazan ? (rek && tane('tepe') ? 'Yeni bir rekor kırdın! Artık dağın en hızlısı sensin.' : tane('tepe') ? 'Çok güzel kaydın. Rekorun ' + sn(b2.rekor) + '.' : 'Yarışı kazandın! Kar tanesi artık senin.') : 'En az sekiz kapıdan geçmen gerekiyor. Taşlara çarpmamaya çalış ve bayrakların arasından geç. Bir daha dene!')]]);
    if (kazan && !tane('tepe')) await odul('tepe'); kilitle(false); G.hud(); G.kaydet();
  }

  /* ================= Deniz: penguen yavruları ================= */
  const YV = [{ x: -29, z: -94, tip: 'n' }, { x: 45, z: -98, tip: 'n' }, { x: 22, z: -80, tip: 'uyku' }, { x: -14, z: -110, tip: 'kar' }, { x: 20, z: -104, tip: 'kac' }, { x: -44, z: -86, tip: 'kac' }], takip = [], iz2 = [];
  function yavruKur() { YV.forEach((q, i) => { const m = ekle(Y.penguen(.085, true)); yavru.push({ ...q, i, m, x0: q.x, z0: q.z, a: i, bul: 0 }); }); const kar = ekle(K.mesh(new K.Vox().ball(0, 0, 0, [5, 6, 5], 'kar', (x, y) => y >= 0), .13, { ground: 0 })); kar.position.set(YV[3].x, yy(YV[3].x, YV[3].z), YV[3].z); yavru[3].kar = kar; }
  function yavruDiz() { iz2.length = 0; yavru.forEach(y => { const ev = b2.yavru.includes(y.i); y.x = y.x0; y.z = y.z0; y.bul = ev ? 2 : 0; if (ev) { const a = y.i * 1.05 + .4; y.x = d.anne.position.x + Math.cos(a) * 1.5; y.z = d.anne.position.z + Math.sin(a) * 1.3; } y.m.visible = !(y.kar && !ev); if (y.kar) y.kar.visible = !ev; y.m.position.set(y.x, yy(y.x, y.z), y.z); }); }
  const enYakinYavru = () => yavru.filter(y => !y.bul).sort((a, b) => uz(a, p) - uz(b, p))[0] || d.anne.position;
  async function anneyle() {
    kesfet('iglu'); G.hud(); if (tane('deniz')) return UI.say([['paytak', 'Altı yavrum da artık yanımda. Hepsini bulduğun için teşekkür ederim.']]); if (b2.yavru.length >= 6) { kilitle(true); await denizOdul(); kilitle(false); return G.hud(); } if (b2.yavru.length) return UI.say([['paytak', (6 - b2.yavru.length) + ' yavrum hâlâ kayıp. Kar yığınlarının altına da bak. Bazı yavrularım sürekli koşuyor, onları yakalaman gerekiyor.']]);
    await UI.say([['findik', 'Penguenler güneyde yaşamıyor mu? Siz neden buradasınız?'], ['paytak', 'Evet, biz de güneyde yaşıyorduk. Ama yanlış buzdağına bindik ve buraya geldik.'], ['paytak', 'Altı yavrum buzun üstünde kayboldu. Onların yanına gidersen peşinden gelirler.'], ['paytak', 'Yavrularımı bana getirirsen sana gökten düşen parlak taneyi vereceğim. Ben onu yumurta sanıp üstüne oturmuştum.']]); G.kaydet();
  }
  function yavruGuncel(dt) {
    const son = iz2[0]; if (!son || Math.hypot(son[0] - p.x, son[1] - p.z) > .22) { iz2.unshift([p.x, p.z]); if (iz2.length > 60) iz2.pop(); }
    const bas = b2.kesif.iglu && !G.kilitli() && !tane('deniz'); if (bas && W.bolge(p.x, p.z) === 'deniz') iz.deniz += dt;
    for (const y of yavru) {
      let w = 0; const o = [y.x, y.z];
      if (y.bul === 1) { const n = takip.indexOf(y), q = iz2[Math.min(iz2.length - 1, (n + 1) * 4)] || [p.x, p.z]; const k = 1 - Math.exp(-dt * 9); y.x += (q[0] - y.x) * k; y.z += (q[1] - y.z) * k; }
      else if (!y.bul) {
        const u = uz(y, p); if (y.tip === 'kac') { y.a += dt * (u < 9 ? 1.05 : .5); y.x = y.x0 + Math.cos(y.a) * 4.2; y.z = y.z0 + Math.sin(y.a) * 3.4; }
        if (bas && u < (y.tip === 'kac' ? 1.5 : y.tip === 'kar' ? 1.7 : 1.9)) { y.bul = 1; takip.push(y); iz.deniz = 0; y.m.visible = true; SES.cik(); K.toz.at('kar', y.x, yy(y.x, y.z) + .4, y.z, y.kar ? 40 : 14, { v: 2.6, vy: 2.4, yay: .8 }); if (y.kar) y.kar.visible = false; UI.bildir(y.kar ? 'Karın altından bir yavru çıktı!' : y.tip === 'kac' ? 'Hızlı koşan yavruyu yakaladın!' : y.tip === 'uyku' ? 'Uyuyan yavru uyandı ve peşine takıldı.' : 'Bir yavru peşine takıldı.', 2400); G.hud(); }
      }
      const vx = y.x - o[0], vz = y.z - o[1], hz = Math.hypot(vx, vz) / Math.max(dt, .001); w = clamp(hz / 2, 0, 1); if (hz > .4) y.m.rotation.y = Math.atan2(vx, vz); else if (y.bul === 2) y.m.rotation.y = Math.sin(t * .7 + y.i) * 2; y.m.position.set(y.x, yy(y.x, y.z), y.z); if (dt) y.m.userData.poz(t + y.i, y.bul === 2 ? (tane('deniz') ? .5 : 0) : w); if (y.tip === 'uyku' && !y.bul) y.m.rotation.x = .5; else y.m.rotation.x = 0;
    }
    if (dt) d.anne.userData.poz(t, takip.length ? .8 : 0); if (takip.length && !G.kilitli() && uz(d.anne.position, p) < 2.7) teslim().catch(G.hata);
  }
  // altısı da evdeyken oyun kapandıysa tane, anneyle konuşunca verilir
  async function denizOdul() { await UI.say([['paytak', 'Bir, iki, üç, dört, beş, altı! Bütün yavrularım burada. Çok teşekkür ederim küçük adam.'], ['paytak', 'Söz verdiğim gibi parlak taneyi sana veriyorum. Zaten içinden yavru çıkmadı.']]); await odul('deniz'); }
  async function teslim() {
    kilitle(true); G.binili = false; G.bak(d.anne.position, 12); for (const y of takip.splice(0)) { const a = [y.x, y.z], r = y.i * 1.05 + .4, b = [d.anne.position.x + Math.cos(r) * 1.5, d.anne.position.z + Math.sin(r) * 1.3]; y.bul = 2; await UI.anim(330, q => { y.x = a[0] + (b[0] - a[0]) * q; y.z = a[1] + (b[1] - a[1]) * q; }); SES.cik(); b2.yavru.push(y.i); G.hud(); }
    G.kaydet(); if (b2.yavru.length < 6) await UI.say([['paytak', b2.yavru.length + ' yavrum eve döndü. ' + (6 - b2.yavru.length) + ' yavrum daha var. Onları da bulabilir misin?']]); else await denizOdul(); G.bak(null); kilitle(false); G.hud();
  }

  /* ================= Kale: kartopu savaşı ================= */
  const YUVA = [-6.2, -4.2, -2.2, -.2, 1.8, 3.8, 5.8], toplar = []; let savas = null;
  function savasKur() { for (let i = 0; i < 3; i++) { const m = ekle(Y.cin()); cin.push({ m, y: 0, acik: 0 }); } const k = ekle(Y.cin(true)); cin.push({ m: k, y: 0, acik: 0, kral: 1 }); cin.forEach(c => { c.m.visible = false; }); const g = Y.top(); for (let i = 0; i < 14; i++) { const m = ekle(new T.Mesh(g, K.M.std)); m.castShadow = true; m.visible = false; topM.push(m); } for (let i = 0; i < 8; i++) { const m = ekle(Y.nisan()); m.visible = false; nisanM.push(m); } }
  async function kaleye() {
    kesfet('kale'); G.binili = false; kilitle(true); G.bak(v3(Q.kale.x, 1.5, Q.kale.z + 5), 19, .46, -.2); const ilk = !tane('kale'); cin[3].acik = 1; cin[3].x = -.2;
    await UI.say(ilk ? [['kral', 'Orada kim var? Ben Kral Topaç. Bu kale benim ve kartopunu en iyi ben oynuyorum!'], ['findik', 'Merhaba. Buraya düşen büyük bir kar tanesini arıyorum.'], ['kral', 'O kar tanesini tacıma taktım. Onu istiyorsan beni kartopu savaşında yenmen gerekiyor!'], ['kral', 'Askerlerim başını çıkarınca onlara kartopu at. Yerdeki kırmızı halkalardan uzak dur, çünkü kartopları oraya düşüyor.']] : [['kral', 'Benimle yeniden oynamak mı istiyorsun? Ben de sabahtan beri seni bekliyordum!']]);
    G.isinla(W.ARENA.x, W.ARENA.z, Math.PI); cin[3].acik = 0; G.bak(null); savas = { tur: -1, can: 5, kalan: 0, dur: true, bek: 0, at: 0 }; await turBasla(0); kilitle(false);
  }
  const TUR = [{ n: 5, es: 1, sure: 2.9, ara: .9 }, { n: 8, es: 2, sure: 2.6, ara: .7 }, { n: 7, es: 2, sure: 2.5, ara: .6, kral: 1 }];
  async function turBasla(i) { const Z = savas; Z.tur = i; Z.can = 5; Z.kalan = TUR[i].n; Z.dur = true; cin.forEach(c => { c.acik = 0; }); toplar.forEach(q => { q.m.visible = false; if (q.n) q.n.visible = false; }); toplar.length = 0; G.hud(); await UI.bekle(300); vur(i === 2 ? 'Kral!' : i + 1 + '. tur'); SES.nota('C5', .22); await UI.bekle(800); if (savas === Z) { Z.dur = false; Z.bek = .3; if (!i) UI.bildir('Askerlerden biri başını çıkarınca “Kartopu at!” düğmesine bas.', 3600); } }
  const topAl = L => L.find(m => !m.visible), kaleY = () => Q.kale.y;
  function firlat() {
    const Z = savas; if (!Z || Z.dur || Z.at > 0) return; Z.at = .36; G.atis = .01; SES.firlat(); const h = cin.filter(c => c.acik > 0 && c.y > .35 && !c.vur).sort((a, b) => Math.abs(a.x + Q.kale.x - p.x) - Math.abs(b.x + Q.kale.x - p.x))[0], m = topAl(topM); if (!m) return; const b = h ? v3(Q.kale.x + h.x, kaleY() + 1.7, Q.kale.z - .1) : v3(p.x + (Math.random() - .5) * 2, kaleY() + .9, Q.kale.z + .9); p.ry = Math.atan2(b.x - p.x, b.z - p.z);
    m.visible = true; toplar.push({ m, a: v3(p.x, p.y + 1.1, p.z), b, q: 0, L: .34, hed: h, yuk: .9 });
  }
  function savasGuncel(dt) {
    const Z = savas; if (Z) { G.kovala = { x: W.ARENA.x + (p.x - W.ARENA.x) * .6, y: 1.2, z: (Q.kale.z + p.z) / 2 + 1.1, d: 39, eg: .62, az: -.12 }; G.isi = .28 + .72 * Z.can / 5; Z.at = Math.max(0, Z.at - dt); if (G.atis) { G.atis += dt * 4.5; if (G.atis > 1) G.atis = 0; } }
    if (Z && !Z.dur && !G.durakta() && dt) {
      const R = TUR[Z.tur]; Z.bek -= dt; const ac = cin.filter(c => c.acik > 0).length; if (Z.bek <= 0 && ac < R.es) { const bos = YUVA.filter(x => (innerWidth > innerHeight || Math.abs(x) < 5) && !cin.some(c => c.acik > 0 && c.x === x)), c = R.kral && cin[3].acik <= 0 && !cin[3].vur ? cin[3] : cin.slice(0, 3).find(c => c.acik <= 0 && c.y < .05); if (c) { c.x = bos[Math.random() * bos.length | 0]; c.acik = R.sure + (c.kral ? .5 : 0); c.at = 1.05; c.vur = 0; Z.bek = R.ara; } }
      for (const c of cin) if (c.acik > 0) { c.acik -= dt; if (c.at > 0 && (c.at -= dt) <= 0 && !c.vur) for (let i = 0; i < (c.kral ? 3 : 1); i++) { const m = topAl(topM), n = topAl(nisanM); if (!m || !n) break; const x = clamp(p.x + p.vx * .25 + (c.kral ? (i - 1) * 2 : (Math.random() - .5) * .8), W.ARENA.x - 8, W.ARENA.x + 8), z = clamp(p.z + p.vz * .25 + (Math.random() - .5) * .8, Q.kale.z + 2.5, W.ARENA.z + 8); n.position.set(x, W.h(x, z) + .03, z); n.visible = m.visible = true; toplar.push({ m, n, a: v3(Q.kale.x + c.x, kaleY() + 2, Q.kale.z), b: v3(x, W.h(x, z) + .2, z), q: 0, L: 1.35, yuk: 3.4 }); if (!i) SES.firlat(); } }
    }
    for (let i = toplar.length - 1; i >= 0; i--) {
      const q = toplar[i]; q.q += dt / q.L; const k = Math.min(1, q.q); q.m.position.lerpVectors(q.a, q.b, k); q.m.position.y += Math.sin(k * 3.14) * q.yuk; q.m.rotation.x += dt * 9; if (q.n) q.n.scale.setScalar(1.3 - .5 * k); if (k < 1) continue; toplar.splice(i, 1); q.m.visible = false; if (q.n) q.n.visible = false; SES.pof(); K.toz.at('kar', q.b.x, q.b.y, q.b.z, 16, { v: 2.6, vy: 1.8 }); if (!Z || Z.dur) continue;
      if (q.hed && q.hed.acik > 0 && !q.hed.vur) { const c = q.hed; c.vur = .5; c.acik = .3; Z.kalan--; SES.nota(['C5', 'E5', 'G5', 'A5'][Z.kalan & 3], .2); K.toz.at('kor', q.b.x, q.b.y + .2, q.b.z, 10, { v: 2, vy: 1.6 }); G.hud(); if (Z.kalan <= 0) turBitti().catch(G.hata); }
      else if (q.n && Math.hypot(q.b.x - p.x, q.b.z - p.z) < .85) { Z.can--; SES.yanlis(); G.isi = .28; if (Z.can <= 0) { Z.dur = true; yenildi().catch(G.hata); } else UI.bildir(['Kartopu şapkana çarptı! Kırmızı halkalardan uzak dur.', 'Kartopu sana çarptı! Halkaları görünce kenara kaç.', 'Kartopu burnuna çarptı! Hareket etmeye devam et.'][Z.can % 3], 1600); }
    }
    cin.forEach(c => { const h = c.acik > 0 ? 1 : 0; c.y += (h - c.y) * Math.min(1, dt * 11); if (c.vur) c.vur = Math.max(0, c.vur - dt); c.m.visible = c.y > .03; if (c.m.visible) { c.m.position.set(Q.kale.x + (c.x || 0), kaleY() + .1 + c.y * (c.kral ? 1.5 : 1.35), Q.kale.z - .25); c.m.rotation.set(0, Math.sin(t * 5 + (c.x || 0)) * .2, c.vur ? Math.sin(c.vur * 30) * .4 : 0); } });
  }
  async function yenildi() { kilitle(true); await UI.say([['kral', 'Her yerin kar oldu! Üstündeki karı temizle, bu turu baştan oynayalım.']]); const i = savas.tur; await turBasla(i); kilitle(false); }
  async function turBitti() {
    const Z = savas; Z.dur = true; kilitle(true); SES.basari(); await UI.bekle(600); if (Z.tur < 2) { await UI.say([['kral', Z.tur ? 'Askerlerim yoruldu. Şimdi seninle ben oynayacağım!' : 'Çok iyi oynuyorsun. Ama sıradaki tur daha zor olacak!']]); await turBasla(Z.tur + 1); return kilitle(false); }
    cin.forEach(c => { c.acik = c.kral ? 1e9 : 0; c.x = c.kral ? -.2 : c.x; c.vur = 0; }); toplar.forEach(q => { q.m.visible = false; if (q.n) q.n.visible = false; }); toplar.length = 0; await UI.bekle(300);
    await UI.say(tane('kale') ? [['kral', 'Yine sen kazandın! Yarın da gelip benimle oynar mısın?']] : [['kral', 'Tamam, sen kazandın! O kadar çok güldüm ki karnım ağrıdı.'], ['kral', 'Kar tanesini sana veriyorum. Aslında uzun zamandır birinin gelip benimle oynamasını bekliyordum.'], ['findik', 'Çok eğlendim. Seninle oynamak için yine geleceğim.']]); savas = G.kovala = null; G.atis = 0; cin[3].acik = 0; if (!tane('kale')) await odul('kale'); kilitle(false); G.hud(); G.kaydet();
  }
  B.sinirla = q => { if (!savas) return; const a = W.ARENA, dx = q.x - a.x, dz = q.z - a.z, l = Math.hypot(dx, dz), R = 9; if (l > R) { q.x = a.x + dx / l * R; q.z = a.z + dz / l * R; } q.z = Math.max(q.z, Q.kale.z + 2.6); };

  /* ================= Buz mağarası: kayarak üç kristali yak ================= */
  const TAHTA = B.TAHTA = ['.K.#.....', '.........', 'K........', '..#.#.#..', '........#', '##.....K.', '.....#...', '.#..B#.#.'];
  K.odalar.magara = function () {
    const r = K.kabuk({ w: 9, d: 8, kapi: 4.5, ad: 'Buz mağarası', h: 4, buz: 1 }), tas = new Set(), kr = []; r.karanlik = .9; const V = K.Vox;
    TAHTA.forEach((s, j) => [...s].forEach((c, i) => {
      if (c === '#') { tas.add(i + ',' + j); const v = new V(); [[0, 0, 5 + (i * 3 + j) % 4, 2], [-2, 1, 3 + j % 3, 1], [2, -1, 4 + i % 2, 1]].forEach(([x, z, h, e]) => { for (let y = 0; y < h; y++) v.box(x - (y < h - 1 ? e : 0), y, z - (y < h - 1 ? e : 0), y < h - 1 ? e * 2 : 1, 1, y < h - 1 ? e * 2 : 1, y > h - 3 ? 'kar2' : 'buz3'); }); r.koy(K.mesh(v, S8, { ground: 0 }), i + .5, j + .5, i + j); }
      if (c === 'K') { const f = n => K.mesh(new V().box(-1, 0, -1, 2, 6, 2, n).box(-2, 0, -2, 4, 2, 4, n).box(0, 6, 0, 1, 1, 1, n), .09), off = f('lacivert'), on = f('altin'), g = new T.Group(), I = [i + .5, .9, j + .5, 0]; g.add(off, on); r.koy(g, i + .5, j + .5); r.isik.push(I); kr.push({ i, j, on, off, I, g, y: 0 }); }
    }));
    const zem = K.mesh((() => { const v = new V(); for (let x = 0; x < 36; x++) for (let z = 0; z < 32; z++) v.set(x, 0, z, (x * 3 + z * 7) % 37 === 0 ? 'kar2' : ((x >> 2) + (z >> 2)) % 2 ? 'buz2' : 'buz'); return v; })(), .25, { cast: false, origin: [0, .93, 0] }); r.koy(zem, 0, 0);
    const kalp = r.koy(Y.buzkalp(), 4.5, .55, 0, 2.7); kalp.scale.setScalar(1.7); r.isik.push([4.5, 2.6, 1, 2.6]); let yol = null, cx = 4, cz = 7, cik = false, kon = false, itme = 0;
    const yakKr = q => { if (q.y) return; q.y = 1; q.on.visible = true; q.off.visible = false; q.I[3] = 3.4; SES.nota(['E5', 'G5', 'C6'][kr.filter(k => k.y).length - 1], .24); K.toz.at('kor', q.i + .5, .8, q.j + .5, 16, { v: 1.6, vy: 1.8 }); };
    r.kay = (dt, gx, gz) => { // hücreden hücreye, bir şeye çarpana kadar
      if (yol) { yol.q += dt * 8.5; const k = Math.min(yol.n, yol.q), i = yol.x + yol.dx * k, j = yol.z + yol.dz * k; G.p.x = i + .5; G.p.z = j + .5; kr.forEach(q => { if (Math.hypot(q.i - i, q.j - j) < .4) yakKr(q); }); if (Math.random() < .5) K.toz.at('kar', G.p.x, .05, G.p.z, 1, { v: .8, vy: .8, l: .3, s: .05 }); if (yol.q >= yol.n) { cx = yol.x + yol.dx * yol.n; cz = yol.z + yol.dz * yol.n; yol = null; SES.pof(); if (kr.every(q => q.y) && !b2.kalp) al().catch(G.hata); } G.p.vx = G.p.vz = 0; return; }
      G.p.x = cx + .5; G.p.z = cz + .5; G.p.vx = G.p.vz = 0; if (Math.hypot(gx, gz) < .4) { itme = 0; return; } if (itme) return; const dx = Math.abs(gx) > Math.abs(gz) ? Math.sign(gx) : 0, dz = dx ? 0 : Math.sign(gz); G.p.ry = Math.atan2(dx, dz);
      if (dz > 0 && cx === 4 && cz === 7) { if (!cik) { cik = true; G.test.cik().catch(G.hata); } return; } let n = 0; while (true) { const i = cx + dx * (n + 1), j = cz + dz * (n + 1); if (i < 0 || j < 0 || i > 8 || j > 7 || tas.has(i + ',' + j)) break; n++; } if (!n) return; yol = { x: cx, z: cz, dx, dz, n, q: 0 }; SES.kay(6);
    };
    async function al() { G.kilit(true); await UI.bekle(400); SES.ani(); const a = kalp.position.clone(); await UI.anim(1500, q => { kalp.position.lerpVectors(a, v3(G.p.x, 2, G.p.z), q); kalp.rotation.y = q * 9; }); kalp.visible = false; b2.kalp = 1; await toren(Y.buzkalp(), 'Hiç erimeyen buzdan kalbi buldun.'); await UI.say([['findik', 'Bu buz soğuk ama elimi üşütmüyor. İçinde bir kalp atıyor.']]); G.hud(); G.kaydet(); G.kilit(false); }
    r.hazirla = () => { cx = 4; cz = 7; yol = null; cik = false; itme = 1; /* kapıdan yürüyerek girince basılı yönle kaymasın */ kr.forEach(q => { q.y = b2.kalp ? 1 : 0; q.on.visible = !!q.y; q.off.visible = !q.y; q.I[3] = q.y ? 3.4 : 0; }); kalp.visible = !b2.kalp; };
    r.girince = async () => { kesfet('magara'); if (b2.kalp || kon) return; kon = true; G.kilit(true); await UI.bekle(300); await UI.say([['not', 'Mağaranın zemini çok kaygan. Kaymaya başlayınca bir yere çarpana kadar duramıyorsun.'], ['findik', 'Buzdan kalp yukarıda asılı duruyor. Üç kristalin üstünden kayarsam belki aşağı iner.']]); G.kilit(false); };
    r.guncel = (dt, t) => { kalp.rotation.y = kalp.visible && !b2.kalp ? Math.sin(t) * .4 : kalp.rotation.y; kalp.scale.setScalar(1.7 + Math.max(0, Math.sin(t * 2.6)) * .12); kr.forEach((q, i) => { q.g.position.y = q.y ? Math.sin(t * 2 + i) * .06 + .06 : 0; }); r.karanlik += ((.9 - kr.filter(q => q.y).length * .25) - r.karanlik) * Math.min(1, dt * 3); };
    r._test = { kr, hucre: () => [cx, cz], kayar: () => !!yol }; return r;
  };

  /* ================= Gece ve kuzey ışıkları ================= */
  const GUN = new T.Color('#ffffff'), GECE = new T.Color('#18233f'), KARG = new T.Color(.60, .60, .565), KARB = new T.Color(.95, .97, 1); let gece = 0;
  function gokKur() {
    gok = new T.Group(); const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: K.U.uTime, uGece: K.U.uGece, uF: { value: 0 } },
      vertexShader: 'varying vec2 vU; uniform float uTime; void main(){ vU=uv; vec3 q=position; q.z+=sin(q.x*.045+uTime*.25)*9.+sin(q.x*.11-uTime*.4)*3.; q.y+=sin(q.x*.03+uTime*.18)*4.; gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }',
      fragmentShader: 'varying vec2 vU; uniform float uTime,uGece; void main(){ float x=floor(vU.x*150.)/150., y=floor(vU.y*26.)/26.; float r=.55+.45*sin(x*34.+uTime*.7+sin(x*9.-uTime*.3)*3.); float a=pow(1.-y,1.6)*smoothstep(0.,.10,y)*r*smoothstep(0.,.1,x)*smoothstep(1.,.9,x); vec3 c=mix(vec3(.25,.95,.68),vec3(.85,.38,.72),smoothstep(.15,.85,y)); gl_FragColor=vec4(c*a*uGece*.85,1.); }' });
    [[-70, 16, 30], [-95, 24, 40], [-125, 34, 46]].forEach(([z, y, h], i) => { const m = new T.Mesh(new T.PlaneGeometry(250, h, 120, 1), mat); m.position.set(i * 14 - 14, y + h / 2, z); m.frustumCulled = false; m.renderOrder = 4; gok.add(m); });
    const n = 420, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) q.set([(Math.random() - .5) * 380, 8 + Math.random() * 130, -150 - Math.random() * 40], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(q, 3)); yildizlar = new T.Points(g, new T.PointsMaterial({ color: '#dfe8ff', size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0 })); yildizlar.frustumCulled = false; gok.add(yildizlar); gok.visible = false; ekle(gok);
  }
  function geceAyar(x) { gece = x; const U = K.U; U.uGece.value = x; U.uGok.value.copy(GUN).lerp(GECE, x); W.scene.background.copy(U.uGok.value); U.uWarm.value = 1; G.karRengi(new T.Color().copy(KARG).lerp(KARB, x)); yildizlar.material.opacity = x; gok.visible = x > .01; }
  B.geceDegis = async function () { kilitle(true); const a = b2.gece; b2.gece = a ? 0 : 1; SES.fener(); await UI.anim(2600, q => geceAyar(a ? 1 - q : q)); kilitle(false); G.hud(); G.kaydet(); };
  async function final() {
    const A = W.ayaz; kilitle(true); G.binili = false; G.mod = 'film'; D.body.classList.add('film'); G.bak(A.position, 12); const h = A.position.clone(); h.y += 12 * S8; h.z += .7; await G.ucur(Y.buzkalp(), h); kalpTak(); SES.ani(); K.toz.at('kar', h.x, h.y, h.z, 40, { v: 4, vy: 2.4, yay: 1 }); b2.kalp = 2;
    await UI.bekle(700); await UI.say([['ayaz', 'Bu kalp soğuk ama bana çok iyi geldi.'], ['ayaz', 'Sıcak kor beni her yıl eritiyordu. Bu kalp beni eritmiyor. İçimde attığını duyabiliyorum.'], ['findik', 'Artık erimeyecek misin?'], ['ayaz', 'Bahar gelince kuzeydeki soğuk mağaraya gideceğim. İlk kar yağınca köye geri döneceğim. Seni de hiç unutmayacağım.'], ['ayaz', 'Bu gece büyük feneri yakmamıza gerek yok. Işık gökyüzünden gelecek. Yukarı bak!']]);
    await UI.perde(() => { nine.visible = false; tilki.visible = false; const L = [[M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz' }), 6.2, 7.2], [M.kisi({ coat: 'buz', hood: false, chef: 1, mustache: 'komur', apron: 1 }), 7.6, 8], [M.kisi({ coat: 'komur', hood: false, beard: 'kar', cap: 'komur2', trim: 'buz2' }), -5.2, 7.4], [M.kisi({ coat: 'lacivert', hood: false, hair: 'komur', cap: 'mercan', atki: 'mercan' }), -6.6, 8.2], [Y.tilki(), 5, 8.6], [Y.penguen(.11), -4, 8.4], [Y.penguen(.08, true), -4.9, 9.3], [Y.penguen(.08, true), -3.4, 9.6], [M.kedi(), 6.4, 9.4]].map(([m, x, z]) => { m.position.set(x, W.h(x, z), z); m.rotation.y = Math.PI + (x - 1) * .07; W.scene.add(m); return m; }); G.halkKur(L); A.rotation.y = Math.PI - .1; G.isinla(2.9, 7.7, Math.PI); G.bak(v3(1.2, 1.6, 6), 25, .3, 0); G.anlik(); });
    const kt = UI.kart('Akşam olunca bütün köy meydanda toplandı.', 3200); await UI.bekle(1500); UI.anim(5200, geceAyar); await kt; await UI.kart('O gece bulutlar dağıldı ve köylüler gökyüzünü gördü.', 3600);
    G.bak(v3(1.4, 8.6, 4), innerWidth < innerHeight ? 17 : 24, -.17, 0); /* alçaktan yukarı: gök görünsün */ for (const [i, n] of ['A4', 'C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'C5', 'D5', 'E5', 'A5', 'C6'].entries()) { SES.nota(n, .15); await UI.bekle(i % 4 === 3 ? 700 : 430, true); } await UI.bekle(1800, true);
    const yz = UI.yazi(['HOŞ GELDİN', 'AYAZ'], ['#ffffff', '#ffc9a8']); await UI.bekle(5200, true); yz.dagit(); await UI.bekle(1700); yz.bitir();
    G.bak(v3(1.4, 1.4, 7), 13, .3, .45); A.rotation.y = .35; p.ry = .2; await UI.say([['ayaz', 'Fındık.'], ['findik', 'Efendim Ayaz?'], ['ayaz', 'Bir şey istemiyorum. Adını hatırladığım için çok mutluyum.'], ['ayaz', 'Artık bütün gece aynı yerde durmak zorunda değilim. Birlikte yürüyelim mi?']]);
    b2.son = b2.gece = 1; G.mod = 'bitti'; G.kaydet(); $('b2-isilti').textContent = b2.isilti.length + '/' + IS.length; $('b2-kesif').textContent = Object.keys(b2.kesif).length + '/' + KY.KESIF.length; $('b2-sure').textContent = Math.max(1, Math.round(G.S.sure / 60)) + ' dakika'; $('bitis2').hidden = false; G.pano(); UI.ayaz = G.S.verilen; UI.sprite($('b2-ayaz'), 'ayaz', 4); UI.sprite($('b2-findik'), 'findik', 4); UI.karla($('b2-kutu'), 26); $('b2-gez').focus({ preventScroll: true });
  }
  B.final = final; Object.assign(B, { toren, giydir, vur, geceAyar });
  $('b2-gez').addEventListener('click', () => { $('bitis2').hidden = true; G.pano(); UI.perde(() => { D.body.classList.remove('film'); G.test.durumUygula(); G.isinla(2.4, 9.4, Math.PI); G.bak(null); G.anlik(); }).then(() => { G.mod = 'oyun'; kilitle(false); G.hud(); G.kaydet(); UI.bildir('Ayaz artık seninle geliyor. Büyük fenerden sabahı çağırabilirsin.', 6000); }).catch(G.hata); });

  /* Ayaz peşinden zıplayarak gelir */
  const ay = { hop: 0, vx: 0, vz: 0 };
  function ayazYuru(dt) {
    const A = W.ayaz, q = A.position, u = uz(q, p); if (!dt) return; if (u > 26) { const a = p.ry; q.x = p.x - Math.sin(a) * 5; q.z = p.z - Math.cos(a) * 5; K.toz.at('kar', q.x, yy(q.x, q.z) + 1, q.z, 24, { v: 3, vy: 2 }); }
    if (ay.hop <= 0 && u > 2.7 && !UI.konusuyor) { const v = clamp(u * 1.35, 3.4, 11); ay.vx = (p.x - q.x) / u * v; ay.vz = (p.z - q.z) / u * v; ay.hop = 1; }
    if (ay.hop > 0) { ay.hop -= dt * 2.3; const o = { x: q.x + ay.vx * dt, z: q.z + ay.vz * dt }; if (u > 1.9) { if (u < 14) K.cozum(o, .7, W.engel); q.x = o.x; q.z = o.z; } let a = Math.atan2(ay.vx, ay.vz) - A.rotation.y; A.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); if (ay.hop <= 0) { K.toz.at('kar', q.x, yy(q.x, q.z) + .1, q.z, 8, { v: 2, vy: 1, yay: 1.2 }); W.izBirak(q.x, q.z, 1.1, 1.1, 0, W.buzda(q.x, q.z)); if (u < 12) SES.pof(); } }
    q.y = yy(q.x, q.z) + Math.sin(Math.max(0, ay.hop) * 3.14) * .5; A.scale.y = 1 + Math.sin(Math.max(0, ay.hop) * 6.28) * .05;
  }

  /* ================= Kızak ================= */
  const kizakOlur = () => G && G.S.son && b2.kizak && (!G.oda || (G.oda.kizak && !G.oda.oyun)) && !yaris && !savas && G.mod === 'oyun';
  function kizakDugme() { const e = $('d-kizak'), a = !!kizakOlur(); if (e.hidden === a) e.hidden = !a; const y = G.binili ? 'Kızaktan in' : 'Kızağa bin'; if (e.children[1].textContent !== y) { e.children[1].textContent = y; e.setAttribute('aria-pressed', String(!!G.binili)); } }
  B.kizakBin = () => { if (!kizakOlur() || G.kilitli()) return; G.binili = !G.binili; SES.it(); K.toz.at('kar', p.x, p.y + .2, p.z, 14, { v: 2, vy: 1.4 }); kizakDugme(); };

  const kizakYer = (B.kizakYer = () => { kizakDugme(); kizak.visible = !!(G.binili || yaris); if (!kizak.visible) return; if (kizak.parent !== G.sahne) G.sahne.add(kizak); kizak.position.set(p.x, p.y - .36, p.z); kizak.rotation.set(0, p.ry, -(p.yat || 0)); });

  /* ================= Her kare ================= */
  const isT = new T.Object3D();
  B.guncel = function (dt, zaman) {
    t = zaman; const son = !!G.S.son && G.mod !== 'baslik'; isM.visible = son && b2.basla > 0; [tilki, pati].forEach(m => { if (!son) m.visible = false; }); pati.visible = son; if (!son) { kizak.visible = false; return; }
    for (let i = 0; i < IS.length; i++) { const [x, z] = IS[i], u = Math.hypot(x - p.x, z - p.z); isT.position.set(x, isBul[i] ? -50 : yy(x, z) + .65 + Math.sin(t * 2.4 + i) * .09, z); isT.rotation.y = t * 1.8 + i; isT.updateMatrix(); isM.setMatrixAt(i, isT.matrix); if (!isBul[i] && u < 1.15 && b2.basla && G.mod === 'oyun' && dt) isiltiAl(i); } isM.instanceMatrix.needsUpdate = true;
    kizakYer();
    if (dt) { tilki.userData.poz(t, iz.kos ? 1 : 0); if (b2.tilki && b2.tilki < 5) { tilki.userData.Q.rotation.x = 1.25; tilki.position.y = W.h(tilki.position.x, tilki.position.z); if (W.bolge(p.x, p.z) === 'orman' && !G.kilitli()) iz.bekle += dt; } else tilki.userData.Q.rotation.x = .5; }
    if (taneG.orman.visible) taneG.orman.rotation.y = t; hizP += (1 - hizP) * Math.min(1, dt * .25); d.degirmen.userData.pervane.rotation.z += dt * .5 * hizP; if (hizP > 2 && Math.random() < dt * 20) K.toz.at('kar', Q.degirmen.x + (Math.random() - .5) * 5, Q.degirmen.y + 5, Q.degirmen.z + 1.6, 2, { v: 2, vy: .4, l: 1.4, s: .09 });
    d.dfener.userData.hz.rotation.y = t * .5; if (b2.kesif.kamp) d.kamp.userData.alev.scale.set(1, 1 + Math.sin(t * 9) * .12, 1); d.baykus.userData.h.rotation.y = Math.sin(t * .6) > .3 ? Math.atan2(p.x - Q.baykus.x, p.z - Q.baykus.z) - .2 : Math.sin(t * .4) * .5;
    if (Math.hypot(Q.kaplica.x - p.x, Q.kaplica.z - p.z) < 34 && Math.random() < dt * 9) K.toz.at('kar', Q.kaplica.x + (Math.random() - .5) * 3, Q.kaplica.y + .4, Q.kaplica.z + (Math.random() - .5) * 2.4, 1, { v: .2, vy: .8, g: -.1, l: 2.4, s: .16, buyu: 1.6 }); d.kapibara.position.y = Q.kaplica.y - .12 + Math.sin(t) * .02;
    if (suda) { p.y = Q.kaplica.y - .3; G.adam().position.y = p.y; } if (ucus) { p.y = ucusY; G.adam().position.y = ucusY; }
    M.poz(nine, t, 0, { nod: Math.sin(t * .7) > .7 }); M.poz(poyraz, t, 0, { up: !!yaris && yaris.s > W.pist.boy - 40 });
    yavruGuncel(dt); savasGuncel(dt); if (b2.son && !b2.donuk && !K.yil.basladi() && G.mod === 'oyun' && !savas && !yaris && !K.uyku.uyuyor()) ayazYuru(dt);
  };
  function isiltiAl(i) {
    isBul[i] = true; b2.isilti.push(i); const n = b2.isilti.length, [x, z] = IS[i]; SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][n % 5], .2); SES.nota('C6', .1); K.toz.at('kor', x, yy(x, z) + .7, z, 20, { v: 2.2, vy: 2, l: .8 }); const k = KILIK.findIndex(k => !k.ac && k.n === n); if (k > 0) { giydir(k); SES.basari(); UI.bildir('Yeni bir kılık açıldı: ' + KILIK[k].ad + '! Mola ekranından giyebilirsin.', 5200); } else UI.bildir('Işıltı ' + n + '/' + IS.length, 1600); G.hud(); G.kaydet();
  }
  /* Diyarlardaki ışıklar: [uzaklık, x, y, z, yarıçap] */
  B.isik = (L, h) => {
    const e = (k, y, r) => L.push([Math.hypot(Q[k].x - h.x, Q[k].z - h.z), Q[k].x, Q[k].y + y, Q[k].z, r]); if (b2.kesif.kamp) e('kamp', .8, 5); if (tane('orman')) { e('ulucam', 2, 9); } if (b2.kesif.dfener) e('dfener', 2, 7); e('kaplica', .3, 3.4);
    if (gece > .3) { L.push([1, W.ayaz.position.x, W.ayaz.position.y + 1.3, W.ayaz.position.z + .5, 3.4 * gece]); e('iglu', .6, 4); e('gemi', 2.4, 5); e('teleferik', 1.4, 5); e('degirmen', 2, 4.4); }
  };
  B.test = { iz, gece: () => gece, takip, yavru, cin, savas: () => savas, yaris: () => yaris, tilki: () => tilki, giydir, geceAyar, IS };
})();
