/* Üçüncü ve sonraki bölümleri baştan sona oynar, sonra her kaydın alındığı anda oyunu kapatıp açar ve bölümü oradan bitirir.
   node testler/findik-ile-ayaz/yil.js [3 4 5 6 7] [mob] [hizli]   hizli: yalnız baştan sona, kapatıp açmadan. Görüntü: GORUNTU=/klasör */
const { start } = require('./tarayici'), assert = require('assert'), fs = require('fs'), path = require('path');
const TEL = { viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, ANAHTAR = { 3: 'posta', 4: 'deniz', 5: 'bulut', 6: 'yayla', 7: 'ilkkar' }, KAYIT = 'findik-ile-ayaz-1-deneme';

/* Bölüm dosyalarının kullandığı yardımcılar */
function araclar(o) {
  const { p, kadar, git, yap, bos } = o, D = k => p.evaluate(k => JSON.parse(JSON.stringify(g.S.yil[k])), k);
  return Object.assign(o, {
    D, // dost işi ver: tahtanın yerine git, doğru dostu seç
    async isVer(x, z, ad, kim) { await git(x, z); await yap(ad); await kadar('!document.getElementById("secim").hidden', 900); await p.evaluate(k => { [...document.querySelectorAll('#secim button')].find(b => b.textContent.includes(k)).click(); }, kim); await bos(); await p.evaluate(() => ADIM(30)); },
    async haberAl() { if (await o.kulubeIsi()) return true; const q = await p.evaluate(() => { const d = g.oda.dostlar.find(q => q && q.hal() === 1 && q.o.biter()); if (!d) return null; const h = g.oda.hedefBul(); return [h.x, h.z + 1.1]; }); if (!q) return false; await git(q[0], q[1]); await yap('haber'); await kadar('!g.oda||!g.oda.dostlar.some(q=>q&&q.hal()===1&&q.o.biter())||!g.kilitli()'); await bos(); return true; },
    async kesifler(n) { const L = await p.evaluate(() => g.oda.kesifler.map(k => [k.x, k.z])); for (let i = 0; i < L.length; i++) { const once = (await D(n)).kesif.length; await git(L[i][0], L[i][1] + .3); await kadar(`(()=>{const y=g.test.yakin();if(!y||g.kilitli())return false;K.ui.kapandi=-9999;g.test.eylem();return true})()`, 200); await bos(); assert((await D(n)).kesif.length > once, 'keşif ' + i); } },
    async toplananlar(n) { const m = await p.evaluate(() => g.oda.toplaL.length); for (let i = 0; i < m; i++) { await p.evaluate(async i => { const [x, z] = g.oda.toplaL[i]; g.isinla(x, z); await ADIM(3); }, i); await kadar(`g.S.yil.${n}.topla.includes(${i})`, 60); } await bos(); },
    /* Yalnız kulübedeki iş kaldıysa içeri girip yapar. yanlisla: önce bir kez yanılır */
    async kulubeIsi(zorla, yanlisla) {
      if (!zorla && !await p.evaluate(() => !!(g.oda && g.oda.evKaldi && g.oda.evKaldi()))) return false; const [k, h] = await p.evaluate(() => [g.odaAd, [g.oda.evKapi.x, g.oda.evKapi.z]]);
      await git(h[0], h[1]); await kadar(`(()=>{const y=g.test.yakin();if(!y||g.kilitli())return false;K.ui.kapandi=-9999;g.test.eylem();return true})()`, 300); await kadar('g.oda&&g.oda._kulube&&!g.kilitli()'); await p.evaluate(async () => { window.YAN = 0; const [x, z] = g.oda._kulube.kisi; g.isinla(x, z + 1); await ADIM(3); }); if (o.goruntu) await o.cek(o.goruntu + '0'); await yap('yardım et');
      if (o.goruntu) for (const a of ['sec', 'tepsi', 'agir', 'izle', 'sira']) if (await p.evaluate(a => !!g.oda._kulube[a], a)) { await kadar(`g.S.yil.${k}.ev===1||(g.oda._kulube.${a}.soru()&&!g.kilitli()&&!K.ui.konusuyor)`, 9000, `const u=g.oda._kulube;if(!u.${a}.soru())(${COZ})(1)`); await p.evaluate(async a => { const u = g.oda._kulube; if (a === 'tepsi') for (let i = 0; i < 4; i++) { await g.oda.isler.find(y => y.kosul && y.kosul() && typeof y.ad === 'function' && /daha koy/.test(y.ad())).yap(); } if (a === 'agir') await g.oda.isler.find(y => typeof y.ad === 'function' && /^As/.test(y.ad())).yap(); await ADIM(25); }, a); await o.cek(o.goruntu + '-' + a); }
      await kadar(`g.S.yil.${k}.ev===1`, 9000, `(${COZ})(${yanlisla ? 1 : 0})`); await bos(); if (o.goruntu) await o.cek(o.goruntu); await p.evaluate(() => { g.test.cik(); }); await kadar(`g.odaAd==="${k}"`); await bos(); return true;
    },
    /* Yürüyerek varılabilirlik: yarım metrelik ızgarada taşır */
    async varilir(ek) { const L = await p.evaluate(([ek]) => { const r = g.oda, s = r.sinir, q = .5, n = (s.x1 - s.x0) / q + 1 | 0, m = (s.z1 - s.z0) / q + 1 | 0, u = new Uint8Array(n * m), I = (x, z) => Math.round((z - s.z0) / q) * n + Math.round((x - s.x0) / q); const bos = (x, z) => { if (r.yurunur && !r.yurunur(x, z)) return false; if (r.adalar && !r.adalar.some(a => !(a.kapali && a.kapali()) && Math.hypot(x - a.x, z - a.z) < a.r)) return false; for (const e of r.engel) { if (e.kapali) continue; const d = e.r ? Math.hypot(x - e.x, z - e.z) - e.r : Math.hypot(Math.max(e.x0 - x, 0, x - e.x1), Math.max(e.z0 - z, 0, z - e.z1)); if (d < .28) return false; } return true; };
      const b = r.baslangic(), Q = [I(b[0], b[1])]; u[Q[0]] = 1; for (const c of Q) { const x = c % n, z = c / n | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, k = Z * n + X; if (X < 0 || Z < 0 || X >= n || Z >= m || u[k] || !bos(s.x0 + X * q, s.z0 + Z * q)) continue; u[k] = 1; Q.push(k); } }
      const var_ = (x, z, c) => { for (let a = -c; a <= c; a += q) for (let b = -c; b <= c; b += q) { const X = x + a, Z = z + b; if (Math.hypot(a, b) <= c && X >= s.x0 && X <= s.x1 && Z >= s.z0 && Z <= s.z1 && u[I(X, Z)]) return true; } return false; };
      return [...r.kesifler.map(k => ['keşif ' + k.ad, k.x, k.z, 1.6]), ...(r.toplaL || []).map((k, i) => ['toplanan ' + i, k[0], k[1], 1]), ...ek.map(k => [k[0], k[1], k[2], 1.5])].filter(k => !var_(k[1], k[2], k[3])).map(k => k[0]); }, [ek || []]); assert.deepStrictEqual(L, [], 'yürüyerek varılamayan yer'); }
  });
}

