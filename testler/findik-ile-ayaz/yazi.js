/* Bütün ekranları açar ve her yazının piksel yazı tipiyle, bulanmadan ve taşmadan çizildiğine bakar.
   GORUNTU=/klasör node testler/findik-ile-ayaz/yazi.js [tel kucuk yatay dizustu masa] */
const { start } = require('./tarayici'), assert = require('assert');
const EKRAN = {
  tel: { viewport: { width: 390, height: 760 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  kucuk: { viewport: { width: 340, height: 620 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
  yatay: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2.625, hasTouch: true, isMobile: true },
  dizustu: { viewport: { width: 1366, height: 640 }, deviceScaleFactor: 1.25 },
  masa: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }
};

async function gez(ad) {
  const o = await start({ ...EKRAN[ad], deneme: false }), { p, kadar, bos, git, yap } = o, bak = a => o.bak(ad + '-' + a), tik = id => p.evaluate(i => document.getElementById(i).click(), id), adim = n => p.evaluate(n => ADIM(n), n);
  const ekran = async (a, f) => { await p.evaluate(f); await adim(2); await bak(a); };
  try {
    await bak('01-acilis'); await p.fill('#ad', 'Çınar Ğüşiöİ'); await bak('02-ad');
    await tik('b-kod'); await p.fill('#kod-gir', 'abcde-fghij'); await tik('kod-yukle'); await bak('03-kod-bos'); await tik('kod-kapat');
    // ilk gece: geçiş yazısı, bildirim, tuş ipucu, konuşma
    await tik('b-basla'); await kadar('K.ui.konusuyor && g.mod==="oyun"'); await adim(40); await bak('05-konusma'); await bos(); await git(3.6, 1.6); await adim(4); await bak('06-tus'); await yap('Feneri al'); await kadar('g.S.fener===1'); await bos();
    await p.evaluate(() => { g.test.cik(); }); await kadar('!g.oda'); await bos(); await git(1.6, 9.3); await adim(4); await bak('07-koy');
    await p.evaluate(() => { Object.assign(g.S, { tanis: 1, bas: 1 }); g.S.parca.havuc = 1; g.test.durumUygula(); g.test.hud(); }); await adim(4); await bak('08-parcalar');
    await p.evaluate(() => { g.test.zumla(99); }); await adim(90); await bak('09-harita'); await p.evaluate(() => { g.test.zumla(1); }); await adim(90); await tik('d-dur'); await bak('10-mola'); await tik('m-bas'); await tik('m-kod'); await bak('11-kod'); await tik('kod-kopya'); await adim(2); await bak('12-kopya'); await tik('kod-kapat'); await tik('m-devam');
    await ekran('04-gecis', () => { const k = document.getElementById('kart'); k.textContent = 'Fındık yere eğildi, eline biraz kar aldı ve yeni bir kardan adam yapmaya başladı.'; k.hidden = false; k.style.transition = 'none'; k.classList.add('gor'); document.body.classList.add('film'); }); await p.evaluate(() => { document.getElementById('kart').hidden = true; document.body.classList.remove('film'); });
    await ekran('13-vurus', () => { K.ui.vur('Gündoğusu geldi!'); const e = document.getElementById('vurus'); e.style.animation = 'none'; e.style.opacity = 1; }); await p.evaluate(() => { const e = document.getElementById('vurus'); e.removeAttribute('style'); e.classList.remove('gor'); });
    await ekran('14-son', () => { document.getElementById('son-fener').textContent = '12/12'; document.getElementById('son-sure').textContent = '128 dakika'; document.getElementById('bitis').hidden = false; K.ui.sprite(document.getElementById('b-ayaz'), 'ayaz', 4); }); await p.evaluate(() => { document.getElementById('bitis').hidden = true; });
    await p.evaluate(() => { document.body.classList.add('film'); window.YZ = K.ui.yazi(['MUTLU YILLAR', 'ÇINAR ĞÜŞİÖ']); }); await adim(260); await bak('15-kar-yazi'); await p.evaluate(async () => { YZ.bitir(); await ADIM(3); document.body.classList.remove('film'); });
    // sonraki bölümler
    await p.evaluate(() => { K.yil.atla(g.S, 8); Object.assign(g.S.b2, { gece: 0, rekor: 48.3, isilti: [...Array(37).keys()] }); g.S.son = 1; g.kaydet(); }); await o.ac(); await bak('16-devam'); await tik('b-basla'); await bak('17-emin'); await tik('b-devam'); await kadar('g.mod==="oyun"'); await bos(); await adim(4); await bak('18-koy2');
    await tik('d-dur'); await bak('19-mola2'); await p.evaluate(() => { const e = document.querySelector('#mola .pano'); e.scrollTop = e.scrollHeight; }); await bak('20-mola3'); await p.evaluate(() => document.querySelector('#bolumler button:not(:disabled)').click()); await bak('21-mola4'); await tik('m-devam');
    await ekran('22-son2', () => { for (const [i, t] of [['b2-isilti', '40/40'], ['b2-kesif', '15/15'], ['b2-sure', '312 dakika']]) document.getElementById(i).textContent = t; document.getElementById('bitis2').hidden = false; }); await p.evaluate(() => { document.getElementById('bitis2').hidden = true; });
    await p.evaluate(() => { g.S.yil.yayla.son = g.S.yil.ilkkar.son = 0; K.yil.gir('yayla'); }); await kadar('g.odaAd==="yayla"'); await bos(); await adim(4); await bak('23-bolum'); await p.evaluate(() => { K.yil.sec('Bu işi hangi dosta vermek istersin?', ['Kral Topaç: ipleri düğümlesin', 'Paytak Anne: çörekleri pişirsin', 'Kıvılcım: yelkenleri taşısın']); }); await adim(2); await bak('24-secim');
    await p.evaluate(() => document.querySelector('#secim .ikinci').click()); await tik('d-dur'); await bak('25-mola-bolum'); await tik('m-devam');
    assert.deepStrictEqual(o.hata.slice(0, 3), [], 'konsol hatası'); assert.deepStrictEqual(o.yaziHata(), [], 'yazı hatası'); console.log(ad + ': ' + o.sayi() + ' ekran tamam');
  } catch (e) { console.log(ad + ': HATA', e.message); process.exitCode = 1; await o.cek('hata-yazi-' + ad).catch(() => {}); } finally { await o.son(); }
}
(async () => { const sec = process.argv.slice(2).filter(a => EKRAN[a]); for (const ad of sec.length ? sec : Object.keys(EKRAN)) await gez(ad); })();
