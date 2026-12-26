/* İlk Kar: kayda bakıp sıradaki işi kurallarına uyarak yapan oyuncu */
exports.oyna = async function (o, { cek }) {
  const { p, kadar, git, yap, bos, D, isVer, haberAl } = o, k = 'ilkkar', S = 'g.S.yil.ilkkar.', resim = async a => { if (cek) await o.cek('7-' + a); };
  if (cek) { await resim('giris'); await o.varilir([['sis', -32, 3], ['heykel', 31, -1.4], ['ağaç', 3.2, -1.6], ['direk', 0, 8.6], ['çadır', -17, 22.6]]); await coz(p); }
  for (let tur = 0; tur < 60; tur++) {
    const d = await D(k); if (d.son || !await p.evaluate(() => !!g.oda)) return; if (await haberAl()) continue; const say = d.is.filter(x => x >= 3).length;
    if (!d.basla) { await git(3.4, 22.6); await yap('Safran'); await bos(); continue; }
    const j = d.dost.findIndex(x => !x); if (j >= 0 && say >= j) { await isVer(6.4, 25.2, 'defterine', ['Somun', 'Paytak', 'Kandil'][j]); continue; }
    if (d.is[0] < 3) {
      await git(-32, 3); await yap('Fenerlere'); await kadar('g.oda.oyun&&!g.kilitli()'); for (let b = d.is[0]; b < 3; b++) {
        await kadar(`g.oda.oyun&&g.oda.oyun.b===${b}&&!g.kilitli()&&!K.ui.konusuyor`); const c = await p.evaluate(b => K.yil.SIS.coz(K.yil.SIS.asama[b])[0], b);
        if (cek && b === 0) { await git(-30.4, 1.4); await yap('Zili'); await fener(o, 0); await git(-30.4, 1.4); await yap('Zili'); await kadar('g.oda._t.sis.yol'); await kadar('!g.oda._t.sis.yol&&!g.kilitli()'); await fener(o, 0); } // yanlış yol: konuk başa döner
        for (const i of c) await fener(o, i); await p.evaluate(() => ADIM(50)); await resim('sis' + b); await git(-30.4, 1.4); await yap('Zili'); await kadar('g.oda._t.sis.yol'); await p.evaluate(() => ADIM(70)); if (b === 2) await resim('sis-yolda'); await kadar(`${S}is[0]>=${b + 1}`); }
      await bos(); continue;
    }
    if (d.is[1] < 3) {
      await git(31, -1.4); await yap('Kar bloklarına'); await kadar('g.oda.oyun&&!g.kilitli()'); for (let b = d.is[1]; b < 3; b++) { await kadar(`g.oda.oyun&&g.oda.oyun.b===${b}&&!g.kilitli()&&!g.oda.oyun.d`); const h = await p.evaluate(b => K.yil.HEYKEL.coz(K.yil.HEYKEL.asama[b]), b); let n = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < h[i]; j++) { const [x, z] = await p.evaluate(i => [g.oda._t.tas[i].x, g.oda._t.tas[i].z], i); await git(x, z); if (n === 3) { await p.evaluate(() => ADIM(60)); await resim('heykel' + b); } await yap('Blok koy'); await p.evaluate(() => ADIM(4)); n++; } await kadar(`${S}is[1]>=${b + 1}`); }
      await kadar('K.ui.konusuyor', 900); await resim('yak'); await bos(); continue;
    }
    if (d.is[2] < 3) {
      await git(3.2, -1.6); await yap('Süs'); await kadar('g.oda.oyun&&!g.kilitli()'); for (let b = d.is[2]; b < 3; b++) { await kadar(`g.oda.oyun&&g.oda.oyun.b===${b}&&!g.kilitli()&&!g.oda.oyun.d`); if (b === 0) { await git(0, -.6); await yap('İpuçlarını'); await bos(); }
        const c = await p.evaluate(b => K.yil.AGAC.coz(K.yil.AGAC.asama[b])[0], b); for (let i = 0; i < 6; i++) { const [a, z] = await p.evaluate(([i, y]) => { const s = g.oda._t.sus; return [s.p[i], y]; }, [i, c[i]]); if (a === z) continue; for (const [n, ad] of [[a, 'Süsü seç'], [z, 'Yerlerini']]) { const [x, zz] = await p.evaluate(i => [g.oda._t.levha[i].x, g.oda._t.levha[i].z], n); await git(x, zz); if (i === 1 && ad === 'Yerlerini') { await p.evaluate(() => ADIM(60)); await resim('agac' + b); } await yap(ad); } await p.evaluate(() => ADIM(6)); }
        await kadar(`${S}is[2]>=${b + 1}`); }
      await kadar('K.ui.konusuyor', 900); await resim('agac-son'); await bos(); continue;
    }
    if (d.is[3] < 3) { await git(0, 8.6); await yap('Işıkları'); await kadar('g.oda.oyun&&!g.kilitli()'); await kadar('g.oda._t.isik.dol>.4', 6000, ISIK); await resim('isik'); await kadar(S + 'is[3]===3', 6000, ISIK); await bos(); continue; }
    if (cek) { await git(0, 13); await p.evaluate(() => ADIM(160)); await resim('pazar'); }
    await git(3.4, 22.6); await yap('haber ver'); if (cek) { await kadar('document.querySelector("#kart")&&!document.getElementById("kart").hidden||g.oda.kar>1', 900); await kadar('g.oda.kar>1'); await p.evaluate(() => ADIM(100)); await resim('ilk-kar'); await kadar('!g.oda||(g.oda._t&&g.kam.h.z<-24)', 3000); await p.evaluate(() => ADIM(60)); await resim('kapi'); } await kadar('!g.oda', 6000); await kadar(S + 'son===1'); await bos(6000); return;
  }
  throw Error('bölüm bitmedi');
};
const fener = async (o, i) => { const [x, z] = await o.p.evaluate(i => [g.oda._t.dr[i].x, g.oda._t.dr[i].z], i); await o.git(x + .7, z + .3); await o.yap('Feneri'); await o.p.evaluate(() => ADIM(3)); };
/* yürüme hızını aşmadan (3,7 m/sn) önce ok yönüne, yoksa sönük fenere gider */
const ISIK = 'if(!g.kilitli()&&g.oda&&g.oda.oyun){const T=g.oda._t,L=T.L8;let h=null;const s=L.filter(l=>!l.lit).sort((a,b)=>Math.hypot(a.x-g.p.x,a.z-g.p.z)-Math.hypot(b.x-g.p.x,b.z-g.p.z));h=s[0]||(T.isik.yeni!==null?L.slice().sort((a,b)=>Math.cos(b.a-T.esY())-Math.cos(a.a-T.esY()))[0]:null);if(h){const a=h.x-g.p.x,b=h.z-g.p.z,l=Math.hypot(a,b);if(l>1.1){g.p.x+=a/l*.1;g.p.z+=b/l*.1}}}';
async function coz(p) { const r = await p.evaluate(() => { const Y = K.yil; return { sis: Y.SIS.asama.map(q => { const c = Y.SIS.coz(q); return [c.length, Math.min(...c.map(a => a.length)) === q.hak]; }), hey: Y.HEYKEL.asama.map(q => !!Y.HEYKEL.coz(q)), agac: Y.AGAC.asama.map(q => [Y.AGAC.coz(q).length, q.ip.every(i => i[1](q.bas)), new Set(q.bas).size]) }; }); if (!r.sis.every(([n, t]) => n > 0 && n < 4 && t) || !r.hey.every(Boolean) || !r.agac.every(([n, c, b]) => n === 1 && !c && b === 6)) throw Error('bulmaca denetimi: ' + JSON.stringify(r)); }
exports.ek = async function (o) { // keşifler, çıngıraklar, kılık, çadır, bölümü yeniden açma
  const { p, kadar, bos } = o; await p.evaluate(() => { K.yil.gir('ilkkar', true); }); await kadar('g.odaAd==="ilkkar"&&!g.kilitli()'); await bos(); await o.toplananlar('ilkkar'); if ((await p.evaluate(() => g.S.b2.kilik)) !== 10) throw Error('kılık açılmadı'); await o.cek('7-kilik'); await o.kesifler('ilkkar'); await o.git(33, 25.5); await p.evaluate(() => ADIM(40)); await o.cek('7-golcuk'); await o.git(13, 27.5); await p.evaluate(() => ADIM(40)); await o.cek('7-kervan'); await o.git(-17, 25); await p.evaluate(() => ADIM(40)); await o.cek('7-cadir');
  await o.git(-17, 22.6); await o.yap('Çadıra gir'); await kadar('g.odaAd==="ilkkarici"'); await bos(); await o.cek('7-cadir-ici'); await o.git(1.8, 2.2); await o.yap('terazisine'); await bos(); await p.evaluate(() => { g.test.cik(); }); await kadar('g.odaAd==="ilkkar"'); await bos(); await p.evaluate(() => { K.yil.don(); }); await kadar('!g.oda'); await bos();
};
