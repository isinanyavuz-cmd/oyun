/* Yeni bölümlerin kulübelerindeki işler. Her kulübede bir köylünün yardıma ihtiyacı vardır; sayılar ve desenler zihin.js'ten,
   iş parçaları ugras.js'ten gelir. İş bitince ödül yoktur: bölümün son adımı açılır (kayıtta ev: 1, bk. yil.js evKaldi).
   Yarım kalan iş kayda girmez, kulübeye yeniden girilince baştan başlar. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, UI = K.ui, SES = K.ses, Z = K.zihin, U = K.ugras, Y = K.yil, { V } = Y, G = () => K.oyun, NOTA = ['C5', 'D5', 'E5', 'G5', 'A5'];
  const mk = (v, s, o) => K.mesh(v, s || .1, Object.assign({ ground: 0 }, o));
  UI.kisiEkle('olta', 'Olta Reis'); UI.kisiEkle('iplik', 'İplik'); UI.kisiEkle('elek', 'Elek Dede'); UI.kisiEkle('zencefil', 'Zencefil');

  /* t: { oda, is: odadaki işin adı, kim, model, yer: [x, z, yön], gorev, soz, giris, son, sonra, kur(r) -> { parcalar, oyna(o) } }
     oyna(o): o.burada() yanlışsa oyuncu odadan çıkmıştır; o.yaz(metin ya da işlev) üstteki görevi değiştirir */
  const kulube = (k, t) => {
    Y.kulube[k] = { gorev: t.gorev, soz: t.soz }; const eski = K.odalar[t.oda], d = () => Y.d(k);
    K.odalar[t.oda] = () => {
      const r = eski(), q = r.isler.find(i => i.ad === t.is), o = t.kur(r), h = r.hazirla, gy = r.gorevYaz, gn = r.guncel, m = t.model(); let sira = 0, suruyor = false, yazi = null;
      r.koy(m, t.yer[0], t.yer[1], t.yer[2] || 0); r.daire(t.yer[0], t.yer[1], .36); r.guncel = (dt, z) => { if (gn) gn.call(r, dt, z); Y.poz(m, z, 0); };
      r.hazirla = () => { sira++; suruyor = false; yazi = null; if (h) h.call(r); o.parcalar.forEach(p => p.birak()); if (o.temiz) o.temiz(); };
      r.gorevYaz = () => suruyor ? (typeof yazi === 'function' ? yazi() : yazi) || t.gorev : d().ev ? gy() : t.icGorev;
      const basla = async () => {
        const n = sira, burada = () => n === sira && G().oda === r; suruyor = true; yazi = null;
        await UI.say(d().ev ? t.sonra : t.giris); if (!burada()) return; const tamam = await o.oyna({ burada, yaz: f => { yazi = f; G().hud(); } }); if (!tamam || !burada()) return;
        const ilk = !d().ev; d().ev = 1; suruyor = false; G().hud(); G().kaydet(); SES.basari(); await UI.say(ilk ? t.son : [[t.kim, 'Eline sağlık. Bunlar da hazır oldu.']]);
      };
      const konus = { x: t.yer[0], z: t.yer[1], r: 1.7, serbest: true, ad: () => t.ad + '’' + t.ek + (d().ev ? ' yine yardım et' : ' yardım et'), kosul: () => !suruyor, yap: basla }; r.isler.push(konus); q.kosul = () => !suruyor;
      r._kulube = Object.assign(o, { kisi: t.yer }); return r;
    };
  };

  /* Zihinden çarpma: doğru sayılı eşyayı seçip götürmek. laf(a, b): söylenen iş, kisa(a, b): üstte duran yazı, grup: sayılan şey */
  async function carp(o, sec, tur, kim, a) {
    const s = Z.siparis(G().S, tur); await UI.say([[kim, a.laf(s.a, s.b)], [kim, a.sor]]); if (!o.burada()) return false; o.yaz(a.kisa(s.a, s.b));
    const y = await sec.sor({ siklar: s.siklar.map(n => ({ m: a.esya(), yazi: n, ad: String(n) })), dogru: s.siklar.indexOf(s.dogru), yanlis: async () => UI.say([[kim, 'Bu sayı tutmadı. Bir de şöyle düşün.'], [kim, Z.kisayol(s.a, s.b, a.grup)]]) }); if (!o.burada()) return false;
    Z.bitti(G().S, tur, y); if (tur === 'carp') Z.tabloYaz(G().S, s.a, s.b, y); o.yaz(null); return true;
  }
  /* Bölme: eşit gruplara dizmek */
  async function bol(o, tepsi, kim, a) {
    const s = Z.siparis(G().S, 'bol'); await UI.say([[kim, a.laf(s.n, s.b)], [kim, a.sor]]); if (!o.burada()) return false; o.yaz(() => a.kisa(s.n, s.b, tepsi.kac()));
    const y = await tepsi.sor({ birim: s.b, dogru: s.dogru, yanlis: async (n, dizilen) => UI.say([[kim, dizilen < s.dogru ? 'Bunlar yetmedi, geriye daha var.' : 'Bu kadarı fazla oldu.'], ...(n > 1 ? [[kim, `Önce ${s.dogru > 5 ? 5 : 2} ${a.grup} say, ${(s.dogru > 5 ? 5 : 2) * s.b} eder. Sonra ${s.n} olana kadar devam et.`]] : [])]) }); if (!o.burada()) return false;
    Z.bitti(G().S, 'bol', y); if (s.dogru < 10) Z.tabloYaz(G().S, s.b, s.dogru, y); o.yaz(null); return true;
  }

  /* ---------------- 3. Kar Postası: pullar ve mektup desteleri ---------------- */
  const pulM = () => mk(V().box(-4, 0, -3, 8, 1, 6, 'buz3').box(-3, 1, -2, 2, 1, 1, 'mercan').box(0, 1, -2, 2, 1, 1, 'lacivert').box(-3, 1, 1, 2, 1, 1, 'altin').box(0, 1, 1, 2, 1, 1, 'mercan')), deste = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'komur2'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 1, 2, 'kar').box(-5 + i % 4 * 3, 2, i < 4 ? -2 : 1, 1, 0, 1, 'mercan'); return mk(v, M.S); };
  kulube('posta', {
    oda: 'postaici', is: 'Tartıya bak', kim: 'tomurcuk', ad: 'Tomurcuk', ek: 'a', yer: [5.4, 1.7, -.2], model: () => M.kisi({ s: .068, coat: 'lacivert', trim: 'kar' }), gorev: 'Postaneye gir, Tomurcuk’a yardım et', icGorev: 'Tomurcuk’a yardım et', soz: [['pul', 'Tomurcuk postanenin içinde açılış mektuplarını hazırlıyor. Yalnız sayılar biraz karışmış.'], ['pul', 'Ona yardım edersen Akköy’e hemen gidebiliriz.']],
    giris: [['tomurcuk', 'Hoş geldin Fındık! Ben de burada çalışıyorum. Açılış için her eve mektup gidecek.'], ['tomurcuk', 'Pulları kesip destelemem gerekiyor. Sayarken hep karışıyor. Birlikte yapalım mı?']], sonra: [['tomurcuk', 'Yeni mektuplar geldi! Pullarını birlikte hazırlayalım.']],
    son: [['tomurcuk', 'Bütün mektuplar pullandı ve destelendi. Hiçbiri eksik değil!'], ['findik', 'Sen iyi bir postane memuru olacaksın.'], ['tomurcuk', 'Akköy Postanesi açılınca ilk mektubu benden bekle!']],
    kur(r) {
      const hedef = { x: 3.1, z: 2.2, r: 1.3 }, sec = U.sec(r, { yer: [[1, 3.5], [2.4, 3.9], [5, 3.5], [6.5, 3.5]], al: 'Pulları al', hedef: Object.assign({ ad: 'Pulları tartıya koy', gz: 1.3, gy: 1 }, hedef) }), tepsi = U.tepsi(r, { yigin: [5.3, 4.6], raf: [2.6, 4], esya: deste, al: 'Bir deste daha koy', indir: 'Bir deste geri al', kur: Object.assign({ ad: 'Desteleri tezgâha ver', gx: 3.1, gz: 1.3 }, hedef) });
      const A = [{ laf: (a, b) => `Bu torbada ${a} zarf var. Her zarfa ${b} pul yapıştıracağız.`, kisa: (a, b) => `${a} zarf, her zarfa ${b} pul`, grup: 'zarf' }, { laf: (a, b) => `Şimdi ${a} paket var. Paketler ağır, her birine ${b} pul gerekiyor.`, kisa: (a, b) => `${a} paket, her pakete ${b} pul`, grup: 'paket' }].map(q => Object.assign({ sor: 'Kaç pullu tabakayı getireyim? Doğrusunu tartıya koyar mısın?', esya: pulM }, q));
      return { parcalar: [sec, tepsi], sec, tepsi, async oyna(o) { return await carp(o, sec, 'carp', 'tomurcuk', A[0]) && await carp(o, sec, 'carp', 'tomurcuk', A[1]) && await bol(o, tepsi, 'tomurcuk', { laf: (n, b) => `Şimdi ${n} mektubu desteleyeceğiz. Her destede ${b} mektup olacak.`, sor: 'Kaç deste çıkar? Desteleri rafa dizelim, bitince bana ver.', kisa: (n, b, k) => `${n} mektup, her destede ${b} mektup. Dizilen: ${k}`, grup: 'deste' }); } };
    }
  });

  /* ---------------- 4. Buzlar Çözülürken: balık kasaları ve balinanın şarkısı ---------------- */
  const kasa = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'komur2').box(-6, 1, -3, 12, 1, 1, 'komur').box(-6, 1, 3, 12, 1, 1, 'komur'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 1, 1, i % 2 ? 'su' : 'buz3').set(-6 + i % 4 * 3 + (i % 4 ? 0 : 1), 2, i < 4 ? -2 : 1, 'su'); return mk(v, M.S); };
  const RENK = ['mercan', 'altin', 'su', 'yosun'], canM = c => { const g = new T.Group(), b = mk(V().cyl(0, 0, 0, 4.2, 3, c).cyl(0, 3, 0, 3.4, 2, 'kar').cyl(0, 5, 0, 2.4, 2, c).box(-1, 7, -1, 1, 5, 1, 'komur').box(-3, 11, -1, 5, 1, 1, 'komur').box(-3, 8, -2, 3, 3, 3, 'altin')); g.add(b); g.userData.b = b; return g; };
  kulube('deniz', {
    oda: 'denizici', is: 'Gelgit tahtasına bak', kim: 'olta', ad: 'Olta Reis', ek: 'e', yer: [2.6, 1.7, .2], model: () => M.kisi({ coat: 'kehribar', hood: false, cap: 'lacivert', beard: 'gri', trim: 'kar' }), gorev: 'Balıkçı kulübesine gir, Olta Reis’e yardım et', icGorev: 'Olta Reis’e yardım et', soz: [['kopuk', 'Pufff! Olta Reis kulübede benim yol azığımı hazırlıyor. Bir de çanlarla uğraşıyor.'], ['kopuk', 'O da bitince köye yüzerim. Ona yardım eder misin?']],
    giris: [['olta', 'Gel bakalım Fındık. Köpük’ün yolluğunu kasalara koyuyorum.'], ['olta', 'Bir de çanlı şamandıralarım var. Köpük onların şarkısını duyunca yolunu bulur.']], sonra: [['olta', 'Bugünkü balıklar da geldi. Kasalara birlikte koyalım mı?']],
    son: [['olta', 'Duydun mu? Köpük dışarıdan aynı şarkıyla karşılık verdi!'], ['findik', 'Balinalar şarkıyla konuşuyormuş.'], ['olta', 'Yolluk da şarkı da hazır. Artık köyünüze kadar rahat rahat yüzer.']],
    kur(r) {
      const tepsi = U.tepsi(r, { yigin: [2.9, 4.6], raf: [5, 4.4], esya: kasa, al: 'Bir kasa daha koy', indir: 'Bir kasa geri al', kur: { x: 4.6, z: 2.2, r: 1.3, ad: 'Kasaları masaya ver', gx: 4.6, gz: 1.2 } }), X = [2.5, 3.5, 4.5, 5.5], can = X.map((x, i) => { const m = r.koy(canM(RENK[i]), x, 3.3), e = r.daire(x, 3.3, .36); m.visible = false; e.kapali = true; return { m, e }; }), goster = a => can.forEach(c => { c.m.visible = a; c.e.kapali = !a; });
      const vur = async (i, ms) => { const b = can[i].m.userData.b; SES.nota(['C5', 'E5', 'G5', 'C6'][i], .22); K.toz.at('kor', X[i], 1.2, 3.3, 5, { v: .8, vy: 1.2, l: .5, s: .06 }); await UI.anim(ms, q => { b.rotation.z = Math.sin(q * 9.4) * .22 * (1 - q); b.position.y = Math.sin(Math.min(1, q * 2) * 3.14) * .22; }); b.rotation.z = b.position.y = 0; }, sira = U.sira(r, { cal: X.map((x, i) => ({ x, z: 3.3, r: 1.05, vur: ms => vur(i, ms) })), ad: 'Çana dokun' });
      return { parcalar: [tepsi, sira], temiz: () => goster(false), tepsi, sira, canlar: X.map(x => [x, 4]), async oyna(o) {
        if (!await bol(o, tepsi, 'olta', { laf: (n, b) => `Sabah ${n} balık tuttum. Her kasaya ${b} balık koyacağım.`, sor: 'Kaç kasa gerekiyor? Boş kasaları rafa diz, bitince masaya ver.', kisa: (n, b, k) => `${n} balık, her kasaya ${b} balık. Dizilen: ${k}`, grup: 'kasa' })) return false;
        goster(true); SES.pof(); let y = 0; for (let k = 0; k < 2; k++) { await UI.say([['olta', k ? 'Çok güzel! Şarkının ikinci yarısı biraz daha uzun.' : 'Kasalar tamam. Şimdi şamandıraların şarkısını dinle, sonra aynı sırayla çanlara dokun.']]); if (!o.burada()) return false; o.yaz('Çanlara duyduğun sırayla dokun'); y += await sira.sor({ sira: Z.sarki(G().S, k), async yanlis(n) { UI.bildir(n > 1 ? 'Çanlar şarkıyı bu sefer daha yavaş çalacak.' : 'Sıra karıştı. Şarkıyı bir daha dinleyelim.'); await UI.bekle(1600); } }); if (!o.burada()) return false; }
        Z.bitti(G().S, 'sarki', y); goster(false); return true;
      } };
    }
  });

  /* ---------------- 5. Bulut Bahçesi: yumak sırası ve yağmur kovaları ---------------- */
  const yumak = q => mk(V().ball(0, 1 + q.boy, 0, [2.2 + q.boy * 1.1, 2 + q.boy, 2.2 + q.boy * 1.1], ['mercan', 'saman', 'su'][q.renk], (x, y) => y >= 0).box(-1, 1 + q.boy * 2, 0, 2, 1, 1, 'kar')), kova = () => mk(V().cyl(0, 0, 0, 3.4, 5, 'gri').cyl(0, 5, 0, 3, 1, 'su').box(-4, 5, 0, 1, 3, 1, 'komur').box(4, 5, 0, 1, 3, 1, 'komur').box(-4, 8, 0, 9, 1, 1, 'komur')), BOYAD = ['küçük', 'orta', 'büyük'], RENKAD = ['kırmızı', 'sarı', 'mavi'];
  kulube('bulut', {
    oda: 'bulutici', is: 'Düğme dolabına bak', kim: 'iplik', ad: 'İplik', ek: 'e', yer: [6.9, 3, -.6], model: () => M.kisi({ s: .072, coat: 'pembe', coat2: 'pembe', hood: false, hair: 'kar', bun: 1, trim: 'kar' }), gorev: 'Buğu Hala’nın evine gir, İplik’e yardım et', icGorev: 'İplik’e yardım et', soz: [['bugu', 'Çırağım İplik evde yağmurluğumu dikiyor. O bitmeden yola çıkamam, ıslanırım.'], ['bugu', 'Eve uğrayıp ona yardım eder misin?']],
    giris: [['iplik', 'Merhaba, ben İplik. Buğu Hala’nın yolculuk yağmurluğunu dikiyorum.'], ['iplik', 'Kenarına yumaklar dizdim ama birinin yeri boş kaldı. Birlikte bakalım mı?']], sonra: [['iplik', 'Yeni bir yağmurluk dikiyorum. Yumakların sırasına yine bakar mısın?']],
    son: [['iplik', 'Yağmurluk da kovalar da hazır. Artık yağmur bahçenize kadar gelebilir.'], ['findik', 'Yumakların sırası çok güzel oldu.'], ['iplik', 'Buğu Hala bunu giyince bütün bulutlar ona bakacak!']],
    kur(r) {
      const BZ = 2.5, sec = U.sec(r, { yer: [[2.6, 4.6], [3.7, 5], [4.9, 5], [6, 4.6]], cap: .34, al: 'Bunu al', hedef: { x: 4, z: BZ + .6, r: 1.1, ad: 'Boş yere koy', gz: BZ, gy: 0, kucul: 0 } }), H = r.isler[r.isler.length - 1]; let L = []; const topla = () => { L.forEach(U.at); L = []; };
      const bos = r.koy(mk(V().box(-3, 0, -3, 6, 1, 6, 'mercan').box(-2, 0, -2, 4, 1, 4, 'kar'), .1, { cast: false }), 0, BZ); bos.visible = false;
      return { parcalar: [sec], temiz() { topla(); bos.visible = false; }, sec, async oyna(o) {
        topla(); const s = Z.mumlar(G().S), n = s.sira.length, yer = i => 1.7 + (4.5 / (n - 1)) * i; s.sira.forEach((q, i) => { if (i === s.eksik) { bos.position.x = yer(i); bos.visible = true; H.x = H.gx = yer(i); } else L.push(r.koy(yumak(q), yer(i), BZ)); }); SES.pof(); H.ad = 'Boş yere koy'; H.z = BZ + .6; H.gz = BZ; o.yaz('Boş yere hangi yumak gelecek?');
        const y = await sec.sor({ siklar: s.siklar.map(q => ({ m: yumak(q), ad: BOYAD[q.boy] + ' ' + RENKAD[q.renk] })), dogru: s.siklar.indexOf(s.dogru), ver: async () => { L.push(r.koy(yumak(s.dogru), H.x, BZ)); bos.visible = false; }, yanlis: async k => UI.say([['iplik', k > 1 ? 'Önce yalnız renkleri sırayla söyle. Sonra bir de boylarını söyle.' : 'Bu yumak sırayı bozdu. Renge de boya da birlikte bak.']]) }); if (!o.burada()) return false; Z.bitti(G().S, 'oruntu', y);
        for (let i = 0; i < 5; i++) { SES.nota(NOTA[i], .14); await UI.bekle(110); } H.x = H.gx = 4; H.z = BZ + .2; H.gz = BZ - .4; H.ad = 'Kovayı İplik’e ver'; topla(); await UI.say([['iplik', 'Tamam, sıra düzeldi! Bir de yağmur kovalarını saymam gerekiyor.']]); if (!o.burada()) return false;
        return carp(o, sec, 'carp2', 'iplik', { laf: (a, b) => `Bahçeye ${a} bulut gidecek. Her bulut ${b} damla taşıyor.`, sor: 'Hepsi kaç damla eder? Üstünde o sayı yazan kovayı getir.', kisa: (a, b) => `${a} bulut, her bulutta ${b} damla`, grup: 'bulut', esya: kova });
      } };
    }
  });

  /* ---------------- 6. Rüzgâr Yaylası: un terazisi ---------------- */
  kulube('yayla', {
    oda: 'yaylaici', is: 'Teraziye bak', kim: 'elek', ad: 'Elek Dede', ek: 'ye', yer: [5, 1.7, -.2], model: () => M.kisi({ coat: 'saman', hood: false, beard: 'kar', cap: 'yosun', apron: 1 }), gorev: 'Değirmenci evine gir, Elek Dede’ye yardım et', icGorev: 'Elek Dede’ye yardım et', soz: [['meltem', 'Dedem evde şenlik çöreğinin ununu tartıyor. Gözlükleri unlanmış, sayıları seçemiyor.'], ['meltem', 'Sen bir el atarsan un da köye bizimle gelir.']],
    giris: [['elek', 'Hoş geldin evladım. Ben Meltem’in dedesiyim, herkes bana Elek Dede der.'], ['elek', 'Şenlik çöreğinin ununu tartacağım. Gözlüğüm unlandı, ağırlıkları benim yerime seçer misin?']], sonra: [['elek', 'Yeni un öğüttük. Terazinin başına yine geçelim mi?']],
    son: [['elek', 'Un da şeker de gramı gramına tamam. Bu çörek kabarır da kabarır!'], ['findik', 'Kokusunu şimdiden duyar gibiyim.'], ['elek', 'Keseleri Lodos’a verdim. Şenlikten önce köyde olurlar.']],
    kur(r) {
      const agir = U.agirlik(r, { yer: [[2.2, 3.3], [3.5, 3.3], [4.8, 3.3], [6.2, 3.3], [3, 5], [5.6, 5]], kur: 'Teraziyi dene' });
      return { parcalar: [agir], agir, async oyna(o) {
        for (const [asili, ne] of [[0, 'un'], [1, 'şeker']]) {
          const s = Z.agirlik(G().S, asili); await UI.say(asili ? [['elek', `Sıra şekerde. Kefede ${s.asili} gramlık bir taş var. Hepsi birlikte tam ${s.hedef} gram olacak.`], ['elek', 'Eksik kalanı sen tamamla.']] : [['elek', `Un kesesi tam ${s.hedef} gram gelmeli.`], ['elek', 'Hangi ağırlıkları asarsak bu sayıyı buluruz? Toplayıp bak.']]); if (!o.burada()) return false; o.yaz(asili ? `Kefede ${s.asili} gram var. Toplam ${s.hedef} gram olsun` : `Ağırlıkların toplamı ${s.hedef} gram olsun`);
          const y = await agir.sor(Object.assign({}, s, { x: 3, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['elek', t < s.lazim ? 'Kefe yukarıda kaldı, biraz daha ağırlık gerekiyor.' : 'Kefe aşağıya indi, bu kadarı fazla.'], ...(n > 1 ? [['elek', asili ? `Önce eksiği bul. ${s.hedef} gramdan ${s.asili} gramı çıkar.` : 'Önce onlukları topla, sonra birlikleri ekle.']] : [])]) })); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); await UI.say([['elek', asili ? 'Şeker de tamam!' : 'Tam oldu! Kefeler aynı hizada duruyor.']]); if (!o.burada()) return false;
        } return true;
      } };
    }
  });

  /* ---------------- 7. İlk Kar: kapların altındaki yıldız ve pazarın mumları ---------------- */
  const kap = () => { const g = new T.Group(), k = mk(V().cyl(0, 0, 0, 4.4, 5, 'mercan').cyl(0, 5, 0, 3.4, 2, 'kehribar').cyl(0, 7, 0, 1.4, 2, 'komur')), y = K.mesh(V().box(-1, 0, 0, 3, 7, 1, 'isik').box(-3, 2, 0, 7, 3, 1, 'isik').box(-2, 1, 0, 5, 5, 1, 'altin'), .08, { cast: false }); y.position.set(0, .15, .1); g.add(k, y); g.userData.yak = a => { y.visible = a; k.position.y = a ? .85 : 0; }; g.userData.yak(false); return g; };
  const mumK = () => mk(V().box(-4, 0, -3, 8, 3, 6, 'komur2').box(-3, 3, -2, 1, 3, 1, 'kar').box(-1, 3, -2, 1, 4, 1, 'mercan').box(1, 3, -2, 1, 3, 1, 'altin').box(-2, 3, 1, 1, 4, 1, 'altin').box(1, 3, 1, 1, 3, 1, 'kar'));
  kulube('ilkkar', {
    oda: 'ilkkarici', is: 'Baharat terazisine bak', kim: 'zencefil', ad: 'Zencefil', ek: 'e', yer: [4.6, 1.8, -.1], model: () => M.kisi({ coat: 'yaprak', hood: false, hair: 'kahve', chef: 1, apron: 1, trim: 'kar' }), gorev: 'Kervan çadırına gir, Zencefil’e yardım et', icGorev: 'Zencefil’e yardım et', soz: [['kervan', 'Pazar hazır sayılır. Yalnız Zencefil çadırda mumları sayıyor, bir de yıldızı saklamış.'], ['kervan', 'Ağacın yıldızı onda. Çadıra uğrayıp ona yardım eder misin?']],
    giris: [['zencefil', 'Fındık, tam zamanında geldin! Ağacın yedek yıldızını baharat kaplarından birine koydum.'], ['zencefil', 'Kapların yerini değiştirirken hangisi olduğunu unutuyorum. Gözün keskinse yıldızı sen izle.']], sonra: [['zencefil', 'Yıldız yine kaplardan birinde. Bu sefer de bulabilir misin?']],
    son: [['zencefil', 'Yıldız cebimde, mumlar da kutularında. Pazar için her şey tamam!'], ['findik', 'O zaman Safran’a haber vereyim.'], ['zencefil', 'Söyle ona, zencefilli çay da ocakta!']],
    kur(r) {
      const izle = U.izle(r, { a: [1.8, 3.3], b: [6, 3.3], nesne: kap, cap: .42, al: 'Bu kaba bak', sira: 'Yıldız şimdi hangi kapta?', bekle: [3.8, 5.2] }), sec = U.sec(r, { yer: [[1.2, 3.6], [2.6, 3.6], [4.2, 3.6], [5.8, 3.4]], al: 'Kutuyu al', hedef: { x: 2.4, z: 2.2, r: 1.3, ad: 'Kutuyu tezgâha koy', gz: 1.3, gy: .9 } });
      return { parcalar: [izle, sec], izle, sec, async oyna(o) {
        o.yaz('Yıldızı gözden kaçırma'); const s = await izle.sor({ uret: k => Z.izle(G().S, k), yanlis: async n => UI.say([['zencefil', n > 1 ? 'Bunda da yok. Bu sefer daha yavaş kaydıracağım. Yalnız yıldızlı kaba bak.' : 'Burada yalnız tarçın var! Yıldız yeniden parlayacak, gözünü ondan ayırma.']]) }); if (!o.burada()) return false; Z.bitti(G().S, 'izle', s.yan); await UI.bekle(500); izle.topla(); await UI.say([['zencefil', 'Yıldızı buldun! Şimdi sıra pazarın mumlarında.']]); if (!o.burada()) return false;
        return await carp(o, sec, 'carp', 'zencefil', { laf: (a, b) => `Pazarda ${a} tezgâh var. Her tezgâhta ${b} mum yanacak.`, sor: 'Kaç mumluk kutu gerekiyor? Doğru kutuyu tezgâha koy.', kisa: (a, b) => `${a} tezgâh, her tezgâhta ${b} mum`, grup: 'tezgâh', esya: mumK }) && await carp(o, sec, 'carp2', 'zencefil', { laf: (a, b) => `Kervan ${a} gün yolda kalacak. Çadırda günde ${b} mum yakıyoruz.`, sor: 'Yol için kaç mum ayırayım? O kutuyu da getir.', kisa: (a, b) => `${a} gün, günde ${b} mum`, grup: 'gün', esya: mumK });
      } };
    }
  });
})();
