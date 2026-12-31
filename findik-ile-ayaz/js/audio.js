/* Ses: hepsi Web Audio ile anında üretilir, dosya yok. İlk tıklamadan sonra açılır. */
(function () {
  'use strict';
  const K = window.K, A = (K.ses = { on: true, ic: 0 });
  let ctx, out, wind, windG, windF, music, nb;
  const F = { C4: 261.6, D4: 293.7, E4: 329.6, G4: 392, A4: 440, C5: 523.3, D5: 587.3, E5: 659.3, G5: 784, A5: 880, C6: 1046.5 };
  A.F = F;

  A.start = function () {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ctx = new C(); out = ctx.createGain(); out.gain.value = A.on ? .8 : 0; out.connect(ctx.destination);
      nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      wind = ctx.createBufferSource(); wind.buffer = nb; wind.loop = true;
      windF = ctx.createBiquadFilter(); windF.type = 'bandpass'; windF.frequency.value = 420; windF.Q.value = .7;
      windG = ctx.createGain(); windG.gain.value = 0; wind.connect(windF); windF.connect(windG); windG.connect(out); wind.start();
      music = ctx.createGain(); music.gain.value = .5; music.connect(out);
      nextNote = ctx.currentTime + 1.2;
    } catch (e) { ctx = null; }
  };
  A.set = function (on) { A.on = on; if (ctx) out.gain.setTargetAtTime(on ? .8 : 0, ctx.currentTime, .05); };
  A.susp = function (s) { if (ctx) (s ? ctx.suspend() : ctx.resume()).catch(() => {}); };

  function bell(f, t, v, len, dst) {
    if (!ctx) return;
    [[1, 1, 'sine'], [2.01, .35, 'sine'], [3.98, .12, 'triangle']].forEach(([m, g, ty]) => {
      const o = ctx.createOscillator(), a = ctx.createGain(); o.type = ty; o.frequency.value = f * m;
      a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(v * g, t + .006); a.gain.exponentialRampToValueAtTime(.0004, t + len / m);
      o.connect(a); a.connect(dst || out); o.start(t); o.stop(t + len / m + .05);
    });
  }
  function noise(v, len, f, q, type) {
    if (!ctx) return;
    const t = ctx.currentTime, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = nb; b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q || 1;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * 1.5, len + .05);
  }
  function tone(f0, f1, len, v, type) {
    if (!ctx) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  A.nota = (n, v) => ctx && bell(F[n] || n, ctx.currentTime, v || .22, 1.5);
  A.adim = ic => (ic ? noise(.05, .05, 320, 1.2) : (noise(.11, .11, 2300, .8), noise(.07, .07, 900, 1)));
  A.harf = () => tone(520 + Math.random() * 70, 470, .035, .022, 'triangle');
  A.kapi = () => { tone(190, 120, .16, .1, 'triangle'); noise(.08, .16, 500, 1); };
  A.it = () => noise(.13, .2, 260, 1.4);
  A.gicir = () => { tone(210, 330, .22, .07, 'sawtooth'); };
  A.tik = () => tone(1500, 1100, .03, .06, 'square');
  A.pof = () => noise(.1, .22, 700, .6, 'lowpass');
  A.fener = () => { if (!ctx) return; const t = ctx.currentTime;['C5', 'E5', 'G5'].forEach((n, i) => bell(F[n], t + i * .08, .14, 1.1)); noise(.05, .25, 1400, .6); };
  A.basari = () => { if (!ctx) return; const t = ctx.currentTime;['C5', 'D5', 'G5', 'A5', 'C6'].forEach((n, i) => bell(F[n], t + i * .11, .17, 1.6)); };
  A.yanlis = () => tone(230, 150, .3, .1, 'triangle');
  A.esne = () => { tone(300, 470, .7, .03, 'sine'); setTimeout(() => tone(470, 190, 1.2, .035, 'sine'), 650); noise(.02, 1.6, 700, .8); };
  A.horul = () => { noise(.035, .9, 210, 1.6); setTimeout(() => tone(330, 250, .7, .018, 'sine'), 1300); };
  A.kar = () => { noise(.09, .14, 1500, .7); };
  A.can = () => { if (!ctx) return; const t = ctx.currentTime; bell(196, t, .34, 4.2); bell(293.7, t, .12, 3); };
  A.miyav = () => { if (!ctx) return; const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(820, t + .12); o.frequency.linearRampToValueAtTime(470, t + .42); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .06); g.gain.linearRampToValueAtTime(0, t + .45); o.connect(g); g.connect(out); o.start(t); o.stop(t + .5); };

  A.kay = v => noise(Math.min(.09, v * .01), .22, 1100 + v * 120, .5);
  A.firlat = () => { tone(300, 720, .14, .06, 'triangle'); noise(.05, .12, 1800, .7); };
  A.cik = () => { tone(900, 1500, .07, .07, 'square'); setTimeout(() => tone(1100, 1700, .06, .05, 'square'), 90); };
  A.ani = () => { if (!ctx) return; const t = ctx.currentTime;['A4', 'C5', 'E5', 'G5', 'E5', 'C6'].forEach((n, i) => bell(F[n], t + i * .19, .15, 2.6)); };

  /* Müzik kutusu: seyrek, pentatonik, dışarıda soğuk içeride daha yakın */
  let nextNote = 0, step = 0, seq = [];
  const S = ['C4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5'], BASS = ['C4', 'A4', 'F', 'G4'];
  function phrase() {
    const base = (Math.random() * 4 | 0) + 2, r = [];
    for (let i = 0, k = base; i < 8; i++) { r.push(Math.random() < .3 ? null : S[Math.max(0, Math.min(S.length - 1, k))]); k += (Math.random() * 5 | 0) - 2; }
    return r;
  }
  A.tick = function (o) { // her karede: rüzgâr şiddeti ve müzik
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime, g = o.ic ? .012 : .035 + o.ruzgar * .13;
    windG.gain.setTargetAtTime(g, t, .5); windF.frequency.setTargetAtTime(360 + o.ruzgar * 420 + Math.sin(t * .7) * 90, t, .6);
    music.gain.setTargetAtTime(o.sus ? 0 : o.ic ? .55 : .42, t, .8);
    while (nextNote < t + .25) {
      if (step % 8 === 0) { if (step % 16 === 0) seq = phrase(); const b = [130.8, 110, 87.3, 98][(step >> 3) % 4]; bell(b, nextNote, .085, 3.4, music); }
      const n = seq[step % 8]; if (n) bell(F[n], nextNote, .06, 1.9, music);
      nextNote += (step % 2 ? .52 : .44); step++;
    }
  };
})();