/* Kulübe işlerini kuralına göre yapan oyuncu: her karede çağrılır */
const COZ = `function(yan){ const r=g.oda,u=r&&r._kulube; if(!u||g.kilitli()||K.ui.konusuyor)return; const bas=(x,z,a)=>{g.isinla(x,z);const y=r.isler.filter(i=>(!i.kosul||i.kosul())&&Math.hypot(i.x-x,i.z-z)<i.r).find(i=>(typeof i.ad==='function'?i.ad():i.ad).includes(a));if(!y)throw Error('iş yok: '+a+' '+r.isler.filter(i=>!i.kosul||i.kosul()).map(i=>(typeof i.ad==='function'?i.ad():i.ad)));Promise.resolve(y.yap()).catch(g.hata)};
  if(u.sec&&u.sec.soru()){const s=u.sec.soru(),e=u.sec.elde(),H=r.isler.find(i=>i.gz!==undefined&&i.kosul&&i.kosul());let d=s.dogru;if(yan&&!window.YAN)d=(d+1)%s.siklar.length;if(!e||u.sec.yerler.indexOf(e)!==d){const y=u.sec.yerler[d];bas(y.x,y.z,s.siklar[d].ad);return}window.YAN=1;bas(H.x,H.z,typeof H.ad==='function'?H.ad():H.ad);return}
  if(u.tepsi&&u.tepsi.soru()){const s=u.tepsi.soru(),n=u.tepsi.kac(),d=s.dogru-(yan&&!window.YAN?1:0),L=r.isler.filter(i=>i.serbest&&i.kosul&&i.kosul());if(n<d){const y=L.find(i=>/daha koy/.test(i.ad()));y.yap();return}window.YAN=1;const H=r.isler.find(i=>i.gx!==undefined&&i.kosul&&i.kosul()&&/ver$/.test(i.ad));bas(H.x,H.z,H.ad);return}
  if(u.agir&&u.agir.soru()){const s=u.agir.soru(),ek=s.cozum.find(i=>!u.agir.yerler[i].as);if(ek!==undefined&&!(yan&&!window.YAN&&u.agir.toplam()>0)){const y=u.agir.yerler[ek];bas(y.x,y.z,'As: '+y.n);return}window.YAN=1;bas(s.x,s.z+.35,'Teraziyi dene');return}
  if(u.sira&&u.sira.soru()&&!u.sira.caliyor()){const s=u.sira.soru();if(window.SS!==s){window.SS=s;window.SN=0}let i=s.sira[window.SN];if(yan&&window.YAN<2){window.YAN=2;i=(i+1)%4;window.SN=-1}window.SN++;bas(u.canlar[i][0],u.canlar[i][1]-.2,'Çana');return}
  if(u.izle&&u.izle.soru()&&!u.izle.izliyor()){let i=u.izle.dogruYer();const n=u.izle.soru().g.n;if(yan&&!window.YAN){window.YAN=1;i=(i+1)%n}g.isinla(1.8+4.2*i/(n-1),3.9);const y=r.isler.find(y=>y.kosul&&y.kosul()&&y.ad==='Bu kaba bak'&&Math.abs(y.x-g.p.x)<.05);if(y)Promise.resolve(y.yap()).catch(g.hata)} }`;

