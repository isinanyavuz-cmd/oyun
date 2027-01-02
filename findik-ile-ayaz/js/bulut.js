/* İsimle devam: kayıt, yazılan ismin karıştırılmış hâliyle küçük bir veri kutusunda (Firebase Realtime Database) durur.
   İsim kutuya yazılmaz. Kutu herkese açıktır; bu yüzden gelen kayıt olduğu gibi kullanılmaz, kayıt kodundan yeniden kurulur.
   Cihazdaki kayıt her zaman asıldır: internet yoksa oyun yine oynanır. Kutunun kuralları README'dedir. */
(function (kok) {
  'use strict';
  const ADRES = 'https://ayaz-76d88-default-rtdb.europe-west1.firebasedatabase.app'; // veri kutusunun adresi, şifre değildir; boş bırakılırsa oyun yalnız cihaza kaydeder
  const ARA = 15000, TAZE = 60000, SURE = 5000;
  const KY = typeof module !== 'undefined' && module.exports ? require('./kayit.js') : kok.K.kayit, A = {};
  const sayi = x => typeof x === 'number' && isFinite(x);

  A.acik = () => !!ADRES && !(kok.K.yil && kok.K.yil.deneme);
  A.oyunNo = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), x => x.toString(16).padStart(2, '0')).join('');
  /* Büyük harf, boşluk ve Türkçe harf farkı aynı ismi bozmaz: "Çınar " ile "cinar" birdir */
  A.sade = ad => String(ad || '').trim().toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ');
  const anahtar = async ad => { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('findik-ile-ayaz:' + A.sade(ad))); return Array.from(new Uint8Array(h), x => x.toString(16).padStart(2, '0')).join('').slice(0, 40); };

  /* Koda girmeyenler: durulan yer, içinde kalınan bölüm, işlerin zorluğu, evlerde yarım kalan işin aşaması (sorusu öbür cihazda yeniden üretilir) */
  const ders = (d, kat) => { const s = {}; if (d && typeof d === 'object') for (const k of Object.keys(d).slice(0, 80)) if (/^[\w,-]{1,16}$/.test(k) && k !== '__proto__') { if (sayi(d[k])) s[k] = d[k]; else if (kat) s[k] = ders(d[k], kat - 1); } return s; };
  A.paket = S => ({ n: S.no, s: Math.round(S.gec), v: JSON.stringify({ k: KY.kodla(S), y: S.yer || 0, r: S.yil.nerde || '', b: S.yil.donus || 0, u: S.uyku > Date.now() ? S.uyku : 0, d: S.ders || 0, e: Object.fromEntries(Object.entries(S.yarim || {}).filter(q => q[1].ilk && q[1].a > 0).map(([k, q]) => [k, q.a])) }) });
  A.ac = (q, bos) => { // bozuk ya da kurcalanmış kayıtta null
    try {
      const v = JSON.parse(q.v), S = KY.coz(v.k, bos); if (!S || typeof q.n !== 'string' || !sayi(q.s)) return null;
      S.no = q.n; S.gec = q.s; if (Array.isArray(v.y) && v.y.length === 2 && v.y.every(sayi)) S.yer = v.y; if (KY.YIL.includes(v.r)) S.yil.nerde = v.r; S.yil.donus = KY.donusOku(v.b); S.uyku = sayi(v.u) ? v.u : 0; if (v.d) S.ders = ders(v.d, 2); S.yarim = {}; if (v.e) for (const k of ['saat', 'firin', 'bos', 'buz', ...KY.YIL.map(k => 'k_' + k)]) if (Number.isInteger(v.e[k]) && v.e[k] > 0 && v.e[k] < 9) S.yarim[k] = { ilk: 1, a: v.e[k] }; return S;
    } catch (e) { return null; }
  };

  const iste = async (ad, ek, o) => { const c = new AbortController(), z = setTimeout(() => c.abort(), SURE); try { const r = await fetch(ADRES + '/ayaz/' + (await anahtar(ad)) + '.json' + ek, { ...o, signal: c.signal, cache: 'no-store' }); if (!r.ok) throw Error('kutu ' + r.status); return r; } finally { clearTimeout(z); } };
  /* İsmin kaydı ya da null. Ulaşılamazsa hata verir: "kayıt yok" ile "bakamadım" ayrı şeylerdir */
  A.oku = async ad => { const q = await (await iste(ad, '', {})).json(); return q && typeof q === 'object' ? q : null; };

  let son = 0, bakildi = 0, giden = -1, kim = '', calisan = null;
  /* Kaydı gönderir. Sonuç: 'tamam', 'ileride' (başka cihaz daha ilerlemiş), 'baska' (isimde başka oyun var), 'yok' (ulaşılamadı), '' (sırası değil).
     acele: ekran kapanıyor, bekleme. Üstüne yazılabilen oyunlar: kendisi ve S.ust (oyuncunun bilerek bıraktıkları). */
  A.gonder = (S, acele) => {
    if (!A.acik() || !A.sade(S.ad) || !S.no) return Promise.resolve({ hal: '' }); if (calisan) return acele ? calisan.then(() => A.gonder(S, true)) : calisan; // yoldaki istek daha eski bir anı taşıyor olabilir
    const n = Date.now(), k = A.sade(S.ad) + S.no; if (k === kim && (S.gec === giden || (!acele && n - son < ARA))) return Promise.resolve({ hal: '' }); son = n; // aynı an iki kez gitmez: arkada kalmış sekme kapanırken yeni kaydı ezmesin
    const ad = S.ad, no = S.no, gec = S.gec, ust = S.ust || [], p = JSON.stringify(A.paket(S)), taze = k === kim && n - bakildi < TAZE;
    const yaz = () => iste(ad, '?x-http-method-override=PUT&print=silent', { method: 'POST', body: p, keepalive: true });
    calisan = (async () => {
      try {
        if (!taze) { const q = await A.oku(ad); if (q && q.n === no && q.s > gec + 2) return { hal: 'ileride', q }; if (q && q.n !== no && !ust.includes(q.n)) return { hal: 'baska', q }; }
        await yaz(); kim = k; giden = gec; bakildi = taze ? bakildi : Date.now(); return { hal: 'tamam' };
      } catch (e) { return { hal: 'yok' }; } finally { calisan = null; }
    })();
    return calisan;
  };
  A.unut = () => { kim = ''; son = bakildi = 0; };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else kok.K.bulut = A;
})(typeof window === 'undefined' ? globalThis : window);
