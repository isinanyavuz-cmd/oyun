/* Ayaz'ın uykusu: gündüz kestirme, gece ninni, uyandırma, sabah.  node testler/findik-ile-ayaz/uyku.js [mob]   Görüntü: GORUNTU=/klasör */
const { start } = require('./tarayici'), assert = require('assert');
const TEL = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
(async () => {
  const o = await start(process.argv.includes('mob') ? TEL : {}), { p, kadar, bos, cek, git, yap, ac } = o;
  const hal = () => p.evaluate(() => K.uyku.test.hal()), adim = n => p.evaluate(n => ADIM(n), n), yan = async (dx = 1.4, dz = .3) => { const [x, z] = await p.evaluate(() => [K.dunya.ayaz.position.x, K.dunya.ayaz.position.z]); await git(x + dx, z + dz); };
  const parca = v => p.evaluate(() => { const P = K.dunya.ayaz.userData.parts; return [P.komur.visible, P.sapka.visible, P.dugme.visible]; }), ad = () => p.evaluate(() => { const y = g.test.yakin(); return y && (typeof y.ad === 'function' ? y.ad() : y.ad); });
  const yukle = async f => { await p.evaluate(f => { (0, eval)('(' + f + ')')(); g.mod = 'x'; localStorage.setItem('findik-ile-ayaz-1', JSON.stringify(g.S)); }, f.toString()); await ac(); await p.evaluate(() => document.getElementById('b-devam').click()); await kadar('g.mod==="oyun"'); await bos(); };
  try {
    // ilk gece: başı ve gözleri varken uzakta kestirir, yaklaşınca uyanır, parça getirilince uyumaz
    await yukle(() => { Object.assign(g.S, { fener: 1, tanis: 1, bas: 1, parca: { komur: 1 }, verilen: { komur: 1 } }); });
    await yan(14, 6); await kadar('K.uyku.test.hal()==="kestir"', 300); assert.deepStrictEqual(await parca(), [false, false, true]); await yan(2, 2); await p.evaluate(async () => { g.p.hedef = [g.p.x + 2, g.p.z]; await ADIM(12); g.p.hedef = null; }); assert.strictEqual(await hal(), '');
    await p.evaluate(() => { g.S.parca.havuc = 1; }); await yan(14, 6); await adim(600); assert.strictEqual(await hal(), ''); console.log('  ilk gece: uzakta kestirdi, parça beklerken uyumadı');
    // Ayaz peşten gelirken, gündüz
    await yukle(() => { const h = { komur: 1, havuc: 1, sapka: 1, atki: 1, kor: 1 }; Object.assign(g.S, { son: 1, parca: h, verilen: h }); Object.assign(g.S.b2, { basla: 2, tane: { orman: 2, tepe: 2, deniz: 2, kale: 2 }, ani: 4, kalp: 2, son: 1, gece: 0, tilki: 5, yavru: [0, 1, 2, 3, 4, 5], kizak: 1 }); });
    await adim(90); await yan(1.5, .4); assert.strictEqual(await ad(), 'Ayaz’la konuş'); await kadar('K.uyku.test.hal()==="kestir"', 700); await adim(60); await cek('uyku-1-kestir');
    await p.evaluate(async () => { g.p.hedef = [g.p.x + 7, g.p.z + 2]; await ADIM(150); g.p.hedef = null; }); assert.strictEqual(await hal(), ''); assert(await p.evaluate(() => Math.hypot(g.p.x - K.dunya.ayaz.position.x, g.p.z - K.dunya.ayaz.position.z) < 4), 'uyanınca peşinden gelmeli'); console.log('  gündüz: kestirdi, yürüyünce uyanıp geldi');
    // gece: ninni
    await p.evaluate(() => { K.bolum2.geceDegis(); }); await kadar('g.S.b2.gece===1&&!g.kilitli()'); await yan(); await yap('Ayaz’ı uyut'); await kadar('K.uyku.test.hal()==="uyku"'); await bos(); assert.deepStrictEqual(await parca(), [false, false, true]); await adim(80); await yan(2.4, 1.6); await adim(120); await cek('uyku-2-gece');
    const yer = () => p.evaluate(() => [K.dunya.ayaz.position.x, K.dunya.ayaz.position.z]), y0 = await yer(); await p.evaluate(() => g.kaydet()); await yan(20, 8); await adim(200); assert.deepStrictEqual(await yer(), y0, 'uyurken yerinden kalkmamalı'); assert.strictEqual(await hal(), 'uyku');
    await yan(1.5, .8); await yap('Ayaz’ı uyandır'); await bos(); assert.strictEqual(await hal(), ''); assert.deepStrictEqual(await parca(), [true, true, true]); await adim(600); assert.strictEqual(await hal(), ''); await kadar('K.uyku.test.hal()==="uyku"', 1500); console.log('  gece: ninniyle uyudu, uyandı, kendiliğinden yine uyudu');
    await p.evaluate(() => { K.bolum2.geceDegis(); }); await kadar('g.S.b2.gece===0&&!g.kilitli()'); await adim(4); assert.strictEqual(await hal(), ''); assert.deepStrictEqual(await parca(), [true, true, true]); assert(await p.evaluate(() => K.dunya.ayazEngel.kapali)); console.log('  sabah uyandı');
    // yeni bölümler başladıktan sonra gece açılan kayıt: takvimin yanında uyur, takvime ulaşılır; baştan başlayınca uyanık
    await yukle(() => { g.S.b2.gece = 1; g.S.yil.posta.basla = g.S.yil.posta.son = 1; g.S.yil.takvim = 1; g.S.yer = null; }); await kadar('K.uyku.test.hal()==="uyku"', 400); await cek('uyku-3-takvim');
    await p.evaluate(() => { document.getElementById('d-dur').click(); const m = document.getElementById('m-bas'); m.click(); m.click(); }); await adim(60); assert.strictEqual(await hal(), ''); assert(await p.evaluate(() => g.mod !== 'baslik' && !K.dunya.ayaz.userData.parts.sapka.visible)); console.log('  gece açılan kayıtta uyudu, baştan başlayınca uyku kalmadı');
    // Fındık'ın yatağı: ilk gecede kestirir, yeni yıldan sonra gece yatınca sabah kalkar
    const yatak = async (ad, kapat) => {
      await p.evaluate(() => { g.test.gir('fin'); }); await kadar('g.odaAd==="fin"'); await bos(); for (const [x, z] of [[2.2, 1.2], [2.2, 2.2], [1.2, 3.1]]) { await git(x, z); assert.strictEqual(await ad_(), 'Uyu', 'yatağın her yanında çıkmalı'); }
      await p.evaluate(() => { K.hizli = 0; K.ui.kapandi = -9999; g.test.eylem(); }); await adim(75); assert.deepStrictEqual(await p.evaluate(() => [g.poz, g.kilitli(), g.adam().rotation.x < -1]), ['yat', true, true]); await cek(ad); await p.evaluate(() => { K.hizli = 1; }); const sec = async n => { await kadar('!document.getElementById("secim").hidden', 600); assert.deepStrictEqual(await p.evaluate(() => [...document.querySelectorAll('#secim button')].map(b => b.textContent)), ['Ekranı kapat', 'Vazgeç']); await p.evaluate(n => document.querySelectorAll('#secim button')[n].click(), n); };
      if (kapat) { // karanlık ekran: kayıt sabahı gösterir, Esc açmaz, Uyandır geri getirir
        await kadar('!document.getElementById("secim").hidden', 600); await cek('uyku-6-menu'); await p.evaluate(() => { window.kapandi = 0; window.close = () => { kapandi++; }; }); await sec(0); await adim(3); assert.deepStrictEqual(await p.evaluate(() => [document.getElementById('kapali').hidden, g.durakta(), JSON.parse(localStorage.getItem('findik-ile-ayaz-1')).b2.gece]), [false, true, 0]);
        await p.keyboard.press('Escape'); await p.waitForTimeout(2200); assert.deepStrictEqual(await p.evaluate(() => [document.getElementById('kapali').hidden, document.getElementById('mola').hidden, kapandi]), [false, true, 1]); await cek('uyku-7-kapali'); await p.evaluate(() => document.getElementById('k-uyan').click());
      } else await sec(1);
      await kadar('!g.poz', 400); await bos(); await adim(5);
      assert.deepStrictEqual(await p.evaluate(() => [g.adam().rotation.x, g.S.b2.gece, g.oda.karanlik, JSON.parse(localStorage.getItem('findik-ile-ayaz-1')).b2.gece]), [0, 0, 0, 0]);
      await p.evaluate(async () => { g.p.hedef = [3.4, 3.6]; await ADIM(40); g.p.hedef = null; }); assert(await p.evaluate(() => g.p.x > 2.4), 'uyanınca yürüyebilmeli'); await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos();
    }, ad_ = ad;
    await yukle(() => { Object.assign(g.S, { fener: 1, tanis: 1, bas: 1, son: 0, parca: {}, verilen: {} }); }); await yatak('uyku-4-ilkgece');
    await yukle(() => { const h = { komur: 1, havuc: 1, sapka: 1, atki: 1, kor: 1 }; Object.assign(g.S, { son: 1, parca: h, verilen: h }); Object.assign(g.S.b2, { basla: 2, tane: { orman: 2, tepe: 2, deniz: 2, kale: 2 }, ani: 4, kalp: 2, son: 1, gece: 1 }); }); await yatak('uyku-5-yatak', true); assert(await p.evaluate(() => K.bolum2.test.gece() === 0), 'dışarıda sabah olmalı'); console.log('  Fındık yatağında uyudu, sabah kalktı');
    assert.deepStrictEqual(o.hata, []); console.log('uyku: tamam');
  } catch (e) { console.log('uyku: HATA', e.stack, o.hata.slice(0, 3).join('\n')); process.exitCode = 1; } finally { await o.son(); }
})();
