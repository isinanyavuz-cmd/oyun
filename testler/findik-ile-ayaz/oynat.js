/* İki bölümü baştan sona oynar. Görüntü almak için: GORUNTU=/klasör node testler/findik-ile-ayaz/oynat.js [evler harita giris ilk orman dag yarim kale final isilti] [mob] */
const { start } = require('./tarayici'), assert = require('assert');
const TEL = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };

async function ilkGece(o) { // birinci bölüm bozulmamış mı
  const { p, kadar, git, yap, bos } = o, S = 'g.S.'; await p.evaluate(() => document.getElementById('b-basla').click()); await kadar('g.mod==="oyun" && g.odaAd==="fin"'); await bos(); await git(3.6, 1.6); await yap('Feneri al'); await kadar(S + 'fener===1'); await bos();
  await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos(); await git(-30, 0); assert(await p.evaluate(() => g.p.x >= -28.5), 'geçit ilk gece kapalı olmalı'); await git(1.6, 9.3); await yap('Ayaz’a bak'); await kadar(S + 'tanis===1'); await bos();
  await p.evaluate(() => { const t = g.test.top(); t.s = 4; t.x = 3.3; t.z = 7; }); await kadar(S + 'bas===1'); await bos();
  for (const [ev, k] of [['bos', 'komur'], ['firin', 'havuc'], ['saat', 'sapka'], ['kedi', 'atki']]) { await p.evaluate(e => { g.test.gir(e); }, ev); await kadar('g.odaAd==="' + ev + '"'); await bos(3000); await p.evaluate(k => { g.al(k); }, k); await kadar('!g.poz && g.S.parca.' + k); await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos(); }
  await git(1.6, 9.3); await yap('Bulduklarını ver'); await kadar('g.S.verilen.atki===1 && g.S.verilen.komur===1'); await bos(); await p.evaluate(() => { g.al('kor'); }); await kadar('!g.poz && g.S.parca.kor'); await bos(); await yap('Koru ver'); await kadar('g.mod==="bitti"', 9000); assert(await p.evaluate(() => !document.getElementById('bitis').hidden));
  await p.evaluate(() => document.getElementById('b-gez').click()); await kadar('g.S.b2.basla===1'); await bos(); console.log('  ilk gece bitti, ikinci bölüm kendiliğinden başladı');
}

