/* Yarım kalan ev işi: her aşamada işin ortasında evden çıkıp girer, sonra sayfayı kapatıp açar; aynı soru aynı hâliyle sürmeli,
   "Görevi hatırlat" her aşamada görevi yeniden söylemeli.   node testler/findik-ile-ayaz/evler.js [saat firin bos kedi buz posta deniz bulut yayla ilkkar col kristal cicek yildiz sarki bostan mercan panayir kitap kozalak] [mob] */
const { start } = require('./tarayici'), assert = require('assert'), KCOZ = require('./kulube-coz');
const TEL = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, EV = { saat: 'sapka', firin: 'havuc', bos: 'komur', kedi: 'atki', buz: 'kor' }, KUL = ['posta', 'deniz', 'bulut', 'yayla', 'ilkkar', 'col', 'kristal', 'cicek', 'yildiz', 'sarki', 'bostan', 'mercan', 'panayir', 'kitap', 'kozalak', 'tren', 'oyuncak', 'dino', 'uzay', 'korsan', 'kokalti', 'boya', 'kunduz', 'sovalye', 'zaman', 'bulutada', 'kagit', 'mucit', 'kurabiye', 'kuzey', 'hali', 'mantar', 'ruya', 'film', 'piramit', 'ters', 'pazar', 'canavar', 'masal', 'muze', 'kure', 'gazete', 'balon'];

/* Köy evlerini kuralına göre yapan oyuncu: her karede çağrılır, uygun anda tek hamle yapar */
const ECOZ = `(function(){ const r=g.oda,u=r&&r._test; if(!u||g.kilitli()||K.ui.konusuyor)return; const ad=i=>typeof i.ad==='function'?i.ad():i.ad, bas=(x,z,a)=>{g.isinla(x,z);const y=r.isler.filter(i=>(!i.kosul||i.kosul())&&Math.hypot(i.x-x,i.z-z)<i.r).find(i=>ad(i).includes(a));if(!y)throw Error('iş yok: '+a);window.HAMLE++;Promise.resolve(y.yap()).catch(g.hata)};
  if(u.agir&&u.agir.soru()){const s=u.agir.soru(),e=s.cozum.find(i=>!u.agir.yerler[i].as);if(e!==undefined){const y=u.agir.yerler[e];bas(y.x,y.z,'As: '+y.n)}else bas(s.x,s.z+.35,'Saati kur');return}
  if(u.sarki&&u.sarki.soru()){if(u.sarki.caliyor())return;const s=u.sarki.soru();if(window.SS!==s){window.SS=s;window.SN=0}bas([1.35,3.4,5.45,7.5][s.sira[window.SN++]],1.3,'Saate');return}
  const sec=u.cuval||u.mumlar;if(sec&&sec.soru()){const s=sec.soru(),y=sec.yerler[s.dogru],H=r.isler.find(i=>i.gz!==undefined&&i.kucul!==undefined||/Hamuru/.test(i.ad)&&i.gz!==undefined);if(sec.elde()!==y)bas(y.x,y.z,': '+s.siklar[s.dogru].ad);else bas(H.x,H.z,ad(H));return}
  if(u.tepsi&&u.tepsi.soru()){if(u.tepsi.kac()<u.tepsi.soru().dogru)bas(5.5,4.1,'Rafa tepsi');else bas(4.5,2.4,'Tepsileri');return}
  if(u.tas&&u.tas.soru()){const q=u.tas.soru(),a=u.tas.taslar.find(a=>a.v!==q.sag[a.j][a.i-4]);if(a&&!q.dur)bas(a.x,a.z,'Taşa');return}
  if(u.izle&&u.izle.soru()){if(u.izle.izliyor())return;const i=u.izle.dogruYer(),y=r.isler.filter(y=>y.kosul&&y.kosul()&&y.ad==='Bu kalıba bak')[i];bas(y.x,y.z,'Bu kalıba');return}
  if(u.A&&u.adim()==='ayna'){const m=u.COZ[0],i=u.A.findIndex((q,i)=>q.s!==(m>>i&1));if(i>=0)bas(u.A[i].i+.5,u.A[i].j+.5,'Aynayı');return}
  if(u.kut&&r.anlat()){if(!u.kut.every((q,i)=>u.hed[i]===q.i+','+q.j)){if(window.HAMLE<1)return;u.kut.forEach((q,i)=>{[q.i,q.j]=u.hed[i].split(',').map(Number)});window.HAMLE++;u.kontrol()}return}
  if(u.YOL&&r.anlat()){const q=window.KY||(window.KY={i:0,y:u.YOL});if(q.y!==u.YOL||g.p.z>7){q.y=u.YOL;q.i=0}const h=[...u.YOL.map(([c,z])=>[c+1.5,z+1.5]),[3.5,.95]][q.i];const dx=h[0]-g.p.x,dz=h[1]-g.p.z,l=Math.hypot(dx,dz);if(l<.08){window.HAMLE++;if(q.i===u.YOL.length){const y=r.isler.find(i=>(i.kosul())&&/Atkıyı|sev/.test(ad(i)));q.i=0;Promise.resolve(y.yap()).catch(g.hata)}else q.i++}else{g.p.x+=dx/l*Math.min(l,.09);g.p.z+=dz/l*Math.min(l,.09)}} })()`;

