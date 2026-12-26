/* Buzlar Çözülürken: kayda bakıp sıradaki işi yapan oyuncu. Oyunları kendi kurallarıyla oynar. */
exports.oyna = async function (o, { cek }) {
  const { p, kadar, git, yap, bos, D, isVer, haberAl } = o, k = 'deniz', resim = async a => { if (cek) await o.cek('4-' + a); };
  if (cek) { await resim('giris'); await kanalDenetle(p); }
  for (let tur = 0; tur < 60; tur++) {
    const d = await D(k); if (d.son || !await p.evaluate(() => !!g.oda)) return; if (await haberAl()) continue; const say = d.is.filter(x => x >= 3).length;
    if (!d.basla) { await git(0, 3.4); await yap('Köpük'); await p.evaluate(() => ADIM(110)); await resim('kopuk'); await bos(); continue; }
    const j = d.dost.findIndex(x => !x); if (j >= 0 && say >= j) { await isVer(4, 30.2, 'İş tahtasına', ['Paytak', 'Kandil', 'Somun'][j]); continue; }
    if (d.is[0] < 3) {
      const a = await p.evaluate(() => [g.oda._t.GA.x, g.oda._t.GA.z]); await git(a[0], a[1] + 1.2); await yap('Buzlara atla'); await kadar('g.oda.oyun&&!g.kilitli()'); if (cek) { await kadar('g.oda.oyun.i>=2', 3000, GECIT); await resim('gecit'); await kadar('g.oda.oyun.i>=8', 6000, GECIT); await resim('gecit2'); }
      await kadar('g.S.yil.deniz.is[0]===3', 12000, 'if(!g.oda.oyun){g.p.hedef=null}else{' + GECIT + '}'); await p.evaluate(() => { g.p.hedef = null; }); await bos(); await p.evaluate(() => ADIM(90)); await resim('fener'); if (cek) await o.varilir([['iskele', 0, 3], ['balık', 33, 2], ['kanal', -23.4, 23], ['sal', -22, 7], ['fener', 24, -21]]); continue;
    }
    if (d.is[1] < 3) { await git(33, 2.2); await yap('Oltayı al'); await kadar('g.oda.oyun&&g.oda.oyun.ad==="balik"'); await kadar('g.oda.oyun.n>=2', 4000, BALIK); await resim('balik'); await kadar('g.S.yil.deniz.is[1]===3', 6000, 'if(g.oda.oyun){' + BALIK + '}'); if (cek) { await kadar('K.ui.konusuyor'); await resim('kahvalti'); } await bos(); continue; }
    if (d.is[2] < 3) {
      await git(-23.4, 23); await yap('Kanallara bak'); await kadar('g.oda.oyun&&g.oda.oyun.ad==="kanal"'); await bos();
      for (let b = 0; b < 3; b++) {
        await kadar(`g.oda.oyun&&g.oda.oyun.b===${b}&&!g.oda.oyun.bitti`); await p.evaluate(() => ADIM(40)); await resim('kanal' + b); const n = await p.evaluate(() => g.oda.oyun.C.length);
        for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) { const s = await p.evaluate(async i => { const o = g.oda.oyun, c = o && o.ad === 'kanal' && !o.bitti && o.C[i]; if (!c || !c.bit || c.bit === c.coz) return 0; g.p.x = c.m.position.x; g.p.z = c.m.position.z; await ADIM(2); return 1; }, i); if (!s) break; await yap('Parçayı çevir'); await kadar('!g.oda.oyun||!g.oda.oyun.don', 60); }
        if (b === 2) { await p.evaluate(() => ADIM(12)); await resim('kanal-bitti'); }
      }
      await kadar('g.S.yil.deniz.is[2]===3'); await kadar('K.ui.konusuyor'); await p.evaluate(() => ADIM(60)); await resim('sal-suda'); await bos(); continue;
    }
    if (d.is[3] < 3) {
      const once = d.is[3]; await git(-22, 7.2); await yap(once === 1 ? 'Mağaraya dön' : 'Sala bin'); await p.evaluate(() => { g.dumen = () => { const T = g.oda && g.oda._t, Z = T && T.SR(); if (!Z) return 0; const L = T.KAPI.map(a => ({ k: Z.geri ? T.RB - a.k : a.k, u: Z.geri ? -a.u : a.u })).concat(T.ENG.map(e => { const u = T.engU(e, Z.t); return { k: Z.geri ? T.RB - e.k : e.k, u: u + (u > 0 ? -1.9 : 1.9), e: 1 }; })).filter(q => q.k > Z.k).sort((a, b) => a.k - b.k)[0]; return L ? Math.max(-1, Math.min(1, (L.u - Z.u) * 1.2)) : 0; }; });
      if (!once) { await kadar('g.oda._t.SR()&&g.oda._t.SR().k>30', 3000); await resim('sal'); await kadar('g.S.yil.deniz.is[3]===1', 6000); await kadar('K.ui.konusuyor'); await p.evaluate(() => ADIM(110)); await resim('magara'); } await kadar('g.oda._t.SR()&&g.oda._t.SR().geri&&g.oda._t.SR().k>40', 6000); await resim('sal-donus'); const gec = await p.evaluate(() => new Promise(r => { r(g.oda._t.SR().gec); })); if (gec < 2) throw Error('şamandıralar geçilemiyor ' + gec); if (cek) console.log('  dönüşte 40. metrede geçilen şamandıra: ' + gec); await kadar('g.S.yil.deniz.is[3]===3', 6000); await bos(); await resim('sal-geldi'); continue;
    }
    await git(0, 3.4); await yap('haber ver'); await kadar('!g.oda'); await kadar('g.S.yil.deniz.son===1'); await bos(6000); return;
  }
  throw Error('bölüm bitmedi');
};
/* Sıradaki buza doğru gerçekten yürür; buz yakınsa oyun kendisi atlatır. Batan buzda beklemez. */
const GECIT = 'const T=g.oda._t,q=g.oda.oyun;if(!q||q.atla){g.p.hedef=null}else{const n=T.dur(q.i+1),b=T.dur(q.i),dx=n.x-b.x,dz=n.z-b.z,l=Math.hypot(dx,dz),bekle=q.i>0&&b.tip!=="bat"&&l-b.r-n.r>1.15;g.p.hedef=bekle?null:[b.x+dx/l*(b.r+1),b.z+dz/l*(b.r+1)]}';
const BALIK = 'if(!g.kilitli()){const h=g.oda._t.halkada();if(h&&!h.cizme&&Math.hypot(h.x-33,h.z+2.7)<.6){const y=g.test.yakin();if(y)g.test.eylem()}}';
async function kanalDenetle(p) { // her tahta çözülmüş hâliyle suyu bütün çıkışlara götürür, başlangıçta ise götürmez
  const L = await p.evaluate(() => { const { KANAL, BORU, don1 } = K.yil, ak = (q, B) => { const w = q.L[0].length, h = q.L.length, su = new Set(), L = []; if (B[h - 1][q.g] & 4) { L.push([q.g, h - 1]); su.add(q.g + ',' + (h - 1)); } for (const [x, y] of L) for (const [a, b, c, d] of [[0, -1, 1, 4], [1, 0, 2, 8], [0, 1, 4, 1], [-1, 0, 8, 2]]) { const X = x + a, Y = y + b; if (B[y][x] & c && B[Y] && B[Y][X] & d && !su.has(X + ',' + Y)) { su.add(X + ',' + Y); L.push([X, Y]); } } return q.c.every(i => su.has(i + ',0') && B[0][i] & 1); }; return KANAL.map(q => [ak(q, q.L.map(s => [...s].map(c => BORU[c]))), ak(q, q.L.map((s, j) => [...s].map((c, i) => { let b = BORU[c]; for (let k = 0; k < +q.b[j][i]; k++) b = don1(b); return b; })))]); });
  L.forEach(([a, b], i) => { if (!a || b) throw Error('kanal ' + i + ' çözüm ' + a + ' başlangıç ' + b); });
}
exports.ek = async function (o) { // keşifler, kabuklar, kılık, kulübe, bölümü yeniden açma
  const { p, kadar, bos } = o; await p.evaluate(() => { K.yil.gir('deniz', true); }); await kadar('g.odaAd==="deniz"&&!g.kilitli()'); await bos(); await o.toplananlar('deniz'); if ((await p.evaluate(() => g.S.b2.kilik)) !== 7) throw Error('kılık açılmadı'); await o.git(-30, 37); await p.evaluate(() => ADIM(30)); await o.cek('4-kilik'); await o.kesifler('deniz');
  await o.git(33, 14); await p.evaluate(() => { g.test.zumla(9); }); await p.evaluate(() => ADIM(120)); await o.cek('4-harita'); await p.evaluate(() => { g.test.zumla(.1); }); await o.git(14, 31.2); await o.yap('kulübesine gir'); await kadar('g.odaAd==="denizici"'); await bos(); await o.cek('4-kulube'); await o.git(4.4, 2.3); await o.yap('Gelgit'); await bos(); await p.evaluate(() => { g.test.cik(); }); await kadar('g.odaAd==="deniz"'); await bos(); await p.evaluate(() => { K.yil.don(); }); await kadar('!g.oda'); await bos(); await o.git(6.5, -.6); await o.yap('Köşk'); await p.evaluate(() => ADIM(40)); await o.cek('4-kosk'); await bos();
};
