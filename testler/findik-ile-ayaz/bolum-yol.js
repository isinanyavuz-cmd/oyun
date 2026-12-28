/* Yolculuk bölümlerini (8 ve sonrası) oynayan oyuncu. Bölüm dosyası yalnız yerleri ve her oyunun hamlesini verir:
   oyun[i] = { hamle: 'T, q => [x, z, düğme] | null' } düğmeye basılan oyun, ya da { her: 'T, q, git => …' } yürüyerek oynanan oyun. git(x, z) yürüme hızını aşmaz. */
const assert = require('assert');
module.exports = (no, k, T) => {
  const S = `g.S.yil.${k}.`, HAMLE = f => `{const o=g.oda&&g.oda.oyun;if(!g.kilitli()&&!K.ui.konusuyor&&o&&!o.d){const w=window.HM=window.HM||{n:0};if(w.n>0){w.n--;if(!w.n&&w.h){const y=g.test.yakin(),a=y&&(typeof y.ad==='function'?y.ad():y.ad);if(!a||!a.includes(w.h[2])){if(++w.kez>40)throw Error('düğme yok: '+w.h+' yerine '+a);w.n=0}else{w.kez=0;window.SON=w.h;Promise.resolve(y.yap()).catch(g.hata)}w.h=null}}else{const h=(${f})(g.oda._t,o);if(h){w.h=h;w.n=3;w.kez=w.kez||0;g.isinla(h[0],h[1])}}}}`,
    HER = f => `{const o=g.oda&&g.oda.oyun;if(!g.kilitli()&&!K.ui.konusuyor&&o&&!o.d){const git=(x,z,v)=>{const a=x-g.p.x,b=z-g.p.z,l=Math.hypot(a,b),h=Math.min(l,(v||3.4)*.033);if(l>.01){g.p.x+=a/l*h;g.p.z+=b/l*h}};(${f})(g.oda._t,o,git)}}`;
  const oyna = async function (o, { cek }) {
    const { p, kadar, git, yap, bos, D, isVer, haberAl } = o, resim = async a => { if (cek) await o.cek(no + '-' + a); }; await p.evaluate(() => { window.HM = null; });
    if (cek) { await resim('giris'); await o.varilir(await p.evaluate(ek => [...(ek ? eval(ek) : []), ...g.oda._t.oyun.map(q => [q.ad, ...q.o.yer]), ['rehber', g.oda._t.k.reh.position.x, g.oda._t.k.reh.position.z + 1.2], ['tahta', g.oda._t.k.tahta.x, g.oda._t.k.tahta.z], ['kulübe', g.oda.evKapi.x, g.oda.evKapi.z]], T.ekYer || '')); const e = await p.evaluate(f => (new Function('Y', 'return ' + f))(K.yil), T.denetim || 'true'); assert.strictEqual(e, true, 'bulmaca denetimi'); }
    for (let tur = 0; tur < 60; tur++) {
      const d = await D(k); if (d.son || !await p.evaluate(() => !!g.oda)) return; if (await haberAl()) continue; const say = d.is.filter(x => x >= 3).length, reh = await p.evaluate(() => { const m = g.oda._t.k.reh.position; return [m.x, m.z + 1.1]; });
      if (!d.basla) { await git(...reh); await yap('konuş'); await bos(); continue; }
      const j = d.dost.findIndex(x => !x); if (j >= 0 && say >= j) { const t = await p.evaluate(() => g.oda._t.k.tahta); await isVer(t.x, t.z, T.tahta, T.kim[j]); continue; }
      const i = (T.sira || [0, 1, 2, 3]).find(i => d.is[i] < 3);
      if (i !== undefined) {
        const y = await p.evaluate(i => g.oda._t.oyun[i].o.yer, i), q = T.oyun[i]; await git(...y); await kadar(`(()=>{const y=g.test.yakin();if(!y||g.kilitli())return false;K.ui.kapandi=-9999;g.test.eylem();return true})()`, 300); await kadar('g.oda.oyun&&!g.kilitli()');
        for (let b = d.is[i]; b < 3; b++) { await kadar(`${S}is[${i}]>${b}||(g.oda.oyun&&g.oda.oyun.b===${b}&&!g.oda.oyun.d&&!g.kilitli())`); if (cek && q.once && b === 0) await q.once(o); const f = q.hamle ? HAMLE(q.hamle) : HER(q.her); if (cek) { let n = 0; await kadar(`(window.KR=(window.KR||0)+1)>${q.bekle || 90}||${S}is[${i}]>${b}`, 2000, f); await p.evaluate(() => { window.KR = 0; }); await resim(['a', 'b', 'c', 'd'][i] + b); } await kadar(`${S}is[${i}]>=${b + 1}`, 9000, f); }
        await p.evaluate(() => { for (const c in g.test.tus) delete g.test.tus[c]; }); await bos(6000); continue;
      }
      await git(...reh); await yap('haber'); if (cek) { await kadar('!document.getElementById("kart").hidden', 2500); await p.evaluate(() => ADIM(30)); await resim('son'); } await kadar('!g.oda', 6000); await kadar(S + 'son===1'); await bos(6000); return;
    }
    throw Error('bölüm bitmedi');
  };
  const ek = async function (o) { // toplananlar, kılık, keşifler, kulübenin içi
    const { p, kadar, bos } = o; await p.evaluate(k => { K.yil.gir(k, true); }, k); await kadar(`g.odaAd==="${k}"&&!g.kilitli()`); await bos(); await o.toplananlar(k); assert.strictEqual(await p.evaluate(() => g.S.b2.kilik), no + 3, 'kılık açılmadı'); await o.cek(no + '-kilik'); await o.kesifler(k); await o.cek(no + '-kesif');
    const [x, z] = await p.evaluate(() => [g.oda.evKapi.x, g.oda.evKapi.z]); await o.git(x, z); await p.evaluate(() => ADIM(50)); await o.cek(no + '-ev'); await kadar(`(()=>{const y=g.test.yakin();if(!y||g.kilitli())return false;K.ui.kapandi=-9999;g.test.eylem();return true})()`, 300); await kadar(`g.odaAd==="${k}ici"&&!g.kilitli()`); await o.cek(no + '-ev-ici'); await p.evaluate(() => { g.test.cik(); }); await kadar(`g.odaAd==="${k}"`); await bos(); await p.evaluate(() => { K.yil.don(); }); await kadar('!g.oda'); await bos();
  };
  return { oyna, ek };
};