async function ev(k, o) {
  const { p, kadar, bos, ac } = o, kul = KUL.includes(k), key = kul ? 'k_' + k : k, coz = kul ? `{const n=g.kilitli()||K.ui.konusuyor;(${KCOZ})(0);if(!n&&g.S.yarim['${key}']&&Object.values(g.oda._kulube).some(q=>q&&q.soru&&q.soru()))window.HAMLE++}` : ECOZ;
  const iste = () => p.evaluate(k => { const d = g.S.yarim[k]; return d ? JSON.parse(JSON.stringify({ a: d.a, s: d.s, h: d.h, ilk: d.ilk })) : null; }, key), sifir = () => p.evaluate(() => { window.HAMLE = 0; });
  const devam = async () => { await p.evaluate(() => document.getElementById('b-devam').click()); await kadar('g.mod==="oyun"'); await bos(); };
  const gir = async () => { if (kul) { await p.evaluate(() => { const h = g.oda.evKapi, y = (g.isinla(h.x, h.z), g.oda.isler.filter(i => (!i.kosul || i.kosul()) && Math.hypot(i.x - h.x, i.z - h.z) < i.r)[0]); Promise.resolve(y.yap()).catch(g.hata); }); await kadar('g.oda&&g.oda._kulube&&!g.kilitli()', 9000); } else { await p.evaluate(k => { g.test.gir(k); }, k); await kadar(`g.odaAd==="${k}"`); } };
  const cik = async () => { await p.evaluate(() => { g.test.cik(); }); await kadar(kul ? `g.odaAd==="${k}"` : '!g.oda', 9000); await bos(); };
  const S0 = await p.evaluate(([v, kor]) => { const s = JSON.parse(JSON.stringify(g.S)); Object.assign(s, { fener: 1, tanis: 1, bas: 1, ipucu: { isi: 1, fener: 1, soguk: 1 } }); if (kor) for (const q of ['komur', 'havuc', 'sapka', 'atki']) s.parca[q] = s.verilen[q] = 1; if (v) { s.son = 1; for (const q of ['komur', 'havuc', 'sapka', 'atki', 'kor']) s.parca[q] = s.verilen[q] = 1; K.yil.atla(s, v); } return JSON.stringify(s); }, [kul ? KUL.indexOf(k) + 3 : 0, k === 'buz']);
  await p.evaluate(s => { g.mod = 'x'; localStorage.setItem('findik-ile-ayaz-1', s); }, S0); await ac(); await devam(); if (kul) { await p.evaluate(k => { K.yil.gir(k); }, k); await kadar(`g.odaAd==="${k}"`); await bos(); }
  const hazir = bitti => kadar(`${bitti ? `!g.S.yarim['${key}']||` : ''}!g.kilitli()&&!K.ui.konusuyor&&g.oda.anlat&&!!g.oda.anlat()${k === 'kedi' ? '' : `&&(${k === 'firin' ? 'g.oda.gorev().startsWith("Üç")||' : ''}Object.values(g.oda.${kul ? '_kulube' : '_test'}).some(q=>q&&q.soru&&q.soru())||(g.oda._test&&g.oda._test.adim&&g.oda._test.adim()==="ayna"))`}`, 9000);
  const hatirlat = async () => { // düğme görünür, basınca görev yeniden söylenir ve iş bozulmaz
    await kadar('!g.oda._kulube?.sira?.caliyor()&&!g.oda._test?.sarki?.caliyor()'); assert(await p.evaluate(() => { const e = document.getElementById('d-gorev'), q = e.getBoundingClientRect(); return !e.hidden && q.width > 40 && q.height >= 44 && q.right < innerWidth; }), 'düğme görünmeli'); await p.evaluate(() => document.getElementById('d-gorev').click()); await kadar('window.SOZ=K.ui.konusuyor', 5).catch(() => { throw Error('görev söylenmedi'); }); await p.evaluate(() => { window.SN = 0; }); await bos();
  };
  const tur = async ilk => {
    let kac = 0; const gor = new Set();
    for (let i = 0; i < 12; i++) {
      await hazir(i > 0); if (i && !await iste()) break; const d = (await iste()) || { a: 0 }; if (gor.has(d.a)) break; gor.add(d.a); await hatirlat(); if (!kac && ilk) await o.cek('ev-' + k); await sifir();
      if (k === 'firin' && ilk && !d.a) await p.evaluate(async () => { // bir kütüğü gerçekten it
        const u = g.oda._test, dolu = (x, z) => x < 0 || z < 0 || x > 8 || z > 7 || 'O#'.includes(u.duzen[z][x]) || (x === 7 && z === 1) || (x === 8 && z === 7) || u.kut.some(q => q.i === x && q.j === z); for (const q of u.kut) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!window.HAMLE && !dolu(q.i + a, q.j + b) && !dolu(q.i - a, q.j - b)) { const o_ = q.i + ',' + q.j; g.isinla(q.i + .5 - a * .73, q.j + .5 - b * .73); const t = g.test.tus, z = g.kam.az, x = a * Math.cos(z) - b * Math.sin(z), y = a * Math.sin(z) + b * Math.cos(z); if (x < -.5) t.KeyA = 1; if (x > .5) t.KeyD = 1; if (y < -.5) t.KeyW = 1; if (y > .5) t.KeyS = 1; for (let i = 0; i < 40 && q.i + ',' + q.j === o_; i++) await ADIM(1); for (const e in t) delete t[e]; if (q.i + ',' + q.j !== o_) window.HAMLE++; } await ADIM(12);
      }); else if (k !== 'kedi' && !((k === 'buz' || k === 'ilkkar' || k === 'yildiz' || k === 'mercan' || k === 'uzay') && d.a === 0)) await kadar('window.HAMLE>0', 3000, coz);
      await p.evaluate(() => ADIM(12)); await kadar('!g.kilitli()'); const once = await iste(); if (!once || once.a !== d.a) { kac++; continue; } // tek hamlelik aşama
      for (const yol of ['çık-gir', 'kapat-aç']) {
        if (yol === 'çık-gir') await cik(); else { await ac(); await devam(); if (kul && await p.evaluate(() => !!(g.oda && !g.oda.acik))) await cik(); }
        await gir(); await hazir(); const s = await iste(); assert.deepStrictEqual(s, once, k + ' ' + yol + ', aşama ' + d.a); assert(await p.evaluate(() => { const u = g.oda._kulube || g.oda._test, d = g.S.yarim, q = Object.values(d)[0]; if (!q || q.h === undefined) return true; const a = u.agir && u.agir.soru() ? u.agir.yerler.map(e => +e.as) : u.tepsi && u.tepsi.soru() ? u.tepsi.kac() : u.tas && u.tas.soru() ? u.tas.taslar.map(e => e.v) : u.A ? u.A.map(e => e.s) : u.kut && !q.a ? u.kut.map(e => [e.i, e.j]) : null; return a === null || JSON.stringify(a) === JSON.stringify(q.h); }), k + ': yarım hâl ekranda da durmalı');
      }
      await sifir(); await p.evaluate(() => { window.HAMLE = 1; }); await kadar(`!g.S.yarim['${key}']||g.S.yarim['${key}'].a>${d.a}`, 9000, coz); kac++; if (!await iste()) break;
    }
    await kadar(`!g.S.yarim['${key}']`, 9000, coz); await bos(9000); return kac;
  };
  await gir(); if (k === 'saat') { await o.git(7.4, 4.6); await o.yap('Konuş'); } if (k === 'bos') { await bos(); await o.git(3, 1.6); await o.yap('Notu'); } if (kul) { await o.git(...await p.evaluate(() => [g.oda._kulube.kisi[0], g.oda._kulube.kisi[1] + 1])); await o.yap('yardım et'); }
  const n = await tur(true); assert(await p.evaluate(([k, e]) => e ? g.S.parca[e] === 1 : g.S.yil[k].ev === 1, [k, EV[k]]), 'ödül verilmeli'); await kadar('document.getElementById("d-gorev").hidden', 30).catch(() => { throw Error('iş bitince düğme kapanmalı'); });
  // parçadan sonraki tekrar işi de yarım kalınca sürer
  if (EV[k]) await p.evaluate(e => { g.S.verilen[e] = 1; }, EV[k]); await cik(); await gir(); await bos(); if (k === 'firin') await p.evaluate(() => { K.zihin.kar = L => L; }); if (k !== 'kedi') { if (kul) { await o.git(...await p.evaluate(() => [g.oda._kulube.kisi[0], g.oda._kulube.kisi[1] + 1])); await o.yap('yardım et'); } else { const [x, z, ad] = { saat: [7.4, 4.6, 'yardım et'], firin: [7.4, 2.4, 'yardım et'], bos: [3, 1.6, 'yeniden diz'], buz: [7.4, 3.8, 'Kalıpları izle'] }[k]; await o.git(x, z); await o.yap(ad); } } else { await o.git(3.5, 7.4); await o.yap('oyna'); }
  if (k === 'firin') { // elenen çuvallar dönmez
    await hazir(); const el = await p.evaluate(async () => { const c = g.oda._test.cuval; for (let i = 0; i < 60 && !c.soru(); i++) await ADIM(1); return !!c.soru(); }); assert(el, 'ilk sipariş çuval olmalı'); { const w = await p.evaluate(() => { const s = g.oda._test.cuval.soru(); return s.siklar.map((_, i) => i).filter(i => i !== s.dogru); }); for (const i of w) { await p.evaluate(i => { const u = g.oda._test.cuval, y = u.yerler[i]; g.isinla(y.x, y.z); g.oda.isler.find(q => q.x === y.x && q.z === y.z && q.kosul && q.kosul()).yap(); g.isinla(4.5, 2.4); g.oda.isler.find(q => q.ad === 'Hamuru fırına ver').yap(); }, i); await kadar('!g.kilitli()&&!K.ui.konusuyor'); } await cik(); await gir(); await hazir(); assert.deepStrictEqual(await p.evaluate(() => g.oda._test.cuval.yerler.filter(y => y.g).length), 2, 'elenen iki çuval geri gelmemeli'); }
  }
  const m = await tur(false); assert.deepStrictEqual(o.hata, []); console.log(`${k}: tamam, ${n} aşama, tekrarında ${m} aşama`);
}
/* Son hamleden hemen sonra kapanan oyun: hâl tamam ama aşama ilerlememiş */
async function sonHamle(o) {
  const { p, kadar, bos, ac } = o;
  for (const [k, kur, bitti] of [['bos', () => { const Z = K.zihin, s = Z.karTanesi(g.S); g.S.yarim.bos = { a: 1, ilk: 1, m: Z.mumlar(g.S), s, h: s.sag.flat() }; }, 'g.S.parca.komur===1'], ['firin', () => { const L = K.zihin.KUTUK[1], h = []; L.forEach((s, j) => [...s].forEach((c, i) => c === 'T' && h.push([i, j]))); g.S.yarim.firin = { a: 0, ilk: 1, L: 1, h }; }, 'g.S.yarim.firin.a===1&&!!g.S.yarim.firin.s']]) {
    await p.evaluate(f => { Object.assign(g.S, { fener: 1, tanis: 1, bas: 1, yarim: {} }); (0, eval)('(' + f + ')')(); g.mod = 'x'; localStorage.setItem('findik-ile-ayaz-1', JSON.stringify(g.S)); }, kur.toString()); await ac(); await p.evaluate(() => document.getElementById('b-devam').click()); await kadar('g.mod==="oyun"'); await bos(); await p.evaluate(k => { g.test.gir(k); }, k); await kadar(bitti, 3000); console.log(k + ': son hamlede kapanan iş tamamlandı');
  } assert.deepStrictEqual(o.hata, []);
}
(async () => {
  const sec = process.argv.slice(2).filter(a => a === 'son' || EV[a] || KUL.includes(a)), L = sec.length ? sec : [...Object.keys(EV), ...KUL, 'son'];
  const isci = async () => { for (let k; (k = L.shift());) { const o = await start(process.argv.includes('mob') ? TEL : {}); try { await (k === 'son' ? sonHamle(o) : ev(k, o)); } catch (e) { console.log(k + ': HATA', e.message.slice(0, 700), o.hata.slice(0, 3).join('\n')); process.exitCode = 1; await o.cek('hata-' + k).catch(() => {}); } finally { await o.son().catch(() => {}); } } };
  await Promise.all([isci(), isci(), isci(), isci()]); process.exit();
})();
