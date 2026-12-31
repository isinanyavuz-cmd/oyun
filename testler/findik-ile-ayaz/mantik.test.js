/* Ekran gerektirmeyen kontroller: kayıt kodu ve buz mağarası bulmacası */
const assert = require('assert'), fs = require('fs'), path = require('path');
const A = require('../../findik-ile-ayaz/js/kayit.js');
const bos = () => ({ fener: 0, tanis: 0, bas: 0, parca: {}, verilen: {}, lamba: [], isiklar: 0, son: 0, sure: 0, ad: '', ipucu: {}, kendi: 0, b2: A.yeniB2() });
assert(A.BIT <= A.BOY * 5 - 8, 'alanlar koda sığmalı');
const r = n => Math.random() * n | 0;
for (let i = 0; i < 500; i++) {
  const s = bos(); s.fener = r(2); s.tanis = r(2); s.bas = r(2); s.son = r(2); s.sure = r(900) * 60; s.kendi = r(13); s.ad = 'Gizli';
  for (const k of ['komur', 'havuc', 'sapka', 'atki', 'kor']) { if (r(2)) s.parca[k] = 1; if (r(2)) s.verilen[k] = 1; } for (let j = 0; j < 12; j++) if (r(2)) s.lamba[j] = 1;
  const b = s.b2; b.basla = r(3); A.DIYAR.forEach(k => { const v = r(3); if (v) b.tane[k] = v; }); b.ani = r(5); b.kalp = r(3); b.son = r(2); b.tilki = r(6); b.kilik = r(6); b.gece = r(2); b.kizak = r(2); b.rekor = r(1000) / 10;
  for (let j = 0; j < 6; j++) if (r(2)) b.yavru.push(j); for (let j = 0; j < A.ISILTI; j++) if (r(2)) b.isilti.push(j); A.KESIF.forEach(k => { if (r(2)) b.kesif[k] = 1; });
  const kod = A.kodla(s), g = A.coz(' ' + kod.toLowerCase() + ' ', bos()); assert(g, 'kod çözülmeli'); assert.deepStrictEqual(g.b2, b); for (const k of ['fener', 'tanis', 'bas', 'son', 'sure', 'kendi', 'parca', 'verilen']) assert.deepStrictEqual(g[k], s[k]); assert.strictEqual(g.ad, '', 'ad koda girmemeli');
}
// tek harfi değişen kodların neredeyse tamamı reddedilir
let kac = 0; const kod = A.kodla(bos()).replace(/-/g, ''); for (let i = 0; i < 30; i++) for (const c of 'ABCDEFGH') if (kod[i] !== c && A.coz(kod.slice(0, i) + c + kod.slice(i + 1), bos())) kac++; assert(kac <= 4, 'bozuk kod kabul edildi: ' + kac);
for (const k of ['', 'abc', 'IIIII-IIIII-IIIII-IIIII-IIIII-IIIII']) assert.strictEqual(A.coz(k, bos()), null);