const tane = k => 'g.S.b2.tane.' + k;
async function koyOrman({ p, kadar, git, yap, bos, cek }) {
  await git(1.8, 9.2); await cek('01-meydan'); await yap('Ayaz'); await kadar('g.S.b2.basla===2'); await bos(); await p.evaluate(() => ADIM(60)); await cek('02-basladi');
  // kızakla köyden ormana gerçekten sürülebiliyor mu
  await git(-14, 2); await p.evaluate(() => K.bolum2.kizakBin()); await kadar('g.p.x < -52', 700, 'const a=g.kam.az,dx=-1,dz=(1.5-g.p.z)*.3;const t=g.test.tus;for(const k in t)delete t[k];const x=dx*Math.cos(a)-dz*Math.sin(a),y=dx*Math.sin(a)+dz*Math.cos(a);if(x<-.3)t.KeyA=1;if(x>.3)t.KeyD=1;if(y<-.3)t.KeyW=1;if(y>.3)t.KeyS=1;'); await cek('03-kizak'); await p.evaluate(() => { const t = g.test.tus; for (const k in t) delete t[k]; K.bolum2.kizakBin(); }); console.log('  kızakla geçitten geçildi');
  // orman
  await git(-54, 4); await yap('Tilki'); await kadar('g.S.b2.tilki===1'); await bos(); await cek('04-izler');
  for (let i = 1; i < 5; i++) { const [x, z] = await p.evaluate(() => { const t = B2.tilki().position; return [t.x + 1.2, t.z - .6]; }); await git(x, z); await cek('05-cali' + i); await yap('Kuyruk'); await kadar('g.S.b2.tilki===' + (i + 1)); await bos(); }
  await git(-99.5, 2.2); await yap('Dalın altındaki'); await kadar(tane('orman') + '===1'); await p.evaluate(() => ADIM(110)); await cek('06-ulucam'); await bos(); console.log('  orman tamam');
}
async function dagDeniz({ p, kadar, git, yap, bos, cek, ac }) {
  await git(45, 9.4); await yap('Poyraz'); await bos(); await yap('Teleferiğe'); await p.evaluate(() => ADIM(75)); await cek('07-teleferik'); await bos(); await yap('Yarışa'); await kadar('B2.yaris() && !B2.yaris().dur');
  await p.evaluate(() => { g.dumen = () => { const Y = B2.yaris(), k = K.bolum2.KAPI[Y.i]; return k ? Math.max(-1, Math.min(1, (Y.u - k.u) * 2)) : 0; }; }); await kadar('B2.yaris().s>80'); await cek('08-yaris'); await kadar('B2.yaris().s>180'); await cek('09-yaris2'); await kadar(tane('tepe') + '===1', 3000); await bos(); console.log('  dağ tamam, süre', await p.evaluate(() => g.S.b2.rekor));
  // deniz
  await git(-4.6, -83.8); await yap('Paytak'); await kadar('g.S.b2.kesif.iglu===1'); await bos();
  for (let i = 0; i < 6; i++) { await kadar(`B2.yavru[${i}].bul>0`, 900, `const y=B2.yavru[${i}];const d=Math.hypot(y.x-g.p.x,y.z-g.p.z);if(d>4)g.isinla(y.x+2.5,y.z+1);else{g.p.x+=(y.x-g.p.x)*.12;g.p.z+=(y.z-g.p.z)*.12}`); }
  await kadar('g.p.x>-12', 900, 'g.p.x+=.14;g.p.z+=(-92-g.p.z)*.03'); await cek('10-penguen'); await kadar(tane('deniz') + '===1', 3000, 'if(!g.kilitli()){g.p.x+=(-4-g.p.x)*.05;g.p.z+=(-83.5-g.p.z)*.05}'); await bos(); console.log('  deniz tamam');
  // kayıt: sayfa yenilenince ilerleme duruyor mu
  await p.evaluate(() => g.kaydet()); const once = await p.evaluate(() => JSON.stringify(g.S.b2)); await ac(); await p.evaluate(() => document.getElementById('b-devam').click()); await kadar('g.mod==="oyun"'); await bos(); assert.strictEqual(await p.evaluate(() => JSON.stringify(g.S.b2)), once); console.log('  yenileyince kaldığı yerden sürdü');
}
async function yarimTeslim({ p, kadar, git, yap, bos }) { // altıncı yavrudan sonra, tane verilmeden kapanmış oyun
  assert(await p.evaluate(() => !g.S.b2.tane.deniz && g.S.b2.yavru.length === 6)); await git(-4.6, -83.8); await yap('Paytak'); await kadar(tane('deniz') + '===1', 3000); await bos(); assert(await p.evaluate(() => !g.kilitli())); console.log('  yarım kalan teslimat tamamlandı');
}
async function kale({ p, kadar, git, yap, bos, cek }) {
  await git(6, 73); await yap('Kaleye'); await kadar('B2.savas() && !B2.savas().dur', 3000); await kadar('B2.savas().kalan<=3', 2500, 'if(!g.kilitli()){g.p.x=6+Math.sin(performance.now()/700)*5;const y=g.test.yakin();if(y&&y.serbest&&B2.cin.some(c=>c.acik>0&&c.y>.5&&!c.vur))g.test.eylem()}'); await cek('11-kale');
  await kadar('B2.savas() && B2.savas().tur===2 && B2.cin[3].y>.8', 6000, 'if(!g.kilitli()&&B2.savas()){g.p.x=6+Math.sin(performance.now()/700)*5;const y=g.test.yakin();if(B2.savas().tur<2&&y&&y.serbest&&B2.cin.some(c=>c.acik>0&&c.y>.5&&!c.vur))g.test.eylem()}'); await cek('12-kral');
  await kadar(tane('kale') + '===1', 6000, 'if(!g.kilitli()&&B2.savas()){g.p.x=6+Math.sin(performance.now()/700)*5;const y=g.test.yakin();if(y&&y.serbest&&B2.cin.some(c=>c.acik>0&&c.y>.5&&!c.vur))g.test.eylem()}'); await bos(); console.log('  kale tamam');
}
async function final({ p, kadar, git, yap, bos, cek }) {
  await git(1.8, 9.2); await yap('Ayaz'); await kadar('g.S.b2.ani===4', 6000); await bos(); await cek('13-anilar'); await git(8, -125.4); await yap('Mağaraya'); await kadar('g.odaAd==="magara"'); await bos(); await cek('14-magara');
  await p.evaluate(() => { // en kısa çözümü bul ve tuşlarla uygula
    const T = K.bolum2.TAHTA, kr = []; T.forEach((s, j) => [...s].forEach((c, i) => c === 'K' && kr.push(i + ',' + j))); const D = { KeyD: [1, 0], KeyA: [-1, 0], KeyS: [0, 1], KeyW: [0, -1] }, Q = [[4, 7, 0, []]], u = new Set(); for (const [x0, y0, m0, yol] of Q) { if (m0 === 7) { window.YOL = yol; break; } if (u.has(x0 + ',' + y0 + ',' + m0)) continue; u.add(x0 + ',' + y0 + ',' + m0); for (const k in D) { if (k === 'KeyS' && x0 === 4 && y0 === 7) continue; let x = x0, y = y0, m = m0; for (;;) { const c = (T[y + D[k][1]] || '')[x + D[k][0]]; if (!c || c === '#') break; x += D[k][0]; y += D[k][1]; const i = kr.indexOf(x + ',' + y); if (i >= 0) m |= 1 << i; } if (x !== x0 || y !== y0) Q.push([x, y, m, [...yol, k]]); } }
  });
  await p.evaluate(async () => { const t = g.test.tus; for (const k of YOL) { t[k] = 1; await ADIM(2); delete t[k]; while (g.oda._test.kayar()) await ADIM(1); await ADIM(2); } }); await kadar('g.S.b2.kalp===1'); await cek('15-kalp'); await bos(); await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos(); await git(1.8, 9.2);
  await yap('Ayaz'); await kadar('B2.gece()>.99', 5000); await p.evaluate(() => ADIM(150)); await cek('16-isiklar'); await kadar('g.mod==="bitti"', 6000); await cek('17-son'); await p.evaluate(() => document.getElementById('b2-gez').click()); await kadar('g.mod==="oyun"'); await bos(); await git(2, 14); await p.evaluate(() => ADIM(120)); assert(await p.evaluate(() => Math.hypot(K.dunya.ayaz.position.x - g.p.x, K.dunya.ayaz.position.z - g.p.z) < 5), 'Ayaz yanında olmalı'); await cek('18-birlikte'); console.log('  final tamam, Ayaz peşinde');
}
async function isiltiKod({ p, kadar, git, cek, ac }) { // ışıltılar ulaşılabilir mi, kılıklar açılıyor mu
  const kapali = await p.evaluate(() => { // meydandan yürüyerek her yere varılıyor mu: yarım metrelik ızgarada taşır
    const W = K.dunya, D = W.DIS, q = .5, n = (D.x1 - D.x0) / q + 1 | 0, m = (D.z1 - D.z0) / q + 1 | 0, dolu = new Uint8Array(n * m), u = new Uint8Array(n * m), I = (x, z) => Math.round((z - D.z0) / q) * n + Math.round((x - D.x0) / q);
    for (const e of W.engel) { if (e.kapali) continue; const a = e.r ? [e.x - e.r, e.x + e.r, e.z - e.r, e.z + e.r] : [e.x0, e.x1, e.z0, e.z1]; for (let x = Math.floor(a[0] - 1); x <= a[1] + 1; x += q) for (let z = Math.floor(a[2] - 1); z <= a[3] + 1; z += q) { if (x < D.x0 || x > D.x1 || z < D.z0 || z > D.z1) continue; const d = e.r ? Math.hypot(x - e.x, z - e.z) - e.r : Math.hypot(Math.max(e.x0 - x, 0, x - e.x1), Math.max(e.z0 - z, 0, z - e.z1)); if (d < .3) dolu[I(x, z)] = 1; } }
    const Q = [I(2, 11)]; u[Q[0]] = 1; for (const c of Q) { const x = c % n, z = c / n | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, k = Z * n + X; if (X < 0 || Z < 0 || X >= n || Z >= m || u[k] || dolu[k]) continue; u[k] = 1; Q.push(k); } }
    const var_ = (x, z, r) => { for (let a = -r; a <= r; a += q) for (let b = -r; b <= r; b += q) if (Math.hypot(a, b) <= r && u[I(x + a, z + b)]) return true; return false; };
    return [...B2.IS.map((v, i) => ['ışıltı ' + i, v[0], v[1], 1]), ...Object.entries(W.YER2).map(([k, v]) => [k, v.x, v.z + 1.4, 2]), ...W.CALI.map((v, i) => ['çalı ' + i, v[0] + .5, v[1] - 1.25, 1.5])].filter(v => !var_(v[1], v[2], v[3])).map(v => v[0]);
  }); assert.deepStrictEqual(kapali, [], 'yürüyerek varılamayan yer'); console.log('  her yere yürüyerek varılıyor');
  for (let i = 0; i < 40; i++) { const [x, z] = await p.evaluate(i => B2.IS[i], i); await git(x, z); await kadar(`g.S.b2.isilti.includes(${i})`, 40); } await cek('19-kilik'); assert.strictEqual(await p.evaluate(() => g.S.b2.kilik), 5);
  await p.evaluate(() => ADIM(5)); await git(-20, 60); await p.evaluate(() => { document.getElementById('d-dur').click(); }); await cek('20-mola'); await p.evaluate(() => document.getElementById('m-kod').click()); await cek('21-kod');
  // kod başka cihazda açılıyor mu
  const kod = await p.evaluate(() => document.getElementById('kod-yazi').textContent), b2 = await p.evaluate(() => JSON.stringify([g.S.b2.isilti.length, g.S.b2.tane, g.S.b2.son])); await p.evaluate(() => { g.mod = 'x'; localStorage.clear(); }); await ac(); await p.evaluate(k => { document.getElementById('b-kod').click(); document.getElementById('kod-gir').value = k; }, kod); await Promise.all([p.waitForNavigation({ waitUntil: 'domcontentloaded' }), p.evaluate(() => document.getElementById('kod-yukle').click())]); await ac(); await cek('22-baslik'); assert.strictEqual(await p.evaluate(() => { document.getElementById('b-devam').click(); return JSON.stringify([g.S.b2.isilti.length, g.S.b2.tane, g.S.b2.son]); }), b2); console.log('  kayıt kodu boş tarayıcıda açıldı');
}

