/* Oyun: durum, girdi, kamera, ısı, hikâye akışı ve döngü */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, W = K.dunya, UI = K.ui, SES = K.ses, BU = K.bulut, U = K.U, S8 = M.S;
  const $ = id => document.getElementById(id), D = document, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const KAYIT = 'findik-ile-ayaz-1' + (K.yil.deneme ? '-deneme' : ''), PARCA = ['komur', 'havuc', 'sapka', 'atki'], EVI = { komur: 'bos', havuc: 'firin', sapka: 'saat', atki: 'kedi', kor: 'buz' };
  const PAD = { komur: 'Dört parça kömür', havuc: 'Bir havuç', sapka: 'Silindir şapka', atki: 'Mercan atkı', kor: 'Son kor' };
  const yeniS = () => ({ fener: 0, tanis: 0, bas: 0, parca: {}, verilen: {}, lamba: [], isiklar: 0, son: 0, sure: 0, no: BU.oyunNo(), gec: 0, ust: [], ad: '', ipucu: {}, kendi: 0, yarim: {}, b2: K.kayit.yeniB2(), yil: K.kayit.yeniYil() });

  const G = (K.oyun = { S: yeniS(), p: { x: 0, y: 0, z: 0, ry: 0, vx: 0, vz: 0, hiz: 0 }, girdi: { x: 0, z: 0 }, mod: 'baslik', oda: null, isi: 1, ruzgar: 0 });
  let S = G.S, kl = false, mesgul = false, durak = false, ren, cam, gun, kar, adam, fenerM, ok, top = null, t = 0, son = 0, firtina = 9, sonYer = null, odaMap = {}, parMesh = {}, hazir = false;
  const p = G.p, dis = { isler: [] }, B2 = K.bolum2, YIL = K.yil; let konumT = 0;
  const evde = () => !!G.oda && !G.oda.acik; // kapalı oda; yeni bölümlerin haritaları da G.oda'dır ama açık havadır

  G.kilitli = () => kl || mesgul || UI.konusuyor || UI.gecis || durak || G.mod !== 'oyun';
  G.kilit = b => { kl = b; };
  G.kaydet = function () {
    if (G.mod !== 'oyun' && G.mod !== 'bitti') return;
    if (!G.oda && G.mod === 'oyun' && S.fener && G.isi > .3) S.yer = [+p.x.toFixed(2), +p.z.toFixed(2)]; konumT = t; // kapanınca tam burada açılır
    try { localStorage.setItem(KAYIT, JSON.stringify(S)); G.kayitZamani = Date.now(); } catch (e) { /* kayıt yoksa oyun yine oynanır */ }
    BU.gonder(S, D.hidden).then(bulutHal);
  };
  /* Aynı isim başka cihazda da açıksa: ileride olan kazanır, başka oyunun üstüne yazılmaz */
  let baskaDendi = false;
  function bulutHal(r) {
    if (r.hal === 'ileride' && G.mod === 'oyun' && r.q.n === S.no) { const s = BU.ac(r.q, yeniS()); if (!s) return; s.ad = S.ad; G.mod = 'yukleniyor'; try { localStorage.setItem(KAYIT, JSON.stringify(s)); sessionStorage.setItem(KAYIT + '-ileride', '1'); location.reload(); } catch (e) { G.mod = 'oyun'; } }
    if (r.hal === 'baska' && G.mod === 'oyun' && !baskaDendi) { baskaDendi = true; UI.bildir('Bu isimle başka bir oyun daha var. Bu oyun yalnızca bu cihazda kaydediliyor.', 6000); }
  }
  const kayitOku = () => { try { const k = JSON.parse(localStorage.getItem(KAYIT)); return k && k.parca && k.fener ? k : null; } catch (e) { return null; } };

  /* ================= Kurulum ================= */
  function kur() {
    const cv = $('sahne');
    ren = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.setClearColor('#ffffff', 1);
    cam = new T.PerspectiveCamera(24, 1, 1, 520);
    gun = new T.DirectionalLight('#ffffff', 1); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048); gun.shadow.bias = -.0006; gun.shadow.normalBias = .03;
    W.kur(); K.tozKur();
    kar = K.makeSnow(4200);
    fenerM = M.fener(.054); fenerM.position.set(.44, .50, .36); fenerM.visible = false; G.kilik({});
    const o = new K.Vox().box(-1, 0, 0, 2, 1, 1, 'mercan').box(-2, 0, -1, 4, 1, 1, 'mercan').box(-3, 0, -2, 2, 1, 1, 'mercan').box(1, 0, -2, 2, 1, 1, 'mercan');
    ok = K.mesh(o, .085, { cast: false }); ok.visible = false; W.scene.add(ok);
    B2.kur(G, dis.isler); YIL.kur(G, dis.isler); K.uyku.kur(G); disIsler(); yerKur(); sahne(null); boyut(); addEventListener('resize', boyut);
    // derleme takılmasın diye ilk kareyi şimdi çiz
    durumUygula(); baslikSahnesi(); cizKare(0);
  }
  function boyut() {
    const w = innerWidth, h = innerHeight; ren.setPixelRatio(Math.min(G.pr || 2, window.devicePixelRatio || 1)); ren.setSize(w, h, false);
    cam.aspect = w / h; cam.updateProjectionMatrix(); const b = ren.getDrawingBufferSize(new T.Vector2()), u = kar.material.uniforms;
    u.uRes.value.copy(b); u.uDpr.value = b.x / w; U.uCell.value = Math.max(2, Math.round(3 * b.x / w)); UI.boyut(); kiragi(w, h); odaMesafe = 0; ust = null; UI.dar = w < 700 || h < 520;
    D.body.classList.toggle('dokunmatik', matchMedia('(pointer: coarse)').matches || !!G.dokundu);
  }

  /* Üşüyünce kenarlardan yürüyen kırağı: hücre başına bir piksel, ortaya doğru seyrelir */
  function kiragi(w, h) {
    const cv = $('ayaz-kenar'), a = Math.ceil(w / K.CELL), b = Math.ceil(h / K.CELL); if (cv.width === a && cv.height === b) return;
    cv.width = a; cv.height = b; cv.style.width = a * K.CELL + 'px'; cv.style.height = b * K.CELL + 'px'; const g = cv.getContext('2d');
    for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const u = Math.abs((x + .5) / a * 2 - 1), v = Math.abs((y + .5) / b * 2 - 1), r = clamp((Math.hypot(u, v) * .5 + Math.max(u, v) * .5 - .62) / .5, 0, 1); if (Math.random() < r * .85) { const c = Math.random(); g.fillStyle = c < .5 ? '#c3d9ee' : c < .8 ? '#eaf2fb' : '#ffffff'; g.fillRect(x, y, 1, 1); } }
  }

  G.kilik = o => { const n = M.kisi(o); if (adam && adam.parent) { adam.parent.add(n); adam.parent.remove(adam); } adam = n; adam.userData.inner.add(fenerM); };

  /* Etkin sahneyi değiştir; ışık, kar, oyuncu ve tanecikler tek takım, sahneler arasında taşınır */
  function sahne(ad) {
    G.oda = ad ? (odaMap[ad] || (odaMap[ad] = K.odalar[ad]())) : null; G.odaAd = ad; G.poz = null; D.body.classList.toggle('icerde', evde());
    const s = ad ? G.oda.scene : W.scene, ic = evde(); s.add(gun, gun.target, kar, adam, K.toz.kok); G.sahne = s;
    if (ic) U.uL.value.set(-.40, .80, .45).normalize(); else U.uL.value.set(.46, .78, .43).normalize();
    kar.renderOrder = ic ? -5 : 5; kar.material.depthTest = !ic; U.uFogR.value.set(ic ? 200 : 33, ic ? 300 : 62); U.uDark.value = ad ? G.oda.karanlik : 0;
    const c = ic ? 7.5 : 15, q = gun.shadow.camera; q.left = q.bottom = -c; q.right = q.top = c; q.near = 1; q.far = 70; q.updateProjectionMatrix();
    odaMesafe = 0; ust = null; kamAni = true; YIL.sahne(G.oda);
  }
  G.isinla = (x, z, ry) => { gez = null; p.x = x; p.z = z; p.vx = p.vz = 0; if (ry !== undefined) p.ry = ry; p.y = evde() ? 0 : G.oda ? G.oda.y(x, z) : W.h(x, z); };
  G.fenerTak = () => { fenerM.visible = !!S.fener; };

  /* Kayıttaki duruma göre dünyayı diz */
  function durumUygula() {
    G.fenerTak(); const A = W.ayaz.userData.parts;
    A.bas.visible = !!S.bas; PARCA.forEach(k => { A[k].visible = !!S.verilen[k]; }); A.kor.visible = !!S.verilen.kor && !S.son;
    W.fener.forEach((f, i) => f.yak(!!S.lamba[i])); S.isiklar = W.fener.filter(f => f.lit).length;
    W.ev.fin.yak(true); for (const k in EVI) W.ev[EVI[k]].yak(!!S.parca[k] || !!S.son || (k === 'kor' && dort())); U.uWarm.value = 1; W.kule.userData.yak(!!S.son); W.kuleLit = !!S.son;
    [W.fener[1].m, W.fener[4].m, W.tabela[0]].forEach(m => { m.visible = true; });
    W.ayaz.position.set(W.AYAZ.x, W.h(W.AYAZ.x, W.AYAZ.z), W.AYAZ.z); W.ayaz.rotation.y = -.32; W.ayaz.scale.setScalar(S.son ? .62 : 1); W.ayaz.visible = true;
    if (halk) { halk.forEach(m => W.scene.remove(m)); halk = null; } if (yer) { yer.forEach(m => W.scene.remove(m)); yer = null; }
    B2.uygula(S); YIL.uygula(S); K.uyku.sifirla(); topKur(); hud();
  }

  /* ================= Kar topu ================= */
  const TR = [2.6, 3.1, 3.6, 4.1, 4.7], topG = [];
  function topKur() {
    if (top) { W.scene.remove(top.m); top = null; }
    if (S.tanis && !S.bas) { TR.forEach((r, i) => topG[i] || (topG[i] = M.topak(r))); const m = new T.Mesh(topG[0], K.M.std); m.castShadow = m.receiveShadow = true; W.scene.add(m); top = { m, x: W.TOP0.x, z: W.TOP0.z, s: 0, yol: 0, iz: 0, uyari: 0 }; }
  }
  function topGuncel(dt) {
    if (!top || G.oda) return; const yuz = () => W.buzda(top.x, top.z) ? 0 : W.h(top.x, top.z); const r = TR[top.s] * S8 * .98, dx = top.x - p.x, dz = top.z - p.z, q = Math.hypot(dx, dz), R = r + .3; G.iter = false;
    if (q < R && !top.uc) {
      const ox = top.x, oz = top.z, l = q || 1; top.x = p.x + dx / l * R; top.z = p.z + dz / l * R;
      K.cozum(top, r, W.engel); const e = Math.hypot(top.x - W.AYAZ.x, top.z - W.AYAZ.z); if (e > 16) { top.x = W.AYAZ.x + (top.x - W.AYAZ.x) / e * 16; top.z = W.AYAZ.z + (top.z - W.AYAZ.z) / e * 16; }
      const bx = top.x - p.x, bz = top.z - p.z, b = Math.hypot(bx, bz); if (b < R - .001) { p.x = top.x - bx / (b || 1) * R; p.z = top.z - bz / (b || 1) * R; }
      const mx = top.x - ox, mz = top.z - oz, yol = Math.hypot(mx, mz);
      if (yol > .0005) {
        G.iter = true; top.m.rotateOnWorldAxis(new T.Vector3(mz, 0, -mx).normalize(), yol / r); top.yol += yol; top.iz += yol;
        if (top.iz > .2) { top.iz = 0; W.izBirak(top.x, top.z, r * 1.25, .24, Math.atan2(mx, mz), W.buzda(top.x, top.z)); if (Math.random() < .5) SES.kar(); K.toz.at('kar', top.x, yuz() + .05, top.z, 1, { vy: .7, l: .3, s: .05 }); }
        if (top.yol > 2.1 && top.s < 4) { top.yol = 0; top.s++; top.m.geometry = topG[top.s]; SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][top.s], .14); K.toz.at('kar', top.x, yuz() + r, top.z, 10, { v: 1.6, vy: 1.4 }); if (top.s === 4) { UI.bildir('Kar topu artık baş olacak kadar büyüdü. Şimdi onu gövdenin yanına götür.'); hud(); } }
      }
    }
    top.m.position.set(top.x, yuz() + r - .06, top.z);
    if (Math.hypot(top.x - W.AYAZ.x, top.z - W.AYAZ.z) < 1.15 + r + .28) {
      if (top.s === 4 && !top.uc) basTak(); else if (!top.uc && top.uyari < t) { top.uyari = t + 7; UI.bildir('Kar topu henüz küçük. Onu karda biraz daha yuvarla.'); }
    }
  }
  async function basTak() {
    top.uc = true; kl = true; const a = top.m.position.clone(), h = W.ayaz.position.clone(); h.y += 21 * S8; bak(W.ayaz.position, 11);
    await UI.anim(800, q => { top.m.position.lerpVectors(a, h, q); top.m.position.y = a.y + (h.y - a.y) * q + Math.sin(q * 3.14) * 1.5; top.m.rotation.y += .1; });
    S.bas = 1; topKur(); W.ayaz.userData.parts.bas.visible = true; SES.pof(); SES.basari(); K.toz.at('kar', h.x, h.y, h.z, 26, { v: 3, vy: 1.6, yay: .8 }); hud();
    await UI.bekle(500);
    await UI.say([['ayaz', 'Oh, sonunda başım yerine geldi. Teşekkür ederim!'], ['ayaz', 'Benim adım Ayaz. Her yıl, yılın son gecesinde meydandaki büyük feneri ben yakıyorum. Yeni yıl o ışığı görüyor ve köyümüzün yolunu buluyor.'], ['findik', 'O zaman feneri hemen yakalım! Gece yarısına bir saatten az kaldı.'],
      ['ayaz', 'Şu an yakamam, çünkü parçalarım eksik. Gözlerim olmadığı için feneri göremiyorum. Burnum ve şapkam da kayboldu. Atkım olmadığı için üşüyorum.'], ['findik', 'Kardan adamlar da üşür mü?'], ['ayaz', 'Atkıları yoksa üşürler.'],
      ['ayaz', 'Fırtına bütün parçalarımı köydeki evlere savurdu. Ben o küçük kapılardan geçemem ama sen geçebilirsin. Bana yardım eder misin?']]);
    bak(null); kl = false; G.kaydet(); hud(); UI.bildir('Dört evde dört parça var. ' + (D.body.classList.contains('dokunmatik') ? 'İki parmağını birbirine yaklaştırırsan' : 'Fare tekerleğini çevirirsen') + ' köyü yukarıdan görebilirsin.', 6000);
  }

  /* ================= Hikâye: Ayaz ================= */
  const VER = {
    komur: [['ayaz', 'Artık görebiliyorum! Sen düşündüğümden daha küçükmüşsün.'], ['findik', 'Boyum küçük ama sesim çok gür çıkıyor.']],
    havuc: [['ayaz', 'Artık koku alabiliyorum. Fırından tarçın kokusu geliyor.'], ['ayaz', 'Gece yarısı da yaklaşıyor. Acele etmemiz gerekiyor.']],
    sapka: [['ayaz', 'Şapkam bana yakıştı mı?'], ['findik', 'Çok yakıştı. Ciddi biri gibi görünüyorsun.'], ['ayaz', 'Buna sevindim, çünkü bu gece önemli bir işimiz var.']],
    atki: [['ayaz', 'Bu atkıdan kedi kokusu geliyor.'], ['findik', 'Kedimiz Pamuk bu atkının üstünde uyuyordu. Atkıyı ona geri götürmemi ister misin?'], ['ayaz', 'Hayır, lütfen götürme. Bu atkı beni sıcacık tutuyor.']]
  };
  const ATKI_BURUNSUZ = [['ayaz', 'Bu atkı çok sıcak. Üstünde biri mi uyudu?'], ['findik', 'Evet, kedimiz Pamuk uyudu. Atkıyı ona geri götürmemi ister misin?'], ['ayaz', 'Hayır, lütfen götürme. Bu atkı beni sıcacık tutuyor.']]; // atkı havuçtan önce gelirse koku alamaz
  let ucan = null;
  const elde = () => PARCA.filter(k => S.parca[k] && !S.verilen[k]);
  const dort = () => PARCA.every(k => S.verilen[k]);
  async function ucur(k) { // parça elden Ayaz'a uçar
    const m = M.parca[k](), a = new T.Vector3(p.x, p.y + 1.5, p.z), y = { komur: 21, havuc: 20, sapka: 27, atki: 16, kor: 12 }[k], b = W.ayaz.position.clone(); b.y += y * S8; b.z += .5; W.scene.add(m); ucan = m;
    await UI.anim(750, q => { m.position.lerpVectors(a, b, q); m.position.y += Math.sin(q * 3.14) * 1.1; m.rotation.y = q * 7; }); W.scene.remove(m); ucan = null;
    const par = W.ayaz.userData.parts[k]; par.visible = true; SES.nota('G5', .2); SES.pof(); K.toz.at(k === 'kor' ? 'kor' : 'kar', b.x, b.y, b.z, 14, { v: 2, vy: 1.4 }); S.verilen[k] = 1; hud();
  }
  async function ayazla() {
    if (!S.tanis) {
      await UI.say([['findik', 'Ayaz, fırtına seni dağıtmış! İyi misin?'], ['bassiz', 'Mmmf! Mmf mmmf!'], ['not', 'Ayaz’ın başı olmadığı için konuşamıyor.'], ['findik', 'Merak etme, sana yardım edeceğim. İleride bir kar topu var. Onu yuvarlayıp büyüteceğim ve sana baş yapacağım.']]);
      S.tanis = 1; topKur(); G.kaydet(); hud(); kl = true; bak(new T.Vector3(W.TOP0.x, 0, W.TOP0.z), 13); await UI.bekle(2400); bak(null); kl = false; UI.bildir('Kar topunu iterek yuvarla, sonra gövdenin yanına getir.', 4600); return;
    }
    if (!S.bas) return UI.say([['bassiz', 'Mmf.'], ['findik', 'Seni anlıyorum. Başını birazdan getireceğim.']]);
    if (S.son) return B2.ayazla();
    if (S.parca.kor && !S.verilen.kor) return final();
    const e = elde();
    if (e.length) {
      kl = true; bak(W.ayaz.position, 10);
      for (const k of e) { await ucur(k); await UI.bekle(250); await UI.say(k === 'atki' && !S.verilen.havuc ? ATKI_BURUNSUZ : VER[k]); }
      if (dort()) { W.ev.buz.yak(true); await UI.say([['ayaz', 'Bütün parçalarım tamam. Ama büyük fener normal ateşle yanmıyor. Onu yakmak için eski yılın son koruna ihtiyacımız var.'], ['findik', 'O kor nerede?'], ['ayaz', 'Donmuş gölün arkasındaki tepede bir buz ev var. Koru orada Kandil Dede saklıyor.'], ['findik', 'Kor çok sıcak. Seni eritmez mi?'], ['ayaz', 'Sen şimdi onu düşünme. Göl çok kaygan, dikkatli yürü.']]); }
      else { const n = PARCA.filter(k => !S.verilen[k]).length; UI.bildir(n === 1 ? 'Geriye bir parça kaldı.' : n + ' parça kaldı.'); }
      bak(null); kl = false; G.kaydet(); return;
    }
    if (dort()) return UI.say([['ayaz', 'Buz ev kuzeyde, gölün arkasındaki tepede. Penceresinde ışık yanıyor, görünce tanıyacaksın.']]);
    const nerde = { komur: ['ayaz', 'Batıda boş bir ev var ve içi çok karanlık. Kömürlerim orada olabilir.'], havuc: ['ayaz', 'Doğuda bir fırın var. Burnum varken ekmek kokusunu buradan alıyordum. Havucum orada olabilir.'], sapka: ['ayaz', 'Saatçinin evi batıda ve çatısı bütün evlerden daha yüksek. Şapkam oraya uçmuş olabilir.'], atki: ['ayaz', 'Doğuda, çatısında kedi kulakları olan bir ev var. Atkım orada olabilir.'] };
    return UI.say([nerde[PARCA.filter(k => !S.verilen[k]).sort(() => Math.random() - .5)[0]]]);
  }

  G.al = async function (k) { // evden parça alma töreni
    S.parca[k] = 1; W.ev[EVI[k]].yak(true); SES.basari(); const m = M.parca[k](), s = G.sahne; s.add(m); G.poz = 'up'; p.ry = G.oda ? -.34 : p.ry;
    UI.bildir(PAD[k] + ' senin.', 2600); K.toz.at(k === 'kor' ? 'kor' : 'kar', p.x, p.y + 1.6, p.z, 16, { v: 2.2, vy: 1.6 });
    await UI.anim(1500, q => { m.position.set(p.x, p.y + 1.75 + Math.sin(q * 3.14) * .16, p.z); m.rotation.y = q * 5; m.scale.setScalar(Math.min(1, q * 6) * Math.min(1, (1 - q) * 8 + .001)); });
    s.remove(m); G.poz = null; hud(); $('p-' + k).classList.add('zip'); setTimeout(() => $('p-' + k).classList.remove('zip'), 900);
  };

  /* Evin içindeki iş: başta söylenen görevi istenince yeniden söyler */
  async function gorevHatirla() { const o = G.oda, L = o && o.anlat && !G.kilitli() && o.anlat(); if (!L) return; await UI.say(L); if (G.oda === o && o.anlatSonra) o.anlatSonra(); }

  /* ================= Kapılar ================= */
  async function gir(ad) {
    if (ad !== 'fin' && !S.bas) return UI.say([['findik', S.tanis ? 'Önce Ayaz’a bir baş yapmam gerekiyor.' : 'Önce meydana gitmem gerekiyor. Ayaz orada.']]);
    if (ad === 'buz' && !dort() && !S.son) return UI.say([['not', 'Kapıda şöyle yazıyor: “Önce Ayaz’ın bütün parçalarını bulun. Sonra gelip koru alabilirsiniz.”']]);
    if (ad === 'magara' && !B2.magaraAcik()) return;
    G.binili = false; mesgul = true; const e = W.ev[ad]; SES.kapi(); p.ry = Math.PI; e.kapiA = 1; await UI.bekle(230);
    await UI.perde(() => { sahne(ad); if (kus > .4) zum = 1; const o = G.oda; G.isinla(o.bas[0], o.bas[1], Math.PI); o.hazirla(); UI.bekle(330).then(() => G.oda === o && o.girince()); e.kapiA = 0; S.yer = [e.kapi.x, e.kapi.z + .25]; hud(); });
    mesgul = false; G.kaydet();
  }
  async function cik() {
    if (G.oda && G.oda.cikis) return G.oda.cikis(); // bölüm haritasındaki kulübe
    mesgul = true; const ad = G.odaAd, e = W.ev[ad];
    if (ad === 'fin' && YIL.donusVar()) { const n = UI.nesil, d = await YIL.donusSor(); if (n !== UI.nesil) return; if (d) { SES.kapi(); kl = true; await UI.perde(() => { YIL.donusAc(); }); kl = mesgul = false; G.kaydet(); await YIL.sonra(); return; } }
    SES.kapi(); e.kapiA = 1; e.kapi_ = 1;
    await UI.perde(() => { sahne(null); G.isinla(e.kapi.x, e.kapi.z + .25, 0); S.yer = sonYer = [e.kapi.x, e.kapi.z + .25]; e.kapiA = 0; hud(); }); mesgul = false; G.kaydet();
    if (ad === 'fin' && !S.ipucu.isi) { S.ipucu.isi = 1; UI.bildir('Dışarıda dolaşırken yavaş yavaş üşüyeceksin. Fenerleri yakıp yanlarında ısınabilirsin.', 5200); }
  }

  /* ================= Dışarıdaki işler ================= */
  function disIsler() {
    const L = dis.isler;
    for (const k in W.ev) { const e = W.ev[k]; L.push({ x: e.kapi.x, z: e.kapi.z, r: 1.5, ic: e.ic || 0, acik: e.acik, ad: e.gir, yap: () => gir(k) }); }
    W.fener.forEach((f, i) => L.push({ x: f.x, z: f.z, r: 1.5, ad: 'Feneri yak', kosul: () => S.fener && !f.lit, serbest: true, yap: () => fenerYak(i) }));
    L.push({ get x() { return W.ayaz.position.x; }, get z() { return W.ayaz.position.z; }, get r() { return S.b2.son ? 1.75 : 2.7; }, ad: () => !S.tanis ? 'Ayaz’a bak' : S.parca.kor && !S.verilen.kor ? 'Koru ver' : elde().length ? (elde().length > 1 ? 'Bulduklarını ver' : 'Bulduğunu ver') : K.uyku.ad() || 'Ayaz’la konuş', kosul: () => W.ayaz.visible && !(top && top.uc) && !(top && Math.hypot(top.x - p.x, top.z - p.z) < 1.2), yap: () => K.uyku.yap() || ayazla() });
    L.push({ x: 6.2, z: 2.4, r: 1.7, ad: 'Kuyuya bak', yap: () => UI.say([['not', 'Kuyunun dibindeki su donmuş. Buzun üstünde, dilek tutan birinin attığı bir para duruyor.']]) });
    L.push({ x: -1.7, z: 13.4, r: 1.2, ad: 'Tabelayı oku', yap: () => UI.say([['not', 'Batıda saatçinin evi ve boş ev var. Doğuda fırın ve kedili ev var. Kuzeyde göl, gölün arkasında da tepe var.']]) });
    L.push({ x: -2.6, z: -5.9, r: 1.2, ad: 'Tabelayı oku', yap: () => UI.say([['not', '“Dikkat! Göl donduğu için çok kaygan. Üstünde hemen duramazsınız.”']]) });
    L.push({ x: W.KULE.x, z: W.KULE.z, r: 2.1, ad: () => S.b2.son ? (S.b2.gece ? 'Sabahı çağır' : 'Geceyi çağır') : 'Büyük fenere bak', yap: () => S.b2.son ? B2.geceDegis() : UI.say([['findik', S.son ? 'Büyük fener hâlâ yanıyor. Işığı çok uzaktan bile görünüyor.' : 'Bu büyük feneri yalnızca Ayaz yakabiliyor.']]) });
    L.push({ x: -1.1, z: 27.6, r: 1.3, ad: 'Odunluğa bak', yap: () => UI.say([['findik', S.son ? 'Bu odunları yarın için ayırmıştım. Yeni yıl geldi, artık kullanabilirim.' : 'Bu odunları yarın için ayırdım.']]) });
  }
  function fenerYak(i, sessiz) {
    const f = W.fener[i]; if (f.lit) return; f.yak(true); S.lamba[i] = 1; S.isiklar = W.fener.filter(q => q.lit).length; K.toz.at('kor', f.x, f.y + 2.5, f.z, 12, { v: 1.4, vy: 1, g: 1, l: .8 }); hud();
    if (sessiz) return; SES.fener(); S.yer = sonYer = [f.x + .8, f.z + .8]; G.kaydet();
    if (!S.ipucu.fener) { S.ipucu.fener = 1; UI.bildir('Feneri yaktın. Yanında durursan ısınırsın.'); } else UI.bildir(S.isiklar === 12 ? 'On iki fenerin hepsini yaktın!' : 'Yanan fener: ' + S.isiklar + '/12', 2200);
  }

  /* ================= Final ================= */
  let halk = null, yer = null;
  async function final() {
    kl = true; G.mod = 'film'; D.body.classList.add('film'); bak(W.ayaz.position.clone().add(new T.Vector3(.4, .5, .6)), 11.5); S.kendi = S.isiklar; const tam = S.kendi === 12, A = W.ayaz, P = A.userData.parts;
    await ucur('kor'); await UI.bekle(500);
    await UI.say([['ayaz', 'Bu kor gerçekten çok sıcakmış.'], ['findik', 'Kandil Dede sana selam söyledi. Her yıl selam gönderiyormuş.'], ['ayaz', 'Aleykümselam. Ben de ona her yıl selam gönderiyorum.'], ['ayaz', 'Hadi, şimdi büyük feneri yakalım. Yeni yıl gelmek üzere.']]);
    // zıplaya zıplaya kuleye
    const a = A.position.clone(), b = new T.Vector3(-1.15, 0, 5.5); b.y = W.h(b.x, b.z); bak(new T.Vector3(-1.6, 1.6, 4.6), 14);
    p.hedef = [.9, 6.6];
    for (let i = 0; i < 4; i++) { const u = a.clone().lerp(b, i / 4), v = a.clone().lerp(b, (i + 1) / 4); await UI.anim(430, q => { A.position.lerpVectors(u, v, q); A.position.y += Math.sin(q * 3.14) * .55; }); SES.pof(); K.toz.at('kar', v.x, v.y + .1, v.z, 12, { v: 2.4, vy: 1, yay: 1.4 }); }
    p.hedef = null; p.ry = -2.2; await UI.bekle(350); G.poz = 'up';
    const kr = K.esya_kor || (K.esya_kor = M.parca.kor()), k0 = A.position.clone(); k0.y += 1.6; k0.z += .7; const k1 = W.kule.position.clone(); k1.y += 37 * S8; W.scene.add(kr); P.kor.visible = false; bak(new T.Vector3(-2, 3.4, 4), 17);
    await UI.anim(1700, q => { const e = q * q * (3 - 2 * q); kr.position.lerpVectors(k0, k1, e); kr.position.y += Math.sin(e * 3.14) * .8; kr.rotation.y = q * 9; if (Math.random() < .5) K.toz.at('kor', kr.position.x, kr.position.y, kr.position.z, 1, { v: .4, vy: .3, g: .6, l: .8 }); });
    W.scene.remove(kr); W.kule.userData.yak(true); W.kuleLit = true; SES.fener(); K.toz.at('kor', k1.x, k1.y, k1.z, 40, { v: 5, vy: 2, g: 2, l: 1.2, s: .09 });
    S.saat = '00:00'; hud(); await UI.bekle(700); bak(new T.Vector3(-1, 1, 3), 34, .62);
    // on iki vuruş, on iki fener
    const sira = W.fener.map((f, i) => [Math.hypot(f.x - W.KULE.x, f.z - W.KULE.z), i]).sort((x, y) => x[0] - y[0]);
    for (let i = 0; i < 12; i++) { SES.can(); $('vurus').textContent = i + 1; $('vurus').classList.remove('gor'); void $('vurus').offsetWidth; $('vurus').classList.add('gor'); const f = W.fener[sira[i][1]]; if (f.lit) K.toz.at('kor', f.x, f.y + 2.5, f.z, 10, { v: 1.5, vy: 1.4, g: 1, l: .9 }); else fenerYak(sira[i][1], true); await UI.bekle(i === 11 ? 1100 : 620); }
    $('vurus').classList.remove('gor');
    // köylüler meydana iner
    await UI.perde(() => {
      halk = [[M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz' }), 3.9, 6.4], [M.kisi({ coat: 'buz', hood: false, chef: 1, mustache: 'komur', apron: 1 }), 5.2, 4.9], [M.kisi({ coat: 'komur', hood: false, beard: 'kar', cap: 'komur2', trim: 'buz2' }), 3.5, 3.9], [M.kisi({ coat: 'buz2', hood: false, hair: 'kar', cap: 'mercan', trim: 'kar' }), 2.3, 5.2], [M.kedi(), 1.9, 7.5]].map(([m, x, z]) => { m.position.set(x, W.h(x, z), z); m.rotation.y = Math.atan2(-2.2 - x, 9 - z) * .55; W.scene.add(m); return m; });
      G.isinla(.55, 6.9, .1); W.ayaz.rotation.y = .05; bak(new T.Vector3(1.1, 4.2, 4), 26.5, .36, -.16); kamAni = true;
    });
    const yz = UI.yazi(['MUTLU YILLAR'].concat(S.ad ? [S.ad.toLocaleUpperCase('tr')] : [])); const muz = ['G4', 'C5', 'C5', 'D5', 'E5', 'C5', 'E5', 'D5', 'A4', 'D5', 'D5', 'E5', 'D5', 'C5'];
    for (let i = 0; i < 14; i++) { SES.nota(muz[i], .13); await UI.bekle(i % 4 === 3 ? 620 : 400); } await UI.bekle(3200, true);
    yz.dagit(); await UI.bekle(1900); yz.bitir(); G.poz = null;
    UI.anim(9000, q => { A.scale.set(1 + q * .07, 1 - q * .17, 1 + q * .07); if (Math.random() < .12) K.toz.at('kar', A.position.x + (Math.random() - .5) * 1.6, A.position.y + 1.6, A.position.z + 1, 1, { v: .3, vy: .1, l: .7, s: .07 }); });
    bak(new T.Vector3(.1, 1.2, 6), 11.5, .46, -.3);
    await UI.say([['not', tam ? 'Fındık on iki fenerin hepsini yakmıştı. Bu yüzden yeni yıl köyü hemen buldu.' : 'Yeni yıl karanlıkta köyü biraz aradı. Sonra büyük fenerin ışığını gördü ve köye geldi.'], ['findik', 'Ayaz, sen eriyorsun!'], ['ayaz', 'Evet, biraz eriyorum. Sıcak koru tuttuğum için her yıl böyle oluyor.'], ['findik', 'Eriyeceğini biliyor muydun?'], ['ayaz', 'Evet, biliyordum. Yine de koru senden ben istedim, çünkü köyün ışığa ihtiyacı vardı. Yardımın için teşekkür ederim.'], ['ayaz', 'Üzülme Fındık. Eriyen kar yok olmaz. Buluta karışır ve bir gün yeniden yağar.']]);
    // sabah
    await UI.perde(async () => {
      halk.forEach(m => W.scene.remove(m)); halk = null; W.ayaz.visible = false; G.sabah = true; U.uWarm.value = 0; const q = W.ayaz.position, y0 = z => W.h(q.x, q.z + z);
      yer = [['sapka', -.1, -.7, .3, 1.7], ['havuc', 1.0, .1, 1.9, 1.3], ['atki', -1.1, .35, 0, 1.35], ['komur', .1, 1.0, .5, 1.2]].map(([k, x, z, r, s]) => { const m = M.parca[k](); m.position.set(q.x + x, y0(z) + (k === 'atki' ? .22 : .02), q.z + z); m.rotation.y = r; m.scale.setScalar(s); W.scene.add(m); return m; });
      G.isinla(q.x + 2.2, q.z + 1.1, -1.9); bak(new T.Vector3(q.x + .5, .3, q.z + .4), 11, .62, -.3); kamAni = true; A.scale.setScalar(1);
    }, 900);
    await UI.bekle(900); await UI.kart('Sabah olduğunda Ayaz erimişti. Meydanda yalnızca şapkası, havucu, atkısı ve dört parça kömürü kalmıştı.', 5200);
    const topla = UI.kart('Fındık bütün parçaları topladı ve Ayaz’ı düşündü.', 3600); await UI.bekle(500);
    for (const m of yer) { K.toz.at('kar', m.position.x, m.position.y + .1, m.position.z, 8, { v: 1, vy: 1 }); m.visible = false; SES.nota('E5', .08); await UI.bekle(260); } await topla;
    G.sabah = false; await UI.kart('Biraz sonra kar yeniden yağmaya başladı.', 3200);
    const m = new T.Mesh(M.topak(3, 'buz'), K.M.std); m.castShadow = true; const q = W.ayaz.position, sag = [Math.cos(.3), Math.sin(.3)]; W.scene.add(m); yer.push(m); // ekranda soldan sağa
    G.isinla(q.x - 1.5, q.z + .2, Math.atan2(sag[0], sag[1])); const kt = UI.kart('Fındık yere eğildi, eline biraz kar aldı ve yeni bir kardan adam yapmaya başladı.', 5800); let yolu = 0;
    p.film = sag; await UI.anim(5200, () => { G.iter = true; const x = p.x + sag[0] * .7, z = p.z + sag[1] * .7; yolu += Math.hypot(x - m.position.x, z - m.position.z) < 1 ? Math.hypot(x - m.position.x, z - m.position.z) : 0; m.position.set(x, W.h(x, z) + .33, z); m.rotation.set(0, -.3, 0); m.rotateZ(-yolu / .37); if (Math.random() < .2) W.izBirak(x, z, .4, .3, p.ry); });
    p.film = null; G.iter = false; await kt;
    S.son = 1; S.saat = S.yer = null; G.mod = 'bitti'; G.kaydet(); bitis(tam);
  }
  function bitis(tam) {
    $('son-fener').textContent = (S.kendi || 0) + '/12'; const dk = Math.max(1, Math.round(S.sure / 60)); $('son-sure').textContent = dk + ' dakika';
    $('bitis').hidden = false; pano(); UI.sprite($('b-ayaz'), 'ayaz', 4); UI.sprite($('b-findik'), 'findik', 4); UI.karla($('b-kutu'), 26); $('b-gez').focus({ preventScroll: true });
  }

  /* ================= HUD ================= */
  function hud() {
    const v = PARCA.filter(k => S.verilen[k]).length; $('saat').textContent = S.saat || (S.son ? YIL.saat() || B2.saat() : S.verilen.kor ? '23:59' : S.parca.kor ? '23:58' : '23:' + String((S.bas ? 10 : 0) + v * 10).padStart(2, '0'));
    [...PARCA, 'kor'].forEach(k => { UI.icon($('p-' + k).firstElementChild, k, !!S.parca[k]); $('p-' + k).classList.toggle('verildi', !!S.verilen[k]); $('p-' + k).setAttribute('aria-label', PAD[k] + (S.verilen[k] ? ': Ayaz’da' : S.parca[k] ? ': sende' : ': aranıyor')); });
    $('p-kor').hidden = !dort() && !S.parca.kor; $('parcalar').hidden = !S.bas; $('fsay').textContent = S.isiklar + '/12'; $('fkutu').hidden = !S.fener || !!S.son; $('isi').hidden = !!S.son; B2.hud(); YIL.hud();
    let g = ''; const o = G.odaAd;
    if (!S.fener) g = 'Masadaki feneri al'; else if (S.son) { g = YIL.gorev(o) || B2.gorev(o); if (!S.b2.basla) $('parcalar').hidden = true; } else if (o && o !== 'fin') g = S.parca[Object.keys(EVI).find(k => EVI[k] === o)] ? 'Kapıdan çık' : { saat: 'Saatlere şarkılarını hatırlat', firin: 'Üç kütüğü ocağın önündeki taşlara it', bos: 'Beş mumu birden yak', kedi: 'Sessiz tahtalardan sepete ulaş', buz: 'Işığı aynalarla buza düşür' }[o];
    else if (!S.tanis) g = o ? 'Dışarı çık, meydana yürü' : 'Meydandaki kardan adama yürü'; else if (!S.bas) g = top && top.s === 4 ? 'Topu gövdenin yanına götür' : 'Kar topunu yuvarlayıp büyüt';
    else if (S.parca.kor) g = 'Koru Ayaz’a götür'; else if (dort()) g = 'Gölü geç, tepedeki buz eve git'; else { const kalan = PARCA.filter(k => !S.parca[k]).map(k => W.EV[EVI[k]].ad.toLocaleLowerCase('tr')).join(', '); g = !elde().length ? 'Evleri gez: ' + kalan : kalan ? 'Ayaz’a götür ya da gez: ' + kalan : 'Bulduklarını Ayaz’a götür'; }
    const is_ = S.fener && G.oda && !G.oda.acik && G.oda.gorev && G.oda.gorev(); if (is_) g = is_; // odanın o anki işi
    $('gorev').textContent = g; $('d-gorev').hidden = !(G.oda && G.oda.anlat && G.oda.anlat()); UI.ayaz = S.verilen; D.body.classList.toggle('acemi', !S.tanis);
  }
  G.hud = hud;

  /* ================= Girdi ================= */
  const tus = {}, YON = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  let jo = null, fare = null, donus = null, yakin = null, sonIs = null, aci = 0, zum = 1, gez = null, cek = null, yerB = 'koy'; // gez: haritayı çekince kameranın baktığı yer, cek: çeken parmakların ya da farenin son yeri
  function eylem() {
    SES.start(); if (UI.konusuyor) return UI.ileri(); if (UI.atla()) return; if (G.kilitli() || !yakin) return;
    const y = yakin, an = performance.now(); if (y === sonIs && an - UI.kapandi < 800) { UI.kapandi = an; return; } // konuşmayı geçerken aynı konuşma yeniden açılmasın
    sonIs = y.serbest ? null : y; if (y.serbest) { Promise.resolve(y.yap()).catch(hata); return; } mesgul = true; yuzDon(y); Promise.resolve().then(() => { mesgul = false; const r = y.yap(); return r; }).catch(hata);
  }
  const hata = e => { console.error(e); kl = false; mesgul = false; };
  const yuzDon = y => { p.ry = Math.atan2(y.x - p.x, y.z - p.z); };
  const dugmede = e => !!(e.target.closest && e.target.closest('.dugme,#menu'));
  /* Öbür parmak yürürken de dokunuş sayılsın: çoklu dokunmada tarayıcı click üretmez */
  function dok(id, f) {
    const el = $(id); el.addEventListener('touchend', e => { const q = e.changedTouches[0], r = el.getBoundingClientRect(); e.preventDefault(); if (q.clientX >= r.left && q.clientX <= r.right && q.clientY >= r.top && q.clientY <= r.bottom) f(); });
    el.addEventListener('click', e => { f(); if (e.detail) el.blur(); });
  }
  /* Kayıt silen düğme iki kez basılınca çalışır */
  function eminSor(b, f, soru) {
    const ad = b.textContent; let z = 0; const geri = () => { clearTimeout(z); z = 0; b.textContent = ad; };
    b.addEventListener('click', () => { if (z) { geri(); f(); } else { b.textContent = soru || 'Emin misin? Kayıt silinir'; z = setTimeout(geri, 4000); } }); return geri;
  }
  let basGeri = () => {};
  const pano = () => { $('ust').inert = $('is').inert = !$('mola').hidden || !$('bitis').hidden || !$('kapali').hidden; };
  function girdiler() {
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') return; const c = e.code;
      if (G.mod === 'baslik' || !$('bitis').hidden) return;
      if (!$('kapali').hidden) return; if (c === 'Escape' && !$('menu').hidden) return menuKapat(); if (c === 'Escape' || c === 'KeyP') { duraklat(!durak); e.preventDefault(); return; } if (durak) return;
      if (YON[c]) { tus[c] = 1; e.preventDefault(); }
      if (dugmede(e) && (c === 'Space' || c === 'Enter')) return;
      if (c === 'Space' || c === 'Enter' || c === 'KeyE') { e.preventDefault(); if (!e.repeat) eylem(); }
      if (c === 'KeyM') sesDegis(); if (c === 'KeyF' && !e.repeat) B2.kizakBin(); if (c === 'KeyG' && !e.repeat) gorevHatirla().catch(hata); if (c === 'KeyQ' && !e.repeat && kus < .5) aci = aci > .5 ? 0 : 1.04;
      if (c === 'KeyH' && !e.repeat && !evde()) { zum = zum > 1.8 ? 1 : 99; gez = null; } // kamera() en uzağa kırpar
    });
    addEventListener('keyup', e => { delete tus[e.code]; if (e.code === 'Space' && e.target.tagName === 'BUTTON' && !dugmede(e) && G.mod === 'oyun' && !durak) e.preventDefault(); });
    addEventListener('blur', () => { for (const k in tus) delete tus[k]; jo = fare = kis = cek = null; par.clear(); cubuk(); });
    const cv = $('sahne'), par = new Map(); let kis = null; // par: tuvaldeki parmaklar, kis: iki parmakla yakınlaşma ve haritayı çekme
    const ara = () => { const [a, b] = [...par.values()]; return Math.max(24, Math.hypot(a.x - b.x, a.y - b.y)); }, orta = () => { const [a, b] = [...par.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    const kisBas = () => { kis = { l: ara(), z: Math.min(zum, ustZum()), on: false, o: orta(), kay: false }; cek = null; };
    cv.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); }); // orta tuş sayfayı kaydırmasın
    addEventListener('contextmenu', e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); }); // bütün sayfada: Windows bu olayı tuş bırakılınca, açılan kendi menümüzün üstüne gönderir
    let sag = null; // sağ tuşun basıldığı yer
    cv.addEventListener('pointerdown', e => {
      const acikti = !$('menu').hidden; menuKapat(); if (acikti && e.button !== 2) return; sag = e.pointerType === 'mouse' && e.button === 2 ? { x: e.clientX, y: e.clientY, t: performance.now() } : null;
      SES.start(); if (UI.konusuyor) { UI.ileri(); return; } if (UI.atla()) return; if (G.mod !== 'oyun') return;
      if (e.pointerType === 'mouse') { if (e.button === 1 || (!e.button && e.shiftKey) || (e.button === 2 && kus >= .5)) { cek = { x: e.clientX, y: e.clientY }; cv.classList.add('cekiliyor'); } else if (e.button === 2) donus = { x: e.clientX, a: aci }; else fare = { x: e.clientX, y: e.clientY }; }
      else { if (!G.dokundu) { G.dokundu = 1; D.body.classList.add('dokunmatik'); } if (e.isPrimary) par.clear(); if (jo && Math.hypot(jo.dx, jo.dy) > .16 && performance.now() - jo.t > 220) return; par.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (par.size === 2 && !evde()) { kisBas(); jo = null; cubuk(); } else if (!jo && par.size === 1) { jo = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now() }; cubuk(); } }
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* sentetik olaylarda olmayabilir */ }
    });
    cv.addEventListener('pointermove', e => {
      if (donus) aci = clamp(donus.a - (e.clientX - donus.x) * .005, -.1, 1.14); if (fare) { fare.x = e.clientX; fare.y = e.clientY; }
      if (par.has(e.pointerId)) { par.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (kis && par.size === 2) iki(); }
      else if (cek) { haritaCek(cek, { x: e.clientX, y: e.clientY }); cek.x = e.clientX; cek.y = e.clientY; }
      if (jo && jo.id === e.pointerId) { let a = e.clientX - jo.x, b = e.clientY - jo.y; const l = Math.hypot(a, b), m = 52; if (l > m) { a *= m / l; b *= m / l; } jo.dx = a / m; jo.dy = b / m; cubuk(); }
    });
    function iki() { // parmakların arası açılıp kapanınca yakınlaşır, ikisi birlikte kayınca harita gelir
      const l = ara(), o = orta(), f = Math.abs(l - kis.l), k = Math.hypot(o.x - kis.o.x, o.y - kis.o.y);
      if (!kis.on && f > (kis.kay ? 40 : 18)) { kis.on = true; if (kis.kay) { kis.l = l; kis.z = zum; } }
      if (!kis.kay && k > 12 && k > f * .8) { kis.kay = true; cek = o; } // tek parmağı oynayan kıstırmada orta nokta aralığın yarısı kadar kayar, o haritayı çekmez
      if (kis.on) zumla(kis.z * Math.pow(kis.l / l, 1.7)); if (kis.kay) { haritaCek(cek, o); cek = o; }
    }
    const bit = e => { fare = donus = null; cv.classList.remove('cekiliyor'); par.delete(e.pointerId); if (par.size === 2 && kis) kisBas(); else if (par.size < 2) kis = cek = null; if (jo && jo.id === e.pointerId) { jo = null; cubuk(); } }; cv.addEventListener('pointerup', e => { bit(e); if (sag && e.button === 2 && Math.hypot(e.clientX - sag.x, e.clientY - sag.y) < 6 && performance.now() - sag.t < 500) menuAc(e.clientX, e.clientY); sag = null; }); cv.addEventListener('pointercancel', bit);
    // tekerlek: bir tık ~%17, dokunmatik yüzeyde parmak hızıyla orantılı
    addEventListener('wheel', e => { const oy = G.mod === 'oyun' && !durak; if (oy || e.target === cv) e.preventDefault(); if (!oy || evde()) return; const m = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1; zumla(zum * Math.exp(clamp(e.deltaY * m * (e.ctrlKey ? 6 : 1), -160, 160) * .0016)); }, { passive: false });
    dok('is', eylem); dok('d-kizak', () => B2.kizakBin()); dok('d-don', () => { gez = null; }); dok('kutu', () => { SES.start(); UI.ileri(); });
    $('kart').addEventListener('click', () => UI.atla());
    dok('d-dur', () => duraklat(!durak)); dok('d-ev', () => { SES.start(); eveGit().catch(hata); }); $('n-ev').addEventListener('click', () => eveGit().catch(hata)); $('n-mola').addEventListener('click', () => { menuKapat(); duraklat(true); }); $('m-ev').addEventListener('click', () => { duraklat(false); eveGit().catch(hata); }); dok('d-gorev', () => { SES.start(); gorevHatirla().catch(hata); }); dok('d-ses', () => { SES.start(); sesDegis(); });
    $('m-devam').addEventListener('click', () => duraklat(false)); basGeri = eminSor($('m-bas'), bastan); $('b-bas').addEventListener('click', bastan);
    $('b-gez').addEventListener('click', () => { $('bitis').hidden = true; pano(); D.body.classList.remove('film'); UI.perde(() => { durumUygula(); G.isinla(2.4, 10, Math.PI); bak(null); kamAni = true; }).then(() => { G.mod = 'oyun'; kl = false; G.isi = 1; hud(); G.kaydet(); return B2.giris(); }).catch(hata); });
    addEventListener('pagehide', () => { G.kaydet(); if (G.mod === 'oyun' || G.mod === 'bitti') BU.gonder(S, true); });
    addEventListener('visibilitychange', () => { SES.susp(D.hidden || !$('kapali').hidden); if (D.hidden) G.kaydet(); else if (G.mod === 'oyun') { BU.unut(); BU.gonder(S).then(bulutHal); } if (D.hidden && G.mod === 'oyun' && !UI.konusuyor && !kl) duraklat(true); });
  }
  function zumla(z) {
    zum = clamp(z, .7, ustZum()); const dk = D.body.classList.contains('dokunmatik'); if ((dk ? zum > 1.9 : kus >= .5) && !S.ipucu.cek && G.mod === 'oyun' && S.tanis) { S.ipucu.cek = 1; UI.bildir(dk ? 'İki parmağını birlikte kaydırırsan haritayı hareket ettirebilirsin.' : 'Haritayı farenin sağ tuşuyla tutup kaydırabilirsin.', 5200); }
  }
  /* Haritayı çekme: tutulan yer parmağın altında kalır. Fındık olduğu yerde bekler, yürüyünce kamera ona döner. */
  const yerde = q => { // ekrandaki noktanın altındaki zemin
    v3.set(q.x / innerWidth * 2 - 1, 1 - q.y / innerHeight * 2, .5).unproject(cam).sub(cam.position); const k = (kam.h.y - cam.position.y) / Math.min(-.05, v3.y); return [cam.position.x + v3.x * k, cam.position.z + v3.z * k];
  };
  function haritaCek(a, b) {
    if (G.mod !== 'oyun' || evde() || kf || G.kovala || kl || durak || UI.konusuyor || UI.gecis) return;
    const u = yerde(a), w = yerde(b), s = G.oda ? G.oda.sinir : S.son ? W.DIS : W.SINIR; if (!gez) gez = { x: kam.h.x, z: kam.h.z };
    kam.h.x = gez.x = clamp(gez.x + u[0] - w[0], s.x0, s.x1); kam.h.z = gez.z = clamp(gez.z + u[1] - w[1], s.z0, s.z1); kamYaz();
  }
  function cubuk() { const c = $('cubuk'); c.hidden = !jo; if (jo) { c.style.left = jo.x + 'px'; c.style.top = jo.y + 'px'; c.firstElementChild.style.transform = `translate(${jo.dx * 38}px,${jo.dy * 38}px)`; } }
  function sesDegis() { SES.set(!SES.on); $('d-ses').setAttribute('aria-pressed', String(!SES.on)); $('d-ses').classList.toggle('kapali', !SES.on); $('d-ses').setAttribute('aria-label', SES.on ? 'Sesi kapat' : 'Sesi aç'); try { localStorage.setItem(KAYIT + '-ses', SES.on ? '1' : '0'); } catch (e) { /* önemsiz */ } }
  const biraktigi = k => (k ? [...(k.ust || []), k.no].slice(-8) : []); // baştan başlayınca bunların üstüne yazılabilir
  function duraklat(a) { if (G.mod !== 'oyun' || UI.gecis || !$('kapali').hidden) return; menuKapat(); $('m-ev').hidden = !eveOlur(); durak = UI.durak = a; $('mola').hidden = !a; pano(); basGeri(); for (const k in tus) delete tus[k]; jo = fare = cek = null; cubuk(); if (a) { $('m-kayit').textContent = S.ad && BU.acik() ? 'Oyun “' + S.ad + '” ismiyle kendiliğinden kaydedilir. Başka cihazda bu ismi yazman yeter.' : !BU.acik() ? 'Oyun kendiliğinden kaydedilir, bu cihazda kaldığın yerden sürer.' : 'Oyun kendiliğinden kaydedilir. Açılışta ismini yazarsan başka cihazda da kaldığın yerden sürer.'; G.kaydet(); YIL.harita() || (S.son ? B2.harita() : harita()); B2.mola(); YIL.mola(); $('m-devam').focus({ preventScroll: true }); } }
  function bastan() {
    UI.sifirla(); $('bitis').hidden = $('mola').hidden = $('kapali').hidden = true; menuKapat(); pano(); basGeri(); durak = mesgul = false; G.poz = p.hedef = p.film = null; oy.surer = false; G.esne = 0; if (esneM) esneM.visible = false; if (ucan) { W.scene.remove(ucan); ucan = null; }
    B2.sifirla(); YIL.sifirla(); const eski = S; S = G.S = yeniS(); S.ad = eski.ad; S.ust = biraktigi(eski); odaMap = {}; // eski kayıt, yeni oyun ilk kez kaydedene dek durur
    G.sabah = false; D.body.classList.remove('film'); basla(true);
  }

  /* Molada küçük piksel harita */
  function harita() {
    const cv = $('harita'), n = 3, w = 66, h = 82, dpr = Math.min(3, devicePixelRatio || 1); cv.width = w * n * dpr; cv.height = h * n * dpr; const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const P = (x, z, a, b, c) => { g.fillStyle = c; g.fillRect(Math.round(x + 33 - a / 2) * n, Math.round(z + 44 - b / 2) * n, a * n, b * n); };
    g.fillStyle = '#fff'; g.fillRect(0, 0, 999, 999);
    for (let x = -12; x < 12; x++) for (let z = -8; z < 8; z++) if (W.buzda(x, z + W.GOL.z)) P(x, z + W.GOL.z, 1, 1, '#dbe7f3');
    W.YOL.forEach(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < l; i += 2) P(a[0] + (b[0] - a[0]) * i / l, a[1] + (b[1] - a[1]) * i / l, 1, 1, '#d5dbe0'); });
    W.fener.forEach(f => P(f.x, f.z, 1, 2, f.lit ? '#f0b9a6' : '#b9b9b1'));
    for (const k in W.ev) { const e = W.ev[k]; P(e.x, e.z - 2, 3, 2, '#c3d9ee'); P(e.x, e.z, 5, 3, '#c3d9ee'); P(e.x, e.z + .6, 1, 2, e.lit ? '#f0b9a6' : '#4e4e48'); }
    P(W.KULE.x, W.KULE.z, 1, 4, '#4e4e48'); P(W.AYAZ.x + 1, W.AYAZ.z, 3, 3, '#9dbcd9'); if (S.bas) P(W.AYAZ.x + 1, W.AYAZ.z - 2, 2, 2, '#9dbcd9');
    const e = G.odaAd ? W.ev[G.odaAd].kapi : p; P(e.x, e.z, 5, 5, '#4e4e48'); P(e.x, e.z, 3, 3, '#cc6c58');
  }

  /* ================= Kamera ================= */
  const kam = { h: new T.Vector3(), d: 17, az: -.52, eg: .70 }; let kamAni = true, odaMesafe = 0, kf = null;
  function bak(v, d, eg, az) { gez = null; kf = v ? { v: v.clone(), d, eg, az } : null; }
  function odaFit(o) { // oda ekrana tam sığsın
    const c = new T.Vector3(), q = new T.Vector3(), eg = .62, az = -.34, ust_ = cam.aspect > 1.2 ? .93 : .72; c.set(o.w / 2, .55, o.d / 2);
    for (let d = 11; d < 80; d += .5) {
      cam.position.set(c.x + Math.sin(az) * Math.cos(eg) * d, c.y + Math.sin(eg) * d, c.z + Math.cos(az) * Math.cos(eg) * d); cam.lookAt(c); cam.updateMatrixWorld(); let ok_ = true;
      for (const x of [-.3, o.w + .3]) for (const z of [-.3, o.d + .7]) for (const y of [-.4, o.h]) { if (y > 1 && x < 0 && z > 1) continue; q.set(x, y, z).project(cam); if (Math.abs(q.x) > .95 || q.y > ust_ || q.y < -.9) ok_ = false; }
      if (ok_) return d;
    } return 80;
  }
  /* Kuş bakışı: bütün evler ve adları ekrana sığana dek uzaklaş. Kuzey yukarıda durur. */
  const taban = () => cam.aspect < .85 ? 31 : 22, UST_EG = 1.12; let ust = null, kus = 0, ustB = 'koy';
  function ustFit() {
    const w = innerWidth, h = innerHeight, q = new T.Vector3(), kisa = h < 520, T0 = kisa ? 44 : 84, B0 = h - (kisa ? 34 : 104), X0 = w < 700 ? 44 : 90, L = G.oda ? G.oda.yerler : B2.yerleri(ustB), ox = L.map(e => e.x), oz = L.map(e => e.z), c = new T.Vector3(ustB === 'koy' ? 0 : (Math.min(...ox) + Math.max(...ox)) / 2, 1, (Math.min(...oz) + Math.max(...oz)) / 2); let d = 60;
    for (; d < 420; d += 4) {
      let a, b, x; for (let i = 0; i < 3; i++) {
        cam.position.set(c.x, c.y + Math.sin(UST_EG) * d, c.z + Math.cos(UST_EG) * d); cam.lookAt(c); cam.updateMatrixWorld(); a = 1e9; b = -1e9; x = 1e9;
        for (const e of L) { for (const [y, z] of [[e.top || 4, e.z], [0, e.z + 2.4]]) { q.set(e.x, e.y + y, z).project(cam); const px = (q.x * .5 + .5) * w, py = (.5 - q.y * .5) * h; a = Math.min(a, py); b = Math.max(b, py); x = Math.min(x, px, w - px); } }
        c.z += ((a + b) / 2 - (T0 + B0) / 2) * (2 * Math.tan(.2094) * d / h) / Math.sin(UST_EG);
      }
      if (b - a <= B0 - T0 && x >= X0) break;
    }
    return { d, x: c.x, z: c.z };
  }
  const ustZum = () => (ust || (ust = ustFit(), kamYaz(), ust)).d / taban();
  function kamYaz() { cam.position.set(kam.h.x + Math.sin(kam.az) * Math.cos(kam.eg) * kam.d, kam.h.y + Math.sin(kam.eg) * kam.d, kam.h.z + Math.cos(kam.az) * Math.cos(kam.eg) * kam.d); cam.lookAt(kam.h); cam.updateMatrixWorld(); }
  function kamera(dt) {
    let hx, hy, hz, d, eg, az; const dik = cam.aspect < .85;
    const ko = !kf && !evde() && G.kovala; if (kf || ko || evde() || G.mod !== 'oyun' || UI.konusuyor) gez = null; // yarış kamerası: kızağın arkasından
    if (ko) { hx = ko.x; hy = ko.y; hz = ko.z; d = ko.d * (dik ? 1.3 : 1); eg = ko.eg; az = kam.az + Math.atan2(Math.sin(ko.az - kam.az), Math.cos(ko.az - kam.az)); }
    else if (kf) { hx = kf.v.x; hy = kf.v.y + 1; hz = kf.v.z; d = kf.d * 1.26 * (dik ? 1.35 : 1); eg = kf.eg || .56; az = kf.az === undefined ? -.52 : kf.az; }
    else if (evde()) { const o = G.oda; if (!odaMesafe) { odaMesafe = odaFit(o); kamAni = true; } hx = o.w / 2 + (p.x - o.w / 2) * .1; hz = o.d / 2 + (p.z - o.d / 2) * .1; hy = .55; d = odaMesafe * (UI.konusuyor ? .97 : 1); eg = .62; az = -.34; }
    else {
      if (Math.abs(kam.az) > 3.2) kam.az -= Math.PI * 2 * Math.sign(kam.az);
      const bl = G.oda ? G.odaAd : S.son ? W.bolge(p.x, p.z) : 'koy'; if (bl !== ustB) { ustB = bl; ust = null; } const zm = ustZum(); zum = Math.min(zum, zm); const z = UI.konusuyor ? Math.min(zum, 1.35) : zum; // konuşurken yüzler görünsün
      const u = clamp(Math.log(z / 1.35) / Math.log(zm / 1.35), 0, 1); kus = u * u * (3 - 2 * u); const m = (a, b) => a + (b - a) * kus;
      hx = m(p.x + p.vx * .35, ust.x); hy = m(p.y + 1.1, G.oda ? G.oda.uy || 1 : 1); hz = m(p.z + p.vz * .35 - .6, ust.z); d = taban() * z; eg = m(.70, UST_EG); az = m(-.52 + aci, 0); yerB = bl;
      if (gez) { hx = gez.x; hz = gez.z; hy = m(zeminY(hx, hz) + 1.1, G.oda ? G.oda.uy || 1 : 1); if (S.son && !G.oda) yerB = W.bolge(hx, hz); }
      else if (kus > 0) { const yh = Math.tan(.2094) * d * .85, sn = Math.min(yh * cam.aspect * .88, 40), dn = yh * .8 / Math.sin(eg), c = Math.cos(az), s = Math.sin(az), a = hx - p.x, b = hz - p.z, yan = clamp(a * c - b * s, -sn, sn), der = clamp(a * s + b * c, -dn * (.74 + .26 * kus), dn); hx = p.x + yan * c + der * s; hz = p.z - yan * s + der * c; } // Fındık hep ekranda, alttaki düğmenin üstünde
    }
    if (kf || ko || evde() || G.mod === 'baslik') kus = 0;
    if (G.mod === 'baslik') { const b = baslikKam; hx = b[0] + (dik ? .85 : 0); hy = b[1]; hz = b[2] + (dik ? .4 : 0); d = b[3] * (dik ? 1.4 : 1); eg = b[4]; az = b[5] + Math.sin(t * .12) * (K.az ? 0 : .05); }
    if (UI.konusuyor && !evde()) hy -= d * .055;
    if (G.binili && !kf && !ko && !evde()) d *= 1.18;
    const a = kamAni || (kf && K.az) ? 1 : 1 - Math.exp(-dt * (kf ? kf.hiz || 2.1 : ko ? 4 : 5)); kamAni = false;
    kam.h.x += (hx - kam.h.x) * a; kam.h.y += (hy - kam.h.y) * a; kam.h.z += (hz - kam.h.z) * a; kam.d += (d - kam.d) * a; kam.eg += (eg - kam.eg) * a; kam.az += (az - kam.az) * a;
    kamYaz();
    // gölge ışığı hedefi izler, piksel adımına yuvarlanır ki kenarlar titremesin
    const L = U.uL.value, c = evde() ? 7.5 : kam.d > 58 ? 52 : kam.d > 31 ? 26 : 15, q = gun.shadow.camera; if (q.right !== c) { q.left = q.bottom = -c; q.right = q.top = c; q.far = c > 30 ? 136 : 70; q.updateProjectionMatrix(); }
    const st = c * 2 / 2048 * 8; gun.target.position.set(Math.round(kam.h.x / st) * st, Math.round(kam.h.y / st) * st, Math.round(kam.h.z / st) * st); gun.position.copy(gun.target.position).addScaledVector(L, c > 30 ? 66 : 34); gun.target.updateMatrixWorld();
  }
  const baslikKam = [.9, 4.1, 6.6, 24, .17, -.42];
  function baslikSahnesi() { // açılış: Ayaz tamam, Fındık yanında; videodaki ikili gibi
    const A = W.ayaz.userData.parts; ['bas', ...PARCA].forEach(k => { A[k].visible = true; }); A.kor.visible = false; W.ayaz.scale.setScalar(1); G.isinla(W.AYAZ.x + 1.75, W.AYAZ.z + .5, -.25); fenerM.visible = true; kamAni = true;
    [W.fener[1].m, W.fener[4].m, W.tabela[0]].forEach(m => { m.visible = false; }); // önü kapatmasınlar
  }

  /* ================= Oyuncu ================= */
  const v3 = new T.Vector3(); let adimY = 0, adimS = 1;
  function oku() { // girdiyi dünya yönüne çevir
    let x = 0, y = 0; for (const k in tus) if (YON[k]) { x += YON[k][0]; y += YON[k][1]; }
    if (jo) { x = jo.dx; y = jo.dy; if (Math.hypot(x, y) < .16) x = y = 0; }
    else if (fare && !x && !y) { v3.set(p.x, p.y + .5, p.z).project(cam); const a = fare.x - (v3.x * .5 + .5) * innerWidth, b = fare.y - (.5 - v3.y * .5) * innerHeight, l = Math.hypot(a, b); const o = Math.min(1, taban() * 1.35 / kam.d); if (l > Math.max(3, 16 * o)) { const m = Math.min(1, l / (90 * o)); x = a / l * m; y = b / l * m * 1.25; } }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } if (evde() && !fare) return [x, y];
    const c = Math.cos(kam.az), s = Math.sin(kam.az); return [x * c + y * s, -x * s + y * c];
  }
  /* Ekrana göre ham sağ-sol: yarışta dümen olur */
  G.dumen = () => { let x = 0; for (const k in tus) if (YON[k]) x += YON[k][0]; if (jo) x = Math.abs(jo.dx) < .1 ? 0 : jo.dx; else if (fare && !x) x = clamp((fare.x / innerWidth - .5) * 3, -1, 1); return clamp(x, -1, 1); };
  G.yon = () => G.kilitli() ? [0, 0] : oku(); // sürülen araçlar için: yürür gibi dört yön
  const zeminY = (x, z) => G.oda ? G.oda.y(x, z) : W.buzda(x, z) ? 0 : W.h(x, z);
  function oyuncu(dt) {
    if (G.surucu) { G.surucu(dt); adam.position.set(p.x, p.y, p.z); adam.rotation.y = p.ry; adam.rotation.z = -(p.yat || 0); M.poz(adam, t, 0, { otur: !G.asili, up: G.asili || G.poz === 'up' }); fenerM.visible = false; return; } adam.rotation.z = 0;
    let [gx, gz] = G.kilitli() ? [0, 0] : oku(); const ev = evde(), ac = G.oda && !ev ? G.oda : null, o = ev ? G.oda : null, bin = G.binili && !o; // ev: oda, ac: açık bölüm haritası
    if (p.film) { gx = p.film[0] * .34; gz = p.film[1] * .34; } if (p.hedef) { const a = p.hedef[0] - p.x, b = p.hedef[1] - p.z, l = Math.hypot(a, b); if (l > .15) { gx = a / l * .7; gz = b / l * .7; } }
    if (gez && !cek && Math.hypot(gx, gz) > .1) gez = null; // yürümeye başlayınca harita yerine Fındık'a bakılır
    G.girdi.x = gx; G.girdi.z = gz; const buz = !o && (ac ? !!ac.buz && ac.buz(p.x, p.z) : W.buzda(p.x, p.z)), ruz = o || ac ? 0 : G.ruzgar, us = !o && G.isi < .25;
    const V = bin ? 9.4 : (o ? 3.2 * (o.hiz || 1) : 3.7 * (ac && ac.hiz || 1)) * (us ? .72 : 1) * (G.iter ? .8 : 1), ax = gx * V + (o || G.kilitli() ? 0 : -ruz * .55), az = gz * V, f = 1 - Math.exp(-dt * (bin ? 1.7 : buz ? 1.25 : 13));
    const dur = Math.hypot(gx, gz) < .05; p.vx += ((dur && !buz ? 0 : ax) - p.vx) * f; p.vz += ((dur && !buz ? 0 : az) - p.vz) * f;
    if (bin) { const e = .6; p.vx -= (zeminY(p.x + e, p.z) - zeminY(p.x - e, p.z)) / (2 * e) * 7 * dt; p.vz -= (zeminY(p.x, p.z + e) - zeminY(p.x, p.z - e)) / (2 * e) * 7 * dt; } // yokuş aşağı kızak hızlanır
    const ex = p.x, ez = p.z; p.x += p.vx * dt; p.z += p.vz * dt;
    if (ac) ac.sinirla(p, ex, ez, dt);
    else if (o && o.kay) o.kay(dt, gx, gz);
    else if (o) {
      const kap = Math.abs(p.x - o.kapi) < .62; p.x = clamp(p.x, .3, o.w - .3); p.z = clamp(p.z, .3, kap ? o.d + .75 : o.d - .28); if (p.z > o.d - .2) p.x = clamp(p.x, o.kapi - .6, o.kapi + .6);
      K.cozum(p, .29, o.engel); if (p.z > o.d + .3 && !G.kilitli()) { if (!S.fener) { p.z = o.d + .1; p.vz = -1; if (!p.uy || p.uy < t) { p.uy = t + 4; UI.bildir('Dışarısı karanlık. Önce masadaki feneri alman gerekiyor.'); } } else cik().catch(hata); }
    } else if (G.mod !== 'film') {
      const s = S.son ? W.DIS : W.SINIR, bx = p.x, bz = p.z; p.x = clamp(p.x, s.x0, s.x1); p.z = clamp(p.z, s.z0, s.z1); if ((bx !== p.x || bz !== p.z) && (!p.uy || p.uy < t)) { p.uy = t + 6; UI.bildir(S.son ? 'Haritanın sonuna geldin. Buradan ileri gidemezsin.' : 'İlerideki kar çok derin. Köy arkanda kaldı.'); }
      if (K.cozum(p, bin ? .45 : .3, W.engel) && bin) { const q = 1 / Math.max(dt, .001); if (Math.hypot(p.vx, p.vz) > 5 && Math.hypot(p.x - ex, p.z - ez) * q < 2.5) { SES.pof(); K.toz.at('kar', p.x, p.y + .4, p.z, 14, { v: 2.4, vy: 1.6 }); } p.vx = (p.x - ex) * q * .8; p.vz = (p.z - ez) * q * .8; } B2.sinirla(p);
    }
    p.y = o ? 0 : (ac ? ac.y(p.x, p.z) - (buz ? 0 : .03) : buz ? 0 : W.h(p.x, p.z) - .03) + (bin ? .34 : 0); const hx = p.x - ex, hz = p.z - ez, hiz = Math.hypot(hx, hz) / Math.max(dt, .001); p.hiz += (Math.min(hiz, 5) - p.hiz) * Math.min(1, dt * 14);
    if (Math.hypot(gx, gz) > .1) { let a = Math.atan2(gx, gz) - p.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); p.ry += a * Math.min(1, dt * (bin ? 6 : 13)); }
    adam.position.set(p.x, p.y, p.z); adam.rotation.y = p.ry; const it = (o && o.itiyor && o.itiyor()) || G.iter;
    M.poz(adam, t, buz && dur ? 0 : p.hiz, { hold: fenerM.visible && !bin, push: it, cold: us, up: G.poz === 'up', otur: bin || G.poz === 'otur', at: G.atis, esne: G.esne }); fenerM.visible = !!(S.fener || G.mod === 'baslik') && !it && !bin && (ac ? !!ac.fener : !(S.b2.basla && !S.b2.gece)) && G.poz !== 'up' && G.poz !== 'yat'; fenerM.rotation.x = Math.sin(t * 11) * .16 * Math.min(1, p.hiz / 3);
    // ayak izi
    if (!dur || !buz) adimY += Math.hypot(hx, hz);
    if (bin) { if (adimY > .34) { adimY = 0; const c = Math.cos(p.ry) * .42, q = -Math.sin(p.ry) * .42; for (const i of [-1, 1]) W.izBirak(p.x + c * i, p.z + q * i, .1, .5, p.ry, buz); if (p.hiz > 3 && !buz) K.toz.at('kar', p.x - p.vx * .1, p.y - .2, p.z - p.vz * .1, 2, { v: 1.2, vy: 1.1, l: .4, s: .06 }); if (Math.random() < .3) SES.kay(p.hiz); } }
    else if (adimY > .42) { adimY = 0; adimS = -adimS; const sx = Math.cos(p.ry) * .13 * adimS, sz = -Math.sin(p.ry) * .13 * adimS; SES.adim(o ? 1 : 0); if (!o) { W.izBirak(p.x + sx, p.z + sz, buz ? .07 : .15, buz ? .5 : .25, p.ry, buz); if (!buz) K.toz.at('kar', p.x + sx, p.y + .06, p.z + sz, 3, { v: .9, vy: .9, l: .34, s: .05 }); } }
  }

  /* ================= Isı ve rüzgâr ================= */
  function hava(dt) {
    const v = PARCA.filter(k => S.verilen[k]).length, durgun = G.sabah || S.son; firtina -= dt; if (firtina < -6.5) firtina = 15 + Math.random() * 9;
    const hed = G.oda || G.mod === 'baslik' ? G.oda && G.oda.ruzgar || .06 : durgun ? .05 : (.14 + v * .04) + (firtina < 0 ? .75 * Math.sin(clamp(-firtina / 6.5, 0, 1) * Math.PI) : 0); G.ruzgar += (hed - G.ruzgar) * Math.min(1, dt * 1.6);
    if (G.mod !== 'oyun' || durak) return; let x = 0;
    if (G.oda) x = .5; else if (S.son) x = .3; else if (!UI.konusuyor && !kl) {
      let y = W.fener.some(f => f.lit && Math.hypot(f.x - p.x, f.z - p.z) < 3.1) || (W.kuleLit && Math.hypot(W.KULE.x - p.x, W.KULE.z - p.z) < 7); for (const k in W.ev) { const e = W.ev[k]; if (e.lit && Math.hypot(e.kapi.x - p.x, e.kapi.z - p.z) < 1.9) y = true; }
      G.sicak = y; x = y ? .22 : -(1 / 125) * (1 + G.ruzgar * 1.5);
    }
    if (S.son) { G.isi = 1; return; } G.isi = clamp(G.isi + x * dt, 0, 1); if (G.isi < .28 && !S.ipucu.soguk && !G.oda) { S.ipucu.soguk = 1; UI.bildir('Çok üşüdün. Isınmak için bir fener yak ya da bir eve gir.', 4200); }
    if (G.isi <= 0 && !kl && !mesgul && !UI.gecis && !UI.konusuyor) don().catch(hata);
  }
  async function don() {
    kl = true; const y = sonYer || [W.ev.fin.kapi.x, W.ev.fin.kapi.z + .3]; await UI.perde(async () => { G.isinla(y[0], y[1], 0); G.isi = .7; kamAni = true; if (top && Math.hypot(top.x - p.x, top.z - p.z) < 1) top.x += 1.5; await UI.bekle(300); });
    await UI.say([['not', 'Fındık çok üşüdü ve yürüyemedi. Sonra rüzgâr yön değiştirdi ve onu ışığa doğru itti.']]); kl = false;
  }

  /* ================= Hedef oku ================= */
  function hedef() {
    const y = YIL.hedef(); if (y !== undefined) return y;
    if (S.son) return B2.hedef(); if (!S.tanis) return W.AYAZ; if (!S.bas) return top ? (Math.hypot(top.x - p.x, top.z - p.z) > 2.2 ? top : top.s === 4 ? W.AYAZ : null) : null; if (S.parca.kor || elde().length) return W.AYAZ; if (dort()) return W.ev.buz.kapi;
    let b = null, m = 1e9; PARCA.forEach(k => { if (!S.parca[k]) { const e = W.ev[EVI[k]].kapi, d = Math.hypot(e.x - p.x, e.z - p.z); if (d < m) { m = d; b = e; } } }); return b;
  }

  /* ================= Eve git: nerede olursa olsun Fındık'ın evine ışınlar ================= */
  const eveOlur = () => G.mod === 'oyun' && !kl && !mesgul && !UI.konusuyor && !UI.gecis && !!S.fener && G.odaAd !== 'fin' && !G.surucu && !G.kovala && !G.asili && !(top && top.uc); // yarış, savaş ve uçuş yarıda kesilmez
  async function eveGit(zorla) {
    menuKapat(); if (durak) return; if (!zorla && !eveOlur()) { if (G.mod === 'oyun' && !G.kilitli() && G.odaAd !== 'fin') UI.bildir('Önce başladığın oyunu bitir, sonra eve gidebilirsin.'); return; }
    mesgul = true; gez = p.hedef = null; G.binili = false; SES.ani(); K.toz.at('kar', p.x, p.y + .8, p.z, 34, { v: 2.6, vy: 3, yay: .8 }); await UI.bekle(260);
    await UI.perde(() => {
      const o = G.oda, b = o && (o.bolum || (o.acik ? o : null)); if (b) { YIL.evden(b); b.sifirla(); sahne(null); durumUygula(); } // bölüm haritasından: yeri hatırlanır, evden oraya dönülür
      bak(null); const e = W.ev.fin; sahne('fin'); if (kus > .4) zum = 1; const f = G.oda; G.isinla(f.bas[0], f.bas[1], Math.PI); f.hazirla(); S.yer = sonYer = [e.kapi.x, e.kapi.z + .25]; hud();
    }); mesgul = false; K.toz.at('kar', p.x, .6, p.z, 20, { v: 1.8, vy: 2 }); G.kaydet();
  }

  /* ================= Oynama süresi: 45 dakika oynanınca Fındık'ın uykusu gelir; söyler, esner, eve gidip yatar =================
     Yalnız oynanan zaman sayılır: mola, arka plan ve kapalı ekran sayılmaz. Süre bu cihazda ayrı durur, sayfa yenilenince sıfırlanmaz; ARA kadar ara verilince sıfırlanır.
     Süre bitmemiş bir bölümün içinde dolarsa uyku o bölüm bitene ya da bölümden çıkılana dek bekler. Süre dolduktan sonraki uyku UYKU kadar sürer ve gerçek saatle ölçülür; o sırada oyun açılmaz. Süre dolmadan elle uyutulan Fındık uyandırılabilir, ama bu süreyi sıfırlamaz. */
  const oy = { SINIR: 45 * 60, HABER: 5 * 60, EK: 5 * 60, ARA: 30 * 60e3, UYKU: 8 * 3600e3, s: 0, an: 0, yaz: 0, uyan: 0, bolum: null, haber: false, surer: false }, OYK = KAYIT + '-oynama'; let esneM = null; // EK: bitmiş bir bölüm yeniden oynanırken başlanmış oyunu bitirmek için tanınan süre; uyan: uykunun biteceği an; bolum: süre dolduğunda içinde olunan bitmemiş bölüm
  const oyOku = () => { try { const q = JSON.parse(localStorage.getItem(OYK)); return q && Number.isFinite(q.s) && Number.isFinite(q.an) && q.s >= 0 ? q : null; } catch (e) { return null; } }; // kayıt kapalıysa süre baştan sayılır
  { const q = oyOku(); if (q) { oy.s = q.s; oy.an = q.an; oy.uyan = Number.isFinite(q.uyan) ? q.uyan : 0; oy.bolum = typeof q.bolum === 'string' ? q.bolum : null; } }
  const oyYaz = () => { // öbür sekmede uyuduysa burada da uyur
    oy.yaz = 0; const q = oyOku(), baska = q && q.uyan > oy.uyan && q.uyan > Date.now(); if (baska) oy.uyan = q.uyan; try { localStorage.setItem(OYK, JSON.stringify({ s: baska ? 0 : Math.round(oy.s), an: oy.an, uyan: oy.uyan, bolum: oy.bolum })); } catch (e) { /* önemsiz */ } if (baska) { G.kaydet(); location.reload(); }
  };
  const uykuKalan = s => { const n = Date.now(), t = u => (u > n ? Math.min(u - n, oy.UYKU) : 0); return Math.max(t(oy.uyan), t((s && s.uyku) || 0)); }; // milisaniye. s.uyku: aynı isimle öbür cihazda başlayan uyku
  const oySifir = () => { oy.s = 0; oy.haber = false; oy.bolum = null; };
  G.uykuDoldu = () => oy.s >= oy.SINIR;
  G.derinUyku = () => { oySifir(); oy.an = Date.now(); oy.uyan = S.uyku = oy.an + oy.UYKU; oyYaz(); };
  const suAnki = () => { if (!S.son) return '1'; if (!S.b2.son) return '2'; const r = G.oda && (G.oda.bolum || (G.oda.acik && G.oda)); return r && !S.yil[r.k].son ? r.k : ''; }; // içinde olunan bitmemiş bölüm
  function oynama(d) {
    if (durak || G.mod === 'baslik') return; const n = Date.now(); if (n - oy.an > (oy.s < oy.SINIR ? oy.ARA : oy.UYKU)) oySifir(); oy.an = n; oy.s += d; if ((oy.yaz += d) > 5) oyYaz();
    if (oy.surer || oy.s < oy.SINIR - oy.HABER || G.mod !== 'oyun' || G.kilitli() || !S.fener) return;
    if (oy.s < oy.SINIR) { if (!oy.haber) { oy.haber = true; UI.bildir('Fındık’ın uykusu gelmeye başladı. ' + (suAnki() ? 'Bu bölüm bitince eve gidip uyuyacak.' : 'Birazdan eve gidip uyuyacak.'), 5000); } return; }
    const su = suAnki(); if (oy.bolum === null) { oy.bolum = su; oyYaz(); if (su) UI.bildir('Fındık’ın uyku vakti geldi. Bu bölümü bitirince eve gidip uyuyacak.', 5000); } if (su && su === oy.bolum) return;
    const b = G.oda && G.oda.acik && G.oda.oyun, gec = oy.s > oy.SINIR + oy.EK; if (b && !gec) return;
    if (G.odaAd !== 'fin' && !eveOlur() && !(b && gec)) return; // köydeki yarış ve uçuş biter, sonra uyur
    oy.surer = true; uykuVakti(!!b && !eveOlur()).catch(hata).then(() => { oy.surer = false; });
  }
  async function esne() {
    const s = adam.userData.s, k = (v, z) => { const m = K.mesh(v, s, { origin: [0, 9, 0], cast: false }); m.position.z = z; return m; };
    if (!esneM) { esneM = new T.Group(); esneM.add(k(new K.Vox().box(-2, 12, 3, 1, 2, 1, 'ten').box(1, 12, 3, 1, 2, 1, 'ten'), .012), k(new K.Vox().box(-3, 12, 3, 2, 1, 1, 'goz').box(1, 12, 3, 2, 1, 1, 'goz'), .024), k(new K.Vox().box(-1, 9, 3, 2, 2, 1, 'goz'), .024)); }
    adam.userData.p.head.add(esneM); esneM.visible = true; SES.esne(); await UI.anim(2600, q => { G.esne = Math.min(1, Math.sin(q * Math.PI) * 1.5); }); G.esne = 0; esneM.visible = false;
  }
  async function uykuVakti(once) { // once: araç sürerken durup esneyemez, önce eve gider
    menuKapat(); gez = p.hedef = null; for (const k in tus) delete tus[k]; jo = fare = cek = null; cubuk(); G.binili = false; if (once) await eveGit(true);
    kl = true; p.ry = kam.az; bak(new T.Vector3(p.x, p.y + .7, p.z), evde() ? 6 : 8); await UI.say([['findik', 'Çok oynadım, uykum geldi. Artık uyumak istiyorum.']]); await esne(); await UI.say([['findik', 'Eve gidip uyuyayım.']]); bak(null); kl = false;
    if (G.odaAd !== 'fin') await eveGit(true); if (G.odaAd !== 'fin') return; // arada mola açıldıysa mola bitince yeniden dener
    kl = true; p.hedef = [2.3, 2.2]; for (let i = 0; i < 40 && Math.hypot(p.x - 2.3, p.z - 2.2) > .3; i++) await UI.bekle(100); p.hedef = null; await G.oda.isler.find(y => y.ad === 'Uyu').yap();
  }
  /* Sağ tık menüsü: sürüklemeden basılınca açılır */
  function menuAc(x, y) {
    if (durak || G.mod !== 'oyun' || G.kilitli()) return; const m = $('menu'); $('n-ev').hidden = !eveOlur(); m.hidden = false; m.style.left = clamp(x, 12, innerWidth - m.offsetWidth - 12) + 'px'; m.style.top = clamp(y, 12, innerHeight - m.offsetHeight - 12) + 'px';
  }
  function menuKapat() { $('menu').hidden = true; }
  /* Oyunu bırakma: kaydeder, sesi susturur, ekranı karartır. Tarayıcı izin verirse sekme de kapanır; çoğu zaman vermez. "Uyandır" denince söz tutulur. */
  G.kapat = () => { G.kaydet(); BU.gonder(S, true); const n = UI.nesil; setTimeout(() => { if (!$('kapali').hidden && n === UI.nesil) window.close(); }, 1800); return uykuEkrani(S); };
  /* Kara ekran. Uzun uykuda kalan süreyi gösterir, "Uyandır" ancak süre bitince çıkar */
  function uykuEkrani(s) {
    return new Promise(r => {
      const e = $('kapali'), b = $('k-uyan'), n = UI.nesil; let uzun = false, z = 0; const yaz = () => {
        const k = uykuKalan(s), d = Math.ceil(k / 60e3), sa = Math.floor(d / 60), dk = d % 60; if (k) uzun = true; b.hidden = k > 0;
        $('k-bas').textContent = uzun && !k ? 'Günaydın!' : 'İyi geceler!'; $('k-yazi').textContent = k ? 'Fındık derin uykuda. Uyanmasına ' + [sa && sa + ' saat', dk && dk + ' dakika'].filter(Boolean).join(' ') + ' var.' : uzun ? 'Fındık uykusunu aldı. Artık oynayabilirsin.' : 'Oyun kaydedildi. Artık ekranı kapatabilirsin.';
      };
      yaz(); z = setInterval(yaz, 1000); e.hidden = false; durak = UI.durak = true; $('baslik').inert = true; pano(); SES.susp(true);
      b.onclick = () => { if (n !== UI.nesil || uykuKalan(s)) return; clearInterval(z); e.hidden = true; durak = UI.durak = false; $('baslik').inert = false; pano(); SES.susp(false); r(); };
    });
  }

  /* ================= Yer adları: uzaklaşınca evlerin üstünde belirir, gidilecek yer mercan olur ================= */
  const YER = [];
  /* Sekiz yöne bakan piksel ok: düz ve çapraz iki çizim, dörder kez çevrilir */
  const OK8 = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const v = i % 2 ? ['..#####', '...####', '....###', '...####', '..###.#', '.###..#', '###....'] : ['...#...', '...##..', '######.', '#######', '######.', '...##..', '...#...']; if (i % 2) v.reverse(); let r = v.map(s => [...s]); for (let k = i >> 1; k--;) r = r[0].map((_, x) => r.map(s => s[x]).reverse()); return 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 7 7' shape-rendering='crispEdges'><path fill='#fff' d='" + r.map((s, y) => s.map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '').join('')).join('') + "'/></svg>"); });
  function yerKur() {
    const ek = (id, ad, yer, alt, hal) => { const el = D.createElement('div'), s = D.createElement('span'); el.className = 'yer'; s.className = 'balon'; s.textContent = ad; el.appendChild(s); $('yerler').appendChild(el); YER.push({ id, el, s, yer, alt, hal, son: '', w: 0, h: 0 }); };
    for (const k in W.ev) { const e = W.ev[k], par = Object.keys(EVI).find(q => EVI[q] === k); ek(k, e.ad, () => [e.x, e.y + (e.top || 4), e.z], () => [e.x, e.y, e.kapi.z + .6], () => (e.b || 'koy') !== yerB ? null : k === 'magara' ? B2.yerHal('magara') : S.son || !S.bas || k === 'fin' ? '' : S.parca[par] ? 'bitti' : k === 'buz' ? (dort() ? 'hedef' : '') : elde().length ? 'olur' : 'hedef'); }
    ek('ayaz', 'Ayaz', () => [W.ayaz.position.x, W.ayaz.position.y + 33 * S8, W.ayaz.position.z], () => [W.ayaz.position.x, W.ayaz.position.y, W.ayaz.position.z + 1.6], () => G.oda || !W.ayaz.visible || (yerB !== 'koy' && !S.b2.son) ? null : S.son ? B2.ayazHal() : !S.tanis || (!S.bas && top && top.s === 4) || elde().length || (S.parca.kor && !S.verilen.kor) ? 'hedef' : '');
    ek('top', 'Kar topu', () => [top.x, top.m.position.y + .5, top.z], () => [top.x, top.m.position.y - .5, top.z + .5], () => !top ? null : top.s < 4 ? 'hedef' : '');
    B2.yerKur(ek, () => yerB); YIL.yerKur(ek, () => yerB);
    ek('sen', 'Sen', () => [p.x, p.y + 1.7, p.z], () => [p.x, p.y, p.z], () => 'sen');
  }
  let ustKutu = null; const ONCE = { sen: 0, hedef: 1, olur: 2, bitti: 3, '': 4 };
  function yerler() {
    const kap = $('yerler'), a = G.mod === 'oyun' && !evde() && !kf && !G.kovala && !UI.konusuyor ? clamp((kam.d / taban() - 1.6) / .9, 0, 1) : 0; if (kap.hidden !== !a) kap.hidden = !a; if (!a) return; kap.style.opacity = a.toFixed(2);
    const w = innerWidth, h = innerHeight, L = [];
    for (const y of YER) { const hal = y.hal(); if (hal !== y.son || !y.w) { y.son = hal; y.el.className = 'yer ' + (hal || ''); y.w = hal === null ? 0 : y.s.offsetWidth; y.h = y.s.offsetHeight; } if (hal !== null) L.push(y); else y.el.style.visibility = 'hidden'; }
    L.sort((x, y) => ONCE[x.son] - ONCE[y.son]);
    if (!ustKutu || t - ustKutu.t > .4 || t < ustKutu.t) { ustKutu = ['sol', 'parcalar', 'fkutu', 'd-ev', 'd-ses', 'd-dur', 'is', 'bildirim', 'd-don'].map(i => $(i)).filter(e => !e.hidden && (e.id !== 'bildirim' || e.classList.contains('gor'))).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }).filter(r => r[2] > r[0]); ustKutu.t = t; }
    const dolu = ustKutu.slice(), carp = k => dolu.some(d => k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1]), nokta = q => { v3.set(q[0], q[1], q[2]).project(cam); return [(v3.x * .5 + .5) * w, (.5 - v3.y * .5) * h, v3.z < 1]; };
    for (const y of L) {
      // önce üstüne yaz; üst çubuğa ya da başka bir ada çarpıyorsa altına
      let e = y.w / 2 + 6; const kutu = (x, yy, alt) => alt ? [x - e, yy + 4, x + e, yy + y.h + 14] : [x - e, yy - y.h - 12, x + e, yy]; let x = 0, yy = 0, alt = false, on = false, sig = false, kenar = false, uc = 0;
      for (const a of y.son === 'sen' ? [true, false] : [false, true]) { const n = nokta((a ? y.alt : y.yer)()), nx = clamp(n[0], e + 4, w - e - 4), k = kutu(nx, n[1], a), ic = n[2] && n[0] >= 0 && n[0] <= w && k[1] >= 0 && k[3] <= h; if (ic && (!on || !carp(k))) { x = nx; uc = n[0] - nx; yy = n[1]; alt = a; on = true; sig = !carp(k); } if (sig) break; }
      if (!on && (y.son === 'hedef' || (gez && y.son === 'sen'))) { // ekran dışındaki hedef (harita çekilince Fındık da): yönündeki kenara yaslanır, oku o yana bakar
        const q = y.yer(); e += 11; v3.set(q[0], q[1], q[2]).applyMatrix4(cam.matrixWorldInverse); const sx = v3.x, sy = -v3.y, m = Math.min((w / 2 - e - 16) / Math.max(.01, Math.abs(sx)), (h / 2 - (sy < 0 ? 52 : 16)) / Math.max(.01, Math.abs(sy)));
        x = w / 2 + sx * m; yy = h / 2 + sy * m; kenar = true; const yon = (Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) + 8) % 8; if (y.yon !== yon) { y.yon = yon; y.el.style.setProperty('--ok', `url("${OK8[yon]}")`); }
      }
      const gor = kenar || on && (sig || y.son === 'hedef' || y.son === 'sen');
      if (gor && !sig) for (let i = 0, yn = 0; i < 8; i++) { const k = kutu(x, yy, alt), d = dolu.find(d => k[0] < d[2] && k[2] > d[0] && k[1] < d[3] && k[3] > d[1]); if (!d) break; yn = yn || (d[1] < h / 2 ? 1 : -1); yy += yn > 0 ? d[3] + 2 - k[1] : d[1] - 2 - k[3]; } // yer yoksa çarptığı kutunun dışına kay
      const k = kutu(x, yy, alt);
      y.el.style.visibility = gor ? 'visible' : 'hidden'; if (!gor) continue; dolu.push(k); if (y.son === 'sen') { const b = nokta([p.x, p.y + 1.6, p.z]), a = nokta([p.x, p.y, p.z]); dolu.push([a[0] - 10, b[1], a[0] + 10, a[1]]); } y.el.style.setProperty('--uc', UI.tam(clamp(uc, -y.w / 2 + 14, y.w / 2 - 14)) + 'px'); y.el.classList.toggle('kenarda', kenar); y.el.classList.toggle('alt', alt); y.el.style.transform = `translate(${UI.tam(x)}px,${UI.tam(yy)}px)`;
    }
  }

  /* ================= Döngü ================= */
  const sm = [];
  function guncel(dt) {
    t += dt; U.uTime.value = t; if (G.mod === 'oyun' && S.fener && !S.son && !durak) S.sure += dt; if (G.mod === 'oyun' && S.fener && !durak) S.gec += dt;
    hava(dt); if (G.mod === 'oyun' && !durak && t - konumT > 12 && !G.kilitli() && S.fener) G.kaydet(); // arada bir kendiliğinden kaydet
    if (!durak) {
      if (G.mod === 'baslik') { M.poz(adam, t, 0, { hold: true }); adam.position.set(p.x, p.y, p.z); adam.rotation.y = p.ry; } else { oyuncu(dt); topGuncel(dt); }
      if (G.oda) { G.oda.guncel(dt, t); U.uDark.value = G.oda.karanlik; }
    }
    if ($('d-ev').hidden !== (!S.fener || G.odaAd === 'fin')) $('d-ev').hidden = !S.fener || G.odaAd === 'fin';
    if (!G.oda) { disGuncel(dt); K.uyku.guncel(durak ? 0 : dt, t); B2.guncel(durak ? 0 : dt, t); } YIL.guncel(durak ? 0 : dt, t); if (!evde()) { okGuncel(); uzakGizle(); } K.toz.guncel(dt); kamera(dt);
    // kar
    const u = kar.material.uniforms, q = G.ruzgar; u.uT.value = t; u.uFall.value += dt * (1 + q * .8) * (1 + (kam.d / 22 * .765 / Math.cos(kam.eg) - 1) * kus); u.uWind.value.x -= dt * q * 5.2; u.uWind.value.y += dt * q * .7; u.uC.value.set(kam.h.x + (cam.position.x - kam.h.x) * .3, evde() ? -6 : Math.max(-1, kam.h.y - 3), kam.h.z + (cam.position.z - kam.h.z) * .3);
    const bx = clamp(kam.d * (evde() || G.mod === 'baslik' ? 1.7 : 1.3), 24, G.mod === 'oyun' && !kf ? 220 : 60); u.uB.value.set(bx, 18, bx); const al = innerWidth * innerHeight / 5200; kar.geometry.setDrawRange(0, G.sabah ? 0 : Math.min(4200, al * (evde() ? 4 : (7 + q * 4) * YIL.karOrani()) | 0));
    if (!evde()) { const e = G.oda && G.oda.sis || [9, 42]; U.uFogR.value.set(Math.max(24 + e[0], kam.d + e[0] + kus * 14), Math.max(20 + e[1], kam.d + e[1] + kus * 14)); }
    // ışıklar: en yakın 14 tanesi
    sm.length = 0; if (G.oda) { G.oda.isik.forEach(l => l[3] > 0 && sm.push([evde() ? 0 : Math.hypot(l[0] - kam.h.x, l[2] - kam.h.z), l[0], l[1], l[2], l[3]])); if (!evde()) sm.sort((a, b) => a[0] - b[0]); } else {
      W.fener.forEach(f => f.lit && sm.push([Math.hypot(f.x - kam.h.x, f.z - kam.h.z), f.x, f.y + 1.1, f.z, 3.9])); for (const k in W.ev) { const e = W.ev[k]; if (e.lit) sm.push([Math.hypot(e.x - kam.h.x, e.z - kam.h.z) + kus * 99, e.x, e.y + 1, e.kapi.z + .1, 3.3]); }
      if (W.kuleLit) sm.push([0, W.KULE.x, W.kule.position.y + 3.4, W.KULE.z, 9.5]); if (S.son) { B2.isik(sm, kam.h); YIL.isik(sm, kam.h); } sm.sort((a, b) => a[0] - b[0]);
    }
    if (fenerM.visible && !evde()) sm.unshift([0, p.x + Math.sin(p.ry) * .4, p.y + .5, p.z + Math.cos(p.ry) * .4, 2.1]);
    for (let i = 0; i < K.MAXL; i++) { const l = sm[i], z = U.uLamp.value[i]; if (l) z.set(l[1], l[2], l[3], l[4]); else z.w = 0; }
    // yakındaki iş
    yakin = null; if (!G.kilitli()) { let m = 1e9; for (const y of (G.oda ? G.oda.isler : dis.isler)) { const d = isUzak(y); if (d < y.r && d < m && (!y.kosul || y.kosul())) { m = d; yakin = y; } } }
    // ağzın dibine kadar yürüyen içeri girmek istiyordur
    if (yakin && yakin.ic && y0ic(yakin)) { if ((icS += dt) > .3) { icS = -1; eylem(); } } else icS = 0;
    const b = $('is'), ad = yakin && (typeof yakin.ad === 'function' ? yakin.ad() : yakin.ad); if (b.dataset.ad !== (ad || '')) { b.dataset.ad = ad || ''; b.hidden = !ad; if (ad) $('is-ad').textContent = ad; }
    const is = $('isi'); if (is.dataset.v !== String(Math.ceil(G.isi * 10))) { is.dataset.v = Math.ceil(G.isi * 10); [...is.children].forEach((c, i) => c.classList.toggle('dolu', i < Math.ceil(G.isi * 10))); is.setAttribute('aria-valuenow', Math.round(G.isi * 100)); }
    $('ayaz-kenar').style.opacity = G.oda || G.mod !== 'oyun' ? 0 : clamp((.36 - G.isi) / .36, 0, 1).toFixed(2);
    yerler(); const db = !gez || Math.hypot(gez.x - p.x, gez.z - p.z) < 4; if ($('d-don').hidden !== db) $('d-don').hidden = db;
    SES.tick({ ic: evde(), ruzgar: G.ruzgar, sus: G.mod === 'film' });
  }
  /* İşe uzaklık. Mağara gibi içine yürünen girişlerde (ic: ağzın derinliği) ağzın her yeri kapı önü sayılır */
  let icS = 0; const isUzak = y => { const z = y.z - p.z; return Math.hypot(y.x - p.x, y.ic && z > 0 ? Math.max(0, z - y.ic) : z); };
  const y0ic = y => y.z - p.z > y.ic * .6 && G.girdi.z < -.35 && Math.abs(G.girdi.x) < -G.girdi.z && (!y.acik || y.acik());
  function uzakGizle() { const x = G.mod === 'oyun' && kus > .3 ? 999 : U.uFogR.value.y + 6; for (const q of G.oda ? G.oda.uzakL || [] : W.uzak) if (!q[0].userData.sakli) q[0].visible = Math.hypot(q[1] - cam.position.x, q[2] - cam.position.z) - q[3] < x; }
  function disGuncel(dt) {
    const A = W.ayaz, P = A.userData.parts, u = A.userData.ust;
    if (A.visible) { let a = Math.atan2(p.x - A.position.x, p.z - A.position.z) - A.rotation.y; a = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -.55, .55); const y = S.bas && S.verilen.komur && G.mod === 'oyun' ? a : 0; u.rotation.y += (y - u.rotation.y) * Math.min(1, dt * 3); u.rotation.z = Math.sin(t * 1.4) * .025; P.dugme.visible = P.komur.visible || K.uyku.uyuyor(); if (P.kor.visible) P.kor.position.z = .03 + Math.sin(t * 5) * .012; }
    for (const k in W.ev) { const e = W.ev[k], q = e.m.userData.kapi; q.rotation.y += ((e.kapiA ? 1.25 : 0) - q.rotation.y) * Math.min(1, dt * 10); const c = e.m.userData.chim; if (e.lit && c && Math.hypot(e.x - kam.h.x, e.z - kam.h.z) < 26 && Math.random() < dt * 3.2) K.toz.at('kar', e.x + c[0], e.y + c[1], e.z + c[2], 1, { v: .15, vy: .8, g: -.06, vx: -G.ruzgar * 1.6, l: 3, s: .16, buyu: 1.5 }); }
    if (halk) halk.forEach((m, i) => { if (m.userData.p) M.poz(m, t + i, 0, { up: i !== 0 || Math.sin(t) > 0 }), (m.position.y = W.h(m.position.x, m.position.z) + Math.abs(Math.sin(t * 5 + i * 1.7)) * .13); else m.userData.poz(t, 0); });
    // tavşanlar yaklaşınca seker
    W.tavsan.forEach(r => { const d = Math.hypot(r.x - p.x, r.z - p.z); r.t -= dt; if (r.hop > 0) { r.hop -= dt * 2.6; r.x += r.vx * dt; r.z += r.vz * dt; K.cozum(r, .3, W.engel);  if (r.hop <= 0) { W.izBirak(r.x, r.z, .16, .2, r.m.rotation.y, W.buzda(r.x, r.z)); } } else if (d < 3.4 || r.t < 0) { const a = d < 3.4 ? Math.atan2(r.x - p.x, r.z - p.z) + (Math.random() - .5) * .9 : Math.random() * 6.28, h = d < 3.4 ? 4.6 : 1.4; r.vx = Math.sin(a) * h; r.vz = Math.cos(a) * h; r.m.rotation.y = a; r.hop = 1; r.t = 2 + Math.random() * 5; } r.m.position.set(r.x, (W.buzda(r.x, r.z) ? 0 : W.h(r.x, r.z)) + Math.sin(Math.max(0, r.hop) * 3.14) * .32, r.z); });
  }
  function okGuncel() { // hedef oku: köyde ve bölüm haritalarında
    if (ok.parent !== G.sahne) G.sahne.add(ok);
    const h = G.mod === 'oyun' && !G.kilitli() ? hedef() : null, d = h ? Math.hypot(h.x - p.x, h.z - p.z) : 0; ok.visible = !!h && d > 4.5 && kus < .5; const bo = clamp(kam.d / taban(), 1, 2.6); ok.scale.setScalar(bo);
    if (ok.visible) { const a = Math.atan2(h.x - p.x, h.z - p.z), R = (1.25 + Math.sin(t * 4) * .06) * bo, x = p.x + Math.sin(a) * R, z = p.z + Math.cos(a) * R; ok.position.set(x, (G.oda ? G.oda.y(x, z) : W.buzda(x, z) ? 0 : W.h(x, z)) + .09, z); ok.rotation.y = a; }
  }
  function cizKare(dt) {
    guncel(dt); v3.set(p.x, p.y + .6, p.z).project(cam); const b = kar.material.uniforms.uRes.value; U.uPl.value.set(p.x, p.y, p.z); U.uPlS.value.set((v3.x * .5 + .5) * b.x, (v3.y * .5 + .5) * b.y, Math.max(92, innerHeight * .15) * Math.min(1, taban() * 1.35 / kam.d) * kar.material.uniforms.uDpr.value, G.mod === 'oyun' && !evde() ? 1 : 0);
    const uzak = kus > .99; ren.shadowMap.autoUpdate = !uzak; if (uzak && ++golgeN % 5 === 0) ren.shadowMap.needsUpdate = true; // uzaktan gölge seyrek yenilenir
    ren.render(G.sahne, cam);
  }
  /* Cihaz zorlanıyorsa çözünürlüğü kademeli düşür; düşürmek işe yaramıyorsa (ör. tarayıcı 30 kareye sabitlediyse) geri al */
  let yavas = 0, ort = 0, dene = null, kaliteSon = false, golgeN = 0;
  function kalite(ham) {
    if (kaliteSon || durak || ham > .5 || kus > 0 || G.mod === 'baslik') return; ort = ort ? ort + (ham - ort) * .08 : ham;
    if (dene) { if (++dene.n > 15) dene.t += ham; if (dene.n < 60) return; if (dene.t / 45 > dene.once * .85) { G.pr = dene.pr; kaliteSon = true; boyut(); } dene = null; yavas = 0; return; }
    yavas = Math.max(0, yavas + (ham > .030 ? 1 : -.6)); if (yavas > 70 && (G.pr || 2) > 1) { dene = { n: 0, t: 0, once: ort, pr: G.pr || 2 }; yavas = 0; G.pr = (G.pr || 2) > 1.5 ? 1.5 : 1; boyut(); }
  }
  function dongu(n) {
    requestAnimationFrame(dongu); if (D.hidden || (K.hizli !== 1 && !$('kapali').hidden)) return; const ham = (n - son) / 1000; son = n; const dt = clamp(ham || .016, .001, .05);
    kalite(ham); oynama(clamp(ham, 0, 1));
    try { cizKare(dt); } catch (e) { if (!G.hataVar) { G.hataVar = 1; console.error(e); } }
  }

  /* Bölüm 2'nin (bolum2.js) kullandığı iç kapı */
  Object.assign(G, { bak, kam, sahneAc: sahne, camera: () => cam, durakta: () => durak, hata, kus: () => kus, pano, anlik: () => { kamAni = true; }, halkKur: L => { if (halk) halk.forEach(m => W.scene.remove(m)); halk = L; }, adam: () => adam, karRengi: c => kar.material.uniforms.uCol.value.set(c.r, c.g, c.b), ucur: (m, b, y, son) => { W.scene.add(m); const a = new T.Vector3(p.x, p.y + 1.5, p.z); return UI.anim(900, q => { m.position.lerpVectors(a, b, q); m.position.y += Math.sin(q * 3.14) * 1.3; m.rotation.y = q * 8; }).then(() => W.scene.remove(m)); } });

  /* ================= Başlangıç ================= */
  async function basla(yeni) {
    SES.start(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // tarayıcıdan kaydı kalıcı tutmasını iste
    $('baslik').hidden = true; D.body.classList.add('basladi'); G.mod = 'film'; kl = true; G.isi = 1; zum = 1; sonYer = null; bak(null);
    if (!yeni) { await UI.perde(() => { durumUygula(); sahne(null); const e = W.ev.fin.kapi, y = S.yer || (S.son ? [2.4, 10] : [e.x, e.z + .3]); sonYer = S.yer || null; G.isinla(y[0], y[1], 0); G.mod = 'oyun'; YIL.devam(); hud(); }); kl = false; UI.bildir('Hoş geldin. Oyuna kaldığın yerden devam ediyorsun.'); if (S.son) await B2.giris(); await YIL.sonra(); return; }
    await UI.perde(() => { durumUygula(); D.body.classList.add('film'); sahne(null); G.isinla(-4, 24, 0); bak(new T.Vector3(1, 1, 9), 30, .5); kamAni = true; });
    bak(new T.Vector3(-4, 1.4, 27), 13, .5); await UI.kart('Akköy, karlar içinde küçük bir köydür.', 3300); await UI.kart('Yılın son gecesinde büyük bir fırtına çıktı ve köyün bütün fenerleri söndü.', 4200); await UI.kart('Yalnızca köyün en küçük evinde bir ışık yanıyordu. O evde Fındık yaşıyordu.', 3900);
    await UI.perde(() => { bak(null); sahne('fin'); G.isinla(2.3, 2.7, .6); G.oda.hazirla(); D.body.classList.remove('film'); G.mod = 'oyun'; hud(); });
    await UI.say([['findik', 'Bütün fenerler sönmüş. Yalnızca benim fenerim yanıyor.'], ['findik', 'Yeni yıl bu karanlıkta köyümüzü bulamaz. Dışarı çıkıp bakmam gerekiyor.']]); kl = false;
    UI.bildir(D.body.classList.contains('dokunmatik') ? 'Parmağını sürükleyerek yürü. Sağ alttaki düğmeyle dokun.' : 'Yön tuşları ya da WASD ile yürü. Boşluk tuşuyla dokun.', 5600);
  }
  const yukle = k => { const s = Object.assign(yeniS(), k); s.b2 = Object.assign(K.kayit.yeniB2(), k.b2 || {}); s.yil = K.kayit.yilTamamla(k.yil); s.gec = k.gec || k.sure || 0; return s; }; // eski kayıtlarda ikinci bölüm yoktur
  /* İsme göre hangi oyunun açılacağı. Dönen: { k: sürdürülecek kayıt ya da null, ust: üstüne yazılabilecek oyunlar, vaz: vazgeçti } */
  const adOku = () => $('ad').value.trim().slice(0, 14), neresi = s => (s.yil && K.kayit.YIL.reduce((a, q, i) => (s.yil[q].basla ? i + 3 : a), 0)) || (s.son ? 2 : 1), kisaca = s => neresi(s) + '. bölüm, ' + Math.max(1, Math.round((s.gec || 0) / 60)) + ' dakika';
  function hangisi(ad, bulut, yerel) {
    return new Promise(r => {
      $('hangi-ad').textContent = '“' + ad + '” ismiyle kayıtlı bir oyun var. Seçmediğin oyunun yerine seçtiğin geçer.'; $('hangi-bulut').textContent = 'Kayıtlı oyun: ' + kisaca(bulut); $('hangi-yerel').textContent = yerel ? 'Bu cihazdaki oyun: ' + kisaca(yerel) : 'Yeni oyun';
      const bit = x => { $('hangi').hidden = true; $('baslik').inert = false; r(x); }; $('hangi-bulut').onclick = () => bit('bulut'); $('hangi-yerel').onclick = () => bit('yerel'); $('hangi-vaz').onclick = () => bit('vaz');
      $('hangi').hidden = false; $('baslik').inert = true; $('hangi-bulut').focus({ preventScroll: true });
    });
  }
  async function isimle(k, bastan) { // bastan: 'ilk' (cihazda kayıt yok), 'bastan', 'atla' ya da boş (devam)
    const ad = adOku(), yerel = bastan ? null : k, y = { k: yerel, ust: yerel ? k.ust || [] : biraktigi(k) };
    if (!ad || !BU.acik()) return y; let q; try { q = await BU.oku(ad); } catch (e) { y.haber = 'İnternete ulaşamadım. Oyun şimdilik yalnızca bu cihazda kaydediliyor.'; return y; }
    const b = q && BU.ac(q, yeniS()); if (!b) return y; b.ad = ad; // okunamayan kaydın üstüne de yazılmaz
    if (k && q.n === k.no) { if (!bastan && b.gec > k.gec + 2) y.k = b; return y; }
    if (!k && bastan !== 'atla') return { k: b, ust: [] };
    if (!bastan && k.ad && BU.sade(k.ad) !== BU.sade(ad)) { const r = await BU.gonder(k, true); if (r.hal === 'tamam') return { k: b, ust: [] }; } // cihazdaki oyun başka isme ait ve o isimde duruyor
    const c = await hangisi(ad, b, yerel); if (c === 'vaz') return { vaz: 1 }; if (c === 'bulut') return { k: b, ust: [] }; y.ust = [...y.ust, q.n]; return y;
  }
  /* Açılıştaki düğmeler: önce isme bak, sonra başlat */
  let bakiyor = false;
  function ac(b, k, bastan, yeni) {
    if (bakiyor) return; bakiyor = true; SES.start(); const L = [...D.querySelectorAll('#alt button')], eski = b.textContent; if (adOku() && BU.acik()) { b.textContent = 'Bakıyorum…'; } L.forEach(x => { x.disabled = true; });
    const geri = () => { bakiyor = false; b.textContent = eski; L.forEach(x => { x.disabled = false; }); };
    isimle(k, bastan).then(y => {
      geri(); if (y.vaz) return; if (y.k) { S = G.S = yukle(y.k); S.ad = adOku() || S.ad; } else { S = G.S = yeniS(); S.ad = adOku(); yeni && yeni(S); } S.ust = y.ust.slice(-8); BU.unut(); odaMap = {};
      return (uykuKalan(S) ? uykuEkrani(S) : Promise.resolve()).then(() => basla(!y.k && !yeni)).then(() => { if (y.haber) UI.bildir(y.haber, 5000); });
    }).catch(e => { geri(); hata(e); });
  }
  function atlaKur(k) {
    const atla2 = (b, d) => ac(d || $('b-basla'), k, 'atla', S => { Object.assign(S, { fener: 1, tanis: 1, bas: 1, son: 1, lamba: Array(12).fill(1), ipucu: { isi: 1, fener: 1, soguk: 1 } }); [...PARCA, 'kor'].forEach(q => { S.parca[q] = S.verilen[q] = 1; }); if (b > 2) YIL.atla(S, b); });
    [[2, k && k.son], [3, k && k.b2 && k.b2.son]].forEach(([n, gizli]) => { const b = $('b-bolum' + n), gec = () => atla2(n, b); b.hidden = !!gizli; if (k) eminSor(b, gec, n === 2 ? 'Emin misin? Kaldığın gece atlanır' : 'Emin misin? Kaldığın bölüm atlanır'); else b.addEventListener('click', gec); });
    if (YIL.deneme) YIL.denemeKur(atla2); // ?deneme: istenen bölümü ayrı bir kayıtla açar
  }
  function baslat(d) {
    d = d || {}; const k = d.S && d.S.fener ? d.S : kayitOku(); let ses = '1'; try { ses = localStorage.getItem(KAYIT + '-ses') || '1'; } catch (e) { /* önemsiz */ } if (ses === '0') sesDegis();
    if (k) { k.no = k.no || BU.oyunNo(); k.gec = k.gec || k.sure || 0; k.ust = k.ust || []; } try { if (sessionStorage.getItem(KAYIT + '-ileride')) { sessionStorage.removeItem(KAYIT + '-ileride'); $('ad-not').textContent = 'Öbür cihazda daha ilerlemişsin. “Devam et” seni oraya götürür.'; } } catch (e) { /* önemsiz */ }
    try { kur(); } catch (e) { console.error(e); $('durum').textContent = 'Bu tarayıcıda 3B çizim (WebGL) açılamadı. Başka bir tarayıcıda deneyebilirsin.'; return; }
    $('ad-not').hidden = !BU.acik(); girdiler(); hazir = true; $('durum').hidden = true; $('b-basla').disabled = false; $('b-devam').hidden = !k; if (k && k.ad) $('ad').value = k.ad;
    $('b-basla').textContent = k ? 'Baştan başla' : 'Başla'; $('b-basla').classList.toggle('ikinci', !!k);
    const yeniOyun = () => ac($('b-basla'), k, k ? 'bastan' : 'ilk');
    if (k) eminSor($('b-basla'), yeniOyun); else $('b-basla').addEventListener('click', yeniOyun);
    $('b-devam').addEventListener('click', () => ac($('b-devam'), k));
    atlaKur(k);
    $('ad').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (k ? $('b-devam') : $('b-basla')).click(); } });
    UI.karla($('yazi'), Math.min(46, innerWidth / 16 | 0)); requestAnimationFrame(dongu);
    if (uykuKalan(k)) uykuEkrani(k); else if (d.S && d.S.fener && d.acik) $('b-devam').click();
  }
  UI.sprite($('t-ayaz'), 'ayaz', 3); UI.sprite($('t-findik'), 'findik', 3);
  const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ S, acik: G.mod === 'oyun' }));
  const yaziGel = D.fonts && D.fonts.load ? Promise.race([D.fonts.load('20px "Akkoy Piksel"', 'ığşç'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve(); // yazı gecikirse oyun yine açılır, adlar sonra yeniden ölçülür
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(() => YER.forEach(y => { y.w = 0; }));
  const ilk = d => yaziGel.then(() => requestAnimationFrame(() => setTimeout(() => baslat(d), 30)));
  if (hot && hot.ready) hot.ready(ilk); else ilk((hot && hot.data) || {});

  /* geliştirme ve denemeler için kapı */
  G.test = { oy, sahne, gir, cik, bak, hud, durumUygula, final, basla, kam, top: () => top, kus: () => kus, gez: () => gez, zum: () => zum, zumla, ustZum, eveGit, tus, ren: () => ren, adim: dt => cizKare(dt), isler: () => (G.oda ? G.oda.isler : dis.isler), yakin: () => yakin, eylem };
})();
