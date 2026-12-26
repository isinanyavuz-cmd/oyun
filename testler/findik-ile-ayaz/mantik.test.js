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
const Z = require('../../findik-ile-ayaz/js/zihin.js'), IS = ['carp', 'carp2', 'bol', 'topla', 'oruntu', 'simetri', 'iz', 'izle', 'sarki'], sinifta = z => ({ ders: { z: Object.fromEntries(IS.map(k => [k, z])) } });
const sayilar = m => m.match(/\d+/g).map(Number);
for (let z = 0; z < 4; z++) for (let i = 0; i < 400; i++) {
  const s = sinifta(z); for (const t of ['carp', 'carp2']) { const q = Z.siparis(s, t), [a, b] = sayilar(q.metin); assert.strictEqual(q.dogru, a * b); assert.deepStrictEqual(sayilar(q.kisa), [a, b]); assert.strictEqual(q.siklar.length, 4); assert.strictEqual(new Set(q.siklar).size, 4); assert(q.siklar.includes(a * b) && q.siklar.every(x => x > 0)); const ip = sayilar(q.ipucu); assert(!ip.includes(a * b), 'ipucu cevabı söylememeli'); }
  { const q = Z.siparis(s, 'bol'), [n, b] = sayilar(q.metin); assert.strictEqual(n % b, 0); assert.strictEqual(q.dogru, n / b); assert(n > 9 && n < 100 && q.dogru <= 15 && q.dogru >= 2); }
  for (const asili of [false, true]) { const q = Z.agirlik(s, asili), T = q.agirliklar, hep = []; for (let m = 1; m < 1 << T.length; m++) { const L = T.map((_, k) => k).filter(k => m >> k & 1); if (L.reduce((t, k) => t + T[k], 0) + q.asili === q.hedef) hep.push(L); } assert.deepStrictEqual(hep, [q.cozum]); assert.strictEqual(q.lazim, q.hedef - q.asili); assert.strictEqual(asili, q.asili > 0); assert(T.length <= 6 && new Set(T).size === T.length); }
  { const q = Z.mumlar(s), uyan = q.siklar.filter(k => Z.duzenli(q.sira.map((x, i) => i === q.eksik ? k : x))); assert.strictEqual(q.siklar.length, 4); assert.deepStrictEqual(uyan, [q.dogru]); }
  { const q = Z.karTanesi(s); q.sol.forEach((r, y) => r.forEach((v, x) => assert.strictEqual(v, q.sag[y][Z.EN - 1 - x]))); assert(q.sol.every(r => r.some(Boolean))); assert.strictEqual(Math.max(...q.sol.flat()), q.renk); }
  { const y = Z.yol(s); assert.deepStrictEqual([y[0], y[y.length - 1]], [[2, 5], [2, 0]]); assert.strictEqual(new Set(y.map(String)).size, y.length); y.forEach((a, i) => { assert(a[0] >= 0 && a[0] < 5 && a[1] >= 0 && a[1] < 6); if (i) assert.strictEqual(Math.abs(a[0] - y[i - 1][0]) + Math.abs(a[1] - y[i - 1][1]), 1); }); }
  { const q = Z.izle(s); let y = q.bas; q.takas.forEach(([a, b]) => { assert(a !== b && a < q.n && b < q.n); y = y === a ? b : y === b ? a : y; }); assert.strictEqual(y, q.son); }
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
// ekrandaki bütün yazılar piksel yazı tipiyle: çizilmemiş harf ya da başka yazı tipi araya giremez
const AY = path.join(__dirname, '../../findik-ile-ayaz'), oku = f => fs.readFileSync(path.join(AY, f), 'utf8'), cizim = fs.readFileSync(path.join(__dirname, '../../arac/ayaz-piksel-yazi.py'), 'utf8');
const harf = new Set([' ', ...[...cizim.matchAll(/(?:^\s*|[{,]\s*)(?:'(\\?.)'|"(.)"): /gm)].map(m => (m[1] || m[2]).slice(-1))]), yok = new Set();
const YENI = ['yil', 'kulube', 'bolum3', 'bolum4', 'bolum5', 'bolum6', 'bolum7'];
{
  const yorumsuz = s => s.replace(/\/\*[^]*?\*\//g, '').replace(/(^|[^:"'])\/\/.*$/gm, '$1'), html = oku('index.html'), css = yorumsuz(oku('stil.css')), JS = fs.readdirSync(path.join(AY, 'js'));
  for (const c of html.replace(/<head>[^]*?<\/head>|<script[^]*?<\/script>|<!--[^]*?-->/g, '')) if (c > ' ' && !harf.has(c)) yok.add(c);
  for (const d of JS) for (const c of yorumsuz(oku('js/' + d))) if (c > '~' && !/[\u2500-\u257f\u00a0]/.test(c) && !harf.has(c)) yok.add(c);
  assert(harf.size > 150); assert.deepStrictEqual([...yok], [], 'arac/ayaz-piksel-yazi.py içinde çizilmemiş harf');
  const izin = eval(oku('js/ui.js').match(/UI\.HARF = ('(?:\\.|[^'\\])*')/)[1]); assert.deepStrictEqual([...harf].filter(c => !izin.includes(c)).concat([...izin].filter(c => !harf.has(c))), [], 'ui.js içindeki HARF, yazı tipinin çizimleriyle aynı olmalı');
  // stil.css: her font tanımı piksel yazı tipi, her boy --b'lerin 10 katı, satır arası tam sayı katı
  for (const [, m] of css.replace(/@font-face\{[^}]*\}/, '').matchAll(/[;{\s]font:([^;}]*)/g)) assert(/^400 calc\(var\((--b\d?)\)\*10\)\/calc\(var\(\1\)\*\d+\) var\(--piksel\)$/.test(m), 'piksel olmayan yazı: ' + m);
  assert(!/font-family:(?!"Akkoy Piksel")|font-size:|letter-spacing:(?!var\(--b)|line-height:(?!calc\(var\(--b\d?\)\*\d+\))/.test(css), 'stil.css: yazı boyu, satır arası ve tipi --b ile --piksel üstünden verilir'); assert(/--piksel:"Akkoy Piksel",sans-serif/.test(css));
  for (const d of JS) for (const m of oku('js/' + d).matchAll(/\.font\s*=\s*([^,;]+)|font(?:Family|Size)|font-(?:family|size)/g)) assert(m[1] === 'font10' && d === 'ui.js', d + ': piksel olmayan yazı: ' + m[0]);
  assert(!/fonts\.g|style="[^"]*font/.test(html), 'dışarıdan yazı tipi alınmaz');
  // yazı tipi değişince tarayıcı eskisini kullanmasın: ?v= her yerde aynı
  const v = new Set([...(html + css).matchAll(/\?v=(\d+)/g)].map(m => m[1])); assert.strictEqual(v.size, 1, '?v= sayıları farklı: ' + [...v]);
}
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
console.log('findik-ile-ayaz mantık: tamam (mağara ' + en + ' hamle)');
