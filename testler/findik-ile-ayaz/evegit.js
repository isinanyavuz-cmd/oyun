/* Eve git: köyden, evden, bölüm haritasından, kulübeden; sağ tık menüsü ve mola düğmesi.  node testler/findik-ile-ayaz/evegit.js   Görüntü: GORUNTU=/klasör */
const { start } = require('./tarayici'), assert = require('assert');
(async () => {
  const o = await start(), { p, kadar, bos, cek, git, ac } = o, adim = n => p.evaluate(n => ADIM(n), n), tik = id => p.evaluate(id => document.getElementById(id).click(), id), gizli = id => p.evaluate(id => document.getElementById(id).hidden, id);
  const evde = async () => { await kadar('g.odaAd==="fin"&&!g.kilitli()', 600); await adim(3); assert(await gizli('d-ev'), 'evdeyken düğme gizli'); assert(await p.evaluate(() => !!g.test.isler().find(y => y.ad === 'Uyu'))); }, cik = async () => { await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda&&!g.kilitli()', 600); await adim(3); };
  try {
    await p.evaluate(() => { const h = { komur: 1, havuc: 1, sapka: 1, atki: 1, kor: 1 }; Object.assign(g.S, { fener: 1, tanis: 1, bas: 1, son: 1, parca: h, verilen: h, yer: [2, 14] }); K.yil.atla(g.S, 3); g.S.yil.takvim = 1; g.mod = 'x'; localStorage.setItem('findik-ile-ayaz-1', JSON.stringify(g.S)); }); await ac(); await tik('b-devam'); await kadar('g.mod==="oyun"'); await bos();
    // uzaktan, sağ tıkla
    await git(-60, -20); assert(!await gizli('d-ev')); await p.mouse.move(500, 300); await p.mouse.down({ button: 'right' }); await p.mouse.move(580, 300); await p.mouse.up({ button: 'right' }); assert(await gizli('menu'), 'sürükleyince menü açılmamalı');
    await p.mouse.click(500, 300, { button: 'right' }); assert(!await gizli('menu')); await cek('eve-1-menu');
    // Windows'ta tarayıcının menü olayı tuş bırakılınca, yani oyunun menüsü açıldıktan sonra gelir ve onun üstüne düşer
    const engel = sec => p.evaluate(s => { const e = s ? document.querySelector(s) : document.elementFromPoint(502, 302), o = new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 }); e.dispatchEvent(o); return [(e.closest('[id]') || {}).id, o.defaultPrevented]; }, sec); const ust = await engel(); assert(['menu', 'n-ev', 'n-mola'].includes(ust[0]), 'imlecin altında oyunun menüsü olmalı: ' + ust[0]); assert(ust[1], 'tarayıcının menüsü de açılıyor'); for (const s of ['#sahne', '#d-ev', '#mola', 'body']) assert((await engel(s))[1], s + ' üstünde tarayıcı menüsü açılmamalı'); assert(!(await engel('#ad'))[1], 'isim kutusunda yapıştırma menüsü kalmalı');
     await p.mouse.click(300, 420); assert(await gizli('menu'), 'başka yere basınca kapanmalı'); await p.mouse.click(990, 630, { button: 'right' }); assert(await p.evaluate(() => { const r = document.getElementById('menu').getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight; })); await tik('n-ev'); await evde(); await cik(); console.log('  sağ tık menüsünden eve gitti');
    // başka evden düğmeyle
    await p.evaluate(() => { g.test.gir('saat'); }); await kadar('g.odaAd==="saat"&&!K.ui.gecis', 600); await bos(); await tik('d-ev'); await evde(); await cik();
    // bölüm haritasından ve kulübesinden, moladan; bölüm kaldığı gibi durur
    await p.evaluate(() => { K.yil.gir('posta'); }); await kadar('g.odaAd==="posta"&&!g.kilitli()', 6000); await p.evaluate(() => { g.S.yil.posta.is[0] = 1; }); await tik('d-dur'); assert(!await gizli('m-ev')); await tik('m-ev'); await evde(); assert.deepStrictEqual(await p.evaluate(() => [g.S.yil.nerde, g.S.yil.posta.is[0], g.S.yil.posta.basla]), ['', 1, 1]); await cik(); assert(await p.evaluate(() => K.uyku && g.sahne === K.dunya.scene));
    await p.evaluate(() => { K.yil.gir('posta'); }); await kadar('g.odaAd==="posta"&&!g.kilitli()', 6000); await bos(); await p.evaluate(() => { const h = g.oda.evKapi; g.isinla(h.x, h.z); const y = g.oda.isler.filter(i => (!i.kosul || i.kosul()) && Math.hypot(i.x - h.x, i.z - h.z) < i.r)[0]; Promise.resolve(y.yap()).catch(g.hata); }); await kadar('g.oda&&g.oda._kulube&&!g.kilitli()', 9000); await tik('d-ev'); await evde(); await cik(); console.log('  evden ve bölüm haritasından eve gitti');
    // yarışta ışınlanmaz
    await p.evaluate(() => { g.surucu = () => {}; }); await tik('d-ev'); await adim(40); assert(await p.evaluate(() => !g.oda)); await p.evaluate(() => { g.surucu = null; }); console.log('  yarış yarıda kesilmedi');
    assert.deepStrictEqual(o.hata, []); console.log('evegit: tamam');
  } catch (e) { console.log('evegit: HATA', e.stack, o.hata.slice(0, 3).join('\n')); process.exitCode = 1; } finally { await o.son(); }
})();
