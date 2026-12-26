/* Oyunu sanal saatle oynatır: kareler beklemeden ilerler, yalnız ekran görüntüsünde çizilir. */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../../findik-ile-ayaz'), TY = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', jpg: 'image/jpeg' };
/* Ekranda o an görünen her yazıya bakar: yalnız piksel yazı tipi, çizilmiş harfler, tam ekran noktasına oturan boy, kutusundan ve ekrandan taşmayan satırlar.
   Sayfanın içinde çalışır; bulduklarını düz cümle olarak verir. */
const YAZI = () => {
  const K_ = window.K, dpr = devicePixelRatio, H = new Set([...K_.ui.HARF, '\u00a0', '\n']), L = [], KUTU = 'button,.pano,#yazi,#kutu,#bildirim,#sol,#fkutu,#ikutu,#secim,.yer span,#kod-yazi,body', tam = x => Math.abs(x * dpr - Math.round(x * dpr)) < .06;
  const denet = (e, m, tur) => {
    const c = getComputedStyle(e), b = parseFloat(c.fontSize) / 10, kis = (e.id ? '#' + e.id : e.tagName.toLowerCase()) + ' “' + m.trim().slice(0, 40) + '” ';
    if (!/^"?Akkoy Piksel"?/.test(c.fontFamily)) L.push(kis + tur + 'başka yazı tipi: ' + c.fontFamily.slice(0, 40)); if (c.fontWeight !== '400' || c.fontStyle !== 'normal') L.push(kis + 'yapay kalın ya da eğik');
    const y = [...new Set(m)].filter(q => !H.has(q)); if (y.length) L.push(kis + 'çizilmemiş harf: ' + y.join(' ')); if (!tam(b)) L.push(kis + 'boy ekran noktasına oturmuyor: ' + c.fontSize); if (!tam(parseFloat(c.lineHeight) / b * b) || Math.abs(parseFloat(c.lineHeight) / b - Math.round(parseFloat(c.lineHeight) / b)) > .02) L.push(kis + 'satır arası tam piksel değil: ' + c.lineHeight);
    if (b * 7 < 10) L.push(kis + 'okunmayacak kadar küçük: ' + c.fontSize);
  };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const e = n.parentElement; if (!n.data.trim() || /SCRIPT|STYLE/.test(e.tagName) || e.closest('.gizli') || !e.checkVisibility({ visibilityProperty: true })) continue; denet(e, n.data, '');
    const R = document.createRange(); R.selectNodeContents(n); const k = e.closest(KUTU), q = k === document.body ? { left: 0, right: innerWidth, top: 0, bottom: 1e5 } : k.getBoundingClientRect(), kay = k.scrollHeight > k.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(k).overflowY), pay = parseFloat(getComputedStyle(e).fontSize) / 5 + .5; // satır kutusu harflerden iki piksel uzundur
    for (const r of R.getClientRects()) { if (!r.width) continue; if (r.left < q.left - .5 || r.right > q.right + .5 || (!kay && (r.top < q.top - pay || r.bottom > q.bottom + pay))) { L.push((k.id || k.className || k.tagName) + ' kutusundan taşan yazı: “' + n.data.trim().slice(0, 50) + '”'); break; } if (r.left < -.5 || r.right > innerWidth + .5) if (!e.closest('.yer')) { L.push('ekrandan taşan yazı: “' + n.data.trim().slice(0, 50) + '”'); break; } }
  }
  for (const e of document.querySelectorAll('input')) if (e.checkVisibility()) { denet(e, e.value || e.placeholder, 'kutucukta '); if (!e.value) { const c = getComputedStyle(e), g = document.createElement('canvas').getContext('2d'); g.font = c.fontSize + ' "Akkoy Piksel"'; if (g.measureText(e.placeholder).width + e.placeholder.length * (parseFloat(c.letterSpacing) || 0) > e.clientWidth - parseFloat(c.paddingLeft) * 2 + 1) L.push('#' + e.id + ' ipucu yazısı sığmıyor'); } }
  // üst bilgi ve düğmeler birbirinin üstüne binmesin
  const G = ['#sol', '#sag>:not([hidden])', '#bildirim.gor', '#is', '#d-kizak', '#d-don', '#kutu', '#secim', '#b-kutu', '#b2-kutu'].flatMap(s => [...document.querySelectorAll(s)]).filter(e => !document.querySelector('.ortu:not([hidden])') && e.checkVisibility({ visibilityProperty: true, opacityProperty: true })).map(e => [e.id, e.getBoundingClientRect()]).filter(q => q[1].width);
  G.forEach(([a, p], i) => G.slice(i + 1).forEach(([b, q]) => { const x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (x > 1 && y > 1 && !(a === 'bildirim' && /kutu|secim/.test(b))) L.push(a + ' ile ' + b + ' üst üste (' + Math.round(x) + '×' + Math.round(y) + ')'); }));
  return L;
};