/* Parmak ve fareyle harita: yakınlaşma, haritayı çekme ve yürüme birbirine karışmamalı */
async function harita({ p, kadar, bos, cek, ac }) {
  await p.evaluate(() => {
    const cv = document.getElementById('sahne'), at = (t, id, x, y, o) => cv.dispatchEvent(new PointerEvent(t, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, ...o }));
    window.PARMAK = async (yollar, n = 12) => { // her parmak için [x0, y0, x1, y1]; ilk parmak iki kare önce değer
      for (let i = 0; i < yollar.length; i++) { at('pointerdown', i + 1, yollar[i][0], yollar[i][1]); await ADIM(1); }
      for (let k = 1; k <= n; k++) { yollar.forEach((y, i) => at('pointermove', i + 1, y[0] + (y[2] - y[0]) * k / n, y[1] + (y[3] - y[1]) * k / n)); await ADIM(1); }
      window.UC = [K.oyun.p.x, K.oyun.p.z]; yollar.forEach((y, i) => at('pointerup', i + 1, y[2], y[3])); await ADIM(1);
    };
    window.FARE = async (o, x0, y0, x1, y1) => { const f = { pointerType: 'mouse', isPrimary: true, ...o }; at('pointerdown', 9, x0, y0, f); for (let k = 1; k <= 8; k++) { at('pointermove', 9, x0 + (x1 - x0) * k / 8, y0 + (y1 - y0) * k / 8, f); await ADIM(1); } at('pointerup', 9, x1, y1, f); await ADIM(1); };
    window.ORTA = () => { const k = g.kam; return [k.h.x, k.h.z, k.d]; };
  });
  const W = await p.evaluate(() => [innerWidth / 2, innerHeight / 2]), [X, Y] = W, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), yer = () => p.evaluate(() => [g.p.x, g.p.z]), orta = () => p.evaluate(() => ORTA()), dugme = () => p.evaluate(() => !document.getElementById('d-don').hidden), par = (...a) => p.evaluate(a => PARMAK(a), a), git = (x, z) => p.evaluate(async ([x, z]) => { g.isinla(x, z); await ADIM(40); }, [x, z]);
  await git(2, 14); let a = await yer(), z = await p.evaluate(() => g.test.zum());
  // yakın görünümde çekme
  let o = await orta(); await par([X - 40, Y, X + 60, Y + 40], [X + 40, Y, X + 140, Y + 40]); assert(d(await yer(), a) < .05, 'harita çekilirken Fındık yürümemeli'); assert(d(await orta(), o) > 1, 'harita çekilmedi'); assert(Math.abs(await p.evaluate(() => g.test.zum()) - z) < .01, 'çekerken yakınlık değişmemeli');
  // tek parmak yürütür, kamera geri döner
  await par([X, Y, X, Y + 45]); assert(d(await yer(), a) > .3, 'tek parmak yürütmeli'); await p.evaluate(() => ADIM(50)); assert(!await p.evaluate(() => g.test.gez()), 'yürüyünce harita bırakılmalı'); { const k = await orta(), q = await yer(); assert(d(k, q) < 2, 'kamera Fındık’a dönmeli'); }
  // kıstırma uzaklaştırır, tek parmağı oynasa bile haritayı çekmez
  a = await yer(); await par([X - 150, Y, X - 60, Y], [X + 40, Y, X + 40, Y]); assert(await p.evaluate(() => g.test.zum()) > z * 1.3, 'kıstırma uzaklaştırmalı'); assert(!await p.evaluate(() => g.test.gez()), 'kıstırma haritayı çekmemeli'); assert(d(await yer(), a) < .05);
  await par([X - 180, Y, X - 30, Y], [X + 180, Y, X + 30, Y]); await p.evaluate(() => ADIM(60)); assert(await p.evaluate(() => g.test.kus()) > .9, 'köy yukarıdan görünmeli'); await cek('30-kus');
  // yukarıdan çekme: tutulan yer parmağın altında kalır, düğme geri getirir
  o = await orta(); await p.evaluate(async ([X, Y]) => { const cam = g.camera(), v = new THREE.Vector3(), alt = (x, y) => { v.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(cam).sub(cam.position); const k = (g.kam.h.y - cam.position.y) / v.y; return [cam.position.x + v.x * k, cam.position.z + v.z * k]; }; const u = alt(X, Y); await PARMAK([[X - 40, Y, X + 80, Y + 50], [X + 40, Y, X + 160, Y + 50]]); const w = alt(X + 120, Y + 50); window.KAYMA = Math.hypot(u[0] - w[0], u[1] - w[1]); }, [X, Y]);
  assert(await p.evaluate(() => KAYMA) < 3, 'tutulan yer parmağın altında kalmalı: ' + await p.evaluate(() => KAYMA)); assert(d(await orta(), o) > 10 && await dugme(), 'yukarıdan çekme'); await cek('31-cekildi');
  await p.evaluate(async () => { document.getElementById('d-don').click(); await ADIM(60); }); assert(!await dugme() && d(await orta(), o) < 1.5, 'düğme eski yere getirmeli');
  // diyarların adları çekince görünür; uzak uca kadar gidilir ama harita dışına çıkılmaz
  for (let i = 0; i < 9; i++) await par([X + 60, Y, X - 120, Y], [X + 140, Y, X - 40, Y]); await p.evaluate(() => ADIM(20)); { const k = await orta(); assert(k[0] > 60 && k[0] <= 120.01, 'doğuya çekilmeli: ' + k[0]); assert(await p.evaluate(() => [...document.querySelectorAll('.yer')].some(e => e.style.visibility === 'visible' && ['Yel değirmeni', 'Zirve', 'Sıcak kaplıca', 'Teleferik'].includes(e.textContent))), 'dağdaki adlar görünmeli'); } await cek('32-dag');
  // fare: orta tuş, Shift ve uzaktayken sağ tuş çeker; sol tuş yürütür
  await p.evaluate(async () => { document.getElementById('d-don').click(); await ADIM(60); }); a = await yer(); for (const t of [{ button: 1 }, { button: 0, shiftKey: true }, { button: 2 }]) { o = await orta(); await p.evaluate(([t, X, Y]) => FARE(t, X, Y, X - 90, Y), [t, X, Y]); assert(d(await orta(), o) > 5, 'fareyle çekme ' + JSON.stringify(t)); } assert(d(await yer(), a) < .05);
  // harfler sırayla görünür, cümle baştan dizilidir: yazılırken hiçbir sözcük yer değiştirmez
  { const m = await p.evaluate(async () => { const e = document.getElementById('metin'), L = []; K.hizli = 0; K.ui.say([['findik', 'Bu cümle harf harf yazılıyor ve hiç kaymıyor.']]); for (let i = 0; i < 12; i++) { L.push([e.textContent, e.firstChild.textContent.length]); await new Promise(r => setTimeout(r, 4)); } K.hizli = 1; K.ui.ileri(); return L; }); assert(m.every(q => q[0] === m[0][0] && q[0].length > 40)); assert(m.every((q, i) => !i || q[1] >= m[i - 1][1]) && m[11][1] > 0 && m[11][1] < 40, 'harfler sırayla gelmeli'); await bos(); }
  // konuşma açılınca ve odaya girince harita bırakılır; art arda hareketler sıkışıp kalmaz
  await p.evaluate(async () => { K.ui.say([['findik', 'Deneme.']]); await ADIM(3); }); assert(!await p.evaluate(() => g.test.gez())); await bos(); await par([X, Y, X + 50, Y]); await par([X - 30, Y, X - 150, Y], [X + 30, Y, X + 150, Y]); await par([X, Y, X - 50, Y]); await p.evaluate(() => { g.test.gir('fin'); }); await kadar('g.odaAd==="fin"'); await bos(); await par([X - 40, Y, X + 60, Y], [X + 40, Y, X + 140, Y]); assert(!await p.evaluate(() => g.test.gez())); await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos();
  console.log('  haritayı çekme, yakınlaşma ve yürüme karışmıyor');
  // eski kayıtlar: ikinci bölümden önceki biçim ve yarım ilk gece
  for (const [k, son] of [[{ fener: 1, tanis: 1, bas: 1, parca: { komur: 1 }, verilen: {}, lamba: [1, 0, 1], isiklar: 2, son: 0, sure: 90, ad: 'Ada', ipucu: { isi: 1 }, kendi: 0, yer: [2, 14] }, 0], [{ fener: 1, tanis: 1, bas: 1, son: 1, parca: { komur: 1, havuc: 1, sapka: 1, atki: 1, kor: 1 }, verilen: { komur: 1, havuc: 1, sapka: 1, atki: 1, kor: 1 }, lamba: Array(12).fill(1), isiklar: 12, sure: 900, ad: '', ipucu: {}, kendi: 7 }, 1]]) {
    await p.evaluate(k => { g.mod = 'x'; localStorage.setItem('findik-ile-ayaz-1', JSON.stringify(k)); }, k); await ac(); await p.evaluate(() => document.getElementById('b-devam').click()); await kadar('g.mod==="oyun"'); await bos(); assert.deepStrictEqual(await p.evaluate(() => [g.S.son, g.S.sure > 80, g.S.parca.komur]), [son, true, 1]);
  } console.log('  eski kayıtlar açıldı');
}
async function giris({ p, bos, kadar }) { // kapıya doğru sonuna kadar yürüyen girebilmeli; önünden geçen kendiliğinden girmemeli
  const kot = await p.evaluate(async () => {
    const S = [], yuru = async (x, z, hx, hz, n) => { g.isinla(x, z); g.p.hedef = [hx, hz]; for (let i = 0; i < n; i++) { await ADIM(1); if (g.odaAd || K.ui.gecis) break; } g.p.hedef = null; };
    for (const k in K.dunya.ev) { const e = K.dunya.ev[k], q = e.kapi; for (const dx of [-1, -.5, 0, .5, 1]) {
      await yuru(q.x + dx, q.z + 3, q.x + dx, q.z - 6, 90); const y = g.test.yakin(), ic = K.ui.gecis || g.odaAd; if (e.ic ? !ic : ic || !y || y.ad !== e.gir) S.push([k, dx, g.p.z, !!ic]);
      if (ic) { for (let i = 0; i < 200 && (K.ui.gecis || g.kilitli() || !g.odaAd); i++) { if (K.ui.konusuyor) K.ui.ileri(); await ADIM(1); } g.test.cik(); for (let i = 0; i < 200 && (g.oda || g.kilitli()); i++) await ADIM(1); } }
      await yuru(q.x - 4, q.z + .3, q.x + 4, q.z + .3, 90); if (g.odaAd || K.ui.gecis) S.push([k, 'önünden geçerken girdi']);
    } return S;
  }); assert.deepStrictEqual(kot, []); await bos(); console.log('  bütün girişler çalışıyor');
  // kapalı mağara kendiliğinden açılmaz, konuşmayı düğme başlatır
  await p.evaluate(async () => { g.S.b2.ani = 1; const q = K.dunya.ev.magara.kapi; g.isinla(q.x, q.z + 2); g.p.hedef = [q.x, q.z - 6]; await ADIM(90); g.p.hedef = null; }); assert(await p.evaluate(() => !g.odaAd && !K.ui.konusuyor && !!g.test.yakin())); await kadar('!g.kilitli()');
}

