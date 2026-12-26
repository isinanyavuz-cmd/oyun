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
// piksel yazı tipinde olmayan harf ekranda başka yazıyla görünür: konuşma ve yer adlarındaki bütün harfler çizilmiş olmalı
const cizim = fs.readFileSync(path.join(__dirname, '../../arac/ayaz-piksel-yazi.py'), 'utf8'), harf = new Set([' ', ...[...cizim.matchAll(/(?:^\s*|[{,]\s*)(?:'(.)'|"(.)"): /gm)].map(m => m[1] || m[2])]), yok = new Set();
for (const d of ['oyun', 'bolum2', 'odalar', 'world', 'ui']) for (const m of fs.readFileSync(path.join(__dirname, '../../findik-ile-ayaz/js/' + d + '.js'), 'utf8').matchAll(/(?:\['[a-z]+', |ad: )'([^']+)'/g)) for (const c of m[1]) if (!harf.has(c)) yok.add(c);
assert(harf.size > 100); assert.deepStrictEqual([...yok], [], 'arac/ayaz-piksel-yazi.py içinde çizilmemiş harf');
console.log('findik-ile-ayaz mantık: tamam (mağara ' + en + ' hamle)');
