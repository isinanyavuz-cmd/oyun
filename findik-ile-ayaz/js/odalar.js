/* Odalar: altı küçük ev, beş ayrı iş. Her oda beyaz boşlukta duran kesit bir maket. */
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
      async yap() { G().S.fener = 1; f.visible = false; isi[3] = 0; SES.fener(); G().fenerTak(); G().hud(); await UI.say([['findik', 'Fenerimi aldım. Yoldaki fenerleri de yakarsam üşümem.'], ['findik', 'Şimdi meydana gideceğim. Ayaz ne olduğunu biliyordur.']]); G().kaydet(); }
    });
    r.isler.push({ x: 5.9, z: 1.4, r: 1.1, ad: 'Isın', kosul: () => G().S.fener, async yap() { await UI.say([['findik', G().S.isiklar > 5 ? 'Ellerim ısındı. Fenerler yandıkça köyümüz de ısınıyor.' : 'Sobanın yanı çok sıcak. Burnum da ısındı.']]); } });
    /* Yatak: Fındık yatıp uyur. Yeni yıldan sonra uyanınca sabah olmuştur; ilk gecede saat ilerlemez, yalnız kestirir */
    const ust = r.koy(K.mesh(new Vox().box(-5, 6, 1, 10, 3, 8, 'mercan').box(-4, 9, 1, 8, 1, 7, 'mercan').box(-5, 6, 0, 10, 3, 1, 'kar').box(-4, 9, 0, 8, 1, 1, 'kar'), S), 1.15, 1.5), gece = [1.3, 1.5, 1.2, 0]; ust.visible = false; r.isik.push(gece);
    const GECE = new T.Color('#18233f'); let yatar = false, goz = null, zz = null, horul = 0;
    const yat = a => { // a: yatar mı
      const q = G().adam(); yatar = ust.visible = a; G().poz = a ? 'yat' : null; r.karanlik = 0; if (!a) r.scene.background.set('#ffffff'); gece[3] = a ? 2.1 : 0; if (goz) { goz.parent.remove(goz); goz = null; } if (!a) { q.rotation.set(0, G().p.ry, 0); if (zz) zz(0, 0, 0, 0, 0); return; }
      goz = K.mesh(new Vox().box(-2, 12, 3, 1, 2, 1, 'ten').box(1, 12, 3, 1, 2, 1, 'ten'), q.userData.s, { origin: [0, 9, 0], cast: false }); goz.add(K.mesh(new Vox().box(-3, 12, 3, 2, 1, 1, 'goz').box(1, 12, 3, 2, 1, 1, 'goz'), q.userData.s, { origin: [0, 9, 0], cast: false })); goz.position.z = .012; goz.children[0].position.z = .012; q.userData.p.head.add(goz); horul = .8;
    };
    r.isler.push({
      x: 1.75, z: 1.7, r: 1.6, ad: 'Uyu', kosul: () => G().S.fener, async yap() { // hava kararır, Fındık uyur, sonra oyunu bırakma seçeneği gelir. Oynama süresi dolmuşsa seçenek yoktur, sekiz saat uyur. Uyuduğu an kaydedilir: oyun burada kapanırsa sabah açılır
        const S_ = G().S; const uzun = G().uykuDoldu(); G().kilit(true); if (uzun) G().derinUyku(); SES.pof(); if (S_.son) S_.b2.gece = 0; G().hud(); if (S_.son) document.getElementById('saat').textContent = '21:00'; yat(true); G().kaydet(); await UI.bekle(4600, true);
        let c = 0; if (uzun) { UI.bildir('Fındık derin uykuya daldı. Sekiz saat sonra uyanacak.', 4000); await UI.bekle(4000, true); } else c = await K.yil.sec('Fındık uyudu. Oyunu bırakma zamanı geldi.', ['Ekranı kapat'], 'Vazgeç'); G().kilit(true); if (c === 0) await G().kapat();
        const don = K.yil.donusVar(); await UI.perde(() => { yat(false); if (don) K.yil.donusAc(); G().hud(); }, 900); SES.basari(); // bölümün ortasında eve gelmişse kaldığı yerde uyanır
        await UI.say([['findik', don ? 'Günaydın! Çok güzel uyudum. Kaldığım yerden devam edebilirim.' : S_.son ? 'Günaydın! Çok güzel uyudum.' : 'Biraz kestirdim. Şimdi Ayaz’a yardım etmem gerekiyor.']]); G().kilit(false); G().hud(); G().kaydet(); if (don) await K.yil.sonra();
      }
    });
    r.hazirla = () => { if (G().S.fener) { f.visible = false; isi[3] = 0; } };
    r.guncel = (dt, t) => {
      f.rotation.y = .4 + Math.sin(t * 1.3) * .05; if (!yatar) return; const q = G().adam(), n = Math.sin(t * 1.6); // baş yastıkta, yüz yukarıda
      q.position.set(1.15, .88, 2.1); q.rotation.set(-1.2, 0, 0); ust.scale.y = 1 + n * .03; r.karanlik = Math.min(.7, r.karanlik + dt * .35); r.scene.background.set('#ffffff').lerp(GECE, r.karanlik / .7);
      if (!zz) zz = K.uyku.zzz(r.scene); zz(1, 1.3, 1.7, .9, t); if ((horul -= dt) < 0) { horul = 3.6; SES.horul(); }
    };
    return r;
  };

  /* Evlerdeki işler zihin.js'ten sayı, ugras.js'ten el işi alır. Parça ancak bütün işler bitince verilir ve kaydedilir.
     Yarım kalan iş U.yarim ile kayıtta durur: d.ilk hikâyedeki iş, d.a aşama. Eve yeniden girince r.girince aynı aşamadan sürdürür.
     r.anlat: o anki işin tam anlatımı, soldaki "Görevi hatırlat" düğmesi bunu yeniden söyler; iş yoksa null.
     Parça alındıktan sonra evin sahibi yeni sayılarla yeniden iş verebilir; o işler kayıtta bir şey değiştirmez. */
  const Z = K.zihin, U = K.ugras, DEVAM = 'Kaldığın yerden devam ediyorsun.';

  /* ---------------- Zemberek Nine: saatlerin ağırlıkları ve şarkısı ---------------- */
  O.saat = function () {
    const r = kabuk({ w: 9, d: 6.75, kapi: 4.4, ad: 'Zemberek Nine', h: 4.4 });
    const N = ['C5', 'E5', 'G5', 'A5'], H = [12, 17, 14, 20], X = [1.35, 3.4, 5.45, 7.5], C = [];
    X.forEach((x, i) => { const m = r.koy(E.saat(H[i]), x, .5); r.kutu(x, .5, 1.3, .9); C.push({ m, y: 0, a: 0, dur: false, hiz: 0 }); });
    const sap = r.koy(M.parca.sapka(), X[3], .5, .3, C[3].m.userData.top); sap.scale.setScalar(1.1);
    r.koy(E.hali(34, 22), 4.4, 4, 0, .005); r.koy(E.masa(10, 8), 7.7, 5.6); r.kutu(7.7, 5.6, 1.25, 1); r.penSag(3.2, 1.9);
    const nine = r.koy(M.kisi({ coat: 'komur2', coat2: 'komur', hood: false, hair: 'buz2', bun: 1, glass: 1, shawl: 'buz', trim: 'kar' }), 7.9, 3.6, -1.1); r.daire(7.9, 3.6, .4);
    const mum = r.koy(E.mum(), 7.7, 5.6, 0, .88); mum.scale.setScalar(.5); r.isik.push([7.7, 1.6, 5.6, 3]);
    const bitti = () => G().S.parca.sapka; let giris = 0, is = '', son = null; const yr = U.yarim('saat'), burada = g => g === giris && G().oda === r; // oyuncu çıktıysa iş yarıda kalır
    const vur = async (i, ms) => { const c = C[i]; c.a = 1; c.m.userData.yak(true); SES.nota(N[i], .24); await bekle(ms || 430); c.m.userData.yak(false); };
    const agir = U.agirlik(r, { yer: [[1.1, 2.7], [2.9, 2.7], [4.7, 2.7], [6.4, 3.0], [1.1, 4.7], [2.9, 4.9]] });
    const sarki = U.sira(r, { cal: X.map((x, i) => ({ x, z: 1.3, vur: ms => vur(i, ms) })), ad: 'Saate dokun', bosKosul: () => !is, bos: i => { vur(i, 260); if (!bitti()) UI.bildir('Saat tek bir nota çaldı. Zemberek Nine bunun nedenini biliyor olabilir.'); } });
    async function kur(i, asili, g, dev) { // bir saatin ağırlıklarını tamamla
      const s = yr.soru(() => Z.agirlik(G().S, asili)); is = 'agir'; son = s; C[i].dur = true; G().hud(); if (dev) { await UI.say([['nine', soz()]]); if (!burada(g)) return false; }
      const yan = await agir.sor({ ...s, ...yr.hal(), x: X[i], z: 1.05, async yanlis(n, top, sec) {
        const f = s.lazim - top; C[i].dur = false; C[i].hiz = f > 0 ? .35 : 3; await bekle(900); C[i].dur = true; C[i].hiz = 0;
        const L = [['nine', `${s.asili ? 'Astıkların' : 'Toplam'} ${top} gram oldu. ${s.lazim} gram lazımdı. ${Math.abs(f)} gram ${f > 0 ? 'eksik olduğu için saat geri kalıyor' : 'fazla olduğu için saat ileri gidiyor'}.`]];
        if (n > 1) L.push(['nine', n > 2 ? `Şimdi hatırladım. Bu saatte her zaman ${s.cozum.map(k => s.agirliklar[k]).join(' ve ')} gramlık ağırlıklar duruyordu.` : `${s.agirliklar[s.cozum[0]]} gramlık ağırlık bu saatin, önce onu as. Geriye ${s.lazim - s.agirliklar[s.cozum[0]]} gram kalır.`]); await UI.say(L);
      } });
      if (!burada(g)) return false; Z.bitti(G().S, 'topla', yan); C[i].dur = false; C[i].hiz = 1; yr.gec(); return true;
    }
    const soz = () => is === 'agir' && son ? (son.asili ? `Saatte ${son.asili} gram ağırlık var ama toplam ${son.hedef} gram olması gerekiyor. Eksik kalanı yerdeki ağırlıklarla tamamla.` : `Bu saat için ${son.hedef} gram gerekiyor. Yerdeki ağırlıklardan toplamı ${son.hedef} olanları as, sonra saati kur.`) : '', SARKI = 'Şarkıyı önce dinle, sonra saatlere aynı sırayla dokun. Böylece onlara şarkılarını hatırlatabiliriz.';
    /* Aşamalar: 0 duran saat, 1 en uzun saat, 2 ve 3 şarkının iki parçası */
    async function calis(dev) {
      const g = giris, d = yr.al(), ilk = d.ilk; if (dev) UI.bildir(DEVAM); else if (!ilk) await UI.say([['nine', 'Saatlerin ağırlıkları yine karıştı. Vaktin varsa bana yardım eder misin?']]);
      if (d.a < 1) { if (d.i === undefined) d.i = ilk ? 1 : Math.random() * 3 | 0; if (!await kur(d.i, false, g, dev)) return; dev = false; await UI.say([['nine', 'Bu saat çalışmaya başladı. Teşekkür ederim.']]); }
      if (d.a < 2) { if (!dev) await UI.say([['nine', `En uzun saatte biraz ağırlık kalmış. Onlarla birlikte toplam ağırlık tam ${Z.zor(G().S, 'topla') < 2 ? 100 : 150} gram olmalı. Eksik kalanı sen tamamla.`]]); if (!await kur(3, true, g, dev)) return; dev = false; }
      if (d.a < 4) { is = 'sarki'; G().hud(); await UI.say(dev ? [['nine', SARKI]] : [['nine', 'Artık bütün saatler çalışıyor. Ama fırtınadan sonra şarkılarını unuttular.'], ['nine', SARKI]]); }
      while (d.a < 4) {
        if (!burada(g)) return; const s = yr.soru(() => Z.sarki(G().S, d.a - 2)), y = await sarki.sor({ sira: s, async yanlis(n) { UI.bildir(n > 1 ? 'Saatler şarkıyı bu sefer daha yavaş çalacak.' : 'Sıra karıştı. Şarkıyı bir daha dinleyelim.'); await bekle(1800); } }); if (!burada(g)) return; d.y = (d.y || 0) + y; yr.gec();
        if (d.a < 4) { UI.bildir('Saatler şarkıyı hatırlıyor. Şimdi biraz daha uzunu geliyor.'); await bekle(1900); }
      }
      if (!burada(g)) return; const yan = d.y || 0;
      Z.bitti(G().S, 'sarki', yan); is = ''; G().kilit(true); for (let k = 0; k < 8; k++) { vur(k % 4, 120); await bekle(110); }
      if (ilk) {
        await UI.anim(700, p => { sap.position.y = C[3].m.userData.top * (1 - p) + 1.0 * p + Math.sin(p * 3.14) * .5; sap.position.z = .5 + p * 1.4; sap.rotation.y = p * 9; }); sap.visible = false; await G().al('sapka'); yr.bitir();
        await UI.say([['nine', 'Saatlerimin hepsi yine birlikte çalıyor. Artık gece yarısını kaçırmayız.'], ['nine', 'Ayaz’a selam söyle. Bu sefer şapkasını sıkı tutsun.']]);
      } else { yr.bitir(); await UI.say([['nine', 'Ellerine sağlık evladım. Saatlerim seni çok sevdi.']]); }
      G().kilit(false); G().hud(); G().kaydet();
    }
    r.isler.push({
      x: 7.5, z: 3.8, r: 1.35, ad: () => is === 'sarki' ? 'Bir daha dinle' : is || !bitti() || !G().S.verilen.sapka ? 'Konuş' : 'Nine’ye yardım et', kosul: () => !sarki.caliyor() && (!!is || !yr.al()),
      async yap() {
        if (is === 'sarki') return sarki.tekrar(); if (is) return UI.say([['nine', soz()]]);
        if (bitti()) { if (!G().S.verilen.sapka) return UI.say([['nine', 'Şapkayı Ayaz’a götür evladım. Başı üşümesin.']]); yr.kur({ ilk: 0 }); calis().catch(G().hata); return; }
        await UI.say([['nine', 'Hoş geldin evladım. Kapıyı kapat da içerisi soğumasın.'], ['findik', 'Merhaba Zemberek Nine. Ayaz’ın silindir şapkasını arıyorum.'], ['nine', 'Şapka en uzun saatin tepesinde duruyor. Kapı açılınca rüzgâr onu oraya uçurdu.'], ['nine', 'Saatlerim çalışırsa şapkayı aşağı indirebilirler. Ama fırtınada ağırlıkları yere düştü ve iki saatim durdu.'], ['nine', 'Duran saatin üstünde kaç gram gerektiği yazıyor. Yerdeki ağırlıkların hangileri bu sayıyı veriyorsa onları as, sonra saati kur.']]);
        yr.kur({ ilk: 1 }); calis().catch(G().hata);
      }
    });
    r.gorev = () => is === 'agir' && son ? (son.asili ? `Saatte ${son.asili} gram var, ${son.hedef} gram olsun` : `Toplamı ${son.hedef} gram olan ağırlıkları as`) : is === 'sarki' ? 'Saatlere şarkılarını hatırlat' : bitti() ? '' : 'Nine ile konuş';
    r.anlat = () => is === 'agir' ? [['nine', soz()]] : is === 'sarki' ? [['nine', SARKI]] : null; r.anlatSonra = () => is === 'sarki' && sarki.tekrar(); // şarkı bir daha çalar
    r.girince = async () => { if (yr.al() && !is) calis(true).catch(G().hata); };
    r._test = { agir, sarki, is: () => is };
    r.hazirla = () => { giris++; is = ''; if (bitti() && yr.al() && yr.al().ilk) yr.bitir(); const d = yr.al(), a = d ? d.a : 0; agir.birak(); sarki.birak(); sap.visible = !bitti(); sap.position.set(X[3], C[3].m.userData.top, .5); C.forEach((c, i) => { c.dur = d && !d.ilk ? a < 2 && i === (a ? 3 : d.i) : !bitti() && ((i === 1 && a < 1) || (i === 3 && a < 2)); c.hiz = c.dur ? 0 : 1; }); };
    r.guncel = (o => (dt, t) => {
      o(dt, t); C.forEach((c, i) => { c.a = Math.max(0, c.a - dt * 2.6); c.m.position.y = Math.sin(c.a * Math.PI) * .22; c.m.rotation.z = c.dur ? 0 : Math.sin(t * 3 * (c.hiz || 1) + i * 1.4) * .02 * (c.hiz > 1 ? 2.5 : 1); });
      M.poz(nine, t, 0, { nod: sarki.caliyor() }); nine.rotation.y = -1.1 + Math.sin(t * .5) * .1;
    })(r.guncel);
    return r;
  };

  /* ---------------- Somun Usta: önce üç kütük, sonra sabahın siparişleri ---------------- */
  O.firin = function () {
    const r = kabuk({ w: 9, d: 8, kapi: 4.5, ad: 'Fırın', h: 3.75 });
    const yr = U.yarim('firin'), LI = yr.al() && Z.KUTUK[yr.al().L] ? yr.al().L : Z.KUTUK.indexOf(Z.sec(Z.KUTUK)), L = Z.KUTUK[LI], dolu = new Set(), hed = [], kut = []; let yanik = false; // aşama 0 kütükler, sonra sırayla siparişler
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
    const bitti = () => G().S.parca.havuc; let konustu = false, it = 0, mes = false, sip = null, giris = 0; const burada = g => g === giris && G().oda === r;
    const KUT = [['usta', 'Üç kütüğü fırının önündeki taşlara it. Her taşın üstüne bir kütük gelmesi gerekiyor. Kütükler sıkışırsa kapının yanındaki zile bas.']], isVar = () => !!yr.al() && yr.al().a > 0;
    const kutukAt = (i, j) => kut.find(q => q.i === i && q.j === j);
    const yer = q => { q.e.x0 = q.i + .05; q.e.x1 = q.i + .95; q.e.z0 = q.j + .05; q.e.z1 = q.j + .95; };
    const sifirla = () => { kut.forEach(q => { q.i = q.i0; q.j = q.j0; q.a = 0; q.m.position.set(q.i + .5, 0, q.j + .5); yer(q); }); const d = yr.al(); if (d) delete d.h; };
    /* Siparişler: çarpmada doğru hamur çuvalı, bölmede raftaki tepsi sayısı */
    const agiz = { x: 4.5, z: 2.4, r: 1.3, gx: 4.5, gz: 1.6, gy: .8 }, cuval = U.sec(r, { yer: [[1.5, 5.5], [3.5, 5.5], [5.5, 5.5], [7.5, 5.5]], al: 'Çuvalı al', hedef: Object.assign({ ad: 'Hamuru fırına ver' }, agiz) });
    const tepsi = U.tepsi(r, { yigin: [5.5, 3.6], raf: [1.6, 3.5], kur: Object.assign({ ad: 'Tepsileri fırına sür' }, agiz) });
    const sorusu = s => s.tur === 'bol' ? 'Rafa kaç tepsi dizmemiz gerekiyor?' : 'Toplam kaç simitlik hamur gerekiyor? Çuvalların üstünde kaç simit çıkacağı yazıyor.';
    async function siparisler(dev) {
      const g = giris, d = yr.al(), ilk = d.ilk, sira = ilk ? ['carp', 'bol', 'carp', 'carp2'] : d.sira || (d.sira = Z.kar(['carp', 'bol', 'carp2'])); if (dev) UI.bildir(DEVAM);
      for (let k = d.a - 1; k < sira.length; k++) {
        const s = yr.soru(() => Z.siparis(G().S, sira[k])); sip = s; G().hud(); await UI.say([['usta', s.metin], ['usta', sorusu(s)]]); if (!burada(g)) return; let yan;
        if (s.tur === 'bol') yan = await tepsi.sor({ ...yr.hal(), birim: s.b, dogru: s.dogru, async yanlis(n, kac) { const t = kac * s.b; await UI.say([['usta', `${kac} tepsi ${t} simit eder. ` + (t < s.n ? `${s.n - t} simit için yer kalmadı.` : `${t - s.n} simitlik yer boş kaldı.`)], ...(n > 1 ? [['usta', s.ipucu]] : [])]); } });
        else yan = await cuval.sor({ ...yr.hal(), siklar: s.siklar.map(n => ({ m: U.esya.cuval(), yazi: n, ad: String(n) })), dogru: s.siklar.indexOf(s.dogru), async yanlis(n, q) { await UI.say(n > 1 ? [['usta', `Bu çuval da olmadı. ${s.ipucu}`], ['usta', 'Kalan çuvallara bir daha bakalım.']] : [['usta', `${q.ad} simitlik hamur bu sipariş için ${+q.ad < s.dogru ? 'az' : 'fazla'}.`], ['usta', s.ipucu]]); } });
        if (!burada(g)) return; Z.bitti(G().S, s.tur, yan); if (s.tur !== 'carp2') Z.tabloYaz(G().S, s.b, s.dogru > 9 && s.tur === 'bol' ? 0 : s.a, yan);
        sip = null; yr.gec(); G().kilit(true); K.toz.at('kor', 4.5, 1, 1.8, 18, { v: 1.8, vy: 2, l: .8 }); SES.fener(); await bekle(300); G().hud();
        const son = k === sira.length - 1; await UI.say([['usta', s.tur === 'bol' ? `${s.dogru} tepside ${s.b} simitten tam ${s.n} simit oldu. ${son ? 'Hepsi fırında.' : 'Sıradaki siparişe geçelim.'}` : `${s.a} kere ${s.b}, tam ${s.dogru} simit ediyor. ${son ? 'Hepsi fırında.' : 'Ellerine sağlık.'}`]]); G().kilit(false);
      }
      G().kilit(true);
      if (ilk) { await UI.say([['usta', 'Bütün siparişler yetişti. Köydeki herkes sabah sıcak simit yiyecek.'], ['usta', 'Havucu sana veriyorum. Onu çorbaya koyacaktım ama Ayaz’a daha çok yakışacak.']]); await G().al('havuc'); }
      else await UI.say([['usta', 'Bu siparişler de bitti. Teşekkür ederim Fındık.']]);
      yr.bitir();
      G().kilit(false); G().hud(); G().kaydet();
    }
    async function kontrol() {
      if (yanik || !hed.every(h => { const [i, j] = h.split(',').map(Number); return kutukAt(i, j); })) return;
      yanik = true; if (!yr.al()) yr.kur({ ilk: 1, L: LI }); yr.gec(); G().kilit(true); await bekle(250);
      kut.forEach(q => { q.e.kapali = true; }); SES.pof();
      await UI.anim(600, p => kut.forEach(q => { q.m.position.z = q.j + .5 - p * 1.4; q.m.position.y = p * .5; q.m.scale.setScalar(1 - p * .75); })); kut.forEach(q => { q.m.visible = false; });
      fr.userData.yak(true); atesI[3] = 5; SES.fener(); K.toz.at('kor', 4.5, 1, 1.8, 24, { v: 2, vy: 2, l: .9 }); G().hud();
      await UI.say([['usta', 'Fırın yandı! Çok teşekkür ederim.'], ['usta', 'Ama sabaha yetişecek siparişlerim var ve ellerim hamurlu. Sen hesapları yaparsan hepsini yetiştirebiliriz.']]); G().kilit(false); siparisler().catch(G().hata);
    }
    r.isler.push({
      x: 7.5, z: 1.9, r: 1.35, ad: () => !sip && bitti() && G().S.verilen.havuc ? 'Ustaya yardım et' : 'Konuş', kosul: () => !!sip || !isVar(), async yap() {
        if (sip) return UI.say([['usta', sip.metin], ['usta', sorusu(sip)]]);
        if (bitti()) { if (!G().S.verilen.havuc) return UI.say([['usta', 'Simitler sabaha hazır olacak. Sen havucu Ayaz’a götür.']]); await UI.say([['usta', 'Yeni siparişler geldi. Sen hesapları yaparsan işimiz çabuk biter.']]); yr.kur({ ilk: 0, a: 1 }); siparisler().catch(G().hata); return; }
        if (!konustu) { konustu = true; return UI.say([['usta', 'Dikkat et, yerdeki odunlara takılma! Rüzgâr kapıyı açtı ve her yer karıştı.'], ['findik', 'Merhaba Somun Usta. Buraya bir havuç düştü mü?'], ['usta', 'Evet, düştü. Ama rüzgâr fırınımı da söndürdü. Önce fırını yakmama yardım eder misin?'], ['usta', 'Üç kütüğü fırının önündeki taşlara it. Kütükleri itebilirsin ama çekemezsin. Kütükler sıkışırsa zile bas, onları baştan dizerim.']]); }
        return UI.say(KUT);
      }
    });
    r.koy(K.mesh(new Vox().box(-2, 0, -2, 4, 6, 4, 'komur2').cyl(0, 6, 0, 2, 2, 'mercan').box(-1, 8, -1, 1, 1, 1, 'komur'), S, { ground: 0 }), 8.5, 7.5); r.daire(8.5, 7.5, .3);
    r.isler.push({ x: 8.3, z: 7.3, r: 1.05, ad: 'Zile bas, baştan diz', kosul: () => !yanik && !bitti(), async yap() { SES.nota('E5'); sifirla(); UI.bildir('Kütükler ilk yerlerine döndü.'); } });
    r.gorev = () => sip ? sip.kisa + (sip.tur === 'bol' ? '. Kaç tepsi?' : '. Kaç simit?') : bitti() ? '' : yanik ? 'Siparişleri yetiştir' : 'Üç kütüğü fırının önündeki taşlara it';
    r.anlat = () => sip ? [['usta', sip.metin], ['usta', sorusu(sip)]] : yanik ? null : KUT;
    r.girince = async () => { if (isVar() && !sip) siparisler(true).catch(G().hata); else if (yr.al()) kontrol().catch(G().hata); }; // son kütük itilir itilmez kapanmışsa fırın şimdi yanar
    r.hazirla = () => { giris++; sip = null; if (bitti() && yr.al() && yr.al().ilk) yr.bitir(); const d = yr.al(), h = d && !d.a && d.h; cuval.birak(); tepsi.birak(); const b = bitti() || isVar(); yanik = !!b; fr.userData.yak(b); atesI[3] = b ? 5 : 0; kut.forEach(q => { q.m.visible = !b; q.m.scale.setScalar(1); q.e.kapali = !!b; }); if (!b) { sifirla(); if (h) { kut.forEach((q, n) => { [q.i, q.j] = h[n]; q.m.position.set(q.i + .5, 0, q.j + .5); yer(q); }); d.h = h; } } };
    r.guncel = (o => (dt, t) => {
      o(dt, t); M.poz(usta, t, 0, { nod: Math.sin(t * .8) > .6 }); atesI[3] = yanik ? 5 + Math.sin(t * 9) * .12 : 0; r2(dt);
    })(r.guncel);
    function r2(dt) {
      kut.forEach(q => { if (q.a > 0) { q.a = Math.max(0, q.a - dt / .2); const e = q.a * q.a; q.m.position.set(q.i + .5 - q.dx * e, 0, q.j + .5 - q.dz * e); if (q.a === 0) kontrol().catch(G().hata); } });
      // itme: basılan ana yön kütüğe bakıyorsa
      const o = G(), p = o.p; mes = false; if (yanik || o.kilitli()) { it = 0; return; }
      const v = o.girdi; if (Math.hypot(v.x, v.z) < .4) { it = 0; return; }
      const dx = Math.abs(v.x) > Math.abs(v.z) ? Math.sign(v.x) : 0, dz = dx ? 0 : Math.sign(v.z);
      const q = kut.find(q => q.a === 0 && (dx ? Math.abs(p.z - q.j - .5) < .5 && Math.abs((q.i + .5 - p.x) * dx - .73) < .12 : Math.abs(p.x - q.i - .5) < .5 && Math.abs((q.j + .5 - p.z) * dz - .73) < .12));
      if (!q) { it = 0; return; } mes = true; it += dt; if (it < .16) return; it = 0;
      const ni = q.i + dx, nj = q.j + dz; if (ni < 0 || nj < 0 || ni > 8 || nj > 7 || dolu.has(ni + ',' + nj) || kutukAt(ni, nj)) { return; }
      q.i = ni; q.j = nj; (yr.al() || yr.kur({ ilk: 1, L: LI })).h = kut.map(q => [q.i, q.j]); q.dx = dx; q.dz = dz; q.a = 1; yer(q); SES.it(); K.toz.at('kar', q.i + .5 - dx, .05, q.j + .5 - dz, 5, { v: .8, vy: .7, l: .35, s: .05 });
    }
    r.itiyor = () => mes; r._test = { kut, sifirla, hed, cuval, tepsi, sip: () => sip, kontrol, duzen: L };
    return r;
  };

  /* ---------------- Boş ev: mum sırası ve yarım kalan kar tanesi ---------------- */
  O.bos = function () {
    const r = kabuk({ w: 8, d: 7.25, kapi: 4, ad: 'Boş ev', h: 3.25 }), bitti = () => G().S.parca.komur;
    const san = r.koy(E.sandik(), 7.1, .75, -.2); r.kutu(7.1, .75, 1.2, .9); r.koy(E.not(), 3, .03, 0, 2.1); r.pen(1.3, 1.6); r.pen(5, 1.6);
    const SX = i => .55 + i * .74, SZ = .7, sir = [], isikS = Array.from({ length: 8 }, (_, i) => { const l = [SX(i), 1.2, SZ + .1, 0]; r.isik.push(l); return l; }), tasI = [4, .8, 4, 0]; r.isik.push(tasI); r.engel.push({ x0: 0, x1: 6.2, z0: 0, z1: 1.02 });
    const mumlar = U.sec(r, { yer: [[.9, 6.3], [2.5, 6.3], [5.6, 6.3], [7.2, 6.3]], cap: .34, al: 'Mumu al', hedef: { x: 0, z: SZ + .6, r: 1.1, ad: 'Mumu sıraya koy', gy: 0, gz: SZ, kucul: 0 } }), hedefIs = r.isler[r.isler.length - 1];
    const tas = U.simetri(r, { x: 1, z: 1.75, hucre: .75 }), bosluk = r.koy(K.mesh(new Vox().box(-3, 0, -3, 6, 1, 6, 'mercan').box(-2, 0, -2, 4, 1, 4, 'kar'), S, { ground: 0, cast: false }), 0, SZ);
    const RENK = ['kırmızı', 'sarı', 'mavi'], BOY = ['kısa', 'orta', 'uzun']; let adim = '', ac = 0, son = false, giris = 0, gordu = false, parlak = 0, soru = null; const yr = U.yarim('bos'), burada = g => g === giris && G().oda === r;
    const sonuk = m => { m.userData.yak(false); return m; }, sirala = (s, tam) => { sir.forEach(m => U.at(m)); sir.length = 0; const n = s.sira.length, b = (8 - n) / 2; bosluk.visible = !tam; s.sira.forEach((q, i) => { const x = SX(i + b); if (i === s.eksik) { bosluk.position.x = x; hedefIs.x = hedefIs.gx = x; if (!tam) return; } const m = r.koy(U.esya.mum(q.boy, q.renk), x, SZ); m.userData.yak(false); sir.push(m); isikS[i][0] = x; }); };
    const MUM = [['findik', 'Mumlar bir düzene göre dizili ama biri eksik. Renklerine ve boylarına bakıp eksik olan mumu yerine koyacağım.']], tasSoz = k => [['findik', 'Yerde yarım bir kar tanesi parlıyor. Taşlara dokunup öbür yarısını aynadaki görüntüsü gibi tamamlayacağım.'], ...(k.renk > 1 ? [['findik', 'Taşların iki rengi var. Bir taşa yeniden dokununca rengi değişiyor.']] : [])];
    /* Aşamalar: 0 eksik mum, 1 yarım kar tanesi. Dizilen mumlar d.m'de durur ki ikinci aşamada da yansınlar */
    async function calis(dev) {
      const g = giris, d = yr.al(), ilk = d.ilk; let yan; if (dev) UI.bildir(DEVAM);
      if (d.a < 1) {
        const s = yr.soru(() => Z.mumlar(G().S)); soru = d.m = s; adim = 'mum'; sirala(s); G().hud(); if (dev) { await UI.say(MUM); if (!burada(g)) return; } const oku = f => s.sira.map((q, i) => i === s.eksik ? 'boş' : f(q)).join(', ');
        yan = await mumlar.sor({
          ...yr.hal(), siklar: s.siklar.map(q => ({ m: sonuk(U.esya.mum(q.boy, q.renk)), ad: BOY[q.boy] + ' ' + RENK[q.renk] })), dogru: Z.mumYeri(s), async ver() { sirala(s, true); },
          async yanlis(n, q) { const k = s.siklar.find(e => BOY[e.boy] + ' ' + RENK[e.renk] === q.ad), renkte = k.renk !== s.dogru.renk; await UI.say([['findik', renkte ? 'Bu mumun rengi sıraya uymadı.' : 'Bu mumun rengi doğru ama boyu sıraya uymadı.'], ['findik', renkte ? 'Renkleri baştan sayayım: ' + oku(e => RENK[e.renk]) + '.' : 'Boyları baştan sayayım: ' + oku(e => BOY[e.boy]) + '.']]); }
        });
        if (!burada(g)) return; Z.bitti(G().S, 'oruntu', yan); yr.gec(); G().kilit(true); for (const m of sir) { m.userData.yak(true); isikS[sir.indexOf(m)][3] = 2.2; SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][sir.indexOf(m) % 5], .14); await bekle(130); }
      }
      if (d.a < 2) {
        const k = yr.soru(() => Z.karTanesi(G().S)); adim = 'tas'; parlak = 1; G().kilit(false); const p = tas.sor({ ...k, ...yr.hal(), async yanlis(n) { await UI.say([['findik', n > 1 ? 'Ortadaki çizgi ayna gibi çalışıyor. Bir taş çizgiye yakınsa öbür taraftaki eşi de çizgiye yakın olmalı.' : 'İki taraf daha aynı olmadı. Titreyen taşa bir daha bakmam gerekiyor.']]); } }); SES.fener();
        await UI.say(tasSoz(k)); yan = await p; if (!burada(g)) return; Z.bitti(G().S, 'simetri', yan); yr.gec();
      }
      adim = ''; G().kilit(true); await bekle(300);
      if (ilk) { son = true; SES.kapi(); await UI.anim(600, q => { ac = q; }); K.toz.at('kar', 7.1, .8, .9, 14, { v: 1, vy: 1.4 }); await G().al('komur'); yr.bitir(); await UI.say([['findik', 'Dört parça kömür buldum. İkisi Ayaz’ın gözleri, ikisi de düğmeleri olacak.']]); }
      else { yr.bitir(); await UI.say([['findik', 'Bu kar tanesi öncekinden farklı oldu. Gerçek kar taneleri de birbirine hiç benzemiyor.']]); }
      G().kilit(false); G().hud(); G().kaydet();
    }
    r.isler.push({ x: 3, z: 1.35, r: 1.15, ad: () => bitti() && G().S.verilen.komur && !adim ? 'Mumları yeniden diz' : 'Notu oku', kosul: () => !mumlar.elde(), async yap() {
      if (bitti() && !adim) { if (!G().S.verilen.komur) return UI.say([['findik', 'Kömürleri Ayaz’a götürmem gerekiyor. Onlar olmadan göremiyor.']]); mumlar.birak(); tas.birak(); parlak = 0; yr.kur({ ilk: 0 }); calis().catch(G().hata); return; }
      await UI.say([['not', '“Biz bu evden taşındık. Sandıkta dört parça kömür kaldı. İhtiyacı olan kişi alabilir.”'], ['not', '“Sandık kilitli. Mumlar bir düzene göre dizili ama biri eksik. Eksik mumu yerine koyunca ev aydınlanacak.”'], ['not', '“Sonra yerdeki kar tanesinin öbür yarısını tamamlayın. Sandık o zaman açılacak.”']]); if (!adim && !bitti() && !yr.al()) { yr.kur({ ilk: 1 }); calis().catch(G().hata); }
    } });
    r.isler.push({ x: 6.8, z: 1.5, r: .9, ad: 'Sandığa bak', kosul: () => !mumlar.elde(), async yap() { if (!bitti()) SES.tik(); await UI.say([['findik', bitti() ? 'Sandık artık boş. Ama ev eskisi kadar karanlık değil.' : adim ? 'Sandık hâlâ kilitli.' : 'Sandık kilitli. Duvarda bir not var, belki orada yazıyordur.']]); } });
    r.gorev = () => adim === 'mum' ? 'Sırada eksik olan mumu bul' : adim === 'tas' ? 'Kar tanesinin öbür yarısını tamamla' : bitti() ? '' : 'Duvardaki notu oku';
    r.anlat = () => adim === 'mum' ? MUM : adim === 'tas' && yr.al() && yr.al().s ? tasSoz(yr.al().s) : null;
    r.hazirla = () => {
      giris++; adim = ''; mumlar.birak(); tas.birak(); if (bitti() && yr.al() && yr.al().ilk) yr.bitir(); const d = yr.al(), b = d ? d.a > 0 : bitti(), s = d && d.m || Z.mumlar(G().S); // b: mumlar yanıyor
      sirala(s, b); isikS.forEach((l, i) => { l[3] = b && i < s.sira.length ? 2.2 : 0; }); sir.forEach(m => m.userData.yak(!!b)); if (!bitti()) son = false; ac = bitti() ? 1 : 0; parlak = b ? 1 : 0; if (b && !d) tas.tamam(Z.karTanesi(G().S));
    };
    r.girince = async () => { if (yr.al()) { if (!adim) calis(true).catch(G().hata); return; } if (bitti() || gordu) return; gordu = true; await UI.say([['findik', 'Burası çok karanlık. Duvarda bir not görüyorum.']]); };
    r.guncel = (o => (dt, t) => { o(dt, t); sir.forEach((m, i) => { m.userData.alev.scale.y = 1 + Math.sin(t * 11 + i) * .05; }); tasI[3] += ((adim === 'tas' ? 2.4 : 0) - tasI[3]) * Math.min(1, dt * 3); r.karanlik += ((parlak ? .1 : 1) - r.karanlik) * Math.min(1, dt * 3); san.userData.kapak.rotation.x = -ac * 1.5; })(r.guncel);
    r._test = { mumlar, tas, adim: () => adim, soru: () => soru, son: () => son };
    return r;
  };

  /* ---------------- Kedili ev: sessiz tahtalar; Pamuk'un yolu her girişte değişir ---------------- */
  O.kedi = function () {
    const r = kabuk({ w: 8.5, d: 8, kapi: 3.5, ad: 'Kedili ev', h: 3.25 });
    let YOL = [], ok = new Set(), oyun = false; const yr = U.yarim('kedi'), bitti = () => G().S.parca.atki, acik = () => !bitti() || oyun, tah = {};
    for (let c = 0; c < 5; c++) for (let q = 0; q < 6; q++) { const m = K.mesh(new Vox().box(0, 0, 0, 8, 1, 8, (c + q) % 2 ? 'kar' : 'buz').box(0, 0, 0, 8, 1, 1, 'buz2').box(0, 0, 0, 1, 1, 8, 'buz2'), S, { origin: [4, .6, 4], cast: false }); r.koy(m, c + 1.5, q + 1.5); tah[c + ',' + q] = { m, d: 0 }; }
    r.koy(E.sepet(), 3.5, .5); r.kutu(3.5, .3, 1.2, .5); const atk = r.koy(M.parca.atki(), 3.5, .5, .4, .32);
    r.koy(E.fici('buz'), .5, 6.3); r.koy(E.fici('kar2'), .5, 5.4); r.koy(E.fici('buz'), .5, 1.6); r.koy(E.masa(6, 14), .5, 3.5); r.engel.push({ x0: 0, x1: .95, z0: 0, z1: 7 });
    r.engel.push({ x0: 1, x1: 2.6, z0: 0, z1: .8 }, { x0: 4.4, x1: 8.5, z0: 0, z1: .8 }); r.koy(E.raf(9), 1.1, .05, 0, 0); r.koy(E.tezgah(14), 4.6, .02);
    r.koy(E.yatak(), 7.4, 2.8); r.koy(E.soba(), 7.6, 5.6, -Math.PI / 2); r.engel.push({ x0: 6.05, x1: 8.5, z0: 0, z1: 7 }); r.isik.push([7.0, .6, 5.6, 2.8]);
    r.pen(3.5, 1.6); r.penSag(4.2, 1.5);
    const dede = r.koy(K.mesh(new Vox().box(-3, 0, -3, 6, 5, 6, 'ten').box(-4, 0, -4, 8, 5, 2, 'buz2').box(-2, 0, 3, 4, 1, 1, 'buz2').box(-3, 5, -3, 6, 1, 6, 'mercan').box(-2, 6, -2, 4, 2, 4, 'mercan').box(-1, 8, -1, 2, 2, 2, 'kar').box(-2, 3, 3, 2, 1, 1, 'komur').box(1, 3, 3, 1, 1, 1, 'komur').box(0, 2, 3, 1, 1, 1, 'havuc'), .085), 7.4, 2.15, 0, .82); dede.rotation.x = -1.2;
    const kedi = r.koy(M.kedi(), 3.5, .55, 0, .18), k = { x: 3.5, z: .55, w: 0, uyan: 0 }; let gos = false, hata = 0, bas = 0, son = null, dondu = false, konustu = false;
    const izler = [], izG = K.mesh(new Vox().set(-2, 0, 0, 'gri').set(1, 0, 0, 'gri').set(-1, 0, 2, 'gri').set(2, 0, 2, 'gri'), .07, { origin: [.5, .4, .5], cast: false }).geometry;
    const KSOZ = [['findik', 'Yerdeki tahtalar gıcırdıyor. Yalnızca Pamuk’un bastığı tahtalar sessiz. Aynı tahtalara basarak sepete ulaşmam gerekiyor.'], ['findik', 'Yolu unutursam kapının önünde Pamuk’un patilerine bir daha bakabilirim.']];
    const yolKur = () => {
      if (!yr.al()) yr.kur({ ilk: bitti() ? 0 : 1 }); YOL = yr.soru(() => Z.yol(G().S)); // çıkıp girince yol değişmez
      ok = new Set(YOL.map(a => a + '')); izler.forEach(z => r.scene.remove(z.m)); izler.length = 0; hata = 0; r._test.YOL = YOL;
      YOL.forEach(([c, q], i) => { const n = YOL[i + 1] || [2, -1], a = Math.atan2(n[0] - c, n[1] - q); for (const e of [-.22, .22]) { const m = new T.Mesh(izG, K.M.std); m.visible = false; r.koy(m, c + 1.5 + Math.cos(a) * e * .5 + Math.sin(a) * e, q + 1.5 - Math.sin(a) * e * .5 + Math.cos(a) * e, a, .06); izler.push({ m, i, t: 0 }); } });
    };
    async function goster() { // Pamuk kapıdan sepete kadar yürür, pati izi bırakır
      gos = true; G().kilit(true); SES.miyav(); const P = [[3.5, 7.35], ...YOL.map(([c, q]) => [c + 1.5, q + 1.5]), [3.5, .55]];
      kedi.position.set(P[0][0] + .7, 0, P[0][1]); k.x = P[0][0] + .7; k.z = P[0][1];
      for (let i = 0; i < P.length; i++) {
        const [tx, tz] = P[i], sx = k.x, sz = k.z, D = Math.hypot(tx - sx, tz - sz); k.w = .8;
        await UI.anim(D * 300 + 40, p => { k.x = sx + (tx - sx) * p; k.z = sz + (tz - sz) * p; k.a = Math.atan2(tx - sx, tz - sz); kedi.position.y = i === P.length - 1 ? .18 * p + Math.sin(p * 3.14) * .25 : 0; });
        izler.forEach(z => { if (z.i === i - 1) { z.m.visible = true; z.t = 4.2; } }); if (i && i < P.length - 1) SES.nota(['C5', 'D5', 'E5', 'G5', 'A5'][i % 5], .05);
      }
      k.w = 0; k.a = 0; gos = false; G().kilit(false);
    }
    r.goster = goster;
    r.isler.push({ x: 3.5, z: 7.4, r: .8, ad: 'Patilere bir daha bak', kosul: () => konustu && !gos && acik(), async yap() { await goster(); } });
    r.isler.push({ x: 3.5, z: 7.4, r: .8, ad: 'Pamuk’la oyna', kosul: () => !!bitti() && !!G().S.verilen.atki && !oyun && !gos, async yap() { oyun = konustu = true; yr.bitir(); yolKur(); G().hud(); await UI.say([['not', 'Pamuk uyandı ve kapıya geldi. Bu sefer sepete başka bir yoldan gidecek.']]); await goster(); } });
    r.isler.push({
      x: 3.5, z: .95, r: .85, ad: 'Atkıyı al', kosul: () => !bitti() && !gos, async yap() {
        G().kilit(true); atk.visible = false; Z.bitti(G().S, 'iz', hata); await G().al('atki'); yr.bitir();
        await UI.say([['kedi', 'Mırr.'], ['findik', 'Atkıyı ısıttığın için teşekkür ederim Pamuk.'], ['not', 'Pamuk yeniden uyudu. Tahtalar artık gıcırdamıyor, rahatça geri dönebilirsin.']]); G().kilit(false); G().hud(); G().kaydet();
      }
    });
    r.isler.push({ x: 3.5, z: .95, r: .85, ad: 'Pamuk’u sev', kosul: () => !!bitti() && !gos, async yap() { SES.miyav(); K.toz.at('kor', 3.5, .8, .6, 5, { v: .4, vy: .8, g: -.3, l: 1, s: .05 }); if (oyun) { oyun = false; yr.bitir(); Z.bitti(G().S, 'iz', hata); UI.bildir('Pamuk çok mutlu oldu. Horul Dede de uyanmadı.'); G().hud(); } } });
    r.gorev = () => acik() ? 'Pamuk’un bastığı sessiz tahtalardan sepete ulaş' : '';
    r.hazirla = () => {
      if (bitti() && yr.al() && yr.al().ilk) yr.bitir(); oyun = !!bitti() && !!yr.al(); if (acik()) yolKur(); const b = bitti(); atk.visible = !b; k.x = 3.5; k.z = .55; k.w = 0; k.a = 0; kedi.position.y = .18; bas = 0; son = null; konustu = false;
    };
    r.anlat = () => acik() && konustu ? KSOZ : null;
    r.girince = async () => {
      if (!acik()) return; G().kilit(true); await bekle(350); if (oyun || yr.al().gor) { UI.bildir('Pamuk yolu bir daha gösteriyor. Onun bastığı tahtaları aklında tut.', 4000); konustu = true; await goster(); return; }
      await UI.say([['not', 'Horul Dede uyuyor. Ayaz’ın atkısı sepette, kedi Pamuk’un altında duruyor.'], ['findik', 'Yerdeki tahtalar gıcırdıyor ama Pamuk sessizce yürüyebiliyor. Onun bastığı tahtaları aklımda tutacağım ve aynı yoldan gideceğim.']]); konustu = true; yr.al().gor = 1; G().hud(); await goster();
    };
    r.hiz = .62;
    r.guncel = (dt, t) => {
      kedi.position.x = k.x; kedi.position.z = k.z; let da = (k.a || 0) - kedi.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); kedi.rotation.y += da * Math.min(1, dt * 14);
      kedi.userData.poz(t, k.w); k.uyan = Math.max(0, k.uyan - dt); kedi.userData.H.rotation.x = k.w ? 0 : (k.uyan > 0 ? -.3 : .35 + Math.sin(t * 1.6) * .03);
      dede.position.y = .82 + Math.sin(t * 1.5) * .02; if (Math.floor(t / 2.6) !== Math.floor((t - dt) / 2.6)) K.toz.at('kar', 7.4, 1.5, 2.6, 2, { v: .1, vy: .5, g: -.1, l: 1.6, s: .07, buyu: .8 });
      izler.forEach(z => { if (z.t > 0) { z.t -= dt; if (hata >= 3) z.t = Math.max(z.t, 1); z.m.visible = z.t > 0 && (z.t > 1.2 || (z.t * 8 | 0) % 2 === 0 || hata >= 3); } });
      for (const a in tah) { const q = tah[a]; q.d = Math.max(0, q.d - dt * 2.4); q.m.position.y = -Math.sin(q.d * 3.14) * .1; }
      if (!acik() || gos || dondu || G().kilitli()) { bas = 0; return; }
      // ayağın değdiği tahtalar: biri sessizse adım sessizdir, hepsi gıcırtılıysa gıcırdar
      const p = G().p, hucre = (x, z) => Math.floor(x - 1) + ',' + Math.floor(z - 1), orta = hucre(p.x, p.z);
      const bastigi = [orta]; for (const x of [-.13, .13]) for (const z of [-.13, .13]) bastigi.push(hucre(p.x + x, p.z + z));
      const deg = bastigi.filter(a => tah[a]), iyi = deg.filter(a => ok.has(a)); if (!deg.length) { son = null; bas = 0; return; }
      if (iyi.length) { bas = 0; if (!iyi.includes(son)) { son = iyi[0]; tah[son].d = .5; SES.adim(1); } }
      else { bas += dt; if (bas > .12) { dondu = true; hata++; bas = 0; tah[deg[0]].d = 1; SES.gicir(); k.uyan = 1.4; geri().catch(G().hata); } }
    };
    async function geri() {
      G().kilit(true); K.toz.at('kar', G().p.x, .1, G().p.z, 8, { v: 1.2, vy: 1 }); UI.bildir(hata >= 3 ? 'Pamuk’un pati izleri bu sefer silinmeyecek. Onları takip et.' : 'Tahta gıcırdadı ve Pamuk başını kaldırdı. Kapıdan yeniden başla.', 3000); await bekle(750);
      await UI.perde(() => { G().isinla(3.5, 7.45); }, 260); dondu = false; G().kilit(false); await goster();
    }
    r._test = { YOL, hata: () => hata };
    return r;
  };

  /* ---------------- Buz ev: koru gözden kaçırma, sonra ışığı ona düşür ---------------- */
  O.buz = function () {
    const r = kabuk({ w: 9, d: 7.75, kapi: 4.5, ad: 'Buz ev', h: 4 });
    const AY = [[2, 6], [2, 1], [6, 1], [6, 4], [4, 4], [4, 6]], HED = [8, 6], src = [0, 6], A = []; let erime = 0, son = false, adim = '', giris = 0; const yr = U.yarim('buz'); // aşamalar: 0 kalıplar, 1 aynalar
    const bitti = () => G().S.parca.kor, burada = g => g === giris && G().oda === r;
    r.koy(E.mercek(), .55, 6.5); r.kutu(.5, 6.5, .9, .85); const mum = r.koy(E.mum(), .45, 5.4); r.daire(.45, 5.4, .28); r.isik.push([.45, 1.5, 5.4, 2.4]); mum.userData.yak(true);
    AY.forEach(([i, j]) => { const m = r.koy(E.ayna(), i + .5, j + .5); A.push({ m, e: r.daire(i + .5, j + .5, .36), i, j, s: 0, a: 0 }); });
    const buz = r.koy(E.buzkup(), 8.35, 6.5); const be = r.kutu(8.35, 6.5, 1.1, 1.05); const kor = r.koy(E.korTas(), 8.35, 6.5, 0, .55); const kI = [8.35, .8, 6.5, 1.6]; r.isik.push(kI);
    r.koy(E.pusula(), 1.05, 1.2, -.9); r.daire(1.05, 1.2, .55); r.pen(4.4, 1.7); r.penSag(4.5, 1.9); r.koy(E.raf(16), 6.2, .02, 0, 1.9); r.koy(E.fici('buz'), 8.45, .55); r.daire(8.45, .55, .46);
    const dede = r.koy(M.kisi({ coat: 'komur', coat2: 'komur', hood: false, beard: 'kar', cap: 'komur2', trim: 'buz2', boots: 'komur' }), 8.1, 2.9, -.9); r.daire(8.1, 2.9, .42);
    const isinG = K.paint(new T.BoxGeometry(1, 1, 1), 'kor'), isin = Array.from({ length: 12 }, () => { const m = new T.Mesh(isinG, K.M.std); m.visible = false; r.scene.add(m); return m; });
    const bakis = s => (s ? -Math.PI / 4 : Math.PI / 4);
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
    /* Aynaların başlangıcı her seferinde değişir ama çözüme en az üç dokunuş uzak kalır */
    const COZ = []; for (let m = 0; m < 64; m++) { A.forEach((q, i) => { q.s = m >> i & 1; }); if (iz().vur) COZ.push(m); } const uz = m => Math.min(...COZ.map(c => { let n = 0; for (let x = m ^ c; x; x >>= 1) n += x & 1; return n; })), BASL = Array.from({ length: 64 }, (_, m) => m).filter(m => uz(m) >= Math.min(3, Math.max(...Array.from({ length: 64 }, (_, k) => uz(k)))));
    const aynaKar = () => { const m = Z.sec(BASL); A.forEach((q, i) => { q.s = m >> i & 1; q.a = bakis(q.s); }); };
    let ish = iz();
    const ciz = () => { ish = iz(); isin.forEach((m, i) => { const s = ish.seg[i]; m.visible = !!s && adim === 'ayna'; if (!m.visible) return; const [a, b, c, d] = s; m.position.set((a + c) / 2, .76, (b + d) / 2); m.scale.set(Math.abs(c - a) + .07, .07, Math.abs(d - b) + .07); }); };
    A.forEach(q => r.isler.push({ x: q.i + .5, z: q.j + .5, r: 1.15, ad: 'Aynayı çevir', kosul: () => adim === 'ayna' && !son, serbest: true, async yap() { q.s ^= 1; SES.nota(q.s ? 'E5' : 'G5', .12); SES.tik(); yr.al().h = A.map(e => e.s); ciz(); if (ish.vur) { G().kilit(true); SES.fener(); } } }));
    const kalip = () => { const g = new T.Group(), b = K.mesh(new Vox().box(-4, 0, -4, 8, 8, 8, 'buz3').box(-3, 8, -3, 6, 1, 6, 'buz2').box(-3, 2, 4, 6, 4, 1, 'buz2').box(-5, 2, -3, 1, 4, 6, 'buz2').box(-5, 0, -5, 10, 1, 10, 'komur2').box(-3, 5, 5, 2, 1, 1, 'kar'), S, { ground: 0 }), k = K.mesh(new Vox().box(-3, 1, 5, 6, 5, 1, 'kor').box(-2, 2, 6, 4, 3, 1, 'isik').box(-2, 9, -2, 4, 1, 4, 'kor'), S, { cast: false }); g.add(b, k); g.scale.setScalar(.72); g.userData.yak = a => { k.visible = a; }; k.visible = false; return g; };
    const izle = U.izle(r, { a: [2, 3.4], b: [6.4, 3.4], nesne: kalip, cap: .4, al: 'Bu kalıba bak', bekle: [4.5, 5.6] });
    const KALIP = [['kandil', 'Kor bu kalıplardan birinin içinde. Hangisinde olduğunu düşünüyorsan ona dokun.']], AYNA = [['kandil', 'Işık mercekten çıkıyor ve çarptığı her aynada yön değiştiriyor. Aynalara dokunup onları çevir ve ışığı sağdaki buza ulaştır.']];
    async function kaliplar(dev) {
      const g = giris, ilk = yr.al().ilk; adim = 'kalip'; G().hud(); if (dev) { UI.bildir(DEVAM); await UI.say([['kandil', 'Tekrar hoş geldin. Kor birazdan yeniden parlayacak. Gözünü korun olduğu kalıptan ayırma.']]); if (!burada(g)) return; } const s = await izle.sor({ uret: k => Z.izle(G().S, k), async yanlis(n) { await UI.say([['kandil', n > 1 ? 'Bu kalıp da boş. Kalıplar bu sefer daha yavaş kayacak. Yalnızca parlayan kalıba bak, ötekilere bakma.' : 'Bu kalıbın içi boş. Kor yeniden parlayacak, gözünü ondan ayırma.']]); } });
      if (!burada(g)) return; Z.bitti(G().S, 'izle', s.yan); G().kilit(true);
      if (!ilk) { await UI.say([['kandil', 'Doğru kalıbı buldun, gözlerin çok keskin. Bu kalıbın içinde yeni yılın ilk ışığını saklıyorum.']]); izle.topla(); adim = ''; yr.bitir(); G().kilit(false); G().hud(); G().kaydet(); return; }
      await UI.say([['kandil', 'Doğru kalıbı buldun. Kor bunun içinde.']]); yr.gec(); SES.kay(5); await UI.anim(900, p => { const e = p * p * (3 - 2 * p); s.m.position.set(s.x + (8.35 - s.x) * e, Math.sin(p * 3.14) * 1.1, s.z + (6.5 - s.z) * e); s.m.scale.setScalar(.72 + .28 * p); }); SES.pof(); izle.topla(); aynaAc(); G().kilit(false); G().hud();
      await UI.say([['kandil', 'Ama buz çok kalın olduğu için onu ben kıramıyorum.'], ['kandil', 'Mercekten çıkan ışık buzu eritebilir. Aynalara dokunup onları çevir ve ışığı bu buza ulaştır.']]);
    }
    const aynalar = b => A.forEach(q => { if (b && !q.m.visible) K.toz.at('kar', q.i + .5, .3, q.j + .5, 8, { v: 1, vy: 1.2 }); q.m.visible = b; q.e.kapali = !b; }); // kalıplar kayarken önlerini kapatmasınlar
    const aynaAc = () => { adim = 'ayna'; aynalar(true); buz.visible = kor.visible = true; be.kapali = false; kI[3] = 1.6; ciz(); };
    const dedeIs = {
      x: 7.6, z: 3.2, r: 1.2, ad: () => bitti() && G().S.verilen.kor && !adim ? 'Kalıpları izle' : 'Konuş', kosul: () => !izle.izliyor(), async yap() {
        if (bitti()) { if (adim) return UI.say([['kandil', 'Parlayan kalıp hangisiydi? Birine dokun, içine birlikte bakalım.']]); if (!G().S.verilen.kor) return UI.say([['kandil', 'Koru hemen Ayaz’a götür evladım. Gece yarısına çok az kaldı.']]); await UI.say([['kandil', 'Ayaz selamımı almış, çok sevindim. Gelecek yıl seni yine bekliyorum.'], ['kandil', 'Bu kalıplardan birinin içinde yeni yılın ilk ışığı var. Kalıplar kayarken onu gözünle takip edebilir misin?']]); yr.kur({ ilk: 0 }); kaliplar().catch(G().hata); return; }
        if (adim === 'ayna') return UI.say(AYNA); if (adim === 'kalip') return UI.say(KALIP);
        await UI.say([['kandil', 'Hoş geldin evladım. Eski yılın son korunu, rüzgârda sönmesin diye bir buz kalıbının içine sakladım.'], ['kandil', 'Ama fırtına yüzünden kalıplar yerde kayıyor. Benim gözlerim artık onları takip edemiyor.'], ['kandil', 'Kor önce parlayacak, sonra kalıplar yer değiştirecek. Gözünü korun olduğu kalıptan ayırma.']]); yr.kur({ ilk: 1 }); kaliplar().catch(G().hata);
      }
    };
    r.isler.push(dedeIs);
    async function erit() {
      son = true; G().kilit(true); SES.basari(); be.kapali = true;
      await UI.anim(1500, p => { buz.scale.set(1 + p * .25, Math.max(.02, 1 - p), 1 + p * .25); if (Math.random() < .3) K.toz.at('kar', 8.35, .5, 6.5, 2, { v: 1, vy: 1 }); }); buz.visible = false; kor.visible = false; kI[3] = 0; adim = ''; ciz();
      await G().al('kor'); yr.bitir();
      await UI.say([['kandil', 'Ayaz bu koru tutunca eriyeceğini biliyor mu?'], ['findik', 'Galiba biliyor. Ona sorduğumda konuyu değiştirdi.'], ['kandil', 'Ayaz her yıl böyle yapıyor. Ona benden selam söyle.']]); G().kilit(false); G().hud(); G().kaydet();
    }
    r.gorev = () => adim === 'kalip' ? 'Korun hangi kalıpta olduğunu bul' : adim === 'ayna' ? 'Işığı aynalarla buza düşür' : bitti() ? '' : 'Kandil Dede ile konuş';
    r.anlat = () => adim === 'kalip' ? KALIP : adim === 'ayna' ? AYNA : null;
    r.hazirla = () => { giris++; if (bitti() && yr.al() && yr.al().ilk) yr.bitir(); const d = yr.al(); izle.birak(); erime = 0; son = false; adim = ''; buz.visible = kor.visible = false; be.kapali = true; kI[3] = 0; buz.scale.set(1, 1, 1); aynaKar(); if (d && d.a && d.h) A.forEach((q, i) => { q.s = d.h[i]; q.a = bakis(q.s); }); aynalar(false); if (d && d.a) aynaAc(); else ciz(); };
    r.girince = async () => { if (adim === 'ayna') { UI.bildir(DEVAM); return UI.say(AYNA); } if (yr.al() && !adim) { kaliplar(true).catch(G().hata); return; } if (bitti() || adim) return; G().kilit(true); await bekle(300); G().kilit(false); await dedeIs.yap(); };
    r.guncel = (o => (dt, t) => {
      o(dt, t); A.forEach(q => { q.a += (bakis(q.s) - q.a) * Math.min(1, dt * 12); q.m.rotation.y = q.a; }); M.poz(dede, t, 0, {}); kor.rotation.y = t; kor.position.y = .55 + Math.sin(t * 2) * .04;
      if (ish.vur && adim === 'ayna' && !son) { erime += dt; if (Math.random() < dt * 14) K.toz.at('kar', 7.9, .7, 6.5, 1, { v: 1, vy: 1.4 }); if (erime > .9) erit().catch(G().hata); }
    })(r.guncel);
    r._test = { A, iz, izle, adim: () => adim, COZ, BASL };
    return r;
  };
})();