/* Beş evin işini sayfanın içinden oynar: soruyu okur, doğru eşyaya yürür, dokunur. yanlis: önce bu kadar kez yanılır */
async function evler({ p, kadar, bos, cek, ac }) {
  const kur = () => p.evaluate(() => {
    const T = () => g.oda._test, is = ad => g.test.isler().filter(y => (typeof y.ad === 'function' ? y.ad() : y.ad).includes(ad) && (!y.kosul || y.kosul()));
    const dokun = async (y, dx = 0, dz = 0) => { g.isinla(y.x + dx, y.z + dz); await ADIM(3); if (g.test.yakin() !== y) return false; K.ui.kapandi = -9999; g.test.eylem(); await ADIM(3); return true; };
    const gelis = async y => { for (const [a, b] of [[0, .75], [0, -.75], [.7, 0], [-.7, 0], [.5, .6], [-.5, .6]]) if (await dokun(y, a, b)) return; throw Error('ulaşılamadı: ' + (typeof y.ad === 'function' ? y.ad() : y.ad)); };
    window.TUR = async (ad, yanlis) => { // bir hamle; iş bitince true
      const t = T(); if (g.kilitli()) { if (K.ui.konusuyor) K.ui.ileri(); await ADIM(2); return; }
      const sec = async (c, al, ver) => { const q = c.soru(); if (!q) return; if (!c.elde()) { let k = q.dogru; if (window.Y > 0) k = c.yerler.findIndex((a, i) => a.g && i !== q.dogru); await gelis(is(al).find(y => y.x === c.yerler[k].x && y.z === c.yerler[k].z)); } else { await gelis(is(ver)[0]); window.Y--; } return true; };
      if (ad === 'firin') { if (!t.sip()) { if (t.kut[0].m.visible && !t.kut[0].e.kapali) { t.kut.forEach((q, i) => { const [a, b] = t.hed[i].split(',').map(Number); q.i = a; q.j = b; }); t.kontrol(); } return ADIM(3); } if (await sec(t.cuval, 'Çuvalı al', 'Hamuru fırına ver')) return; const q = t.tepsi.soru(); if (!q) return ADIM(3); const h = q.dogru - (window.Y > 0 ? 1 : 0); if (t.tepsi.kac() < h) return gelis(is('tepsi diz')[0]); await gelis(is('Tepsileri fırına')[0]); window.Y--; }
      if (ad === 'saat') { const q = t.agir.soru(); if (q) { const L = window.Y > 0 ? q.cozum.slice(1) : q.cozum; for (const i of L) { const a = t.agir.yerler[i]; if (!a.as) return gelis(is('As: ').find(y => y.x === a.x && y.z === a.z)); } await gelis(is('Saati kur')[0]); window.Y--; return; } const s = t.sarki.soru(); if (s && !t.sarki.caliyor()) { for (const i of s.sira) { await dokun(is('Saate dokun')[i], 0, .1); await ADIM(12); } return; } if (!t.is()) return gelis(is('Konuş')[0]); }
      if (ad === 'bos') { if (!t.adim()) { const n = is('Notu oku')[0]; return n && !g.S.parca.komur ? gelis(n) : ADIM(2); } if (await sec(t.mumlar, 'Mumu al', 'Mumu sıraya')) return; const q = t.tas.soru(); if (q) for (const a of t.tas.taslar) if (a.v !== q.sag[a.j][a.i - 4]) return dokun(is('Taşa dokun').find(y => y.x === a.x && y.z === a.z)); }
      if (ad === 'kedi') { if (is('Atkıyı al').length) { for (const [c, q] of t.YOL) for (let i = 0; i < 90 && Math.hypot(g.p.x - c - 1.5, g.p.z - q - 1.5) > .12; i++) { g.p.hedef = [c + 1.5, q + 1.5]; await ADIM(1); } g.p.hedef = null; if (t.hata()) throw Error('doğru yolda gıcırdadı'); await dokun(is('Atkıyı al')[0], 0, .1); } }
      if (ad === 'buz') { const q = t.izle.soru(); if (q && !t.izle.izliyor()) { const L = is('Bu kalıba bak'); let k = t.izle.dogruYer(); if (window.Y > 0) k = (k + 1) % L.length; window.Y--; return gelis(L[k]); } if (t.adim() === 'ayna' && !t.iz().vur) { const su = t.A.reduce((m, q, i) => m | q.s << i, 0), say = n => { let k = 0; for (; n; n >>= 1) k += n & 1; return k; }, c = t.COZ.slice().sort((a, b) => say(a ^ su) - say(b ^ su))[0], i = [0, 1, 2, 3, 4, 5].find(i => (c ^ su) >> i & 1), y = is('Aynayı').find(y => y.x === t.A[i].i + .5 && y.z === t.A[i].j + .5); return gelis(y); } }
      await ADIM(3);
    };
  }), devam = async () => { await ac(); await kur(); await p.evaluate(() => document.getElementById('b-devam').click()); await kadar('g.mod==="oyun"'); await bos(); };
  const PK = { firin: 'havuc', saat: 'sapka', bos: 'komur', kedi: 'atki', buz: 'kor' };
  for (const ad in PK) for (const [zor, yan] of [[0, 2], [1, 0], [2, 1], [3, 0]]) {
    const hep = { komur: 1, havuc: 1, sapka: 1, atki: 1 }; await p.evaluate(([zor, b, hep]) => { Object.assign(g.S, { fener: 1, tanis: 1, bas: 1, son: 0, parca: b ? { ...hep } : {}, verilen: b ? { ...hep } : {}, ders: { z: Object.fromEntries(['carp', 'carp2', 'bol', 'topla', 'oruntu', 'simetri', 'iz', 'izle', 'sarki'].map(k => [k, zor])) } }); g.kaydet(); }, [zor, ad === 'buz', hep]); await devam();
    await p.evaluate(([a, y]) => { window.Y = y; g.test.gir(a); }, [ad, yan]); await kadar('g.odaAd==="' + ad + '"'); const kayitli = () => p.evaluate(k => !!JSON.parse(localStorage.getItem('findik-ile-ayaz-1')).parca[k], PK[ad]);
    let n = 0; for (; n < 900 && !await p.evaluate(k => g.S.parca[k], PK[ad]); n++) { if (n % 40 === 5) { await p.evaluate(() => g.kaydet()); if (!await p.evaluate(k => g.S.parca[k], PK[ad])) assert(!await kayitli(), 'parça verilmeden kaydedilmemeli'); } if (n === 60) await cek('40-' + ad + zor); await p.evaluate(a => TUR(a), ad); }
    assert(n < 900, ad + zor + ' bitmedi: ' + await p.evaluate(() => JSON.stringify([document.getElementById('gorev').textContent, g.p.x, g.p.z, window.Y, g.kilitli()]))); await kadar('!g.poz && !K.ui.gecis'); await bos(3000); assert(await kayitli(), ad + ' kaydedilmeli'); await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos();
  } console.log('  beş ev, dört zorlukta ve yanılarak da bitiyor');
  // yarım bırakılan iş kayda girmez, yeniden açınca baştan başlar
  await p.evaluate(() => { g.S.parca = {}; g.S.verilen = {}; g.test.durumUygula(); window.Y = 0; g.test.gir('bos'); }); await kadar('g.odaAd==="bos"'); await bos(); for (let i = 0; i < 12; i++) await p.evaluate(() => TUR('bos')); await p.evaluate(() => g.kaydet()); await devam(); assert(await p.evaluate(() => !g.S.parca.komur && !g.oda)); console.log('  yarım iş kayda girmiyor');
}

