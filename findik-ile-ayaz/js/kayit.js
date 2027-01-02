/* Kayıt: ikinci ve sonraki bölümlerin boş durumu, cihazdan cihaza taşınan kısa kayıt kodu.
   Yıl bölümleri başlamadıysa kod eskisi gibi 30 harftir; her bölümle biraz uzar. Eski kodlar olduğu gibi okunur.
   Kod yalnız oyundaki ilerlemeyi taşır; oyuncunun yazdığı ad koda girmez. Ekran gerektirmez, node ile sınanır. */
(function (kok) {
  'use strict';
  const DIYAR = ['orman', 'tepe', 'deniz', 'kale'], PARCA = ['komur', 'havuc', 'sapka', 'atki', 'kor'];
  const KESIF = ['kamp', 'baykus', 'ulucam', 'teleferik', 'zirve', 'degirmen', 'kaplica', 'iglu', 'gemi', 'dfener', 'magara', 'kale', 'heykel', 'dilek']; // sıra koda yazılır, değiştirme; yenisi sona
  const ISILTI = 40, HARF = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', BOY = 30;
  const yeniB2 = () => ({ basla: 0, tane: {}, ani: 0, kalp: 0, son: 0, tilki: 0, yavru: [], kilik: 0, gece: 0, kizak: 0, rekor: 0, isilti: [], kesif: {} });

  /* Üçüncü ve sonraki bölümler, sırayla. Yeni bölüm sona eklenir, sıra değişmez. Her bölümde dört görev (is: 0-3), bir ek sayı (0-7), dostlara verilen üç iş (0-2), kulübedeki iş (ev: 0-1), altı keşif yeri ve on toplanacak şey vardır.
     nerde: oyun kapanınca içinde kalınan yer; koda yazılmaz.
     donus: bölümün ortasında eve gidilince dönülecek yer, { k: bölüm, y: [x, z] }; yalnız evdeyken durur, koda yazılmaz. */
  const YIL = ['posta', 'deniz', 'bulut', 'yayla', 'ilkkar', 'col', 'kristal', 'cicek', 'yildiz', 'sarki', 'bostan', 'mercan', 'panayir', 'kitap', 'kozalak', 'tren', 'oyuncak', 'dino', 'uzay', 'korsan', 'kokalti', 'boya', 'kunduz', 'sovalye', 'zaman', 'bulutada', 'kagit', 'mucit', 'kurabiye', 'kuzey', 'hali', 'mantar', 'ruya', 'film', 'piramit', 'ters', 'pazar', 'canavar', 'masal', 'muze', 'kure', 'gazete', 'balon'], ISN = 4, DOSTN = 3, KESN = 6, TOPN = 10;
  const yeniBolum = () => ({ basla: 0, is: Array(ISN).fill(0), ek: 0, dost: Array(DOSTN).fill(0), ev: 0, kesif: [], topla: [], son: 0 }), yeniYil = () => { const y = { nerde: '', donus: null, takvim: 0 }; YIL.forEach(k => { y[k] = yeniBolum(); }); return y; };
  const donusOku = q => q && YIL.includes(q.k) && Array.isArray(q.y) && q.y.length === 2 && q.y.every(Number.isFinite) ? { k: q.k, y: q.y.slice() } : null;
  const yilTamamla = y => { const b = yeniYil(); if (!y) return b; YIL.forEach(k => { Object.assign(b[k], y[k]); }); b.nerde = YIL.includes(y.nerde) ? y.nerde : ''; b.donus = donusOku(y.donus); b.takvim = y.takvim || 0; return b; }; // eski ya da eksik kayıt

  /* Alanlar: [bit sayısı, oku, yaz]. Aynı liste iki yönde de kullanılır. */
  const bir = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const ALAN = [
    [1, S => S.fener, (S, v) => { S.fener = v; }], [1, S => S.tanis, (S, v) => { S.tanis = v; }], [1, S => S.bas, (S, v) => { S.bas = v; }],
    ...PARCA.flatMap(k => ['parca', 'verilen'].map(a => [1, S => S[a][k], (S, v) => { if (v) S[a][k] = 1; }])),
    [1, S => S.son, (S, v) => { S.son = v; }], ...bir(12, i => [1, S => S.lamba[i], (S, v) => { if (v) S.lamba[i] = 1; }]), [10, S => Math.min(1023, Math.round(S.sure / 60)), (S, v) => { S.sure = v * 60; }], [4, S => S.kendi, (S, v) => { S.kendi = v; }],
    [2, S => S.b2.basla, (S, v) => { S.b2.basla = v; }], ...DIYAR.map(k => [2, S => S.b2.tane[k], (S, v) => { if (v) S.b2.tane[k] = v; }]), [3, S => S.b2.ani, (S, v) => { S.b2.ani = v; }], [2, S => S.b2.kalp, (S, v) => { S.b2.kalp = v; }], [1, S => S.b2.son, (S, v) => { S.b2.son = v; }],
    [3, S => S.b2.tilki, (S, v) => { S.b2.tilki = v; }], ...bir(6, i => [1, S => S.b2.yavru.includes(i), (S, v) => { if (v) S.b2.yavru.push(i); }]), [3, S => S.b2.kilik > 7 ? 0 : S.b2.kilik, (S, v) => { S.b2.kilik = v; }], [1, S => S.b2.gece, (S, v) => { S.b2.gece = v; }], [1, S => S.b2.kizak, (S, v) => { S.b2.kizak = v; }],
    [10, S => Math.min(1023, Math.round(S.b2.rekor * 10)), (S, v) => { S.b2.rekor = v / 10; }], ...bir(ISILTI, i => [1, S => S.b2.isilti.includes(i), (S, v) => { if (v) S.b2.isilti.push(i); }]), ...KESIF.map(k => [1, S => S.b2.kesif[k], (S, v) => { if (v) S.b2.kesif[k] = 1; }])
  ];
  const YBAS = [[3, S => S.b2.kilik > 7 && S.b2.kilik < 15 ? S.b2.kilik - 7 : 0, (S, v) => { if (v) S.b2.kilik = v + 7; }], [1, S => S.yil.takvim, (S, v) => { S.yil.takvim = v; }]];
  const KEK = [6, S => S.b2.kilik > 14 ? S.b2.kilik - 14 : 0, (S, v) => { if (v) S.b2.kilik = v + 14; }]; // 15. ve sonraki kılıklar; yalnız altıncı yıl bölümünden sonraki kodlarda vardır, eski kodlar değişmez
  const yalan = k => [
    ...['basla', 'son', 'ev'].map(a => [1, S => S.yil[k][a], (S, v) => { S.yil[k][a] = v; }]), ...bir(ISN, i => [2, S => S.yil[k].is[i], (S, v) => { S.yil[k].is[i] = v; }]), [3, S => S.yil[k].ek, (S, v) => { S.yil[k].ek = v; }], ...bir(DOSTN, i => [2, S => S.yil[k].dost[i], (S, v) => { S.yil[k].dost[i] = v; }]),
    ...bir(KESN, i => [1, S => S.yil[k].kesif.includes(i), (S, v) => { if (v) S.yil[k].kesif.push(i); }]), ...bir(TOPN, i => [1, S => S.yil[k].topla.includes(i), (S, v) => { if (v) S.yil[k].topla.push(i); }])
  ];
  /* Başta 3 bitlik sürüm: 1 yıl bölümü yok, 2 en çok 31 bölüm (sayısı 5 bit), 3 daha çok bölüm (sayısı 8 bit). Kaç yıl bölümü yazılacaksa o kadar uzar: 30 harf (hiç), sonra bölüm başına en çok 10 harf */
  const alanlar = n => n ? ALAN.concat(YBAS, n > 5 ? [KEK] : [], ...YIL.slice(0, n).map(yalan)) : ALAN, bit = n => alanlar(n).reduce((a, q) => a + q[0], 3) + (n > 31 ? 8 : n ? 5 : 0), boy = n => n ? Math.ceil((bit(n) + 8) / 25) * 5 : BOY;
  const ozet = b => { let a = 7; for (const c of b) a = (a * 31 + c + 1) % 251; return a; };
  const kodla = S => {
    const b = []; const yaz = (v, n) => { for (let i = n - 1; i >= 0; i--) b.push((v >> i) & 1); };
    let n = 0; if (S.yil) YIL.forEach((k, i) => { if (S.yil[k].basla || S.yil[k].son) n = i + 1; }); yaz(n > 31 ? 3 : n ? 2 : 1, 3); if (n) yaz(n, n > 31 ? 8 : 5);
    alanlar(n).forEach(([m, oku]) => yaz(Number(oku(S)) || 0, m)); while (b.length < boy(n) * 5 - 8) b.push(0); yaz(ozet(b), 8);
    let s = ''; for (let i = 0; i < b.length; i += 5) s += HARF[parseInt(b.slice(i, i + 5).join(''), 2)]; return s.match(/.{5}/g).join('-');
  };
  const coz = (kod, bos) => { // bozuk ya da eksik kodda null
    const t = String(kod).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (t.length < BOY || t.length % 5) return null; const b = [];
    for (const c of t) { const v = HARF.indexOf(c); if (v < 0) return null; for (let i = 4; i >= 0; i--) b.push((v >> i) & 1); }
    let k = 0; const al = n => { let v = 0; while (n--) v = v * 2 + b[k++]; return v; }; const S = bos, surum = al(3), n = surum === 2 ? al(5) : surum === 3 ? al(8) : 0; if (surum < 1 || surum > 3 || (surum === 2 && n < 1) || (surum === 3 && n < 32) || n > YIL.length || t.length !== boy(n)) return null; S.yil = yeniYil();
    try { alanlar(n).forEach(([n, , yaz]) => yaz(S, al(n))); } catch (e) { return null; }
    k = b.length - 8; if (al(8) !== ozet(b.slice(0, -8))) return null; S.isiklar = S.lamba.filter(Boolean).length; S.ipucu = { isi: 1, fener: 1, soguk: 1 }; return S;
  };
  const A = { DIYAR, KESIF, ISILTI, YIL, ISN, DOSTN, KESN, TOPN, yeniB2, yeniYil, yeniBolum, yilTamamla, donusOku, kodla, coz, bit, boy, BIT: bit(0), BOY };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else kok.K.kayit = A;
})(this);
