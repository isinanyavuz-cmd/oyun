/* Yeni bölümlerin kulübelerindeki işler. Her kulübede bir köylünün yardıma ihtiyacı vardır; sayılar ve desenler zihin.js'ten,
   iş parçaları ugras.js'ten gelir. İş bitince ödül yoktur: bölümün son adımı açılır (kayıtta ev: 1, bk. yil.js evKaldi).
   İş aşamalardan oluşur (adim). Yarım kalan iş kayıtta durur (U.yarim, ek anahtar k_), kulübeye yeniden girilince aynı aşamadan, aynı soruyla sürer. */
(function () {
  'use strict';
  const T = THREE, K = window.K, M = K.models, UI = K.ui, SES = K.ses, Z = K.zihin, U = K.ugras, Y = K.yil, { V } = Y, G = () => K.oyun, NOTA = ['C5', 'D5', 'E5', 'G5', 'A5'];
  const mk = (v, s, o) => K.mesh(v, s || .1, Object.assign({ ground: 0 }, o));
  UI.kisiEkle('olta', 'Olta Reis'); UI.kisiEkle('iplik', 'İplik'); UI.kisiEkle('elek', 'Elek Dede'); UI.kisiEkle('zencefil', 'Zencefil'); UI.kisiEkle('reyhan', 'Reyhan'); UI.kisiEkle('mina', 'Mina'); UI.kisiEkle('petek', 'Petek Teyze'); UI.kisiEkle('merih', 'Merih'); UI.kisiEkle('tini', 'Tını'); UI.kisiEkle('filiz', 'Filiz'); UI.kisiEkle('sedef', 'Sedef'); UI.kisiEkle('civil', 'Cıvıl'); UI.kisiEkle('ebru', 'Ebru'); UI.kisiEkle('cira', 'Çıra'); UI.kisiEkle('demir', 'Demir'); UI.kisiEkle('boncuk', 'Boncuk'); UI.kisiEkle('cakil', 'Çakıl'); UI.kisiEkle('isil', 'Işıl'); UI.kisiEkle('yelken', 'Yelken'); UI.kisiEkle('toprak', 'Toprak'); UI.kisiEkle('pastel', 'Pastel'); UI.kisiEkle('irmak', 'Irmak'); UI.kisiEkle('kalkan', 'Kalkan'); UI.kisiEkle('zemberek', 'Zemberek'); UI.kisiEkle('pervane', 'Pervane'); UI.kisiEkle('defne', 'Defne'); UI.kisiEkle('somun', 'Somun'); UI.kisiEkle('vanilya', 'Vanilya'); UI.kisiEkle('kutay', 'Kutay');

  /* t: { oda, is: odadaki işin adı, kim, model, yer: [x, z, yön], gorev, soz, giris, son, sonra, kur(r) -> { parcalar, adim: [async o => bitti mi] } }
     o.burada() yanlışsa oyuncu odadan çıkmıştır; o.anlat(sözler, metin ya da işlev) görevi söyler, "Görevi hatırlat" için saklar ve üstteki kısa görevi değiştirir;
     o.soru(f) aşamanın sorusunu bir kez üretir; o.hal() sor()'a verilir ki parçanın yarım hâli saklansın; o.yan(n) yanlışları aşamalar boyunca toplar */
  const kulube = (k, t) => {
    Y.kulube[k] = { gorev: t.gorev, soz: t.soz }; const eski = K.odalar[t.oda], d = () => Y.d(k);
    K.odalar[t.oda] = () => {
      const r = eski(), q = r.isler.find(i => i.ad === t.is), o = t.kur(r), h = r.hazirla, gy = r.gorevYaz, gn = r.guncel, m = t.model(), yr = U.yarim('k_' + k); let sira = 0, suruyor = false, yazi = null, laf = null;
      r.koy(m, t.yer[0], t.yer[1], t.yer[2] || 0); r.daire(t.yer[0], t.yer[1], .36); r.guncel = (dt, z) => { if (gn) gn.call(r, dt, z); Y.poz(m, z, 0); };
      r.hazirla = () => { sira++; suruyor = false; yazi = laf = null; if (d().ev && yr.al() && yr.al().ilk) yr.bitir(); if (h) h.call(r); o.parcalar.forEach(p => p.birak()); if (o.temiz) o.temiz(); };
      r.gorevYaz = () => suruyor ? (typeof yazi === 'function' ? yazi() : yazi) || t.gorev : d().ev ? gy() : t.icGorev;
      const basla = async dev => {
        const n = sira, burada = () => n === sira && G().oda === r; suruyor = true; yazi = laf = null; if (!yr.al()) yr.kur({ ilk: d().ev ? 0 : 1 }); G().hud();
        if (dev) UI.bildir('Kaldığın yerden devam ediyorsun.'); else await UI.say(d().ev ? t.sonra : t.giris); if (!burada()) return;
        const a = { burada, soru: yr.soru, hal: yr.hal, yan(y) { const q = yr.al(); return (q.y = (q.y || 0) + y); }, async anlat(L, f) { laf = L; await UI.say(L); if (!burada()) return false; yazi = f; G().hud(); return true; } };
        while (yr.al().a < o.adim.length) { const i = yr.al().a; if (!await o.adim[i](a) || !burada()) return; yazi = laf = null; yr.gec(); }
        yr.bitir();
        const ilk = !d().ev; d().ev = 1; suruyor = false; G().hud(); G().kaydet(); SES.basari(); await UI.say(ilk ? t.son : [[t.kim, 'Eline sağlık. Bunlar da hazır oldu.']]);
      };
      const konus = { x: t.yer[0], z: t.yer[1], r: 1.7, serbest: true, ad: () => t.ad + '’' + t.ek + (d().ev ? ' yine yardım et' : ' yardım et'), kosul: () => !suruyor && !yr.al(), yap: () => basla() }; r.isler.push(konus); q.kosul = () => !suruyor;
      const gir = r.girince; r.girince = async () => { if (yr.al() && !suruyor) { basla(true).catch(G().hata); return; } if (gir) await gir.call(r); }; r.anlat = () => laf;
      r._kulube = Object.assign(o, { kisi: t.yer }); return r;
    };
  };

  /* Zihinden çarpma: doğru sayılı eşyayı seçip götürmek. laf(a, b): söylenen iş, kisa(a, b): üstte duran yazı, grup: sayılan şey */
  async function carp(o, sec, tur, kim, a) {
    const s = o.soru(() => Z.siparis(G().S, tur)); if (!await o.anlat([[kim, a.laf(s.a, s.b)], [kim, a.sor]], a.kisa(s.a, s.b))) return false;
    const y = await sec.sor({ ...o.hal(), siklar: s.siklar.map(n => ({ m: a.esya(), yazi: n, ad: String(n) })), dogru: s.siklar.indexOf(s.dogru), yanlis: async () => UI.say([[kim, 'Bu sayı tutmadı. Bir de şöyle düşün.'], [kim, Z.kisayol(s.a, s.b, a.grup)]]) }); if (!o.burada()) return false;
    Z.bitti(G().S, tur, y); if (tur === 'carp') Z.tabloYaz(G().S, s.a, s.b, y); return true;
  }
  /* Bölme: eşit gruplara dizmek */
  async function bol(o, tepsi, kim, a) {
    const s = o.soru(() => Z.siparis(G().S, 'bol')); if (!await o.anlat([[kim, a.laf(s.n, s.b)], [kim, a.sor]], () => a.kisa(s.n, s.b, tepsi.kac()))) return false;
    const y = await tepsi.sor({ ...o.hal(), birim: s.b, dogru: s.dogru, yanlis: async (n, dizilen) => UI.say([[kim, dizilen < s.dogru ? 'Bunlar yetmedi, geriye daha var.' : 'Bu kadarı fazla oldu.'], ...(n > 1 ? [[kim, `Önce ${s.dogru > 5 ? 5 : 2} ${a.grup} say, ${(s.dogru > 5 ? 5 : 2) * s.b} eder. Sonra ${s.n} olana kadar devam et.`]] : [])]) }); if (!o.burada()) return false;
    Z.bitti(G().S, 'bol', y); if (s.dogru < 10) Z.tabloYaz(G().S, s.b, s.dogru, y); return true;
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
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [o => carp(o, sec, 'carp', 'tomurcuk', A[0]), o => carp(o, sec, 'carp', 'tomurcuk', A[1]), o => bol(o, tepsi, 'tomurcuk', { laf: (n, b) => `Şimdi ${n} mektubu desteleyeceğiz. Her destede ${b} mektup olacak.`, sor: 'Kaç deste çıkar? Desteleri rafa dizelim, bitince bana ver.', kisa: (n, b, k) => `${n} mektup, her destede ${b} mektup. Dizilen: ${k}`, grup: 'deste' })] };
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
      r.anlatSonra = () => sira.tekrar(); const vur = async (i, ms) => { const b = can[i].m.userData.b; SES.nota(['C5', 'E5', 'G5', 'C6'][i], .22); K.toz.at('kor', X[i], 1.2, 3.3, 5, { v: .8, vy: 1.2, l: .5, s: .06 }); await UI.anim(ms, q => { b.rotation.z = Math.sin(q * 9.4) * .22 * (1 - q); b.position.y = Math.sin(Math.min(1, q * 2) * 3.14) * .22; }); b.rotation.z = b.position.y = 0; }, sira = U.sira(r, { cal: X.map((x, i) => ({ x, z: 3.3, r: 1.05, vur: ms => vur(i, ms) })), ad: 'Çana dokun' });
      return { parcalar: [tepsi, sira], temiz: () => goster(false), tepsi, sira, canlar: X.map(x => [x, 4]), adim: [
        o => bol(o, tepsi, 'olta', { laf: (n, b) => `Sabah ${n} balık tuttum. Her kasaya ${b} balık koyacağım.`, sor: 'Kaç kasa gerekiyor? Boş kasaları rafa diz, bitince masaya ver.', kisa: (n, b, k) => `${n} balık, her kasaya ${b} balık. Dizilen: ${k}`, grup: 'kasa' }),
        o => sarkisi(o, 0), o => sarkisi(o, 1)
      ] };
      async function sarkisi(o, k) {
        goster(true); SES.pof(); if (!await o.anlat([['olta', (k ? 'Çok güzel! Şarkının ikinci yarısı biraz daha uzun.' : 'Kasalar tamam.') + ' Şamandıraların şarkısını dinle, sonra aynı sırayla çanlara dokun.']], 'Çanlara duyduğun sırayla dokun')) return false;
        const y = await sira.sor({ sira: o.soru(() => Z.sarki(G().S, k)), async yanlis(n) { UI.bildir(n > 1 ? 'Çanlar şarkıyı bu sefer daha yavaş çalacak.' : 'Sıra karıştı. Şarkıyı bir daha dinleyelim.'); await UI.bekle(1600); } }); if (!o.burada()) return false;
        const t = o.yan(y); if (k) { Z.bitti(G().S, 'sarki', t); goster(false); } return true;
      }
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
      return { parcalar: [sec], temiz() { topla(); bos.visible = false; }, sec, adim: [async o => {
        topla(); const s = o.soru(() => Z.mumlar(G().S)), n = s.sira.length, yer = i => 1.7 + (4.5 / (n - 1)) * i; s.sira.forEach((q, i) => { if (i === s.eksik) { bos.position.x = yer(i); bos.visible = true; H.x = H.gx = yer(i); } else L.push(r.koy(yumak(q), yer(i), BZ)); }); SES.pof(); H.ad = 'Boş yere koy'; H.z = BZ + .6; H.gz = BZ; if (!await o.anlat([['iplik', 'Yumaklar bir düzene göre dizili ama birinin yeri boş. Renklerine ve boylarına bakıp eksik olanı boş yere koy.']], 'Boş yere hangi yumak gelecek?')) return false;
        const y = await sec.sor({ ...o.hal(), siklar: s.siklar.map(q => ({ m: yumak(q), ad: BOYAD[q.boy] + ' ' + RENKAD[q.renk] })), dogru: Z.mumYeri(s), ver: async () => { L.push(r.koy(yumak(s.dogru), H.x, BZ)); bos.visible = false; }, yanlis: async k => UI.say([['iplik', k > 1 ? 'Önce yalnız renkleri sırayla söyle. Sonra bir de boylarını söyle.' : 'Bu yumak sırayı bozdu. Renge de boya da birlikte bak.']]) }); if (!o.burada()) return false; Z.bitti(G().S, 'oruntu', y);
        for (let i = 0; i < 5; i++) { SES.nota(NOTA[i], .14); await UI.bekle(110); } await UI.say([['iplik', 'Tamam, sıra düzeldi! Bir de yağmur kovalarını saymam gerekiyor.']]); return o.burada();
      }, o => {
        topla(); bos.visible = false; H.x = H.gx = 4; H.z = BZ + .2; H.gz = BZ - .4; H.ad = 'Kovayı İplik’e ver'; return carp(o, sec, 'carp2', 'iplik', { laf: (a, b) => `Bahçeye ${a} bulut gidecek. Her bulut ${b} damla taşıyor.`, sor: 'Hepsi kaç damla eder? Üstünde o sayı yazan kovayı getir.', kisa: (a, b) => `${a} bulut, her bulutta ${b} damla`, grup: 'bulut', esya: kova });
      }] };
    }
  });

  /* ---------------- 6. Rüzgâr Yaylası: un terazisi ---------------- */
  kulube('yayla', {
    oda: 'yaylaici', is: 'Teraziye bak', kim: 'elek', ad: 'Elek Dede', ek: 'ye', yer: [5, 1.7, -.2], model: () => M.kisi({ coat: 'saman', hood: false, beard: 'kar', cap: 'yosun', apron: 1 }), gorev: 'Değirmenci evine gir, Elek Dede’ye yardım et', icGorev: 'Elek Dede’ye yardım et', soz: [['meltem', 'Dedem evde şenlik çöreğinin ununu tartıyor. Gözlükleri unlanmış, sayıları seçemiyor.'], ['meltem', 'Sen bir el atarsan un da köye bizimle gelir.']],
    giris: [['elek', 'Hoş geldin evladım. Ben Meltem’in dedesiyim, herkes bana Elek Dede der.'], ['elek', 'Şenlik çöreğinin ununu tartacağım. Gözlüğüm unlandı, ağırlıkları benim yerime seçer misin?']], sonra: [['elek', 'Yeni un öğüttük. Terazinin başına yine geçelim mi?']],
    son: [['elek', 'Un da şeker de gramı gramına tamam. Bu çörek kabarır da kabarır!'], ['findik', 'Kokusunu şimdiden duyar gibiyim.'], ['elek', 'Keseleri Lodos’a verdim. Şenlikten önce köyde olurlar.']],
    kur(r) {
      const agir = U.agirlik(r, { yer: [[2.2, 3.3], [3.5, 3.3], [4.8, 3.3], [6.2, 3.3], [3, 5], [5.6, 5]], kur: 'Teraziyi dene' });
      const tart = async (o, asili) => {
        const s = o.soru(() => Z.agirlik(G().S, asili)); if (!await o.anlat(asili ? [['elek', `Sıra şekerde. Kefede ${s.asili} gramlık bir taş var. Hepsi birlikte tam ${s.hedef} gram olacak.`], ['elek', 'Eksik kalanı sen tamamla.']] : [['elek', `Un kesesi tam ${s.hedef} gram gelmeli.`], ['elek', 'Hangi ağırlıkları asarsak bu sayıyı buluruz? Toplayıp bak.']], asili ? `Kefede ${s.asili} gram var. Toplam ${s.hedef} gram olsun` : `Ağırlıkların toplamı ${s.hedef} gram olsun`)) return false;
        const y = await agir.sor({ ...s, ...o.hal(), x: 3, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['elek', t < s.lazim ? 'Kefe yukarıda kaldı, biraz daha ağırlık gerekiyor.' : 'Kefe aşağıya indi, bu kadarı fazla.'], ...(n > 1 ? [['elek', asili ? `Önce eksiği bul. ${s.hedef} gramdan ${s.asili} gramı çıkar.` : 'Önce onlukları topla, sonra birlikleri ekle.']] : [])]) }); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); await UI.say([['elek', asili ? 'Şeker de tamam!' : 'Tam oldu! Kefeler aynı hizada duruyor.']]); return o.burada();
      };
      return { parcalar: [agir], agir, adim: [o => tart(o, 0), o => tart(o, 1)] };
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
      return { parcalar: [izle, sec], izle, sec, adim: [async o => {
        if (!await o.anlat([['zencefil', 'Yıldız kapların birinde parlayacak, sonra kaplar yer değiştirecek. Gözünü o kaptan ayırma ve sonunda ona dokun.']], 'Yıldızı gözden kaçırma')) return false; const s = await izle.sor({ uret: k => Z.izle(G().S, k), yanlis: async n => UI.say([['zencefil', n > 1 ? 'Bunda da yok. Bu sefer daha yavaş kaydıracağım. Yalnız yıldızlı kaba bak.' : 'Burada yalnız tarçın var! Yıldız yeniden parlayacak, gözünü ondan ayırma.']]) }); if (!o.burada()) return false; Z.bitti(G().S, 'izle', s.yan); await UI.bekle(500); izle.topla(); await UI.say([['zencefil', 'Yıldızı buldun! Şimdi sıra pazarın mumlarında.']]); return o.burada();
      }, o => carp(o, sec, 'carp', 'zencefil', { laf: (a, b) => `Pazarda ${a} tezgâh var. Her tezgâhta ${b} mum yanacak.`, sor: 'Kaç mumluk kutu gerekiyor? Doğru kutuyu tezgâha koy.', kisa: (a, b) => `${a} tezgâh, her tezgâhta ${b} mum`, grup: 'tezgâh', esya: mumK }), o => carp(o, sec, 'carp2', 'zencefil', { laf: (a, b) => `Kervan ${a} gün yolda kalacak. Çadırda günde ${b} mum yakıyoruz.`, sor: 'Yol için kaç mum ayırayım? O kutuyu da getir.', kisa: (a, b) => `${a} gün, günde ${b} mum`, grup: 'gün', esya: mumK })] };
    }
  });
  /* Bir kap altındaki nesneyi izlemek ve doğru yazılı eşyayı götürmek: yolculuk bölümlerinin ortak adımları */
  const kapta = async (o, izle, kim, a) => {
    if (!await o.anlat([[kim, a.anlat]], a.kisa)) return false; const s = await izle.sor({ uret: k => Z.izle(G().S, k), yanlis: async n => UI.say([[kim, n > 1 ? a.yanlis2 : a.yanlis]]) }); if (!o.burada()) return false; Z.bitti(G().S, 'izle', s.yan); await UI.bekle(500); izle.topla(); await UI.say([[kim, a.son]]); return o.burada();
  };
  const yazili = async (o, sec, kim, tur, s, a) => {
    if (!await o.anlat([[kim, a.laf], [kim, a.sor]], a.kisa)) return false;
    const y = await sec.sor({ ...o.hal(), siklar: s.siklar.map(n => ({ m: a.esya(), yazi: n, yaziB: a.yaziB, ad: String(n) })), dogru: s.siklar.indexOf(s.dogru), yanlis: async () => UI.say([[kim, 'Bu tutmadı. Bir de şöyle düşün.'], [kim, a.ipucu]]) }); if (!o.burada()) return false; Z.bitti(G().S, tur, y); return true;
  };

  /* ---------------- 8. Altınkum Vahası: hurma tabakları ve baharat terazisi ---------------- */
  const tabak = n => { const v = V().cyl(0, 0, 0, 5.4, 1, 'kehribar'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-4 + i % 4 * 2, 1, i < 4 ? -2 : 1, 1, 2, 2, i % 3 ? 'kahve' : 'yaprak'); return mk(v, M.S); };
  kulube('col', {
    oda: 'colici', is: 'Hurmalara bak', kim: 'reyhan', ad: 'Reyhan', ek: 'a', yer: [4.6, 1.7, -.2], model: () => M.kisi({ s: .078, coat: 'camgobegi', hood: false, hair: 'komur', shawl: 'kehribar', apron: 1, trim: 'kum' }), gorev: 'Çadıra gir, Reyhan’a yardım et', icGorev: 'Reyhan’a yardım et', soz: [['fenek', 'Reyhan çadırda konuklar için hurma hazırlıyor. Tabaklar bir türlü denk gelmiyor.'], ['fenek', 'Ona yardım edersen pınarı aç karnına uyandırmayız!']],
    giris: [['reyhan', 'Hoş geldin Fındık! Pınar uyanınca bütün vaha buraya gelecek.'], ['reyhan', 'Hurmaları tabaklara eşit dizmem gerekiyor. Sonra da baharatı tartacağız.']], sonra: [['reyhan', 'Yeni hurmalar toplandı. Birlikte hazırlayalım mı?']],
    son: [['reyhan', 'Tabaklar eşit, baharat da tam. Kimse kimseye “seninki çok” diyemez!'], ['findik', 'Bir tane tadabilir miyim?'], ['reyhan', 'İki tane al. Biri de Fenek için.']],
    kur(r) {
      const tepsi = U.tepsi(r, { yigin: [5.2, 4.7], raf: [2.6, 4.3], esya: tabak, al: 'Bir tabak daha koy', indir: 'Bir tabak geri al', kur: { x: 3.4, z: 2.2, r: 1.2, ad: 'Tabakları tezgâha ver', gx: 3, gz: 1.3 } }), agir = U.agirlik(r, { yer: [[1.4, 3.3], [2.7, 3.3], [4, 3.3], [5.3, 3.3], [2.4, 5], [4.8, 5]], kur: 'Teraziyi dene' });
      return { parcalar: [tepsi, agir], tepsi, agir, adim: [o => bol(o, tepsi, 'reyhan', { laf: (n, b) => `Bugün ${n} hurma topladım. Her tabağa ${b} hurma koyacağım.`, sor: 'Kaç tabak çıkar? Tabakları rafa diz, bitince tezgâha ver.', kisa: (n, b, k) => `${n} hurma, her tabağa ${b} hurma. Dizilen: ${k}`, grup: 'tabak' }), async o => {
        const s = o.soru(() => Z.agirlik(G().S, 1)); if (!await o.anlat([['reyhan', `Terazide ${s.asili} gram tarçın var. Baharat kesesi tam ${s.hedef} gram olacak.`], ['reyhan', 'Eksik kalanı ağırlıklarla sen tamamla.']], `Terazide ${s.asili} gram var. Toplam ${s.hedef} gram olsun`)) return false;
        const y = await agir.sor({ ...s, ...o.hal(), x: 2.6, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['reyhan', t < s.lazim ? 'Biraz hafif kaldı. Bir şey daha ekle.' : 'Biraz ağır oldu. Birini geri al.'], ...(n > 1 ? [['reyhan', `Önce eksiği bul. ${s.hedef} gramdan ${s.asili} gramı çıkar.`]] : [])]) }); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); return true;
      }] };
    }
  });

  /* ---------------- 9. Kristal Mağara: numaralı lambalar ve vagon yükü ---------------- */
  const lambaM = c => mk(V().box(-3, 0, -3, 6, 1, 6, 'komur').box(-2, 1, -2, 4, 5, 4, c).box(-3, 6, -3, 6, 1, 6, 'komur').box(-1, 7, 0, 2, 2, 1, 'gri')), sandik = () => mk(V().box(-5, 0, -3, 10, 5, 6, 'kahve').box(-5, 2, -3, 10, 1, 6, 'komur2').box(-3, 5, -2, 2, 2, 2, 'mor').box(0, 5, -1, 2, 3, 2, 'camgobegi').box(2, 5, -2, 2, 1, 2, 'kor'));
  kulube('kristal', {
    oda: 'kristalici', is: 'Kristallere bak', kim: 'mina', ad: 'Mina', ek: 'ya', yer: [5.2, 1.8, -.2], model: () => M.kisi({ s: .072, coat: 'mor', coat2: 'mor', cap: 'altin', trim: 'gri', button: 'altin' }), gorev: 'Madenci evine gir, Mina’ya yardım et', icGorev: 'Mina’ya yardım et', soz: [['tunel', 'Mina madenci evinde lambaları numaralıyor. Birinin numarası silinmiş.'], ['tunel', 'O bitmeden tüneli güvenle açamayız. Ona yardım eder misin?']],
    giris: [['mina', 'Merhaba, ben Mina. Tünelin lambalarına ben bakıyorum.'], ['mina', 'Lambalar bir kurala göre numaralanır. Kuralı bulursak eksik lambayı da buluruz.']], sonra: [['mina', 'Yeni bir tünelin lambalarını diziyorum. Yine bakar mısın?']],
    son: [['mina', 'Lambalar sıralı, sandıklar hazır. Tünel artık hem parlak hem güvenli!'], ['findik', 'Karanlıkta kaybolmak artık çok zor.'], ['mina', 'Kaybolan olursa numaraları saysın, yolunu bulur.']],
    kur(r) {
      const BZ = 2.4, sec = U.sec(r, { yer: [[1.6, 5], [3.2, 5.2], [4.9, 5.2], [6.5, 5]], al: 'Bunu al', hedef: { x: 4, z: BZ + .6, r: 1.1, ad: 'Boş yere koy', gz: BZ, gy: 0, kucul: 0 } }), H = r.isler[r.isler.length - 1]; let L = []; const topla = () => { L.forEach(U.at); L = []; }, bos = r.koy(U.tabela('?', { zemin: 'mercan', renk: 'isik' }), 4, BZ); bos.scale.setScalar(.9); bos.visible = false;
      return { parcalar: [sec], temiz() { topla(); bos.visible = false; }, sec, adim: [async o => {
        topla(); const s = o.soru(() => Z.dizi(G().S)), n = s.dizi.length, yer = i => 1.2 + (5.6 / (n - 1)) * i; s.dizi.forEach((x, i) => { if (i === s.bos) { bos.position.x = yer(i); bos.visible = true; H.x = H.gx = yer(i); return; } const m = r.koy(lambaM(i % 2 ? 'altin' : 'turuncu'), yer(i), BZ), l = U.tabela(x); m.scale.setScalar(.75); l.scale.setScalar(.92); l.position.set(0, .86, .1); m.add(l); L.push(m); }); H.ad = 'Boş yere koy'; H.z = BZ + .6; H.gz = BZ; SES.pof();
        const t = await yazili(o, sec, 'mina', 'dizi', s, { laf: 'Lambaların numaralarına soldan sağa bak. Hepsi aynı kurala uyuyor.', sor: 'Soru işaretinin yerine hangi numaralı lamba gelecek?', kisa: 'Kuralı bul: ' + s.dizi.map((x, i) => i === s.bos ? '?' : x).join(', '), ipucu: s.kural, yaziB: .85, esya: () => lambaM('camgobegi') }); if (t) { topla(); bos.visible = false; } return t;
      }, o => { topla(); bos.visible = false; H.x = H.gx = 4; H.z = BZ; H.gz = BZ - .6; H.ad = 'Sandığı Mina’ya ver'; return carp(o, sec, 'carp2', 'mina', { laf: (a, b) => `Bugün ${a} vagon yola çıkacak. Her vagonda ${b} kristal olacak.`, sor: 'Hepsi kaç kristal eder? Üstünde o sayı yazan sandığı getir.', kisa: (a, b) => `${a} vagon, her vagonda ${b} kristal`, grup: 'vagon', esya: sandik }); }] };
    }
  });

  /* ---------------- 10. Arı Vadisi: çiçek tacı ve bal petekleri ---------------- */
  const cicekM = q => { const c = ['mercan', 'altin', 'mor'][q.renk], b = 1 + q.boy; return mk(V().box(-1, 0, -1, 2, 1, 2, 'yesil').box(-1 - b, 1, -1, 2 + b * 2, 1, 2, c).box(-1, 1, -1 - b, 2, 1, 2 + b * 2, c).box(-b, 1, -b, b * 2, 2, b * 2, c).box(-1, 3, -1, 2, 1, 2, q.renk === 1 ? 'kahve' : 'altin'), .1); }, balM = () => mk(V().cyl(0, 0, 0, 3.6, 5, 'altin').cyl(0, 5, 0, 4, 1, 'mercan').box(-2, 1, 3, 4, 3, 1, 'kar'));
  kulube('cicek', {
    oda: 'cicekici', is: 'Ballara bak', kim: 'petek', ad: 'Petek Teyze', ek: 'ye', yer: [5.1, 1.7, -.2], model: () => M.kisi({ coat: 'kar', coat2: 'kar', hood: false, hair: 'kahve', cap: 'saman', apron: 1, trim: 'altin', button: 'altin' }), gorev: 'Kovan eve gir, Petek Teyze’ye yardım et', icGorev: 'Petek Teyze’ye yardım et', soz: [['vizil', 'Petek Teyze kovan evde dev çiçeğin tacını örüyor, vız! Bir çiçeğin yerini karıştırdı.'], ['vizil', 'Taç bitmeden tören olmaz. Ona yardım eder misin?']],
    giris: [['petek', 'Hoş geldin kuzum. Ben bu vadinin arıcısıyım.'], ['petek', 'Dev çiçek açılınca ona bir taç takacağız. Çiçekler hem renk hem boy sırasıyla diziliyor.']], sonra: [['petek', 'Yeni bir taç örüyorum. Çiçeklerin sırasına bakar mısın?']],
    son: [['petek', 'Taç da bal da hazır. Dev çiçek kendini kraliçe sanacak!'], ['findik', 'Kraliçe arı kıskanmasın.'], ['petek', 'Ona da küçük bir taç ördüm, merak etme.']],
    kur(r) {
      const BZ = 2.5, sec = U.sec(r, { yer: [[2.2, 4.7], [3.4, 5], [4.7, 5], [5.9, 4.7]], cap: .34, al: 'Bunu al', hedef: { x: 4, z: BZ + .6, r: 1.1, ad: 'Boş yere koy', gz: BZ, gy: 0, kucul: 0 } }), H = r.isler[r.isler.length - 1]; let L = []; const topla = () => { L.forEach(U.at); L = []; }, AD = [['kırmızı', 'sarı', 'mor'], ['küçük', 'orta', 'büyük']], bos = r.koy(mk(V().box(-3, 0, -3, 6, 1, 6, 'yesil').box(-2, 0, -2, 4, 1, 4, 'kar'), .1, { cast: false }), 0, BZ); bos.visible = false;
      return { parcalar: [sec], temiz() { topla(); bos.visible = false; }, sec, adim: [async o => {
        topla(); const s = o.soru(() => Z.mumlar(G().S)), n = s.sira.length, yer = i => 1.4 + (4.9 / (n - 1)) * i; s.sira.forEach((q, i) => { if (i === s.eksik) { bos.position.x = yer(i); bos.visible = true; H.x = H.gx = yer(i); } else L.push(r.koy(cicekM(q), yer(i), BZ)); }); SES.pof(); H.ad = 'Boş yere koy'; H.z = BZ + .6; H.gz = BZ; if (!await o.anlat([['petek', 'Taçtaki çiçekler bir düzene göre tekrar ediyor. Eksik çiçeğin rengini ve boyunu bulup yerine koy.']], 'Taçtaki boş yere hangi çiçek gelecek?')) return false;
        const y = await sec.sor({ ...o.hal(), siklar: s.siklar.map(q => ({ m: cicekM(q), ad: AD[1][q.boy] + ' ' + AD[0][q.renk] })), dogru: Z.mumYeri(s), ver: async () => { L.push(r.koy(cicekM(s.dogru), H.x, BZ)); bos.visible = false; }, yanlis: async k => UI.say([['petek', k > 1 ? 'Önce renkleri baştan say. Sonra küçük mü, büyük mü diye bak.' : 'Bu çiçek düzeni bozdu kuzum. Komşularına bir daha bak.']]) }); if (!o.burada()) return false; Z.bitti(G().S, 'oruntu', y); for (let i = 0; i < 5; i++) { SES.nota(NOTA[i], .14); await UI.bekle(110); } await UI.say([['petek', 'Taç çok güzel oldu! Şimdi balları sayalım.']]); return o.burada();
      }, o => { topla(); bos.visible = false; H.x = H.gx = 4; H.z = BZ + .2; H.gz = BZ - .4; H.ad = 'Kavanozu Petek Teyze’ye ver'; return carp(o, sec, 'carp', 'petek', { laf: (a, b) => `Bahçede ${a} kovan var. Her kovandan ${b} kaşık bal aldım.`, sor: 'Hepsi kaç kaşık eder? O sayının yazdığı kavanozu getir.', kisa: (a, b) => `${a} kovan, her kovandan ${b} kaşık`, grup: 'kovan', esya: balM }); }] };
    }
  });

  /* ---------------- 11. Yıldız Tepesi: kayıp mercek ve gözlem saati ---------------- */
  const fincan = () => { const g = new T.Group(), k = mk(V().cyl(0, 0, 0, 4.4, 5, 'gece').cyl(0, 5, 0, 3.6, 1, 'altin').cyl(0, 6, 0, 2, 1, 'gece').box(-1, 2, 4, 2, 2, 1, 'altin')), y = K.mesh(V().cyl(0, 0, 0, 3.2, 2, 'buzisi').cyl(0, 0, 0, 3.8, 1, 'altin').cyl(0, 2, 0, 1.6, 1, 'kar'), .09, { cast: false }); y.position.set(0, .05, .05); g.add(k, y); g.userData.yak = a => { y.visible = a; k.position.y = a ? .85 : 0; }; g.userData.yak(false); return g; }, saatM = () => mk(V().box(-5, 0, -2, 10, 1, 4, 'kahve').cyl(0, 1, 0, 4, 1, 'altin').box(-4, 1, -1, 8, 7, 3, 'gece').box(-3, 2, 2, 6, 5, 1, 'kar').box(-1, 8, 0, 2, 1, 1, 'altin'));
  kulube('yildiz', {
    oda: 'yildizici', is: 'Yıldız haritasına bak', kim: 'merih', ad: 'Merih', ek: 'e', yer: [3.9, 1.7, -.1], model: () => M.kisi({ s: .075, coat: 'gece', coat2: 'gece', hood: false, hair: 'yaprak', glass: 1, trim: 'altin', button: 'altin' }), gorev: 'Gözcü evine gir, Merih’e yardım et', icGorev: 'Merih’e yardım et', soz: [['puhu', 'Merih gözcü evinde bu gecenin saatlerini yazıyor. Bir de küçük merceği kaybetti, huu!'], ['puhu', 'Ona yardım edersen kubbeyi açabiliriz.']],
    giris: [['merih', 'Selam! Ben Merih. Gökyüzü defterini ben tutuyorum.'], ['merih', 'Küçük merceği fincanlardan birinin altına koydum. Ama fincanlar hep yer değiştiriyor!']], sonra: [['merih', 'Mercek yine fincanların altında. Bir daha bulur musun?']],
    son: [['merih', 'Mercek de saatler de tamam. Kuyruklu yıldızı kaçırmayacağız!'], ['findik', 'Geç kalırsa ona da saati söyleriz.'], ['merih', 'O hiç geç kalmaz. Yetmiş yıldır tam vaktinde geliyor.']],
    kur(r) {
      const izle = U.izle(r, { a: [1.6, 3.4], b: [5.8, 3.4], nesne: fincan, cap: .42, al: 'Bu fincana bak', sira: 'Mercek şimdi hangi fincanda?', bekle: [3.7, 5.2] }), sec = U.sec(r, { yer: [[1.2, 3.9], [2.9, 4.5], [4.7, 4.5], [6.4, 3.9]], al: 'Saati al', hedef: { x: 2.4, z: 2.2, r: 1.2, ad: 'Saati tezgâha koy', gz: 1.3, gy: .9 } });
      const zaman = async (o, a) => { const s = o.soru(() => Z.sure(G().S)); return yazili(o, sec, 'merih', 'sure', s, { laf: a.laf(Z.saat(s.bas), s.sure), sor: 'Saat kaçta biter? O saati gösteren saati tezgâha koy.', kisa: a.kisa(Z.saat(s.bas), s.sure), ipucu: s.ipucu, esya: saatM, yaziB: .62 }); };
      return { parcalar: [izle, sec], izle, sec, adim: [o => kapta(o, izle, 'merih', { anlat: 'Mercek bir fincanın altında parlayacak, sonra fincanlar yer değiştirecek. Gözünü ondan ayırma.', kisa: 'Merceğin olduğu fincanı gözden kaçırma', yanlis: 'Burada yalnız bir toz tanesi var. Mercek yeniden parlayacak, iyi izle.', yanlis2: 'Bu da boş çıktı. Bu kez daha yavaş kaydıracağım.', son: 'Merceği buldun! Şimdi defterdeki saatleri tamamlayalım.' }),
        o => zaman(o, { laf: (b, n) => `Ay gözlemi saat ${b} olunca başlayacak ve ${n} dakika sürecek.`, kisa: (b, n) => `Başlama ${b}, süre ${n} dakika` }), o => zaman(o, { laf: (b, n) => `Yıldız sayımı saat ${b} olunca başlıyor. Tam ${n} dakika sayacağız.`, kisa: (b, n) => `Sayım ${b} olunca başlıyor, ${n} dakika sürüyor` })] };
    }
  });

  /* ---------------- 12. Çalgılar Limanı: davulların ezgisi ve koltuk sıraları ---------------- */
  const minikDavul = c => { const g = new T.Group(), b = mk(V().cyl(0, 0, 0, 3.6, 5, c).cyl(0, 0, 0, 4, 1, 'altin').cyl(0, 4, 0, 4, 1, 'altin').cyl(0, 5, 0, 3.4, 1, 'kar')); g.add(b); g.userData.b = b; return g; }, siraM = n => { const v = V().box(-6, 0, -2, 12, 2, 5, 'kahve'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-6 + (i % 4) * 3, 2, i < 4 ? -2 : 1, 2, 2, 1, i % 2 ? 'mercan' : 'pembe'); return mk(v, M.S); };
  kulube('sarki', {
    oda: 'sarkiici', is: 'Kemana bak', kim: 'tini', ad: 'Tını', ek: 'ya', yer: [3.9, 1.7, .1], model: () => M.kisi({ s: .07, coat: 'mercan', hood: false, hair: 'komur', bun: 1, trim: 'kar', button: 'altin' }), gorev: 'Çalgı evine gir, Tını’ya yardım et', icGorev: 'Tını’ya yardım et', soz: [['virak', 'Yardımcım Tını çalgı evinde davulları deniyor. Koltukları da o dizecek.'], ['virak', 'Ona bir uğrar mısın? Konser onsuz başlamaz!']],
    giris: [['tini', 'Merhaba Fındık! Ben Tını. Her davulun ayrı bir sesi var.'], ['tini', 'Konserin açılış ezgisini unutmamak için yüksek sesle çalıyorum. Sen de tekrar eder misin?']], sonra: [['tini', 'Yeni bir ezgi buldum. Birlikte çalalım mı?']],
    son: [['tini', 'Ezgi aklımızda, koltuklar da dizildi. Haydi konsere!'], ['findik', 'Ben en önde oturmak istiyorum.'], ['tini', 'Sen oturmayacaksın ki. Şef Vırak’ın sana bir sürprizi var!']],
    kur(r) {
      const X = [2.2, 3.4, 4.6, 5.8], tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: siraM, al: 'Bir sıra daha koy', indir: 'Bir sıra geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Sıraları Tını’ya ver', gx: 2.4, gz: 1.3 } }), dv = X.map((x, i) => { const m = r.koy(minikDavul(['mercan', 'altin', 'camgobegi', 'mor'][i]), x, 3.4), e = r.daire(x, 3.4, .36); m.visible = false; e.kapali = true; return { m, e }; }), goster = a => dv.forEach(c => { c.m.visible = a; c.e.kapali = !a; });
      const vur = async (i, ms) => { const b = dv[i].m.userData.b; SES.nota(['C5', 'D5', 'G5', 'A5'][i], .22); K.toz.at('kor', X[i], .9, 3.4, 5, { v: .8, vy: 1.2, l: .5, s: .06 }); await UI.anim(ms, q => { b.scale.y = 1 - Math.sin(Math.min(1, q * 3) * 3.14) * .25; b.position.y = Math.sin(Math.min(1, q * 2) * 3.14) * .12; }); b.scale.y = 1; b.position.y = 0; }, sira = U.sira(r, { cal: X.map((x, i) => ({ x, z: 3.4, r: 1.05, vur: ms => vur(i, ms) })), ad: 'Davula dokun' }); r.anlatSonra = () => sira.tekrar();
      const ezgi = async (o, k) => { goster(true); SES.pof(); if (!await o.anlat([['tini', k ? 'Çok iyi! Ezginin devamı biraz daha uzun. Dinle ve aynı sırayla davullara dokun.' : 'Önce dinle, sonra aynı sırayla davullara dokun.']], 'Davullara duyduğun sırayla dokun')) return false; const y = await sira.sor({ sira: o.soru(() => Z.sarki(G().S, k)), async yanlis(n) { UI.bildir(n > 1 ? 'Davullar ezgiyi bu sefer daha yavaş çalacak.' : 'Sıra karıştı. Ezgiyi bir daha dinleyelim.'); await UI.bekle(1600); } }); if (!o.burada()) return false; const t = o.yan(y); if (k) { Z.bitti(G().S, 'sarki', t); goster(false); } return true; };
      return { parcalar: [tepsi, sira], temiz: () => goster(false), tepsi, sira, canlar: X.map(x => [x, 4.1]), calAd: 'Davula', adim: [o => ezgi(o, 0), o => ezgi(o, 1), o => bol(o, tepsi, 'tini', { laf: (n, b) => `Konsere ${n} konuk gelecek. Her sıraya ${b} kişi oturacak.`, sor: 'Kaç sıra gerekiyor? Sıraları diz, bitince bana ver.', kisa: (n, b, k) => `${n} konuk, her sırada ${b} kişi. Dizilen: ${k}`, grup: 'sıra' })] };
    }
  });

  /* ---------------- 13. Güneş Bostanı: turta payları ve sebze sepetleri ---------------- */
  const SEC4 = [[1.2, 3.9], [2.9, 4.5], [4.7, 4.5], [6.4, 3.9]], kase = () => mk(V().cyl(0, 0, 0, 4.4, 4, 'saman').cyl(0, 3, 0, 5, 1, 'kahve').box(-3, 4, -2, 2, 2, 2, 'kor').box(1, 4, -2, 2, 2, 2, 'kor').box(-1, 4, 1, 2, 2, 2, 'kor')), sepetM = n => { const v = V().box(-6, 0, -3, 12, 3, 7, 'kahve').box(-5, 2, -2, 10, 1, 5, 'komur2'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 3, i < 4 ? -2 : 1, 2, 2, 2, i % 2 ? 'turuncu' : 'mor').box(-5 + i % 4 * 3, 5, i < 4 ? -2 : 1, 1, 1, 1, 'yesil'); return mk(v, M.S); };
  kulube('bostan', {
    oda: 'bostanici', is: 'Sebzelere bak', kim: 'filiz', ad: 'Filiz', ek: 'e', yer: [4.4, 1.7, -.1], model: () => M.kisi({ s: .073, coat: 'yesil', hood: false, hair: 'kehribar', apron: 1, trim: 'saman', button: 'altin' }), gorev: 'Bağ evine gir, Filiz’e yardım et', icGorev: 'Filiz’e yardım et', soz: [['acele', 'Filiz bağ evinde şenlik sofrasını kuruyor. Payları bölüştürürken kafası karışmış.'], ['acele', 'Ona bir uğra. Ben de yola çıkayım, sen dönene kadar kapıya varırım.']],
    giris: [['filiz', 'Merhaba Fındık! Ben Filiz. Şenlik sofrasını ben hazırlıyorum.'], ['filiz', 'Domatesleri paylaştırıp sebzeleri sepetlere dizeceğiz. Hazır mısın?']], sonra: [['filiz', 'Bostandan yeni sebze geldi. Yine paylaştıralım mı?']],
    son: [['filiz', 'Paylar da sepetler de tamam. Artık sofraya buyurun!'], ['findik', 'Havuçlu sepet kime gidiyor?'], ['filiz', 'Sana ayırdım. Kulakların ele verdi!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Kâseyi al', hedef: { x: 2.4, z: 2.2, r: 1.2, ad: 'Kâseyi tezgâha koy', gz: 1.3, gy: .9 } }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: sepetM, al: 'Bir sepet daha koy', indir: 'Bir sepet geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Sepetleri Filiz’e ver', gx: 2.4, gz: 1.3 } });
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [async o => { const s = o.soru(() => Z.kesir(G().S)), t = await yazili(o, sec, 'filiz', 'kesir', s, { laf: `Kasada ${s.n} domates var. Çorbaya bunların ${s.ad} girecek.`, sor: 'Çorbaya kaç domates koyacağım? O sayının yazdığı kâseyi getir.', kisa: `${s.n} domatesin ${s.ad} kaç eder?`, ipucu: s.ipucu.replace(/dilim/g, 'domates'), esya: kase }); return t; },
        o => bol(o, tepsi, 'filiz', { laf: (n, b) => `Bugün ${n} sebze topladık. Her sepete ${b} sebze koyacağız.`, sor: 'Kaç sepet gerekiyor? Sepetleri diz, bitince bana ver.', kisa: (n, b, k) => `${n} sebze, her sepete ${b} sebze. Dizilen: ${k}`, grup: 'sepet' })] };
    }
  });

  /* ---------------- 14. Mercan Koyu: kabuk altındaki inci ve dalış defteri ---------------- */
  const kabukM = () => { const g = new T.Group(), k = mk(V().ball(0, 1, 0, [5, 4, 4.4], 'mor', (x, y) => y >= 0).box(-3, 0, 4, 6, 2, 1, 'pembe').box(-1, 4, 1, 2, 1, 2, 'pembe')), y = K.mesh(V().ball(0, 2, 0, 2.4, 'isik').ball(-1, 3, 1, 1.4, 'kar'), .1, { cast: false }); y.position.set(0, .05, .05); g.add(k, y); g.userData.yak = a => { y.visible = a; k.position.y = a ? .8 : 0; }; g.userData.yak(false); return g; }, defterM = () => mk(V().box(-5, 0, -4, 10, 1, 8, 'camgobegi').box(-4, 1, -3, 8, 2, 6, 'kar').box(-5, 3, -4, 10, 1, 8, 'camgobegi').box(-2, 4, -1, 4, 1, 2, 'altin'));
  kulube('mercan', {
    oda: 'mercanici', is: 'Deniz kabuğuna bak', kim: 'sedef', ad: 'Sedef', ek: 'e', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .073, coat: 'camgobegi', coat2: 'camgobegi', hood: false, hair: 'lacivert', glass: 1, trim: 'pembe', button: 'pembe' }), gorev: 'Baloncuk eve gir, Sedef’e yardım et', icGorev: 'Sedef’e yardım et', soz: [['murekkep', 'Sedef baloncuk evde dalış defterini yazıyor. Büyük incinin parçası da onda.'], ['murekkep', 'Bir uğrar mısın? Benim kollarım dolu, sekizi birden.']],
    giris: [['sedef', 'Merhaba! Ben Sedef. Koyun dalış defterini ben tutuyorum.'], ['sedef', 'Büyük incinin küçük kardeşini kabuklardan birine sakladım. Ama kabuklar akıntıda geziniyor!']], sonra: [['sedef', 'Kabuklar yine yer değiştiriyor. İnciyi bir daha bulur musun?']],
    son: [['sedef', 'İnci bulundu, defter de doğru yazıldı. Saraya haber verebilirsin!'], ['findik', 'En derine kim indi?'], ['sedef', 'Mürekkep. Gözlüğünü düşürmüştü.']],
    kur(r) {
      const izle = U.izle(r, { a: [1.6, 3.4], b: [5.8, 3.4], nesne: kabukM, cap: .5, al: 'Bu kabuğa bak', sira: 'İnci şimdi hangi kabukta?', bekle: [3.7, 5.2] }), sec = U.sec(r, { yer: SEC4, al: 'Defteri al', hedef: { x: 2.4, z: 2.2, r: 1.2, ad: 'Defteri tezgâha koy', gz: 1.3, gy: .9 } });
      const dal = async (o, kim) => { const s = o.soru(() => Z.derin(G().S)); return yazili(o, sec, 'sedef', 'derin', s, { laf: `${kim} ${s.a} metreye indi. Sonra ${s.b} metre daha indi, en son ${s.c} metre yukarı çıktı.`, sor: 'Şimdi kaç metre derinde? O sayının yazdığı defteri getir.', kisa: `${s.a} metre, ${s.b} metre daha in, ${s.c} metre çık`, ipucu: s.ipucu, esya: defterM }); };
      return { parcalar: [izle, sec], izle, sec, adim: [o => kapta(o, izle, 'sedef', { anlat: 'İnci bir kabuğun altında parlayacak, sonra kabuklar yer değiştirecek. Gözünü ondan ayırma.', kisa: 'İncinin olduğu kabuğu gözden kaçırma', yanlis: 'Burada yalnız kum var. İnci yeniden parlayacak, iyi izle.', yanlis2: 'Bu da boş çıktı. Bu kez akıntı daha yavaş olacak.', son: 'İnciyi buldun! Şimdi dalış defterini tamamlayalım.' }), o => dal(o, 'Denizatı'), o => dal(o, 'Mürekkep')] };
    }
  });

  /* ---------------- 15. Işıklı Panayır: bilet gişesi ve ödül kutuları ---------------- */
  const keseM = () => mk(V().ball(0, 3, 0, [4.4, 3.6, 3.6], 'mercan', (x, y) => y >= 0).box(-2, 6, -1, 4, 2, 3, 'mercan').box(-3, 6, -2, 6, 1, 5, 'altin').box(-1, 2, 3, 2, 3, 1, 'altin')), odulM = () => mk(V().box(-5, 0, -4, 10, 6, 8, 'mor').box(-1, 0, -4, 2, 6, 8, 'altin').box(-5, 2, 4, 10, 2, 1, 'altin').box(-3, 6, -1, 2, 2, 2, 'altin').box(1, 6, -1, 2, 2, 2, 'altin'));
  kulube('panayir', {
    oda: 'panayirici', is: 'Şapkaya bak', kim: 'civil', ad: 'Cıvıl', ek: 'a', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .072, coat: 'mercan', coat2: 'mor', hood: false, hair: 'turuncu', cap: 'altin', trim: 'altin', button: 'altin' }), gorev: 'Karavana gir, Cıvıl’a yardım et', icGorev: 'Cıvıl’a yardım et', soz: [['zipir', 'Cıvıl karavanda bilet parasını sayıyor. Kuyruk kapıya dayandı, eli ayağına dolaştı!'], ['zipir', 'Ona yardım edersen dolabı tıklım tıklım döndürürüz.']],
    giris: [['civil', 'Ay, hoş geldin! Ben Cıvıl. Biletler, paralar, ödüller, hepsi birbirine girdi!'], ['civil', 'Sen para üstünü hesapla, ben de şapkamı bulayım. Başımdaymış!']], sonra: [['civil', 'Kuyruk yine uzadı! Bana bir daha yardım eder misin?']],
    son: [['civil', 'Paralar tamam, ödüller tamam. Kapıları açabiliriz!'], ['findik', 'Bir bilet de bana lütfen.'], ['civil', 'Senin biletin ömür boyu geçerli!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Bunu al', hedef: { x: 2.4, z: 2.2, r: 1.2, ad: 'Tezgâha koy', gz: 1.3, gy: .9 } }), KIM = ['Sincap ailesi', 'Kral Topaç'];
      const para = async (o, i) => { const s = o.soru(() => Z.para(G().S)); return yazili(o, sec, 'civil', 'para', s, { laf: `${KIM[i]} ${s.n} bilet aldı. Bir bilet ${s.f} lira. Bana ${s.v} lira uzattı.`, sor: 'Kaç lira geri vereceğim? O sayının yazdığı keseyi tezgâha koy.', kisa: `${s.n} bilet, tanesi ${s.f} lira. Verilen: ${s.v} lira`, ipucu: s.ipucu, esya: keseM }); };
      return { parcalar: [sec], sec, adim: [o => para(o, 0), o => para(o, 1), o => carp(o, sec, 'carp2', 'civil', { laf: (a, b) => `Bu gece ${a} çadır açılacak. Her çadıra ${b} ödül koyacağım.`, sor: 'Hepsi kaç ödül eder? O sayının yazdığı kutuyu tezgâha koy.', kisa: (a, b) => `${a} çadır, her çadırda ${b} ödül`, grup: 'çadır', esya: odulM })] };
    }
  });

  /* ---------------- 16. Kitap Kulesi: ödünç kitaplar ve rafın düzeni ---------------- */
  const ciltM = q => { const h = 6 + q.boy * 3, c = ['mercan', 'altin', 'mor'][q.renk]; return mk(V().box(-2, 0, -3, 5, h, 6, c).box(-1, 1, -4, 3, h - 2, 1, 'kar').box(-2, h - 2, 3, 5, 1, 1, 'kar').box(-2, 1, 3, 5, 1, 1, 'kar')); }, kartM = () => mk(V().box(-5, 0, -3, 10, 1, 7, 'kar').box(-5, 1, -3, 10, 1, 1, 'mercan').box(-3, 1, 0, 6, 1, 1, 'gri').box(-3, 1, 2, 4, 1, 1, 'gri'));
  kulube('kitap', {
    oda: 'kitapici', is: 'Kitaplara bak', kim: 'ebru', ad: 'Ebru', ek: 'ya', yer: [4.3, 1.7, -.1], model: () => M.kisi({ s: .075, coat: 'lacivert', coat2: 'lacivert', hood: false, hair: 'komur', bun: 1, glass: 1, shawl: 'mercan', trim: 'kar' }), gorev: 'Kitap eve gir, Ebru’ya yardım et', icGorev: 'Ebru’ya yardım et', soz: [['satir', 'Ebru kitap evde rafları düzenliyor. Ödünç kitapların günleri de karışmış.'], ['satir', 'Ona yardım edersen kulenin son sayfasını hep birlikte açarız.']],
    giris: [['ebru', 'Hoş geldin Fındık. Ben Ebru, kitapları onarır ve ödünç veririm.'], ['ebru', 'Önce şu raftaki boşluğu dolduralım. Kitaplar bir düzene göre duruyor.']], sonra: [['ebru', 'Yeni kitaplar geldi. Rafı yine birlikte dizelim mi?']],
    son: [['ebru', 'Raf düzenli, günler belli. Artık kimse kitabını geç getirmez!'], ['findik', 'Ya bitiremezsem?'], ['ebru', 'O zaman süreyi uzatırız. Hikâyeler acele etmez.']],
    kur(r) {
      const BZ = 2.5, sec = U.sec(r, { yer: [[1.5, 4.6], [3, 5], [4.6, 5], [6.2, 4.7]], cap: .34, al: 'Bunu al', hedef: { x: 4, z: BZ + .6, r: 1.1, ad: 'Boş yere koy', gz: BZ, gy: 0, kucul: 0 } }), H = r.isler[r.isler.length - 1]; let L = []; const topla = () => { L.forEach(U.at); L = []; }, AD = [['kırmızı', 'sarı', 'mor'], ['kısa', 'orta', 'uzun']], bos = r.koy(mk(V().box(-3, 0, -3, 6, 1, 6, 'lacivert').box(-2, 0, -2, 4, 1, 4, 'kar'), .1, { cast: false }), 0, BZ); bos.visible = false;
      const gun = async (o, kim) => { topla(); bos.visible = false; H.x = H.gx = 4; H.z = BZ + .2; H.gz = BZ - .4; H.ad = 'Kartı Ebru’ya ver'; const s = o.soru(() => Z.hafta(G().S)), n = `${s.h} hafta` + (s.g ? ` ${s.g} gün` : ''); return yazili(o, sec, 'ebru', 'hafta', s, { laf: `${kim} bir kitap ödünç aldı. Kitap onda ${n} kalacak.`, sor: 'Bu toplam kaç gün eder? O sayının yazdığı kartı bana getir.', kisa: `${n} kaç gün eder?`, ipucu: s.ipucu, esya: kartM }); };
      return { parcalar: [sec], temiz() { topla(); bos.visible = false; }, sec, adim: [async o => {
        topla(); const s = o.soru(() => Z.mumlar(G().S)), n = s.sira.length, yer = i => 1.4 + (4.9 / (n - 1)) * i; s.sira.forEach((q, i) => { if (i === s.eksik) { bos.position.x = yer(i); bos.visible = true; H.x = H.gx = yer(i); } else L.push(r.koy(ciltM(q), yer(i), BZ)); }); SES.pof(); H.ad = 'Boş yere koy'; H.z = BZ + .6; H.gz = BZ; if (!await o.anlat([['ebru', 'Kitapların renkleri ve boyları bir düzenle tekrar ediyor. Eksik kitabı bulup yerine koy.']], 'Raftaki boş yere hangi kitap gelecek?')) return false;
        const y = await sec.sor({ ...o.hal(), siklar: s.siklar.map(q => ({ m: ciltM(q), ad: AD[1][q.boy] + ' ' + AD[0][q.renk] })), dogru: Z.mumYeri(s), ver: async () => { L.push(r.koy(ciltM(s.dogru), H.x, BZ)); bos.visible = false; }, yanlis: async k => UI.say([['ebru', k > 1 ? 'Önce renkleri baştan söyle. Sonra bir de boylarına bak.' : 'Bu kitap düzeni bozdu. Yanındakilere bir daha bak.']]) }); if (!o.burada()) return false; Z.bitti(G().S, 'oruntu', y); for (let i = 0; i < 5; i++) { SES.nota(NOTA[i], .14); await UI.bekle(110); } await UI.say([['ebru', 'Raf mis gibi oldu! Şimdi ödünç kartlarını dolduralım.']]); return o.burada();
      }, o => gun(o, 'Puhu'), o => gun(o, 'Pul')] };
    }
  });

  /* ---------------- 17. Kozalak Ormanı: kışlık çuval ve kozalak küfeleri ---------------- */
  const kufe = n => { const v = V().box(-6, 0, -3, 12, 3, 7, 'saman').box(-5, 2, -2, 10, 1, 5, 'komur2'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 3, i < 4 ? -2 : 1, 2, 2, 2, i % 2 ? 'kahve' : 'kehribar').box(-5 + i % 4 * 3, 5, i < 4 ? -2 : 1, 1, 1, 1, 'kahve'); return mk(v, M.S); };
  kulube('kozalak', {
    oda: 'kozalakici', is: 'Kozalaklara bak', kim: 'cira', ad: 'Çıra', ek: 'ya', yer: [4.6, 1.7, -.2], model: () => M.kisi({ s: .077, coat: 'yosun', coat2: 'yosun', hood: false, beard: 'turuncu', cap: 'yaprak', trim: 'kum', button: 'kehribar' }), gorev: 'Kütük eve gir, Çıra’ya yardım et', icGorev: 'Çıra’ya yardım et', soz: [['diken', 'Ormancı Çıra kütük evde kışlık çuvalları tartıyor. Ha… hapşu! Ben karıştırdım galiba.'], ['diken', 'Ona yardım edersen gözüm arkada kalmadan uyurum.']],
    giris: [['cira', 'Buyur Fındık! Ben Çıra, bu ormanın bekçisiyim.'], ['cira', 'Uyuyanlara kışlık hazırlıyorum. Önce kozalak küfelerini dizelim, sonra çuvalları tartarız.']], sonra: [['cira', 'Bir çuval daha hazırlayacağım. Terazinin başına geçer misin?']],
    son: [['cira', 'Çuvallar tamam, küfeler dolu. Orman bu kışı rahat geçirir!'], ['findik', 'Sen de uyuyacak mısın?'], ['cira', 'Birinin sobayı beklemesi gerek. Ben çay içerim.']],
    kur(r) {
      const agir = U.agirlik(r, { yer: [[1.4, 3.3], [2.7, 3.3], [4, 3.3], [5.3, 3.3], [2.4, 5], [4.8, 5]], kur: 'Teraziyi dene' }), tepsi = U.tepsi(r, { yigin: [5.2, 4.7], raf: [2.6, 4.3], esya: kufe, al: 'Bir küfe daha koy', indir: 'Bir küfe geri al', kur: { x: 3.4, z: 2.2, r: 1.2, ad: 'Küfeleri Çıra’ya ver', gx: 3, gz: 1.3 } });
      const tart = async (o, asili) => { const s = o.soru(() => Z.agirlik(G().S, asili)); if (!await o.anlat(asili ? [['cira', `Şimdi ceviz çuvalı. İçinde ${s.asili} gram var, tam ${s.hedef} gram olacak.`], ['cira', 'Eksik kalanı ağırlıklarla tamamla.']] : [['cira', `Sıra çuvallarda. Fındık çuvalı tam ${s.hedef} gram gelmeli.`], ['cira', 'Hangi ağırlıkların toplamı bu sayıyı verir? Terazide dene.']], asili ? `Çuvalda ${s.asili} gram var. Toplam ${s.hedef} gram olsun` : `Ağırlıkların toplamı ${s.hedef} gram olsun`)) return false;
        const y = await agir.sor({ ...s, ...o.hal(), x: 2.6, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['cira', t < s.lazim ? 'Hafif kaldı. Bir ağırlık daha gerek.' : 'Ağır bastı. Birini geri al.'], ...(n > 1 ? [['cira', asili ? `Önce eksiği bul. ${s.hedef} gramdan ${s.asili} gramı çıkar.` : 'Önce onlukları topla, sonra birlikleri ekle.']] : [])]) }); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); return true; };
      return { parcalar: [agir, tepsi], agir, tepsi, adim: [o => bol(o, tepsi, 'cira', { laf: (n, b) => `Kışlık ${n} kozalak topladık. Her küfeye ${b} kozalak sığıyor.`, sor: 'Kaç küfe dolar? Küfeleri diz, bitince bana ver.', kisa: (n, b, k) => `${n} kozalak, her küfeye ${b} kozalak. Dizilen: ${k}`, grup: 'küfe' }), o => tart(o, 0), o => tart(o, 1)] };
    }
  });

  /* ---------------- 18. Düdüklü Vadi: tren saatleri ve vagon koltukları ---------------- */
  const HEDEF = ad => ({ x: 2.4, z: 2.2, r: 1.2, ad, gz: 1.3, gy: .9 }), yastikM = () => mk(V().box(-5, 0, -4, 10, 3, 8, 'mercan').box(-4, 3, -3, 8, 1, 6, 'mercan').box(-1, 4, -1, 2, 1, 2, 'altin'));
  kulube('tren', {
    oda: 'trenici', is: 'Oyuncak trene bak', kim: 'demir', ad: 'Demir', ek: 'e', yer: [4.3, 1.7, -.1], model: () => M.kisi({ s: .077, coat: 'lacivert', coat2: 'lacivert', hood: false, beard: 'gri', cap: 'lacivert', trim: 'altin', button: 'altin' }), gorev: 'Gar evine gir, Demir’e yardım et', icGorev: 'Demir’e yardım et', soz: [['tingir', 'Gar şefi Demir içeride kış saatlerini yazıyor. O bitirmeden düdük çalamam. Çuf!'], ['tingir', 'Ona yardım edersen tam vaktinde kalkarız.']],
    giris: [['demir', 'Hoş geldin Fındık! Ben Demir, bu garın şefiyim.'], ['demir', 'Kış treninin saatlerini yazıyorum. Bir dakika şaşarsa çorbalar soğur!']], sonra: [['demir', 'Yeni bir sefer eklendi. Saatlerine birlikte bakalım mı?']],
    son: [['demir', 'Saatler tamam, yastıklar yerinde. Kış treni kalkabilir!'], ['findik', 'Hiç geç kaldığınız oldu mu?'], ['demir', 'Bir kez. Raylarda bir kirpi uyuyordu, uyandırmaya kıyamadık.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Bunu al', hedef: HEDEF('Tezgâha koy') }), yol = async (o, a) => { const s = o.soru(() => Z.sure(G().S)); return yazili(o, sec, 'demir', 'sure', s, { laf: a.laf(Z.saat(s.bas), s.sure), sor: 'Saat kaçta varır? O saati gösteren saati tezgâha koy.', kisa: a.kisa(Z.saat(s.bas), s.sure), ipucu: s.ipucu, esya: saatM, yaziB: .62 }); };
      return { parcalar: [sec], sec, adim: [o => yol(o, { laf: (b, n) => `Tren vadiden saat ${b} olunca kalkıyor. Köprüye kadar ${n} dakika gidiyor.`, kisa: (b, n) => `Kalkış ${b}, yol ${n} dakika` }), o => yol(o, { laf: (b, n) => `Köprüden saat ${b} olunca ayrılıyor. Akköy’e ${n} dakikada varıyor.`, kisa: (b, n) => `Köprüden kalkış ${b}, yol ${n} dakika` }),
        o => carp(o, sec, 'carp2', 'demir', { laf: (a, b) => `Trende ${a} bölme var. Her bölmeye ${b} yastık koyacağız.`, sor: 'Hepsi kaç yastık eder? O sayının yazdığı desteyi tezgâha koy.', kisa: (a, b) => `${a} bölme, her bölmede ${b} yastık`, grup: 'bölme', esya: yastikM })] };
    }
  });

  /* ---------------- 19. Oyuncak Atölyesi: boncuk kavanozları ve armağan kutuları ---------------- */
  const kavanozM = () => mk(V().cyl(0, 0, 0, 4.4, 8, 'buz3').cyl(0, 8, 0, 3.6, 2, 'kahve').box(-3, 1, 4, 2, 2, 1, 'mercan').box(1, 2, 4, 2, 2, 1, 'altin').box(-1, 4, 4, 2, 2, 1, 'yesil').box(-4, 5, 3, 1, 2, 1, 'mor')), oyKutu = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'yesil').box(-6, 1, -3, 12, 1, 1, 'yesil').box(-6, 1, 3, 12, 1, 1, 'yesil'), c = ['mercan', 'altin', 'mor', 'su']; for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 2, 1, c[i % 4]); return mk(v, M.S); };
  kulube('oyuncak', {
    oda: 'oyuncakici', is: 'Oyuncaklara bak', kim: 'boncuk', ad: 'Boncuk', ek: 'a', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .07, coat: 'mercan', coat2: 'mercan', hood: false, hair: 'kahve', bun: 1, apron: 1, trim: 'yesil', button: 'altin' }), gorev: 'Boncuklu eve gir, Boncuk’a yardım et', icGorev: 'Boncuk’a yardım et', soz: [['teneke', 'Boncuk Usta evinde gözleri dikiyor. Oyuncakların gözlerini yani. Bip!'], ['teneke', 'Boncukları sayamamış, yere dökülmüşler. Ona bir uğrar mısın?']],
    giris: [['boncuk', 'Dikkat et, yerler boncuk dolu! Ben Boncuk, hoş geldin.'], ['boncuk', 'Kutuları sayıyordum, birkaçı elimden kaçtı. Kaç tane kaldığını birlikte bulalım.']], sonra: [['boncuk', 'Yine boncuk döktüm! Bir daha sayalım mı?']],
    son: [['boncuk', 'Boncuklar tamam, kutular dolu. Bütün oyuncaklar artık görebiliyor!'], ['findik', 'Şu ayının üç gözü var.'], ['boncuk', 'O çok meraklıydı, bir tane daha istedi.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Kavanozu al', hedef: HEDEF('Kavanozu tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: oyKutu, al: 'Bir kutu daha koy', indir: 'Bir kutu geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Kutuları Boncuk’a ver', gx: 2.4, gz: 1.3 } });
      const say = async (o, a) => { const s = o.soru(() => Z.iki(G().S)); return yazili(o, sec, 'boncuk', 'iki', s, { laf: a.laf(s.a, s.b, s.c), sor: 'Geriye kaç boncuk kaldı? O sayının yazdığı kavanozu tezgâha koy.', kisa: a.kisa(s.a, s.b, s.c), ipucu: s.ipucu, esya: kavanozM }); };
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [o => say(o, { laf: (a, b, c) => `${a} kutum var, her kutuda ${b} boncuk. Ama ${c} boncuk yere döküldü.`, kisa: (a, b, c) => `${a} kutu, her birinde ${b} boncuk, ${c} boncuk eksik` }), o => say(o, { laf: (a, b, c) => `Şimdi ${a} ipe ${b} boncuk dizdim. Kedi gelip ${c} boncuğu kaptı!`, kisa: (a, b, c) => `${a} ip, her birinde ${b} boncuk, ${c} boncuk kedide` }),
        o => bol(o, tepsi, 'boncuk', { laf: (n, b) => `Dikilen ${n} oyuncağı kutulayacağız. Her kutuya ${b} oyuncak sığıyor.`, sor: 'Kaç kutu gerekiyor? Kutuları diz, bitince bana ver.', kisa: (n, b, k) => `${n} oyuncak, her kutuya ${b} oyuncak. Dizilen: ${k}`, grup: 'kutu' })] };
    }
  });

  /* ---------------- 20. Dumanlı Dağ: yavruların maması ve kemik tartısı ---------------- */
  const mamaM = () => mk(V().cyl(0, 0, 0, 3.4, 1, 'kahve').cyl(0, 1, 0, 4.4, 3, 'kahve').cyl(0, 4, 0, 3.8, 1, 'cayir').box(-2, 5, -1, 2, 1, 2, 'yesil').box(1, 5, 0, 2, 1, 1, 'mercan'));
  kulube('dino', {
    oda: 'dinoici', is: 'Kemiklere bak', kim: 'cakil', ad: 'Çakıl', ek: 'a', yer: [4.6, 1.7, -.2], model: () => M.kisi({ s: .075, coat: 'kum', coat2: 'kum', hood: false, hair: 'turuncu', cap: 'saman', glass: 1, trim: 'kahve', button: 'kahve' }), gorev: 'Kazı evine gir, Çakıl’a yardım et', icGorev: 'Çakıl’a yardım et', soz: [['gurul', 'Çakıl kazı evinde bana mama yapıyor! Gurul gurul, karnım da öyle diyor.'], ['gurul', 'Tarifi büyütemiyormuş. Yardım eder misin?']],
    giris: [['cakil', 'Hoş geldin! Ben Çakıl, dinozor bilginiyim. Üstüm başım toz, kusura bakma.'], ['cakil', 'Mama tarifim az kişilik. Yumurtadan çıkan çok! Birlikte çoğaltalım mı?']], sonra: [['cakil', 'Yavrular yine acıktı. Mamayı bir daha hazırlayalım mı?']],
    son: [['cakil', 'Mama hazır, kemik de tartıldı. Defterime yazdım: Kâşif Fındık!'], ['findik', 'Ben mi? Ben yalnız topladım.'], ['cakil', 'Bilim de öyle başlar. Topla, tart, yaz, şaşır!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Kâseyi al', hedef: HEDEF('Kâseyi tezgâha koy') }), agir = U.agirlik(r, { yer: [[1.4, 3.3], [2.7, 3.3], [4, 3.3], [5.3, 3.3], [2.4, 5], [4.8, 5]], kur: 'Teraziyi dene' });
      const mama = async (o, a) => { const s = o.soru(() => Z.tarif(G().S)); return yazili(o, sec, 'cakil', 'tarif', s, { laf: a.laf(s.n, s.k, s.m), sor: a.sor, kisa: a.kisa(s.n, s.k, s.m), ipucu: s.ipucu, esya: mamaM }); };
      return { parcalar: [sec, agir], sec, agir, adim: [o => mama(o, { laf: (n, k, m) => `${n} yavruya ${k} avuç yaprak yetiyor. Bugün ${m} yavru var.`, sor: 'Kaç avuç yaprak gerekir? O sayının yazdığı kâseyi tezgâha koy.', kisa: (n, k, m) => `${n} yavruya ${k} avuç yaprak. ${m} yavruya kaç avuç?` }), o => mama(o, { laf: (n, k, m) => `Tatlıya gelelim. ${n} kâseye ${k} çilek koyuyorum. Tam ${m} kâse olacak.`, sor: 'Kaç çilek gerekir? O sayının yazdığı kâseyi tezgâha koy.', kisa: (n, k, m) => `${n} kâseye ${k} çilek. ${m} kâseye kaç çilek?` }),
        async o => { const s = o.soru(() => Z.agirlik(G().S, 0)); if (!await o.anlat([['cakil', `Bir de şu kemiği tartalım. Tam ${s.hedef} gram geliyor, ben tarttım.`], ['cakil', 'Terazi doğru mu diye bakacağım. Aynı ağırlığı sen kur.']], `Ağırlıkların toplamı ${s.hedef} gram olsun`)) return false;
          const y = await agir.sor({ ...s, ...o.hal(), x: 2.6, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['cakil', t < s.lazim ? 'Kemik ağır bastı. Bir ağırlık daha gerek.' : 'Şimdi de fazla oldu. Birini geri al.'], ...(n > 1 ? [['cakil', 'Önce onlukları topla, sonra birlikleri ekle.']] : [])]) }); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); return true; }] };
    }
  });

  /* ---------------- 21. Ay Üssü: kapların altındaki yıldız ve güneş panelleri ---------------- */
  const kapM = () => { const g = new T.Group(), k = mk(V().ball(0, 1, 0, [5, 5, 5], 'gri', (x, y) => y >= 0).box(-5, 0, 4, 10, 1, 1, 'turuncu').box(-1, 5, -1, 2, 2, 2, 'turuncu')), y = K.mesh(V().box(-1, 0, 0, 3, 7, 1, 'altin').box(-3, 2, 0, 7, 3, 1, 'altin').box(0, 3, 1, 1, 1, 1, 'kar'), .1, { cast: false }); y.position.set(0, .05, .05); g.add(k, y); g.userData.yak = a => { y.visible = a; k.position.y = a ? .9 : 0; }; g.userData.yak(false); return g; }, seritM = () => mk(V().cyl(0, 0, 0, 4.6, 4, 'turuncu').cyl(0, 4, 0, 2, 1, 'komur2').box(4, 0, 2, 4, 3, 1, 'altin'));
  kulube('uzay', {
    oda: 'uzayici', is: 'Ay taşlarına bak', kim: 'isil', ad: 'Işıl', ek: 'a', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .073, coat: 'acik', coat2: 'acik', hood: false, hair: 'komur', bun: 1, trim: 'turuncu', button: 'kor' }), gorev: 'Kubbe eve gir, Işıl’a yardım et', icGorev: 'Işıl’a yardım et', soz: [['bip', 'Kubbe evde Işıl var. Üssün mühendisi. Roketin yıldız anahtarı onda, bip!'], ['bip', 'Anahtarı bir kabın altına koymuş. Hangisi, unutmuş.']],
    giris: [['isil', 'Bir misafir! Merhaba, ben Işıl. Burada her şey yavaşça uçuşuyor.'], ['isil', 'Yıldız anahtarı şu kaplardan birinin altında. Ama kaplar da yerinde durmuyor!']], sonra: [['isil', 'Kaplar yine uçuşmaya başladı. Anahtarı bir daha bulur musun?']],
    son: [['isil', 'Anahtar bulundu, paneller çevrildi. Roketin ışıkları yanıyor!'], ['findik', 'Sen de bizimle gelecek misin?'], ['isil', 'Bir dahaki sefere. Domateslerim kızarmak üzere!']],
    kur(r) {
      const izle = U.izle(r, { a: [1.6, 3.4], b: [5.8, 3.4], nesne: kapM, cap: .5, al: 'Bu kaba bak', sira: 'Yıldız anahtarı şimdi hangi kapta?', bekle: [3.7, 5.2] }), sec = U.sec(r, { yer: SEC4, al: 'Şeridi al', hedef: HEDEF('Şeridi tezgâha koy') });
      const serit = async (o, a) => { const s = o.soru(() => Z.cevre(G().S)); return yazili(o, sec, 'isil', 'cevre', s, { laf: `${a} dikdörtgen. Uzun kenarı ${s.a} metre, kısa kenarı ${s.b} metre.`, sor: 'Çevresini bantla saracağım. Kaç metre bant gerekir? Doğru makarayı getir.', kisa: `Uzun kenar ${s.a}, kısa kenar ${s.b} metre. Çevresi kaç metre?`, ipucu: s.ipucu, esya: seritM }); };
      return { parcalar: [izle, sec], izle, sec, adim: [o => kapta(o, izle, 'isil', { anlat: 'Anahtar bir kabın altında parlayacak, sonra kaplar yer değiştirecek. Gözünü ondan ayırma.', kisa: 'Anahtarın olduğu kabı gözden kaçırma', yanlis: 'Burada yalnız ay tozu var. Anahtar yeniden parlayacak, iyi izle.', yanlis2: 'Bu da boş çıktı. Bu kez kaplar daha yavaş gezinecek.', son: 'Anahtarı buldun! Şimdi güneş panellerinin kenarını saralım.' }), o => serit(o, 'Birinci güneş paneli'), o => serit(o, 'Seranın camı da')] };
    }
  });

  /* ---------------- 22. Korsan Adası: hazinenin payı, yelkenin ipi ve su fıçıları ---------------- */
  const altinK = () => mk(V().ball(0, 2, 0, [4.6, 3.4, 4], 'kahve', (x, y) => y >= 0).box(-2, 5, -2, 4, 1, 4, 'altin').box(-1, 6, -1, 2, 1, 2, 'altin').box(-1, 2, 3, 2, 2, 1, 'altin')), halatM = () => mk(V().cyl(0, 0, 0, 4.8, 2, 'saman').cyl(0, 2, 0, 4.2, 1, 'kum').cyl(0, 3, 0, 4.6, 1, 'saman').box(3, 0, 3, 4, 1, 1, 'kum')), rafF = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'kahve'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 3, 2, 'su').box(-5 + i % 4 * 3, 4, i < 4 ? -2 : 1, 1, 1, 1, 'kahve'); return mk(v, M.S); };
  kulube('korsan', {
    oda: 'korsanici', is: 'Gemi maketine bak', kim: 'yelken', ad: 'Yelken', ek: 'e', yer: [4.4, 1.7, -.1], model: () => M.kisi({ s: .077, coat: 'lacivert', coat2: 'lacivert', hood: false, beard: 'kehribar', cap: 'kor', trim: 'kar', button: 'altin' }), gorev: 'Kaptan evine gir, Yelken’e yardım et', icGorev: 'Yelken’e yardım et', soz: [['cirtlak', 'Tayfam Yelken evde yol hazırlığı yapıyor. Hey hey! Hesapları hep ona bırakırım.'], ['cirtlak', 'Bugün parmakları yetmemiş. Ona yardım et, sonra gemiye!']],
    giris: [['yelken', 'Güverteye hoş geldin! Ev ama olsun. Ben Yelken, tayfanın tamamıyım.'], ['yelken', 'Yola çıkmadan payları ayıracağız, yelkeni dikeceğiz, suyu yükleyeceğiz.']], sonra: [['yelken', 'Yine denize açılıyoruz. Hazırlığa yardım eder misin?']],
    son: [['yelken', 'Paylar ayrıldı, yelken dikildi, su yüklendi. Demir alabiliriz!'], ['findik', 'Kaptan yön bulmayı biliyor mu?'], ['yelken', 'Hayır. Ama yanlış yere de çok güzel gidiyor.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Bunu al', hedef: HEDEF('Tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: rafF, al: 'Bir kasa daha koy', indir: 'Bir kasa geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Kasaları Yelken’e ver', gx: 2.4, gz: 1.3 } });
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [async o => { const s = o.soru(() => Z.kesir(G().S)); return yazili(o, sec, 'yelken', 'kesir', s, { laf: `Kesede ${s.n} altın var. Bunların ${s.ad} adadaki okula gidecek.`, sor: 'Okula kaç altın ayıracağım? O sayının yazdığı keseyi tezgâha koy.', kisa: `${s.n} altının ${s.ad} kaç eder?`, ipucu: s.ipucu.replace(/dilimi/g, 'altını').replace(/dilim/g, 'altın'), esya: altinK }); },
        async o => { const s = o.soru(() => Z.cevre(G().S)); return yazili(o, sec, 'yelken', 'cevre', s, { laf: `Yelkenin uzun kenarı ${s.a} metre, kısa kenarı ${s.b} metre. Dört kenarına ip dikeceğim.`, sor: 'Kaç metre ip gerekir? O sayının yazdığı halatı tezgâha koy.', kisa: `Uzun kenar ${s.a}, kısa kenar ${s.b} metre. Dört kenar kaç metre?`, ipucu: s.ipucu, esya: halatM }); },
        o => bol(o, tepsi, 'yelken', { laf: (n, b) => `Yolda ${n} şişe su içeceğiz. Her kasaya ${b} şişe sığıyor.`, sor: 'Kaç kasa gerekiyor? Kasaları diz, bitince bana ver.', kisa: (n, b, k) => `${n} şişe, her kasaya ${b} şişe. Dizilen: ${k}`, grup: 'kasa' })] };
    }
  });

  /* ---------------- 23. Kök Altı Kasabası: yuvarlak hesap ve kiler sepetleri ---------------- */
  const tohumK = () => mk(V().ball(0, 3, 0, [4.4, 4, 4.4], 'kahve', (x, y) => y < 5).cyl(0, 5, 0, 3.6, 1, 'altin').box(-1, 6, -1, 2, 1, 2, 'kehribar')), raf23 = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'yesil'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 2, 2, i % 2 ? 'saman' : 'kehribar'); return mk(v, M.S); };
  kulube('kokalti', {
    oda: 'kokaltiici', is: 'Palamuta bak', kim: 'toprak', ad: 'Toprak', ek: 'a', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .062, coat: 'yesil', coat2: 'yesil', hood: false, hair: 'kahve', cap: 'kor', beard: 'kar', apron: 1, trim: 'altin', button: 'kahve' }), gorev: 'Ceviz eve gir, Toprak’a yardım et', icGorev: 'Toprak’a yardım et', soz: [['zerre', 'Ceviz evde Toprak Usta oturur. Kasabanın kilerini o tutar.'], ['zerre', 'Tane saymaktan gözleri şaşı oldu. Ona yardım eder misin?']],
    giris: [['toprak', 'Eğil de gir, tavan alçak! Ben Toprak, kilerin bekçisiyim.'], ['toprak', 'Taneleri tek tek yazınca defter bitiyor. Bana yuvarlak hesap lazım.']], sonra: [['toprak', 'Kiler yine doldu. Bir kez daha hesap yapalım mı?']],
    son: [['toprak', 'Defterde yer kaldı! Artık kenarına çiçek de çizebilirim.'], ['findik', 'Yuvarlak hesap çok işe yarıyormuş.'], ['toprak', 'Elbette! Ben de zaten yuvarlağım.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Küpü al', hedef: HEDEF('Küpü tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: raf23, al: 'Bir raf daha koy', indir: 'Bir raf geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Rafları Toprak’a ver', gx: 2.4, gz: 1.3 } });
      const yuv = async (o, ne) => { const s = o.soru(() => Z.yuvarla(G().S)), k = s.b > 10 ? 'yüzlük' : 'onluk'; return yazili(o, sec, 'toprak', 'yuvarla', s, { laf: `Kilerde tam ${s.n} ${ne} var. Deftere yuvarlak yazacağım.`, sor: `En yakın ${k} hangisi? O sayının yazdığı küpü tezgâha koy.`, kisa: `${s.n} sayısına en yakın ${k} hangisi?`, ipucu: s.ipucu, esya: tohumK }); };
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [o => yuv(o, 'buğday tanesi'), o => yuv(o, 'ekmek kırıntısı'), o => bol(o, tepsi, 'toprak', { laf: (n, b) => `Şu ${n} tohumu raflara dizeceğiz. Bir rafa ${b} tohum sığıyor.`, sor: 'Kaç raf gerekiyor? Rafları diz, bitince bana ver.', kisa: (n, b, k) => `${n} tohum, her rafa ${b} tohum. Dizilen: ${k}`, grup: 'raf' })] };
    }
  });

  /* ---------------- 24. Boya Vadisi: boyayı eşit paylaşmak ve boya terazisi ---------------- */
  const boyaK = () => mk(V().cyl(0, 0, 0, 4, 6, 'gri').cyl(0, 5, 0, 4.4, 1, 'komur2').cyl(0, 6, 0, 3.4, 1, 'mor').box(3, 2, 2, 2, 4, 1, 'mor').box(-5, 3, 0, 1, 4, 1, 'komur2'));
  kulube('boya', {
    oda: 'boyaici', is: 'Boya kutularına bak', kim: 'pastel', ad: 'Pastel', ek: 'e', yer: [4.6, 1.7, -.2], model: () => M.kisi({ s: .073, coat: 'kar', coat2: 'pembe', hood: false, hair: 'mor', cap: 'mercan', shawl: 'altin', trim: 'camgobegi', button: 'altin' }), gorev: 'Fırça eve gir, Pastel’e yardım et', icGorev: 'Pastel’e yardım et', soz: [['benek', 'Fırça evde Pastel var. Vadinin ressamı o. Beni de otuz kez çizdi, hepsinde başka renkteyim!'], ['benek', 'Boyalarını bir türlü eşit bölemiyormuş. Uğrar mısın?']],
    giris: [['pastel', 'Dikkat, yerler ıslak! Boya değil, çay döktüm. Ben Pastel.'], ['pastel', 'Çıraklarım “Onunki daha çok!” diye tartışıyor. Boyaları eşitleyelim.']], sonra: [['pastel', 'Çıraklar yine boyaları karıştırdı. Eşitleyelim mi?']],
    son: [['pastel', 'Herkesin boyası eşit! Çıt çıkmıyor, herkes çiziyor.'], ['findik', 'Ne çiziyorlar?'], ['pastel', 'Seni. Biri kulaklarını biraz uzun yapmış.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Kutuyu al', hedef: HEDEF('Kutuyu tezgâha koy') }), agir = U.agirlik(r, { yer: [[1.4, 3.3], [2.7, 3.3], [4, 3.3], [5.3, 3.3], [2.4, 5], [4.8, 5]], kur: 'Teraziyi dene' });
      const pay = async (o, a) => { const s = o.soru(() => Z.ort(G().S)), L = s.L.slice(0, -1).join(', ') + ' ve ' + s.L[s.k - 1]; return yazili(o, sec, 'pastel', 'ort', s, { laf: a.laf(['', '', 'İki', 'Üç', 'Dört'][s.k], L), sor: a.sor, kisa: `${L} ${a.birim}, ${s.k} kişiye eşit paylaşılınca kaçar düşer?`, ipucu: s.ipucu, esya: boyaK }); };
      return { parcalar: [sec, agir], sec, agir, adim: [o => pay(o, { laf: (k, L) => `${k} çırağım var. Kutularında ${L} kaşık boya kalmış.`, sor: 'Hepsini karıştırıp eşit bölersek kaçar kaşık düşer? O sayının yazdığı kutuyu getir.', birim: 'kaşık boya' }), o => pay(o, { laf: (k, L) => `${k} çırağım bugün ${L} yaprak kâğıt almış. Yine tartışma çıktı!`, sor: 'Eşit bölünce kaçar yaprak düşer? O sayının yazdığı kutuyu getir.', birim: 'yaprak kâğıt' }),
        async o => { const s = o.soru(() => Z.agirlik(G().S, 0)); if (!await o.anlat([['pastel', `Güneş sarısı için tam ${s.hedef} gram toz boya gerekiyor.`], ['pastel', 'Ağırlıkları kur, boyayı ona göre tartacağım.']], `Ağırlıkların toplamı ${s.hedef} gram olsun`)) return false;
          const y = await agir.sor({ ...s, ...o.hal(), x: 2.6, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['pastel', t < s.lazim ? 'Az geldi, bu sarı limon gibi olur. Bir ağırlık daha!' : 'Çok geldi, bu sarı hardal gibi olur. Birini geri al.'], ...(n > 1 ? [['pastel', 'Önce onlukları topla, sonra birlikleri ekle.']] : [])]) }); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); return true; }] };
    }
  });

  /* ---------------- 25. Kunduz Nehri: metreden santime ve tahta demetleri ---------------- */
  const cetvelM = () => { const v = V().box(-6, 0, -2, 12, 2, 4, 'saman').box(-6, 2, -2, 12, 1, 1, 'altin'); for (let i = 0; i < 6; i++) v.box(-6 + i * 2, 2, -1, 1, 1, i % 3 ? 1 : 2, 'komur2'); return mk(v); }, demetM = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'komur2'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5, 1 + (i >> 2) * 2, -3 + i % 4 * 2, 10, 2, 1, i % 2 ? 'saman' : 'kahve'); return mk(v, M.S); };
  kulube('kunduz', {
    oda: 'kunduzici', is: 'Alet masasına bak', kim: 'irmak', ad: 'Irmak', ek: 'a', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .073, coat: 'camgobegi', coat2: 'camgobegi', hood: false, hair: 'kahve', bun: 1, cap: 'altin', trim: 'kahve', button: 'mercan' }), gorev: 'Kunduz yuvasına gir, Irmak’a yardım et', icGorev: 'Irmak’a yardım et', soz: [['dislek', 'Yuvada Irmak var, bendin planlarını o çizer. Cetvelini ben kemirdim, biraz kızgın.'], ['dislek', 'Ölçüleri çevirmesine yardım edersen bana da gülümser belki.']],
    giris: [['irmak', 'Hoş geldin! Ben Irmak, bendin mimarıyım. Şu kemirilmiş cetvele bakar mısın?'], ['irmak', 'Planım metreyle, tahtalar santimle yazılmış. Birini öbürüne çevirelim.']], sonra: [['irmak', 'Yeni bir köprü çiziyorum. Ölçülere yardım eder misin?']],
    son: [['irmak', 'Bütün ölçüler tuttu! Bent tam yerine oturacak.'], ['findik', 'Dişlek’e hâlâ kızgın mısın?'], ['irmak', 'Hayır. Ama yeni cetvelim demirden!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Cetveli al', hedef: HEDEF('Cetveli tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: demetM, al: 'Bir demet daha koy', indir: 'Bir demet geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Demetleri Irmak’a ver', gx: 2.4, gz: 1.3 } });
      const cev = async (o, ne) => { const s = o.soru(() => Z.olcu(G().S)), u = `${s.a} metre` + (s.b ? ` ${s.b} santim` : ''); return yazili(o, sec, 'irmak', 'olcu', s, { laf: `${ne} tam ${u} uzunluğunda olacak.`, sor: 'Hepsi kaç santim eder? O sayının yazdığı cetveli tezgâha koy.', kisa: `${u}, toplam kaç santim eder?`, ipucu: s.ipucu, esya: cetvelM, yaziB: .8 }); };
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [o => cev(o, 'Bendin kapağı'), o => cev(o, 'Kunduz iskelesi'), o => bol(o, tepsi, 'irmak', { laf: (n, b) => `Bent için ${n} tahta lazım. Bir demette ${b} tahta oluyor.`, sor: 'Kaç demet gerekiyor? Demetleri diz, bitince bana ver.', kisa: (n, b, k) => `${n} tahta, her demette ${b} tahta. Dizilen: ${k}`, grup: 'demet' })] };
    }
  });

  /* ---------------- 26. Şövalye Kalesi: eksik çarpan ve kabın altındaki mühür ---------------- */
  const okM = () => mk(V().cyl(0, 0, 0, 3.4, 7, 'kahve').cyl(0, 6, 0, 3.8, 1, 'altin').box(-2, 7, -1, 1, 4, 1, 'mercan').box(0, 7, 0, 1, 5, 1, 'kar').box(2, 7, -1, 1, 4, 1, 'camgobegi')), muhurM = () => { const g = new T.Group(), k = mk(V().ball(0, 1, 0, [5, 5, 5], 'gri', (x, y) => y >= 0).box(-5, 0, 4, 10, 1, 1, 'mor').box(-1, 5, -1, 2, 2, 2, 'mercan')), y = K.mesh(V().cyl(0, 0, 0, 3, 2, 'mercan').cyl(0, 2, 0, 2, 1, 'altin').box(-1, 3, -1, 2, 4, 2, 'kahve'), .1, { cast: false }); y.position.set(0, .05, .05); g.add(k, y); g.userData.yak = a => { y.visible = a; k.position.y = a ? .9 : 0; }; g.userData.yak(false); return g; };
  kulube('sovalye', {
    oda: 'sovalyeici', is: 'Miğfere bak', kim: 'kalkan', ad: 'Kalkan', ek: 'a', yer: [4.4, 1.7, -.1], model: () => M.kisi({ s: .077, coat: 'gri', coat2: 'gri', hood: false, beard: 'kahve', cap: 'gri', trim: 'mercan', button: 'altin' }), gorev: 'Nöbetçi evine gir, Kalkan’a yardım et', icGorev: 'Kalkan’a yardım et', soz: [['alev', 'Nöbetçi evinde Kalkan Amca var. Kalenin eşyasını o sayar. Bana da masal anlatır!'], ['alev', 'Ferman mührünü kaybetmiş. Sen bulursan bana da göster, olur mu?']],
    giris: [['kalkan', 'Kim o? Ha, misafir! Ben Kalkan, bu kalenin en eski nöbetçisiyim.'], ['kalkan', 'Şenlik için malzeme sayıyorum. Defterin bir köşesini fareler yemiş, sayılar eksik.']], sonra: [['kalkan', 'Fareler yine defterdeydi. Eksik sayıları bir daha bulalım mı?']],
    son: [['kalkan', 'Sayılar tamam, mühür de bulundu! Şenlik başlayabilir.'], ['findik', 'Farelere kızdın mı?'], ['kalkan', 'Yok canım. Onlara da peynirli bir davetiye yazdım.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Bunu al', hedef: HEDEF('Tezgâha koy') }), izle = U.izle(r, { a: [1.6, 3.4], b: [5.8, 3.4], nesne: muhurM, cap: .5, al: 'Bu kaba bak', sira: 'Mühür şimdi hangi kapta?', bekle: [3.7, 5.2] });
      const eks = async (o, a) => { const s = o.soru(() => Z.eksik(G().S)); return yazili(o, sec, 'kalkan', 'eksik', s, { laf: a.laf(s.a, s.c), sor: a.sor, kisa: a.kisa(s.a, s.c), ipucu: s.ipucu, esya: okM }); };
      return { parcalar: [sec, izle], sec, izle, adim: [o => eks(o, { laf: (a, c) => `${a} masa kurduk, hepsine eşit sandalye koyduk. Toplam ${c} sandalye var.`, sor: 'Bir masada kaç sandalye var? O sayının yazdığı kovayı tezgâha koy.', kisa: (a, c) => `${a} masa, toplam ${c} sandalye. Bir masada kaç tane?` }), o => eks(o, { laf: (a, c) => `Her kuleye ${a} bayrak asılacak. Depoda ${c} bayrak var.`, sor: 'Bayraklar kaç kuleye yeter? O sayının yazdığı kovayı tezgâha koy.', kisa: (a, c) => `Her kuleye ${a} bayrak, toplam ${c} bayrak. Kaç kule?` }),
        o => kapta(o, izle, 'kalkan', { anlat: 'Ferman mührü bir kabın altında görünecek, sonra kaplar yer değiştirecek. Gözünü ondan ayırma.', kisa: 'Mührün olduğu kabı gözden kaçırma', yanlis: 'Burada yalnız toz var. Mühür yeniden görünecek, iyi izle.', yanlis2: 'Bu da boş çıktı. Bu kez kaplar daha yavaş gezinecek.', son: 'Mührü buldun! Keskin gözlü şövalye dediğin böyle olur.' })] };
    }
  });

  /* ---------------- 27. Saatler Şehri: yaş hesabı ve varış saati ---------------- */
  const cepSaat = () => mk(V().cyl(0, 0, 0, 5, 2, 'altin').cyl(0, 2, 0, 4, 1, 'kar').box(0, 3, -3, 1, 1, 4, 'komur').box(0, 3, 0, 3, 1, 1, 'mercan').box(-1, 0, -7, 2, 2, 2, 'altin'));
  kulube('zaman', {
    oda: 'zamanici', is: 'Tamir masasına bak', kim: 'zemberek', ad: 'Zemberek', ek: 'e', yer: [4.2, 1.7, -.1], model: () => M.kisi({ s: .072, coat: 'lacivert', coat2: 'mor', hood: false, hair: 'kar', beard: 'kar', glass: 1, trim: 'altin', button: 'altin' }), gorev: 'Saatçi evine gir, Zemberek’e yardım et', icGorev: 'Zemberek’e yardım et', soz: [['guguk', 'Zemberek Dede beni yapan ustadır! Yani kuş olan yanımı değil, anahtar olan yanımı.'], ['guguk', 'Zaman durunca yaşını şaşırmış. Yanına uğrar mısın? Guguk!']],
    giris: [['zemberek', 'Gel, gel! Ben Zemberek. Saatler durunca doğum günlerini karıştırdım.'], ['zemberek', 'Kim kaç yaşında, vapur kaçta gelecek… Hepsini birlikte hesaplayalım.']], sonra: [['zemberek', 'Yine bir doğum günü karıştı. Hesaba yardım eder misin?']],
    son: [['zemberek', 'Her şey vaktinde! Pastayı da tam zamanında fırından aldım.'], ['findik', 'Sen kaç yaşındasın?'], ['zemberek', 'Dün sorsan bilirdim. Bugün saat çalıştı, bir gün daha büyüdüm!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Saati al', hedef: HEDEF('Saati tezgâha koy') });
      const yas = async (o, a, b) => { const s = o.soru(() => Z.yas(G().S)), n = s.i > 0 ? 'büyük' : 'küçük'; return yazili(o, sec, 'zemberek', 'yas', s, { laf: `${a} ${s.x} yaşında. ${b} ondan ${s.f} yaş ${n}.`, sor: `${b} ${s.y} yıl sonra kaç yaşında olur? O sayının yazdığı saati tezgâha koy.`, kisa: `${a} ${s.x} yaşında, ${b.toLocaleLowerCase('tr')} ${s.f} yaş ${n}. ${s.y} yıl sonra ${b.toLocaleLowerCase('tr')} kaç yaşında?`, ipucu: s.ipucu, esya: cepSaat }); };
      return { parcalar: [sec], sec, adim: [o => yas(o, 'Çırağım', 'Kuzeni'), o => yas(o, 'Postacı', 'Kardeşi'), async o => { const s = o.soru(() => Z.sure(G().S)); return yazili(o, sec, 'zemberek', 'sure', s, { laf: `Posta vapuru saat ${Z.saat(s.bas)} olunca kalkıyor. Yolu ${s.sure} dakika sürüyor.`, sor: 'Şehre saat kaçta varır? O saatin yazdığını tezgâha koy.', kisa: `Kalkış ${Z.saat(s.bas)}, yol ${s.sure} dakika. Varış saati kaç?`, ipucu: s.ipucu, esya: cepSaat, yaziB: .62 }); }] };
    }
  });

  /* ---------------- 28. Bulut Adaları: toplam ve farktan iki sayıyı bulmak ---------------- */
  const valizM = () => mk(V().box(-5, 0, -2, 10, 7, 4, 'mercan').box(-5, 3, -3, 10, 1, 6, 'saman').box(-3, 0, 2, 1, 7, 1, 'kahve').box(2, 0, 2, 1, 7, 1, 'kahve').box(-2, 7, -1, 4, 1, 1, 'komur2').box(-2, 8, -1, 4, 1, 1, 'komur2')), koltukM = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'su'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 1, 2, i % 2 ? 'mercan' : 'altin').box(-5 + i % 4 * 3, 2, i < 4 ? -2 : 1, 2, 2, 1, i % 2 ? 'mercan' : 'altin'); return mk(v, M.S); };
  kulube('bulutada', {
    oda: 'bulutadaici', is: 'Pusulaya bak', kim: 'pervane', ad: 'Pervane', ek: 'ye', yer: [4.3, 1.7, -.1], model: () => M.kisi({ s: .073, coat: 'su', coat2: 'su', hood: false, hair: 'kehribar', bun: 1, glass: 1, shawl: 'mercan', trim: 'kar', button: 'altin' }), gorev: 'Pervaneli eve gir, Pervane’ye yardım et', icGorev: 'Pervane’ye yardım et', soz: [['fistik', 'Pervaneli evde Pervane oturur. Yolcuların valizlerini o yazar.'], ['fistik', 'İki ambarın valizleri birbirine karışmış. Yardım eder misin? Kalkış listesi ona bağlı.']],
    giris: [['pervane', 'Hoş geldin! Başın dönüyorsa korkma, evim azıcık dönüyor.'], ['pervane', 'Valizleri saymıştım ama defterim rüzgârda uçtu. Aklımda yalnız toplamları kaldı.']], sonra: [['pervane', 'Yeni yolcular geldi. Valizleri yine sayalım mı?']],
    son: [['pervane', 'Liste tamam! Her valizin yeri belli, her yolcunun koltuğu hazır.'], ['findik', 'En ağır valiz kimin?'], ['pervane', 'Fıstık’ın. İçi fındık dolu. Alınma, öbür fındıktan!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Valizi al', hedef: HEDEF('Valizi tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: koltukM, al: 'Bir sıra daha koy', indir: 'Bir sıra geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Sıraları Pervane’ye ver', gx: 2.4, gz: 1.3 } });
      const pay = async (o, a, b, ne, nerede) => { const s = o.soru(() => Z.paylas(G().S)), han = s.cok ? a : b; return yazili(o, sec, 'pervane', 'paylas', s, { laf: `${nerede} toplam ${s.t} ${ne} var. ${a[0]} öbüründen ${s.f} tane fazla.`, sor: `${han[1]} kaç ${ne} var? O sayının yazdığı valizi tezgâha koy.`, kisa: `Toplam ${s.t} ${ne}, birinde ${s.f} fazla. ${s.cok ? 'Çok' : 'Az'} olanda kaç tane var?`, ipucu: s.ipucu, esya: valizM }); };
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [o => pay(o, ['Ön ambarda', 'Ön ambarda'], ['', 'Arka ambarda'], 'valiz', 'İki ambarda'), o => pay(o, ['Mavi sepette', 'Mavi sepette'], ['', 'Kırmızı sepette'], 'şapka', 'İki sepette'), o => bol(o, tepsi, 'pervane', { laf: (n, b) => `Vapura ${n} yolcu binecek. Bir sıraya ${b} yolcu oturuyor.`, sor: 'Kaç sıra koltuk gerekiyor? Sıraları diz, bitince bana ver.', kisa: (n, b, k) => `${n} yolcu, her sırada ${b} yolcu. Dizilen: ${k}`, grup: 'sıra' })] };
    }
  });

  /* ---------------- 29. Kâğıt Şehir: köşesi kesilen kâğıdın alanı ---------------- */
  const topKagit = () => mk(V().box(-5, 0, -4, 10, 2, 8, 'kar').box(-5, 2, -4, 10, 1, 8, 'su2').box(-5, 3, -4, 10, 2, 8, 'kar').box(-1, 0, -5, 2, 6, 10, 'mercan')), zarfR = n => { const v = V().box(-6, 0, -3, 12, 1, 7, 'kahve'); for (let i = 0; i < (n || 0) && i < 8; i++) v.box(-5 + i % 4 * 3, 1, i < 4 ? -2 : 1, 2, 2, 2, i % 2 ? 'su2' : 'kar').set(-5 + i % 4 * 3, 3, i < 4 ? -2 : 1, 'mercan'); return mk(v, M.S); };
  kulube('kagit', {
    oda: 'kagitici', is: 'Kâğıtlara bak', kim: 'defne', ad: 'Defne', ek: 'ye', yer: [4.4, 1.7, -.1], model: () => M.kisi({ s: .072, coat: 'kar', coat2: 'mercan', hood: false, hair: 'komur', bun: 1, trim: 'mercan', button: 'su', apron: 1 }), gorev: 'Zarf eve gir, Defne’ye yardım et', icGorev: 'Defne’ye yardım et', soz: [['kivrim', 'Zarf evde Defne oturur. Beni o katladı! Kanadımdaki küçük kırışık onun ilk denemesinden.'], ['kivrim', 'Sarayın yeni halıları için kâğıt kesiyormuş. Kareleri sayarken karışmış, uğrar mısın?']],
    giris: [['defne', 'Merhaba! Kapıyı zarf gibi kapat, rüzgâr girmesin. Ben Defne.'], ['defne', 'Kareli kâğıtlardan halı kesiyorum. Köşeleri kesince kaç kare kaldığını şaşırıyorum.']], sonra: [['defne', 'Yeni halılar kesiyorum. Kareleri yine birlikte sayalım mı?']],
    son: [['defne', 'Bütün halılar tam ölçüsünde! Kralın ayağı artık yere basmayacak.'], ['findik', 'Kesilen köşeleri ne yapacaksın?'], ['defne', 'Konfeti! Kâğıt Şehir’de hiçbir şey çöpe gitmez.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Kâğıdı al', hedef: HEDEF('Kâğıdı tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: zarfR, al: 'Bir kutu daha koy', indir: 'Bir kutu geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Kutuları Defne’ye ver', gx: 2.4, gz: 1.3 } });
      const al = async (o, ne) => { const s = o.soru(() => Z.alan(G().S)); return yazili(o, sec, 'defne', 'alan', s, { laf: `${ne} için ${s.a} kareye ${s.b} karelik bir kâğıt aldım. Köşesinden ${s.c === 1 && s.d === 1 ? 'bir kare' : `${s.c} kareye ${s.d} karelik bir parça`} kestim.`, sor: 'Geriye kaç kare kaldı? O sayının yazdığı kâğıdı tezgâha koy.', kisa: `${s.a}×${s.b} karelik kâğıttan ${s.c}×${s.d} kare kesildi. Kaç kare kaldı?`, ipucu: s.ipucu.replace('Kesilen 1 kareyi', 'Kesilen bir kareyi'), esya: topKagit }); };
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [o => al(o, 'Kralın odası'), o => al(o, 'Uzun koridor'), o => bol(o, tepsi, 'defne', { laf: (n, b) => `Şimdi ${n} davetiye zarfını kutulayacağız. Bir kutuya ${b} zarf sığıyor.`, sor: 'Kaç kutu gerekiyor? Kutuları diz, bitince bana ver.', kisa: (n, b, k) => `${n} zarf, her kutuya ${b} zarf. Dizilen: ${k}`, grup: 'kutu' })] };
    }
  });

  /* ---------------- 30. Mucitler Kasabası: önce çarpma, sonra toplama ---------------- */
  const disliM = () => { const v = V(); for (let x = -6; x < 7; x++) for (let z = -6; z < 7; z++) { const d = Math.hypot(x, z); if (d < 4.6 + (Math.cos(Math.atan2(z, x) * 8) > .1 ? 1.4 : 0) && d > 1.6) v.box(x, 0, z, 1, 3, 1, d > 3.4 ? 'altin' : 'kehribar'); } return mk(v); };
  kulube('mucit', {
    oda: 'mucitici', is: 'Aletlere bak', kim: 'somun', ad: 'Somun', ek: 'a', yer: [4.6, 1.7, -.2], model: () => M.kisi({ s: .073, coat: 'kahve', coat2: 'kahve', hood: false, hair: 'turuncu', glass: 1, apron: 1, shawl: 'camgobegi', trim: 'altin', button: 'altin' }), gorev: 'Somun eve gir, Somun’a yardım et', icGorev: 'Somun’a yardım et', soz: [['vida', 'Somun evde Somun oturur. En küçük makineleri o yapar. Bir keresinde pire boyunda tren yaptı!'], ['vida', 'Parça hesabını karıştırmış, dişlileri eksik geliyormuş. Bir bakar mısın?']],
    giris: [['somun', 'Şşş, yere dikkat! Trenim bir yerlerde geziyor. Ben Somun.'], ['somun', 'Kaç dişli isteyeceğimi hesaplıyorum ama her seferinde başka sayı çıkıyor.'], ['somun', 'Galiba önce toplayıp sonra çarpıyorum. Meğer önce çarpılırmış!']], sonra: [['somun', 'Yeni makineler için parça lazım. Birlikte hesaplayalım mı?']],
    son: [['somun', 'Tam tamına! Ne bir dişli eksik ne bir dişli fazla.'], ['findik', 'Bu makine ne yapacak?'], ['somun', 'Kayıp treni bulacak. Çok küçük olduğu için onu da kaybetmesem bari.']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Dişliyi al', hedef: HEDEF('Dişliyi tezgâha koy') }), agir = U.agirlik(r, { yer: [[1.4, 3.3], [2.7, 3.3], [4, 3.3], [5.3, 3.3], [2.4, 5], [4.8, 5]], kur: 'Teraziyi dene' });
      const isl = async (o, a) => { const s = o.soru(() => Z.islem(G().S)); return yazili(o, sec, 'somun', 'islem', s, { laf: s.i < 0 ? a.eksi(s.a, s.b, s.c) : a.arti(s.a, s.b, s.c), sor: `${s.a} ${s.i < 0 ? 'eksi' : 'artı'} ${s.b} çarpı ${s.c} kaç eder? O sayının yazdığı dişliyi tezgâha koy.`, kisa: `${s.a} ${s.i < 0 ? '-' : '+'} ${s.b} × ${s.c} kaç eder?`, ipucu: s.ipucu, esya: disliM }); };
      return { parcalar: [sec, agir], sec, agir, adim: [o => isl(o, { arti: (a, b, c) => `Çekmecede ${a} dişli var. ${b} kutu daha geldi, her kutuda ${c} dişli var.`, eksi: (a, b, c) => `Çekmecede ${a} dişli vardı. ${b} makineye ${c} dişli taktım.` }), o => isl(o, { arti: (a, b, c) => `Duvarda ${a} vida asılı. ${b} torba daha açtım, her torbadan ${c} vida çıktı.`, eksi: (a, b, c) => `Kavanozda ${a} vida vardı. ${b} oyuncağa ${c} vida harcadım.` }),
        async o => { const s = o.soru(() => Z.agirlik(G().S, 0)); if (!await o.anlat([['somun', `Makinenin sarkacı tam ${s.hedef} gram olmalı. Yoksa saat hep öğleni gösterir.`], ['somun', 'Ağırlıkları kur, toplamı o sayıyı versin.']], `Ağırlıkların toplamı ${s.hedef} gram olsun`)) return false;
          const y = await agir.sor({ ...s, ...o.hal(), x: 2.6, z: 1.75, ly: 2.05, yanlis: async (n, t) => UI.say([['somun', t < s.lazim ? 'Hafif kaldı, sarkaç titriyor. Bir ağırlık daha!' : 'Ağır geldi, sarkaç yere değiyor. Birini geri al.'], ...(n > 1 ? [['somun', 'Önce onlukları topla, sonra birlikleri ekle.']] : [])]) }); if (!o.burada()) return false; Z.bitti(G().S, 'topla', y); return true; }] };
    }
  });

  /* ---------------- 31. Kurabiye Kasabası: paylaşınca artan ---------------- */
  const kurKutu = () => mk(V().box(-6, 0, -5, 12, 5, 10, 'mercan').box(-5, 5, -4, 10, 1, 8, 'kar').cyl(-2, 5, 0, 2, 2, 'kehribar').cyl(3, 5, 1, 2, 2, 'kahve').box(-1, 0, 5, 2, 5, 1, 'altin')), tepsiK = n => { const v = V().box(-6, 0, -4, 12, 1, 8, 'gri'); for (let i = 0; i < (n || 0) && i < 8; i++) v.cyl(-4 + i % 4 * 3, 1, i < 4 ? -2 : 2, 1.4, 1, i % 2 ? 'kahve' : 'kehribar').set(-4 + i % 4 * 3, 2, i < 4 ? -2 : 2, 'mercan'); return mk(v, M.S); };
  kulube('kurabiye', {
    oda: 'kurabiyeici', is: 'Pastaya bak', kim: 'vanilya', ad: 'Vanilya', ek: 'ya', yer: [4.5, 1.7, -.2], model: () => M.kisi({ s: .073, coat: 'pembe', coat2: 'pembe', hood: false, hair: 'saman', bun: 1, apron: 1, shawl: 'kar', trim: 'mercan', button: 'mercan' }), gorev: 'Pasta eve gir, Vanilya’ya yardım et', icGorev: 'Vanilya’ya yardım et', soz: [['tarcin', 'Pasta evde Vanilya oturur. Beni o pişirdi! İki dakika erken çıkarsaydı daha yumuşak olurdum.'], ['tarcin', 'Yılbaşı kutularını hazırlıyormuş ama hep birkaç kurabiye artıyormuş. Uğrar mısın?']],
    giris: [['vanilya', 'Hoş geldin! Önce bir kurabiye ye, sonra konuşuruz. Yedin mi? Tamam.'], ['vanilya', 'Kurabiyeleri kutulara eşit koyuyorum, sona birkaç tane kalıyor. Kaç tane kaldığını önceden bilmek istiyorum.']], sonra: [['vanilya', 'Fırından yeni kurabiyeler çıktı. Yine hesaplayalım mı?']],
    son: [['vanilya', 'Bütün kutular hazır, kurdeleler bağlı! Yeni yıla yetiştik.'], ['findik', 'Artan kurabiyeler ne oldu?'], ['vanilya', 'Hangi artanlar? Ağzını sil de kimse anlamasın!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Kutuyu al', hedef: HEDEF('Kutuyu tezgâha koy') }), tepsi = U.tepsi(r, { yigin: [5.4, 4.7], raf: [2.6, 4.4], esya: tepsiK, al: 'Bir tepsi daha koy', indir: 'Bir tepsi geri al', kur: { x: 2.4, z: 2.2, r: 1.2, ad: 'Tepsileri Vanilya’ya ver', gx: 2.4, gz: 1.3 } });
      return { parcalar: [sec, tepsi], sec, tepsi, adim: [async o => { const s = o.soru(() => Z.kalan(G().S)); return yazili(o, sec, 'vanilya', 'kalan', s, { laf: `Fırından ${s.n} kurabiye çıktı. Her kutuya ${s.b} tane koyuyorum, kutular tam dolsun istiyorum.`, sor: 'Sona kaç kurabiye artar? O sayının yazdığı kutuyu tezgâha koy.', kisa: `${s.n} kurabiye, her kutuya ${s.b} tane. Kaç tane artar?`, ipucu: s.ipucu, esya: kurKutu }); },
        o => carp(o, sec, 'carp', 'vanilya', { laf: (a, b) => `Bu gece ${a} sokağa kurabiye dağıtacağım. Her sokakta ${b} ev var.`, sor: 'Her eve bir kutu versem kaç kutu gerekir? O sayının yazdığı kutuyu getir.', kisa: (a, b) => `${a} sokak, her sokakta ${b} ev`, grup: 'sokak', esya: kurKutu }), o => bol(o, tepsi, 'vanilya', { laf: (n, b) => `Son olarak ${n} çörek pişireceğim. Bir tepsiye ${b} çörek sığıyor.`, sor: 'Kaç tepsi gerekiyor? Tepsileri diz, bitince bana ver.', kisa: (n, b, k) => `${n} çörek, her tepside ${b} çörek. Dizilen: ${k}`, grup: 'tepsi' })] };
    }
  });

  /* ---------------- 32. Kuzey Işıkları: sıfırın altından üstüne ---------------- */
  const isiM = () => mk(V().box(-4, 0, -4, 8, 2, 8, 'kahve').box(-3, 2, -2, 6, 12, 3, 'kar').box(-1, 4, 1, 2, 9, 1, 'buz2').box(-1, 4, 1, 2, 5, 1, 'mercan').ball(0, 3, 1, [2, 2, 1.4], 'mercan').box(1, 6, 1, 1, 1, 1, 'komur').box(1, 9, 1, 1, 1, 1, 'komur').box(1, 12, 1, 1, 1, 1, 'komur')), kovaB = () => { const g = new T.Group(), k = mk(V().ball(0, 0, 0, [5, 6, 5], 'su2', (x, y) => y >= 0).box(-5, 0, -5, 10, 1, 10, 'su').box(-1, 6, -1, 2, 2, 2, 'camgobegi')), y = K.mesh(buzIsik(), .1, { cast: false }); y.position.set(0, .05, 0); g.add(k, y); g.userData.yak = a => { y.visible = a; k.position.y = a ? .85 : 0; }; g.userData.yak(false); return g; }, buzIsik = () => { const v = V(); for (let y = 0; y < 7; y++) { const q = y < 3 ? 1 + y : 6 - y; v.box(-q, y, -q, q * 2 || 1, 1, q * 2 || 1, y > 4 ? 'kar' : y % 2 ? 'yesil' : 'camgobegi'); } return v; };
  kulube('kuzey', {
    oda: 'kuzeyici', is: 'Ölçüm aletlerine bak', kim: 'kutay', ad: 'Kutay', ek: 'a', yer: [4.5, 1.7, -.2], model: () => M.kisi({ s: .074, coat: 'lacivert', coat2: 'lacivert', hood: false, hair: 'kahve', cap: 'camgobegi', shawl: 'mercan', trim: 'kar', button: 'altin' }), gorev: 'Kutup evine gir, Kutay’a yardım et', icGorev: 'Kutay’a yardım et', soz: [['ponpon', 'Kutup evinde Kutay oturur. Her gün havanın kaç derece olduğunu yazar. Benim sıcaklığımı da ölçtü: “Pofuduk.”'], ['ponpon', 'Defterinde eksiler artılara karışmış. Ona yardım eder misin?']],
    giris: [['kutay', 'Kapıyı çabuk kapat! İçerisi dışarı kaçıyor. Ben Kutay, havayı ölçerim.'], ['kutay', 'Burada sayılar sıfırın altına iner. Eksi üç, sıfırdan üç adım aşağıda demek.'], ['kutay', 'Havanın kaç derece ısındığını hesaplarken sıfırda ayağım kayıyor.']], sonra: [['kutay', 'Yeni ölçümlerim var. Yine birlikte hesaplayalım mı?']],
    son: [['kutay', 'Defterim tamam! Artık herkes atkısını ne zaman takacağını biliyor.'], ['findik', 'Ne zaman takacaklar?'], ['kutay', 'Her zaman. Ama artık nedenini de biliyorlar!']],
    kur(r) {
      const sec = U.sec(r, { yer: SEC4, al: 'Termometreyi al', hedef: HEDEF('Termometreyi tezgâha koy') }), izle = U.izle(r, { a: [1.6, 3.4], b: [5.8, 3.4], nesne: kovaB, cap: .5, al: 'Bu kar topuna bak', sira: 'Işık kristali şimdi hangisinde?', bekle: [3.7, 5.2] });
      const isi = async (o, a) => { const s = o.soru(() => Z.isi(G().S)); return yazili(o, sec, 'kutay', 'isi', s, { laf: a(s.x, s.y), sor: 'Hava kaç derece ısındı? O sayının yazdığı termometreyi tezgâha koy.', kisa: `Eksi ${s.x} dereceden artı ${s.y} dereceye çıktı. Kaç derece ısındı?`, ipucu: s.ipucu, esya: isiM }); };
      return { parcalar: [sec, izle], sec, izle, adim: [o => isi(o, (x, y) => `Sabah dışarısı eksi ${x} dereceydi. Öğlen artı ${y} derece oldu.`), o => isi(o, (x, y) => `Ponpon’un mağarası eksi ${x} dereceydi. Soba yanınca artı ${y} dereceye çıktı.`),
        o => kapta(o, izle, 'kutay', { anlat: 'Işık kristalim bir kar topunun altında görünecek, sonra toplar yer değiştirecek. Gözünü ondan ayırma.', kisa: 'Kristalin olduğu kar topunu gözden kaçırma', yanlis: 'Burada yalnız kar var. Kristal yeniden görünecek, iyi izle.', yanlis2: 'Bu da boş çıktı. Bu kez toplar daha yavaş gezinecek.', son: 'Kristali buldun! Sende tam bir kutup gözü var.' })] };
    }
  });
})();
