/* Ayaz'ın uykusu. Fındık uzaklaşınca ya da uzun süre kıpırdamayınca Ayaz ayakta kestirir, Fındık yürüyünce uyanır.
   İkinci bölümden sonra gece olunca takkesini takıp gerçekten uyur: ninniyle hemen, kendi hâline bırakılırsa birazdan. Sabah olunca ya da dokununca uyanır.
   Kayda yazılmaz: oyun gece açılırsa Ayaz birazdan yeniden uyur. */
(function () {
  'use strict';
  const T = THREE, K = window.K, V = () => new K.Vox(), W = K.dunya, UI = K.ui, SES = K.ses, S8 = K.models.S, A = (K.uyku = {});
  const BOYUN = 17 * S8, KESTIR = 14, YAT = 6, UYANIK = 40; // baş boynun üstünde eğilir; saniyeler: kestirmeden, gece uyumadan önce, gece uyandırılınca ayakta kalma
  let G, goz, takke, yorgan, zz, hal = '', k = 0, dur = 0, ayik = 0, horul = 0; // hal: '' uyanık, 'kestir', 'uyku'; k: uykunun derinliği, 0-1

  /* Uyuyanın başından yükselen üç harf; dönen işlev her karede çağrılır: (görünür mü, x, y, z, zaman) */
  A.zzz = sahne => {
    const L = [0, 1, 2].map(() => { const m = K.mesh(V().box(-2, 2, 0, 5, 1, 1, 'altin').set(1, 1, 0, 'altin').set(0, 0, 0, 'altin').set(-1, -1, 0, 'altin').box(-2, -2, 0, 5, 1, 1, 'altin'), .07, { cast: false }); m.visible = false; m.rotation.y = -.5; sahne.add(m); return m; });
    return (ac, x, y, z, t) => L.forEach((m, i) => { const f = (t * .34 + i / 3) % 1; m.visible = !!ac; if (!ac) return; m.position.set(x + f * .9 + Math.sin(t * 1.3 + i * 2) * .12, y + f * 1.9, z); m.scale.setScalar((.45 + f * .75) * Math.min(1, f * 6, (1 - f) * 5)); m.rotation.z = Math.sin(t + i) * .18; });
  };

  A.kur = g => {
    G = g; const a = W.ayaz, mk = v => K.mesh(v, S8, { mat: K.M.cut }), ust = a.userData.ust;
    goz = mk(V().box(-4, 21, 4, 3, 1, 1, 'goz').box(1, 21, 4, 3, 1, 1, 'goz'));
    takke = mk(V().cyl(0, 24, 0, 5.4, 2, 'kar').cyl(0, 26, 0, 4.6, 2, 'lacivert').cyl(1, 28, 0, 3.6, 2, 'lacivert').cyl(3, 30, 0, 2.6, 1, 'lacivert').box(4, 28, -1, 3, 3, 2, 'lacivert').box(6, 25, -1, 2, 3, 2, 'lacivert').box(6, 23, -1, 3, 3, 3, 'altin').box(-3, 26, 4, 1, 1, 1, 'altin').box(1, 27, 4, 1, 1, 1, 'altin'));
    const y = V().ball(0, 4.5, 0, [10, 8, 9.5], 'lacivert', (x, q) => q >= 0 && q < 9).ball(0, 4.5, 0, [10.4, 8.4, 9.9], 'kar', (x, q) => q === 9);
    [[-6, 4, 8], [0, 6, 9], [5, 3, 8], [-2, 2, 9]].forEach(([x, q, z]) => y.box(x, q, z, 1, 1, 2, 'altin')); yorgan = K.mesh(y, S8, { ground: 0, mat: K.M.cut });
    ust.add(goz, takke); a.add(yorgan);
    zz = A.zzz(W.scene);
    giy();
  };

  const gece = () => !!(G.S.b2.son && G.S.b2.gece), bekler = () => (G.S.son ? K.bolum2.ayazHal() === 'hedef' : Object.keys(G.S.parca).some(q => G.S.parca[q] && !G.S.verilen[q])); // Ayaz'a verilecek bir şey varken uyumaz
  const olur = () => G.mod === 'oyun' && W.ayaz.visible && !!G.S.bas && !!G.S.verilen.komur && !bekler();
  function giy() { // gözler, takke ve yorgan
    const P = W.ayaz.userData.parts, u = hal === 'uyku'; goz.visible = !!hal; P.komur.visible = !hal && !!G.S.verilen.komur;
    takke.visible = yorgan.visible = u; P.sapka.visible = !u && !!G.S.verilen.sapka;
  }
  function uyu(h) {
    hal = h; dur = 0; horul = 1; giy(); const q = W.ayaz.position;
    if (h === 'uyku') { K.toz.at('kar', q.x, q.y + 1.6, q.z, 16, { v: 1.6, vy: 1.2 }); const e = W.ayazEngel; e.x = q.x; e.z = q.z; e.kapali = false; }
  }
  /* Uyandırır; sahne baştan dizilince de çağrılır */
  A.uyan = () => { if (hal === 'uyku') W.ayazEngel.kapali = !!G.S.b2.son; hal = ''; dur = 0; giy(); };
  A.sifirla = () => { ayik = k = 0; A.uyan(); };
  A.uyuyor = () => !!hal;

  /* Ayaz'ın yanındaki düğme: gece uyutur ya da uyandırır, gündüz boş döner */
  A.ad = () => (hal === 'uyku' ? 'Ayaz’ı uyandır' : gece() && olur() ? 'Ayaz’ı uyut' : '');
  A.yap = () => (hal === 'uyku' ? uyandir() : gece() && olur() ? ninni() : null);
  async function uyandir() {
    A.uyan(); ayik = UYANIK; SES.pof(); await UI.say([['ayaz', 'Hııı? Sabah mı oldu?'], ['findik', 'Hayır, daha gece. Biraz birlikte gezelim mi?'], ['ayaz', 'Olur. Ama uykum gelirse beni yine uyut.']]);
  }
  async function ninni() {
    G.kilit(true); G.bak(W.ayaz.position, 11); await UI.say([['ayaz', 'Uykum geldi Fındık. Gözlerim kapanıyor.'], ['findik', 'Kapat gözlerini. Sana bir ninni söyleyeyim.']]);
    const N = ['G5', 'E5', 'E5', 'G5', 'E5', 'C5', 'D5', 'E5', 'D5', 'C5', 'A4', 'C5'];
    for (let i = 0; i < N.length; i++) { SES.nota(N[i], .16); K.toz.at('kor', G.p.x, G.p.y + 1.7, G.p.z, 2, { v: .5, vy: 1.2, g: -.2, l: 1.4 }); if (i === 7) uyu('uyku'); await UI.bekle(i % 3 === 2 ? 620 : 380); }
    await UI.say([['findik', 'İyi geceler Ayaz.']]); UI.bildir('Ayaz uyudu. Büyük fenerden sabahı çağırınca uyanır.', 4200); G.bak(null); G.kilit(false);
  }

  /* Her karede, köydeyken. dt molada sıfırdır. */
  A.guncel = (dt, t) => {
    const a = W.ayaz, q = a.position, u = a.userData.ust; if (!dt) return;
    const uz = Math.hypot(q.x - G.p.x, q.z - G.p.z), yurur = Math.hypot(G.p.vx || 0, G.p.vz || 0) > .4, g = gece(), peste = !!G.S.b2.son && !K.yil.basladi(); // peste: Ayaz Fındık'ın peşinden geliyor
    if (hal && (!olur() || UI.kim === 'ayaz')) A.uyan();
    else if (hal === 'uyku') { if (!g && !G.kilitli()) { A.uyan(); SES.basari(); K.toz.at('kar', q.x, q.y + 1.6, q.z, 20, { v: 2.4, vy: 2 }); if (uz < 16) UI.bildir('Ayaz uyandı: “Günaydın Fındık!”', 3600); } }
    else if (hal === 'kestir') { if (g || G.kilitli() || (yurur && uz < (peste ? 99 : 7))) A.uyan(); }
    else if (olur() && !G.kilitli()) {
      ayik = g ? Math.max(0, ayik - dt) : 0; dur = (yurur && (peste || uz < 9)) || ayik ? 0 : dur + dt;
      if (g && dur > YAT) { uyu('uyku'); if (uz < 16) UI.bildir('Ayaz uyuyakaldı. Şşşt!', 3000); } else if (!g && dur > (uz > 9 ? 3 : KESTIR)) uyu('kestir');
    } else dur = 0;
    k += ((hal ? 1 : 0) - k) * Math.min(1, dt * 2.4); if (k < .002) k = 0;
    if (hal) { const b = -.35 - a.rotation.y; a.rotation.y += Math.atan2(Math.sin(b), Math.cos(b)) * Math.min(1, dt * 2.5); } // uyuyan yüzü kameraya döner
    // baş öne ve yana düşer, gövde soluk alır
    const n = Math.sin(t * 1.5), v = u.position.set(0, BOYUN, 0), e = new T.Vector3(0, BOYUN, 0); u.rotation.x = k * (.2 + n * .03); if (k) { u.rotation.y *= 1 - k; u.rotation.z += k * .1; }
    v.sub(e.applyEuler(u.rotation)).multiplyScalar(k); v.y += k * n * .03; a.userData.parts.govde.scale.y = 1 + k * n * .018; if (yorgan.visible) yorgan.scale.y = 1 + n * .025;
    zz(k > .6 ? 1 : 0, q.x + .7, q.y + 23 * S8 * a.scale.y, q.z + .3, t);
    if (hal && (horul -= dt) < 0) { horul = 4.2; if (uz < 9) SES.horul(); }
  };
  A.test = { hal: () => hal, k: () => k, uyu, SURE: { KESTIR, YAT, UYANIK } };
})();
