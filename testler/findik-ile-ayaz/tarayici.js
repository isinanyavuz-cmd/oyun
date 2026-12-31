/* Oyunu sanal saatle oynatır: kareler beklemeden ilerler, yalnız ekran görüntüsünde çizilir. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../findik-ile-ayaz'), TY = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', jpg: 'image/jpeg' };
/* opt.kutu: isim kutusunun adresi. Verilmezse kutu kapalıdır; sınamalar gerçek kutuya hiç yazmaz. */
exports.start = async (opt = {}) => {
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(ROOT, u === '/' ? 'index.html' : u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[f.split('.').pop()] || 'text/plain' }); r.end(opt.kutu && u.endsWith('/bulut.js') ? fs.readFileSync(f, 'utf8').replace(/ADRES = '[^']*'/, `ADRES = '${opt.kutu}'`) : u.endsWith('/bulut.js') ? fs.readFileSync(f, 'utf8').replace(/ADRES = '[^']*'/, "ADRES = ''") : fs.readFileSync(f)); }).listen(0); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: 1000, height: 640 }, ...opt, kutu: undefined, deneme: undefined }), p = await ctx.newPage(), hata = [];
  await ctx.route(/googleapis|gstatic/, r => r.abort()); p.on('pageerror', e => hata.push(e.stack)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|404/.test(m.text())) hata.push(m.text()); });
  await p.addInitScript(() => {
    let now = 1000, q = []; performance.now = () => now; window.requestAnimationFrame = f => q.push(f); const bek = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    const gercek = setInterval; window.setInterval = (f, ms) => gercek(f, 1); let ciz = null;
    window.ADIM = async (n, dt = 33) => { for (let i = 0; i < n; i++) { now += dt; const L = q; q = []; L.forEach(f => f(now)); if (i % 2) await bek(); } };
    window.CIZ = a => { const r = K.oyun.test.ren(); if (!ciz) ciz = r.render; r.render = a ? ciz : () => {}; };
  });
  const url = 'http://localhost:' + srv.address().port + (opt.deneme ? '/?deneme' : '/'), ac = async () => { await p.goto(url, { waitUntil: 'domcontentloaded' }); for (let i = 0; i < 200; i++) { await p.evaluate(() => ADIM(1)); await p.waitForTimeout(50); if (await p.evaluate(() => window.K && K.oyun && !document.getElementById('b-basla').disabled)) break; } await p.evaluate(() => { K.hizli = 1; CIZ(false); window.g = K.oyun; g.test.oy.SINIR = Infinity; window.B2 = K.bolum2.test; }); };
  await ac();
  // işi yap: konuşmaları geçerek, koşul sağlanana dek ilerle
  const kadar = async (kosul, max = 4000, her = '') => { const r = await p.evaluate(async ([k, m, h]) => { const f = new Function('return (' + k + ')'), e = new Function(h); for (let i = 0; i < m; i++) { if (f()) return true; if (K.ui.konusuyor) K.ui.ileri(); e(); await ADIM(1); } return false; }, [kosul, max, her]); if (!r) throw Error('olmadı: ' + kosul + ' | ' + await p.evaluate(() => JSON.stringify({ gorev: document.getElementById('gorev').textContent, p: [g.p.x, g.p.z], oda: g.odaAd, mod: g.mod, b2: g.S.b2 }))); };
  const cek = async ad => { if (!process.env.GORUNTU) return; await p.evaluate(async () => { CIZ(true); await ADIM(1); }); await p.screenshot({ path: path.join(process.env.GORUNTU, ad + '.jpg'), type: 'jpeg', quality: 85 }); await p.evaluate(() => CIZ(false)); };
  const git = (x, z) => p.evaluate(async ([x, z]) => { g.isinla(x, z); await ADIM(3); }, [x, z]), yap = ad => kadar(`(()=>{const y=g.test.yakin();if(!y||g.kilitli())return false;const a=typeof y.ad==='function'?y.ad():y.ad;if(!a.includes(${JSON.stringify(ad)}))return false;K.ui.kapandi=-9999;g.test.eylem();return true})()`, 400), bos = max => kadar('!g.kilitli() && g.mod==="oyun"', max);
  return { p, ctx, hata, ac, kadar, cek, git, yap, bos, son: async () => { await b.close(); srv.close(); } };
};
