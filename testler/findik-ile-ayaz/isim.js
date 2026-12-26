/* İsimle devam: iki ayrı tarayıcı iki cihaz olur, aralarında README'deki kurallarla çalışan sahte bir kutu durur.
   node testler/findik-ile-ayaz/isim.js [mob]   Görüntü: GORUNTU=/klasör */
const { start } = require('./tarayici'), assert = require('assert'), http = require('http');
const TEL = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };

(async () => {
  const kutu = new Map(); let kapali = false;
  const srv = http.createServer((q, r) => { // ön sorgu (OPTIONS) yanıtlanmaz: istekler sayfa kapanırken de gidebilen basit istek olmalı
    const u = new URL(q.url, 'http://x'), k = (u.pathname.match(/^\/ayaz\/([0-9a-f]{40})\.json$/) || [])[1]; if (kapali) return q.socket.destroy(); let g = '';
    q.on('data', d => { g += d; }).on('end', () => {
      const bit = (n, t) => { r.writeHead(n, { 'access-control-allow-origin': '*', 'content-type': 'application/json' }); r.end(t); }; if (!k) return bit(401, '{}'); if (q.method === 'GET') return bit(200, kutu.get(k) || 'null');
      if (q.method !== 'POST' || u.searchParams.get('x-http-method-override') !== 'PUT') return bit(405, '{}'); const v = JSON.parse(g);
      if (Object.keys(v).sort().join() !== 'n,s,v' || typeof v.n !== 'string' || v.n.length >= 20 || typeof v.s !== 'number' || typeof v.v !== 'string' || v.v.length >= 20000) return bit(401, '{}'); kutu.set(k, g); r.writeHead(204, { 'access-control-allow-origin': '*' }); r.end();
    });
  }).listen(0); await new Promise(r => srv.once('listening', r));
  const opt = { ...(process.argv.includes('mob') ? TEL : {}), kutu: 'http://localhost:' + srv.address().port }, L = [], cihaz = async () => { const o = await start(opt); L.push(o); return o; };
  const bas = (o, id, ad) => o.p.evaluate(([id, ad]) => { if (ad !== undefined) document.getElementById('ad').value = ad; document.getElementById(id).click(); }, [id, ad]);
  const oyunda = async o => { for (let i = 0; i < 100 && await o.p.evaluate(() => g.mod === 'baslik' && document.getElementById('hangi').hidden); i++) await o.p.waitForTimeout(30); await o.kadar('g.mod==="oyun"', 9000); await o.bos(9000); };
  const hal = o => o.p.evaluate(() => [g.S.b2.isilti.length, g.S.b2.tane, g.S.no]), kapat = async o => { await o.p.evaluate(() => { dispatchEvent(new Event('pagehide')); }); await o.p.waitForTimeout(250); };
  const ilerlet = (o, n) => o.p.evaluate(async n => { g.S.b2.isilti = Array.from({ length: n }, (_, i) => i); g.S.gec += 60; await ADIM(3); }, n), sec = async (o, id) => { await o.p.waitForSelector('#hangi:not([hidden])'); await o.p.evaluate(id => document.getElementById(id).click(), id); };
  try {
    const a = await cihaz(); await a.cek('isim-1-acilis'); await bas(a, 'b-bolum2', 'Deneme Çocuk'); await oyunda(a); await a.p.evaluate(() => { g.S.b2.basla = 2; g.S.b2.tane = { orman: 1 }; g.S.b2.tilki = 5; }); await a.git(-20, 30); await ilerlet(a, 7); await kapat(a);
    assert.strictEqual(kutu.size, 1); assert(!/deneme/i.test([...kutu].join()), 'isim kutuya yazılmamalı'); const ilk = await hal(a);
    const b = await cihaz(); await bas(b, 'b-basla', ' deneme cocuk'); await oyunda(b); assert.deepStrictEqual(await hal(b), ilk); assert(await b.p.evaluate(() => Math.hypot(g.p.x + 20, g.p.z - 30) < 1.5), 'durduğu yerden sürmeli'); console.log('  boş cihazda yalnız isim yazınca kaldığı yerden sürdü');
    await b.p.evaluate(() => document.getElementById('d-dur').click()); await b.cek('isim-2-mola'); await b.p.evaluate(() => document.getElementById('m-devam').click());
    await ilerlet(b, 11); await kapat(b); // ilk cihaz açık kalmıştı, geri dönülünce ileride olana geçer
    await Promise.all([a.p.waitForNavigation({ waitUntil: 'domcontentloaded' }), a.p.evaluate(() => { document.dispatchEvent(new Event('visibilitychange', { bubbles: true })); })]); await a.ac(); await bas(a, 'b-devam'); await oyunda(a); assert.strictEqual((await hal(a))[0], 11); console.log('  açık kalan eski cihaz ilerlemeyi geri almadı');
    await ilerlet(a, 14); await kapat(a); await b.ac(); await bas(b, 'b-devam'); await oyunda(b); assert.strictEqual((await hal(b))[0], 14); console.log('  iki cihaz arasında gidip geldi');
    kapali = true; await ilerlet(b, 16); await kapat(b); await b.ac(); await bas(b, 'b-devam'); await oyunda(b); assert.strictEqual((await hal(b))[0], 16); kapali = false; await b.p.evaluate(() => K.bulut.unut()); await kapat(b); assert(JSON.parse([...kutu.values()][0]).s > 200); console.log('  internet yokken oynandı, gelince gönderildi');
    // eski sürümden kalmış, numarasız kayıt; isimde başka oyun var
    const c = await cihaz(); const eski = await a.p.evaluate(() => { const s = JSON.parse(JSON.stringify(g.S)); for (const k of ['no', 'gec', 'ust']) delete s[k]; s.ad = ''; s.b2.isilti = [1, 2]; return JSON.stringify(s); }); const koy = async () => { await c.p.evaluate(s => { g.mod = 'x'; localStorage.setItem('findik-ile-ayaz-1', s); }, eski); await c.ac(); };
    await koy(); const once = [...kutu.values()][0]; await bas(c, 'b-devam', 'Deneme Çocuk'); await c.p.waitForSelector('#hangi:not([hidden])'); await c.cek('isim-3-hangi'); await sec(c, 'hangi-vaz'); assert.strictEqual(await c.p.evaluate(() => g.mod), 'baslik'); await bas(c, 'b-devam'); await sec(c, 'hangi-bulut'); await oyunda(c); assert.strictEqual((await hal(c))[0], 16); assert.strictEqual([...kutu.values()][0], once);
    await koy(); await bas(c, 'b-devam', 'Başka İsim'); await oyunda(c); assert.strictEqual((await hal(c))[0], 2); await kapat(c); assert.strictEqual(kutu.size, 2); await c.ac(); await bas(c, 'b-devam', 'deneme çocuk'); await oyunda(c); assert.strictEqual((await hal(c))[0], 16); assert.strictEqual(kutu.size, 2); console.log('  eski kayıt korundu, iki kardeş aynı cihazda isimle geçiş yaptı');
    // moladan baştan başla: yeni oyun kutudakinin yerine geçer
    await c.p.evaluate(() => { document.getElementById('d-dur').click(); const m = document.getElementById('m-bas'); m.click(); m.click(); }); await oyunda(c); await c.p.evaluate(() => { g.S.fener = 1; }); await kapat(c); const no = (await hal(c))[2]; assert([...kutu.values()].some(v => JSON.parse(v).n === no)); console.log('  baştan başlayınca yeni oyun kaydedildi');
    // kutuya hiç bakamadan başlayan oyun, sonradan bulduğu başka oyunun üstüne yazmaz
    kapali = true; const d = await cihaz(); await bas(d, 'b-bolum2', 'Başka İsim'); await oyunda(d); kapali = false; const s2 = JSON.stringify([...kutu]); await ilerlet(d, 3); await kapat(d); assert.strictEqual(JSON.stringify([...kutu]), s2); console.log('  bakamadığı oyunun üstüne yazmadı');
    for (const o of L) assert.deepStrictEqual(o.hata.filter(h => !/ERR_/.test(h)), []); console.log('isim: tamam');
  } catch (e) { console.log('isim: HATA', e.stack, L.flatMap(o => o.hata).slice(0, 3).join('\n')); process.exitCode = 1; } finally { await Promise.all(L.map(o => o.son().catch(() => {}))); srv.close(); process.exit(); }
})();