exports.start = async ({ deneme, ...opt } = {}) => { // deneme: açılışta her bölüm için düğme çıkar, kayıt ayrı durur
  const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], f = path.join(ROOT, u === '/' ? 'index.html' : u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TY[f.split('.').pop()] || 'text/plain' }); r.end(fs.readFileSync(f)); }).listen(0); await new Promise(r => srv.once('listening', r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ctx = await b.newContext({ viewport: { width: 1000, height: 640 }, ...opt }), p = await ctx.newPage(), hata = [];
  await ctx.route(/googleapis|gstatic/, r => r.abort()); p.on('pageerror', e => hata.push(e.stack)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|404/.test(m.text())) hata.push(m.text()); });
  await p.addInitScript('window.YAZI=' + YAZI);
  await p.addInitScript(() => { // oynarken: ekrandaki yazı her değiştiğinde denetle
    let son = ''; const L = window.YH = new Set(); window.YBAK = () => { const m = ['gorev', 'is-ad', 'metin', 'bildirim', 'saat', 'kart'].map(i => document.getElementById(i).textContent).join('|') + document.body.className + document.getElementById('secim').hidden; if (m === son) return; son = m; YAZI().forEach(q => L.add(q)); };
  });
  await p.addInitScript(() => {
    let now = 1000, q = []; performance.now = () => now; window.requestAnimationFrame = f => q.push(f); const bek = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    const gercek = setInterval; window.setInterval = (f, ms) => gercek(f, 1); let ciz = null;
    window.ADIM = async (n, dt = 33) => { for (let i = 0; i < n; i++) { now += dt; const L = q; q = []; L.forEach(f => f(now)); if (i % 2) await bek(); } };
    window.CIZ = a => { const r = K.oyun.test.ren(); if (!ciz) ciz = r.render; r.render = a ? ciz : () => {}; };
  });
  const url = 'http://localhost:' + srv.address().port + '/' + (deneme ? '?deneme' : ''), ac = async () => { await p.goto(url, { waitUntil: 'domcontentloaded' }); for (let i = 0; i < 200; i++) { await p.evaluate(() => ADIM(1)); await p.waitForTimeout(50); if (await p.evaluate(() => window.K && K.oyun && !document.getElementById('b-basla').disabled)) break; } await p.evaluate(() => { K.hizli = 1; CIZ(false); window.g = K.oyun; window.B2 = K.bolum2.test; }); };
  await ac();
  const yazi = new Map(); // yazı kusuru -> görüldüğü ekran
  // işi yap: konuşmaları geçerek, koşul sağlanana dek ilerle
  const kadar = async (kosul, max = 4000, her = '') => { const r = await p.evaluate(async ([k, m, h]) => { const f = new Function('return (' + k + ')'), e = new Function(h); for (let i = 0; i < m; i++) { if (f()) return true; YBAK(); if (K.ui.konusuyor) K.ui.ileri(); e(); await ADIM(1); } return false; }, [kosul, max, her]); (await p.evaluate(() => { const L = [...YH]; YH.clear(); return L; })).forEach(m => { if (!yazi.has(m)) yazi.set(m, 'oynarken'); }); if (!r) throw Error('olmadı: ' + kosul + ' | ' + await p.evaluate(() => JSON.stringify({ gorev: document.getElementById('gorev').textContent, p: [g.p.x, g.p.z], oda: g.odaAd, mod: g.mod, b2: g.S.b2 }))); };
  const cek = async ad => { if (!process.env.GORUNTU) return; await p.evaluate(async () => { CIZ(true); await ADIM(1); }); await p.screenshot({ path: path.join(process.env.GORUNTU, ad + '.jpg'), type: 'jpeg', quality: 85 }); await p.evaluate(() => CIZ(false)); };
  const git = (x, z) => p.evaluate(async ([x, z]) => { g.isinla(x, z); await ADIM(3); }, [x, z]), yap = ad => kadar(`(()=>{const y=g.test.yakin();if(!y||g.kilitli())return false;const a=typeof y.ad==='function'?y.ad():y.ad;if(!a.includes(${JSON.stringify(ad)}))return false;K.ui.kapandi=-9999;g.test.eylem();return true})()`, 400), bos = max => kadar('!g.kilitli() && g.mod==="oyun"', max);
  /* bak: ekranı çeker, yazıları denetler, tarayıcının gerçekten hangi yazı tipiyle çizdiğini sorar */
  const cdp = await ctx.newCDPSession(p); let n = 0; const bak = async ad => {
    n++; await cek(ad); (await p.evaluate(YAZI)).forEach(m => { if (!yazi.has(m)) yazi.set(m, ad); });
    await cdp.send('DOM.enable'); await cdp.send('CSS.enable'); const { root } = await cdp.send('DOM.getDocument', { depth: 0 }), { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'body *:not(script)' });
    for (const i of nodeIds) { const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId: i }); for (const f of fonts) if (f.familyName !== 'Akkoy Piksel') { const { outerHTML } = await cdp.send('DOM.getOuterHTML', { nodeId: i }), m = 'tarayıcı ' + f.familyName + ' ile çizdi: ' + outerHTML.slice(0, 90); if (!yazi.has(m)) yazi.set(m, ad); } } await cdp.send('CSS.disable'); await cdp.send('DOM.disable');
  };
  return { bak, sayi: () => n, yaziHata: () => [...yazi].map(([m, ad]) => ad + ': ' + m), p, ctx, hata, ac, kadar, cek, git, yap, bos, son: async () => { await b.close(); srv.close(); } };
};