// her aşama kendi tarayıcısında, o ana dek gelmiş bir kayıtla başlar
const hepsi = n => ({ orman: n, tepe: n, deniz: n, kale: n }), ASAMA = {
  evler: [evler, {}],  harita: [harita, { basla: 2, kizak: 1 }], giris: [giris, { basla: 2, kizak: 1, tane: hepsi(2), ani: 4, tilki: 5, yavru: [0, 1, 2, 3, 4, 5] }],
  ilk: [ilkGece], orman: [koyOrman, {}], dag: [dagDeniz, { basla: 2, kizak: 1 }], yarim: [yarimTeslim, { basla: 2, kizak: 1, kesif: { iglu: 1 }, yavru: [0, 1, 2, 3, 4, 5] }], kale: [kale, { basla: 2, kizak: 1 }], final: [final, { basla: 2, kizak: 1, tane: hepsi(1), tilki: 5, yavru: [0, 1, 2, 3, 4, 5] }], isilti: [isiltiKod, { basla: 2, kizak: 1, tane: hepsi(2), ani: 4, kalp: 2, son: 1, gece: 1, tilki: 5, yavru: [0, 1, 2, 3, 4, 5] }]
};
(async () => {
  const sec = process.argv.slice(2).filter(a => ASAMA[a]), mob = process.argv.includes('mob');
  await Promise.all((sec.length ? sec : Object.keys(ASAMA)).map(async ad => {
    const [f, b2] = ASAMA[ad], o = await start(mob ? TEL : {});
    try {
      if (b2) { await o.p.evaluate(() => document.getElementById('b-bolum2').click()); await o.kadar('g.S.b2.basla===1'); await o.bos(); if (b2.basla) { await o.p.evaluate(b => { Object.assign(g.S.b2, b); g.kaydet(); }, b2); await o.ac(); await o.p.evaluate(() => document.getElementById('b-devam').click()); await o.kadar('g.mod==="oyun"'); await o.bos(); } }
      await f(o); assert.deepStrictEqual(o.hata.slice(0, 3), [], 'konsol hatası'); assert.deepStrictEqual(o.yaziHata(), [], 'yazı hatası'); console.log(ad + ': tamam');
    } catch (e) { console.log(ad + ': HATA', e.message, o.hata.slice(0, 3).join('\n')); await o.cek('hata-' + ad).catch(() => {}); process.exitCode = 1; } finally { await o.son(); }
  }));
})();