(async () => {
  const arg = process.argv.slice(2), mob = arg.includes('mob'), hizli = arg.includes('hizli'), kulube = arg.includes('kulube'), sec = arg.filter(a => ANAHTAR[a]), L = (sec.length ? sec : Object.keys(ANAHTAR)).filter(n => fs.existsSync(path.join(__dirname, 'bolum' + n + '.js')));
  for (const n of L) {
    const k = ANAHTAR[n], b = require('./bolum' + n), kare = [];
    const yeni = async () => araclar(await start({ deneme: true, ...(mob ? TEL : {}) })), izle = o => o.p.evaluate(k => { window.KARE = []; const f = g.kaydet; g.kaydet = () => { f(); const s = localStorage.getItem(k); if (s && (!KARE.length || JSON.stringify(JSON.parse(KARE[KARE.length - 1]).yil) !== JSON.stringify(JSON.parse(s).yil))) KARE.push(s); }; }, KAYIT);
    let o = await yeni();
    try {
      if (kulube) { // yalnız kulübedeki iş: önce yanlış cevap, sonra doğrusu, dört zorlukta
        await o.p.evaluate(n => { [...document.querySelectorAll('#alt2 button')].find(b => b.textContent === n + '. bölüm').click(); }, n); await o.kadar('g.mod==="oyun"'); await o.bos(); await o.p.evaluate(k => { K.yil.gir(k); }, k); await o.kadar(`g.odaAd==="${k}"`); await o.bos();
        for (let z = 0; z < 4; z++) { await o.p.evaluate(([k, z]) => { g.S.yil[k].ev = 0; g.S.ders = { z: { carp: z, carp2: z, bol: z, topla: z, oruntu: z, sarki: z, izle: z }, s: {}, t: {} }; }, [k, z]); o.goruntu = z === 0 || z === 3 ? n + '-ev' + z : ''; await o.kulubeIsi(true, true); }
        assert.deepStrictEqual(o.hata.slice(0, 3), []); assert.deepStrictEqual(o.yaziHata(), [], 'yazı hatası'); console.log(n + '. bölüm: kulübedeki iş dört zorlukta bitti'); await o.son(); continue;
      }
      await o.p.evaluate(n => { [...document.querySelectorAll('#alt2 button')].find(b => b.textContent === n + '. bölüm').click(); }, n); await o.kadar('g.mod==="oyun"'); await o.bos(); await izle(o); await o.git(-6, 5.5); if (n === '3') { await o.yap('Zemberek'); await o.kadar('g.S.yil.takvim===1'); await o.bos(); } await o.yap('yaprağını'); await o.kadar(`g.odaAd==="${k}"`); await o.bos();
      await b.oyna(o, { cek: true }); assert.strictEqual(await o.p.evaluate(k => g.S.yil[k].son, k), 1); await o.kadar('!g.oda'); await o.bos(); await o.cek(n + '-koy'); if (b.ek) await b.ek(o); assert.deepStrictEqual(o.hata.slice(0, 3), [], 'konsol hatası'); assert.deepStrictEqual(o.yaziHata(), [], 'yazı hatası'); kare.push(...await o.p.evaluate(() => KARE)); console.log(n + '. bölüm: baştan sona tamam, ' + kare.length + ' ayrı kayıt'); await o.son();
      if (!hizli) { let i = 0; for (const s of kare) { if (JSON.parse(s).yil[k].son) continue; o = await yeni(); await o.p.evaluate(([k, s]) => { g.mod = 'x'; localStorage.setItem(k, s); }, [KAYIT, s]); await o.ac(); await o.p.evaluate(() => document.getElementById('b-devam').click()); await o.kadar('g.mod==="oyun"'); await o.bos(); if (!await o.p.evaluate(() => !!g.oda)) { await o.git(-6, 5.5); await o.yap('yaprağını'); await o.kadar('g.oda'); await o.bos(); } await b.oyna(o, {}); assert.strictEqual(await o.p.evaluate(k => g.S.yil[k].son, k), 1); assert.deepStrictEqual(o.hata.slice(0, 3), []); await o.son(); i++; } console.log(n + '. bölüm: ' + i + ' ayrı kayıttan kapatıp açınca da bitti'); }
    } catch (e) { console.log(n + '. bölüm: HATA', e.message, o.hata.slice(0, 3).join('\n')); await o.cek('hata-' + n).catch(() => {}); process.exitCode = 1; await o.son().catch(() => {}); }
  }
  setTimeout(() => process.exit(), 50);
})();