// mağara: çözülebilir ve hiçbir yerde kilitlenmez
const kaynak = fs.readFileSync(path.join(__dirname, '../../findik-ile-ayaz/js/bolum2.js'), 'utf8'), T = eval(kaynak.match(/B\.TAHTA = (\[.*?\]);/)[1]), kr = []; T.forEach((s, j) => [...s].forEach((c, i) => c === 'K' && kr.push(i + ',' + j)));
const dur = (x, y, dx, dy) => { let m = 0; for (;;) { const c = (T[y + dy] || '')[x + dx]; if (!c || c === '#') return [x, y, m]; x += dx; y += dy; const k = kr.indexOf(x + ',' + y); if (k >= 0) m |= 1 << k; } };
const ileri = s => { const [x, y, m] = s.split(',').map(Number); return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => { const q = dur(x, y, ...d); return [q[0], q[1], m | q[2]].join(); }).filter(q => q !== s); };
const ara = s0 => { const u = new Map([[s0, 0]]), Q = [s0]; for (const s of Q) { if (s.endsWith(',7')) return [u.get(s), u]; for (const n of ileri(s)) if (!u.has(n)) { u.set(n, u.get(s) + 1); Q.push(n); } } return [Infinity, u]; };
const [en] = ara('4,7,0'); assert(en >= 5 && en <= 12, 'mağara hamle sayısı: ' + en); const gor = new Set(['4,7,0']); for (const s of gor) { ileri(s).forEach(n => gor.add(n)); assert(ara(s)[0] < Infinity, 'kilitlenen durum ' + s); }
// evlerdeki işler: her zorlukta her sorunun tek doğru cevabı var, cevap sorudan yeniden hesaplanır
const Z = require('../../findik-ile-ayaz/js/zihin.js'), IS = ['carp', 'carp2', 'bol', 'topla', 'oruntu', 'simetri', 'iz', 'izle', 'sarki', 'dizi', 'sure', 'kesir', 'derin', 'para', 'hafta', 'iki', 'tarif', 'cevre', 'yuvarla', 'ort', 'olcu', 'eksik', 'yas'], sinifta = z => ({ ders: { z: Object.fromEntries(IS.map(k => [k, z])) } });
const sayilar = m => m.match(/\d+/g).map(Number);
for (let z = 0; z < 4; z++) for (let i = 0; i < 400; i++) {
  const s = sinifta(z); for (const t of ['carp', 'carp2']) { const q = Z.siparis(s, t), [a, b] = sayilar(q.metin); assert.strictEqual(q.dogru, a * b); assert.deepStrictEqual(sayilar(q.kisa), [a, b]); assert.strictEqual(q.siklar.length, 4); assert.strictEqual(new Set(q.siklar).size, 4); assert(q.siklar.includes(a * b) && q.siklar.every(x => x > 0)); const ip = sayilar(q.ipucu); assert(!ip.includes(a * b), 'ipucu cevabı söylememeli'); }
  { const q = Z.siparis(s, 'bol'), [n, b] = sayilar(q.metin); assert.strictEqual(n % b, 0); assert.strictEqual(q.dogru, n / b); assert(n > 9 && n < 100 && q.dogru <= 15 && q.dogru >= 2); }
  for (const asili of [false, true]) { const q = Z.agirlik(s, asili), T = q.agirliklar, hep = []; for (let m = 1; m < 1 << T.length; m++) { const L = T.map((_, k) => k).filter(k => m >> k & 1); if (L.reduce((t, k) => t + T[k], 0) + q.asili === q.hedef) hep.push(L); } assert.deepStrictEqual(hep, [q.cozum]); assert.strictEqual(q.lazim, q.hedef - q.asili); assert.strictEqual(asili, q.asili > 0); assert(T.length <= 6 && new Set(T).size === T.length); }
  { const q = Z.mumlar(s), uyan = q.siklar.filter(k => Z.duzenli(q.sira.map((x, i) => i === q.eksik ? k : x))); assert.strictEqual(q.siklar.length, 4); assert.deepStrictEqual(uyan, [q.dogru]); }
  { const q = Z.karTanesi(s); q.sol.forEach((r, y) => r.forEach((v, x) => assert.strictEqual(v, q.sag[y][Z.EN - 1 - x]))); assert(q.sol.every(r => r.some(Boolean))); assert.strictEqual(Math.max(...q.sol.flat()), q.renk); }
  { const y = Z.yol(s); assert.deepStrictEqual([y[0], y[y.length - 1]], [[2, 5], [2, 0]]); assert.strictEqual(new Set(y.map(String)).size, y.length); y.forEach((a, i) => { assert(a[0] >= 0 && a[0] < 5 && a[1] >= 0 && a[1] < 6); if (i) assert.strictEqual(Math.abs(a[0] - y[i - 1][0]) + Math.abs(a[1] - y[i - 1][1]), 1); }); }
  { const q = Z.izle(s); let y = q.bas; q.takas.forEach(([a, b]) => { assert(a !== b && a < q.n && b < q.n); y = y === a ? b : y === b ? a : y; }); assert.strictEqual(y, q.son); }
  { const q = Z.dizi(s), L = q.dizi, f = L.slice(1).map((x, i) => x - L[i]), hep = x => { const M = L.map((y, i) => i === q.bos ? x : y), g = M.slice(1).map((y, i) => y - M[i]); return g.every(y => y === g[0]) || (z > 1 && (g.every((y, i) => y === g[i % 2]) || g.every((y, i) => !i || y === g[i - 1] + 1))); }; assert(L.every(x => x > 0 && x < 100)); assert(z > 1 || new Set(f).size === 1); assert.strictEqual(q.dogru, L[q.bos]); assert.strictEqual(new Set(q.siklar).size, 4); assert.deepStrictEqual(q.siklar.filter(hep), [q.dogru], 'dizinin tek cevabı olmalı: ' + L); }
  { const q = Z.sure(s), dk = t => { const [a, b] = t.split('.').map(Number); assert(b < 60 && a < 24); return a * 60 + b; }; assert.strictEqual(dk(q.dogru), q.bas + q.sure); assert.strictEqual(new Set(q.siklar).size, 4); assert(q.siklar.includes(q.dogru) && q.siklar.every(t => dk(t) > q.bas)); }
  for (const [k, f] of [['kesir', q => q.n / q.q * q.p], ['derin', q => q.a + q.b - q.c], ['para', q => q.v - q.n * q.f], ['hafta', q => q.h * 7 + q.g], ['iki', q => q.a * q.b - q.c], ['tarif', q => q.m / q.n * q.k], ['cevre', q => 2 * (q.a + q.b)], ['yuvarla', q => Math.round(q.n / q.b) * q.b], ['ort', q => q.L.reduce((a, b) => a + b) / q.L.length], ['olcu', q => q.a * 100 + q.b], ['eksik', q => q.c / q.a], ['yas', q => q.x + q.i * q.f + q.y]]) { const q = Z[k](s); assert.strictEqual(q.dogru, f(q)); assert(q.siklar.length === 4 && new Set(q.siklar).size === 4 && q.siklar.includes(q.dogru) && q.siklar.every(x => x > 0 && Number.isInteger(x)), k + JSON.stringify(q)); assert(q.ipucu.length <= 140); }
  for (const t of [0, 1]) { const q = Z.sarki(s, t); assert(q.every((n, i) => n >= 0 && n < 4 && n !== q[i - 1])); }
}
// kısa yollar gerçekten sonuca götürüyor: söylenen ara sonuçlar doğru
for (let a = 2; a <= 20; a++) for (let b = 4; b <= 39; b++) { const t = Z.kisayol(a, b, 'masa'), n = sayilar(t); if (b > 9) { const o = Math.floor(b / 10) * 10; assert(b % 10 ? n[2] + n[5] === a * b && n[2] === a * o : n[2] * 10 === a * b, t); } else if (a === 9) assert.strictEqual(n[1] - n[2], a * b); else if ([4, 8].includes(a)) assert.strictEqual(n[1] * 2, a * b); else if (a === 5) assert.strictEqual(n[1] / 2, a * b); else if (a === 7) assert.strictEqual(n[1] + n[3], a * b); else if (a === 6) assert.strictEqual(n[1] + b, a * b); }
// çarpım tablosunda 4'lerden 9'lara her çift sırayla gelir, yanılınan daha çabuk döner
{ const s = sinifta(1), g = new Set(); for (let i = 0; i < 40; i++) { const q = Z.siparis(s, 'carp'); g.add([q.a, q.b].sort().join()); Z.tabloYaz(s, q.a, q.b, 0); } assert(g.size >= Z.TABLO.filter(([a, b]) => a + b > 9).length, 'tablo dolaşılmalı: ' + g.size); const s2 = sinifta(1); Z.tabloYaz(s2, 7, 8, 2); const q = Z.siparis(s2, 'carp'); assert.strictEqual(q.dogru, 56); }
// zorluk: yavaş artar, zorlanınca iner, sınırların dışına çıkmaz; eski kayıtta alan yoksa 1'den başlar
{ const s = {}; assert.strictEqual(Z.zor(s, 'carp'), 1); Z.bitti(s, 'carp', 0); assert.strictEqual(Z.zor(s, 'carp'), 1); Z.bitti(s, 'carp', 0); assert.strictEqual(Z.zor(s, 'carp'), 2); Z.bitti(s, 'carp', 1); assert.strictEqual(Z.zor(s, 'carp'), 2); for (let i = 0; i < 9; i++) Z.bitti(s, 'carp', 3); assert.strictEqual(Z.zor(s, 'carp'), 0); for (let i = 0; i < 20; i++) Z.bitti(s, 'carp', 0); assert.strictEqual(Z.zor(s, 'carp'), 3); }
// fırındaki odunlar: her dizilişte üç kütük üç taşa itilebilir
for (const L of Z.KUTUK) {
  const duv = new Set(['7,1', '8,7']), box = [], hed = []; L.forEach((s, j) => [...s].forEach((c, i) => { const k = i + ',' + j; if (c === '#' || c === 'O') duv.add(k); if (c === 'L') box.push(k); if (c === 'T') hed.push(k); })); assert(box.length === 3 && hed.length === 3);
  const Y = [[1, 0], [-1, 0], [0, 1], [0, -1]], bos_ = (i, j) => i >= 0 && j >= 0 && i < 9 && j < 8 && !duv.has(i + ',' + j), alan = (b, s) => { const g = new Set([s]); for (const c of g) { const [i, j] = c.split(',').map(Number); for (const [a, e] of Y) { const k = (i + a) + ',' + (j + e); if (bos_(i + a, j + e) && !b.includes(k)) g.add(k); } } return g; };
  let kat = [[box, '4,7']], u = new Set(), n = 0, oldu = false; while (kat.length && !oldu && n < 12) { const yeni = []; for (const [b, s] of kat) { const g = alan(b, s), k = [...b].sort().join('|') + '#' + [...g].sort()[0]; if (u.has(k)) continue; u.add(k); if (hed.every(h => b.includes(h))) { oldu = true; break; } for (const q of b) { const [i, j] = q.split(',').map(Number); for (const [x, z] of Y) if (g.has((i - x) + ',' + (j - z)) && bos_(i + x, j + z) && !b.includes((i + x) + ',' + (j + z))) yeni.push([b.map(e => e === q ? (i + x) + ',' + (j + z) : e), q]); } } kat = yeni; n++; }
  assert(oldu, 'çözülmeyen odun dizilişi ' + L.join('/'));
}
// piksel yazı tipinde olmayan harf ekranda başka yazıyla görünür: konuşma ve yer adlarındaki bütün harfler çizilmiş olmalı
const cizim = fs.readFileSync(path.join(__dirname, '../../arac/ayaz-piksel-yazi.py'), 'utf8'), harf = new Set([' ', ...[...cizim.matchAll(/(?:^\s*|[{,]\s*)(?:'(.)'|"(.)"): /gm)].map(m => m[1] || m[2])]), yok = new Set();
const YENI = ['yil', 'kulube', 'bolum3', 'bolum4', 'bolum5', 'bolum6', 'bolum7', 'yolculuk', 'bolum8', 'bolum9', 'bolum10', 'bolum11', 'bolum12', 'bolum13', 'bolum14', 'bolum15', 'bolum16', 'bolum17', 'bolum18', 'bolum19', 'bolum20', 'bolum21', 'bolum22', 'bolum23', 'bolum24', 'bolum25', 'bolum26', 'bolum27'];
for (const d of ['oyun', 'bolum2', 'odalar', 'world', 'ui', ...YENI]) for (const m of fs.readFileSync(path.join(__dirname, '../../findik-ile-ayaz/js/' + d + '.js'), 'utf8').matchAll(/(?:\['[a-z]+', |ad: )'([^']+)'/g)) for (const c of m[1]) if (!harf.has(c)) yok.add(c);
for (const d of ['odalar', 'ugras', 'zihin', ...YENI]) for (const c of fs.readFileSync(path.join(__dirname, '../../findik-ile-ayaz/js/' + d + '.js'), 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/\/\/.*$/gm, '')) if (c > '~' && !/[\u2500-\u257f]/.test(c) && !harf.has(c)) yok.add(c); // şablonla kurulan cümleler
assert(harf.size > 100); assert.deepStrictEqual([...yok], [], 'arac/ayaz-piksel-yazi.py içinde çizilmemiş harf');
// konuşmalar telefonda beş satırı geçmesin
for (const d of YENI) for (const m of fs.readFileSync(path.join(__dirname, '../../findik-ile-ayaz/js/' + d + '.js'), 'utf8').matchAll(/\['[a-z]+', (?:'([^']*)'|`([^`]*)`)/g)) assert((m[1] || m[2]).replace(/\$\{[^}]*\}/g, '00').length <= 140, d + ': uzun söz: ' + (m[1] || m[2]));
// yıl bölümleri: eski kod değişmez, yeni kod her bölüm sayısında gidip gelir, bozuk kod reddedilir
{ const Y = require('../../findik-ile-ayaz/js/kayit.js'), bos_ = () => ({ parca: {}, verilen: {}, lamba: Array(12).fill(0), b2: Y.yeniB2(), yil: Y.yeniYil(), kendi: 0, sure: 0 }), rnd = n => Math.floor(Math.random() * n);
  { const a = bos_(), b = bos_(); delete b.yil; assert.strictEqual(Y.kodla(a), Y.kodla(b)); assert.strictEqual(Y.kodla(a).replace(/-/g, '').length, 30); }
  for (let n = 1; n <= Y.YIL.length; n++) for (let t = 0; t < 40; t++) {
    const s = bos_(); s.b2.son = 1; s.b2.kilik = rnd(6 + n); s.yil.takvim = 1; Y.YIL.slice(0, n).forEach(k => { const d = s.yil[k]; d.basla = 1; d.son = d.ev = rnd(2); d.is = d.is.map(() => rnd(4)); d.dost = d.dost.map(() => rnd(3)); d.ek = rnd(8); for (let i = 0; i < Y.KESN; i++) if (rnd(2)) d.kesif.push(i); for (let i = 0; i < Y.TOPN; i++) if (rnd(2)) d.topla.push(i); });
    const kod = Y.kodla(s), g = Y.coz(kod, bos_()); assert(g, 'kod okunmadı'); assert.deepStrictEqual(g.yil, s.yil); assert.strictEqual(g.b2.kilik, s.b2.kilik); assert.strictEqual(kod.replace(/-/g, '').length, Y.boy(n)); assert.strictEqual(Y.coz(kod.slice(0, -6), bos_()), null);
  }
  const eksik = Y.yilTamamla({ posta: { basla: 1, is: [3, 0, 0, 0] }, takvim: 1 }); assert.deepStrictEqual([eksik.posta.basla, eksik.posta.ev, eksik.ilkkar.basla], [1, 0, 0]); // alanı eksik kayıt da açılır
}
// isimle devam: paket kaydı eksiksiz taşır, isim pakette yoktur, kurcalanmış kayıt oyuna giremez
{ const B = require('../../findik-ile-ayaz/js/bulut.js'), bos_ = () => ({ parca: {}, verilen: {}, lamba: [], b2: A.yeniB2(), yil: A.yeniYil(), kendi: 0, sure: 0 }), s = bos_(); s.no = B.oyunNo(); s.gec = 125.4; s.ad = 'Gizli İsim'; s.fener = s.son = s.b2.son = 1; s.b2.isilti = [1, 4]; s.yil.posta.basla = 1; s.yil.nerde = 'posta'; s.yer = [3.5, -2]; s.ders = { z: { carp: 2 }, s: {}, t: { '7,8': 1 } }; s.yarim = { firin: { ilk: 1, a: 3, s: { x: 1 } }, bos: { ilk: 0, a: 1 }, k_posta: { ilk: 1, a: 2 } };
  const q = B.paket(s), g = B.ac(q, bos_()); assert(!/gizli/i.test(JSON.stringify(q)), 'isim pakete girmemeli'); assert.deepStrictEqual([g.no, g.gec, g.b2, g.yil, g.yer, g.ders, g.yarim], [s.no, 125, s.b2, s.yil, s.yer, s.ders, { firin: { ilk: 1, a: 3 }, k_posta: { ilk: 1, a: 2 } }]);
  const kur = f => { const v = JSON.parse(q.v); f(v); return B.ac({ ...q, v: JSON.stringify(v) }, bos_()); }; assert.strictEqual(kur(v => { v.k = v.k.slice(1); }), null); assert.strictEqual(B.ac({ ...q, v: '<b>' }, bos_()), null); assert.strictEqual(B.ac({ n: 5, s: 1, v: q.v }, bos_()), null);
  const k = kur(v => { v.y = ['<img>', 1]; v.r = '<img>'; v.e = { firin: '<img>', '<img>': 1 }; v.d = { z: { carp: '<img>', '<img>': 1 } }; }); assert(!JSON.stringify(k).includes('<img'), 'yazı oyuna sızmamalı');
  for (const [a, b] of [['Çınar ', 'cinar'], ['IŞIL', 'ışıl'], ['İpek  Su', 'ipek su']]) assert.strictEqual(B.sade(a), B.sade(b)); assert.notStrictEqual(B.sade('ali'), B.sade('ali can')); assert.strictEqual(B.sade('  '), ''); }
console.log('findik-ile-ayaz mantık: tamam (mağara ' + en + ' hamle)');
