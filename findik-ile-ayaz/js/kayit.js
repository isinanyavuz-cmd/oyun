/* Kayıt: ikinci bölümün boş durumu ve cihazdan cihaza taşınan kısa kayıt kodu.
   Kod yalnız oyundaki ilerlemeyi taşır; oyuncunun yazdığı ad koda girmez. Ekran gerektirmez, node ile sınanır. */
(function (kok) {
  'use strict';
  const DIYAR = ['orman', 'tepe', 'deniz', 'kale'], PARCA = ['komur', 'havuc', 'sapka', 'atki', 'kor'];
  const KESIF = ['kamp', 'baykus', 'ulucam', 'teleferik', 'zirve', 'degirmen', 'kaplica', 'iglu', 'gemi', 'dfener', 'magara', 'kale', 'heykel', 'dilek']; // sıra koda yazılır, değiştirme; yenisi sona
  const ISILTI = 40, HARF = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', SURUM = 1, BOY = 30;
  const yeniB2 = () => ({ basla: 0, tane: {}, ani: 0, kalp: 0, son: 0, tilki: 0, yavru: [], kilik: 0, gece: 0, kizak: 0, rekor: 0, isilti: [], kesif: {} });

  /* Alanlar: [bit sayısı, oku, yaz]. Aynı liste iki yönde de kullanılır. */
  const bir = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const ALAN = [
    [3, () => SURUM, (S, v) => { if (v !== SURUM) throw 0; }], [1, S => S.fener, (S, v) => { S.fener = v; }], [1, S => S.tanis, (S, v) => { S.tanis = v; }], [1, S => S.bas, (S, v) => { S.bas = v; }],
    ...PARCA.flatMap(k => ['parca', 'verilen'].map(a => [1, S => S[a][k], (S, v) => { if (v) S[a][k] = 1; }])),
    [1, S => S.son, (S, v) => { S.son = v; }], ...bir(12, i => [1, S => S.lamba[i], (S, v) => { if (v) S.lamba[i] = 1; }]), [10, S => Math.min(1023, Math.round(S.sure / 60)), (S, v) => { S.sure = v * 60; }], [4, S => S.kendi, (S, v) => { S.kendi = v; }],
    [2, S => S.b2.basla, (S, v) => { S.b2.basla = v; }], ...DIYAR.map(k => [2, S => S.b2.tane[k], (S, v) => { if (v) S.b2.tane[k] = v; }]), [3, S => S.b2.ani, (S, v) => { S.b2.ani = v; }], [2, S => S.b2.kalp, (S, v) => { S.b2.kalp = v; }], [1, S => S.b2.son, (S, v) => { S.b2.son = v; }],
    [3, S => S.b2.tilki, (S, v) => { S.b2.tilki = v; }], ...bir(6, i => [1, S => S.b2.yavru.includes(i), (S, v) => { if (v) S.b2.yavru.push(i); }]), [3, S => S.b2.kilik, (S, v) => { S.b2.kilik = v; }], [1, S => S.b2.gece, (S, v) => { S.b2.gece = v; }], [1, S => S.b2.kizak, (S, v) => { S.b2.kizak = v; }],
    [10, S => Math.min(1023, Math.round(S.b2.rekor * 10)), (S, v) => { S.b2.rekor = v / 10; }], ...bir(ISILTI, i => [1, S => S.b2.isilti.includes(i), (S, v) => { if (v) S.b2.isilti.push(i); }]), ...KESIF.map(k => [1, S => S.b2.kesif[k], (S, v) => { if (v) S.b2.kesif[k] = 1; }])
  ];
  const ozet = b => { let a = 7; for (const c of b) a = (a * 31 + c + 1) % 251; return a; };
  const kodla = S => {
    const b = []; const yaz = (v, n) => { for (let i = n - 1; i >= 0; i--) b.push((v >> i) & 1); };
    ALAN.forEach(([n, oku]) => yaz(Number(oku(S)) || 0, n)); while (b.length < BOY * 5 - 8) b.push(0); yaz(ozet(b), 8);
    let s = ''; for (let i = 0; i < b.length; i += 5) s += HARF[parseInt(b.slice(i, i + 5).join(''), 2)]; return s.match(/.{5}/g).join('-');
  };
  const coz = (kod, bos) => { // bozuk ya da eksik kodda null
    const t = String(kod).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (t.length !== BOY) return null; const b = [];
    for (const c of t) { const v = HARF.indexOf(c); if (v < 0) return null; for (let i = 4; i >= 0; i--) b.push((v >> i) & 1); }
    let k = 0; const al = n => { let v = 0; while (n--) v = v * 2 + b[k++]; return v; }; const S = bos;
    try { ALAN.forEach(([n, , yaz]) => yaz(S, al(n))); } catch (e) { return null; }
    k = b.length - 8; if (al(8) !== ozet(b.slice(0, -8))) return null; S.isiklar = S.lamba.filter(Boolean).length; S.ipucu = { isi: 1, fener: 1, soguk: 1 }; return S;
  };
  const A = { DIYAR, KESIF, ISILTI, yeniB2, kodla, coz, BIT: ALAN.reduce((a, q) => a + q[0], 0), BOY };
  if (typeof module !== 'undefined' && module.exports) module.exports = A; else kok.K.kayit = A;
})(this);
