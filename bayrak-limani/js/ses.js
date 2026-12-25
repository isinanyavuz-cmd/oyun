// Kısa zil sesleri. Dosya yok, Web Audio ile üretilir.
(function () {
  const S = (window.BayrakSes = { acik: true });
  let ctx, out;

  S.baslat = function () {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      ctx = new C();
      out = ctx.createGain();
      out.gain.value = S.acik ? 0.7 : 0;
      out.connect(ctx.destination);
    } catch (e) {
      ctx = null;
    }
  };

  S.ayarla = function (acik) {
    S.acik = acik;
    if (out) out.gain.setTargetAtTime(acik ? 0.7 : 0, ctx.currentTime, 0.04);
  };

  function nota(f, t, v, len, tip) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = tip || "sine";
    o.frequency.value = f;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0004, t + len);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  }

  S.dogru = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    nota(523.25, t, 0.18, 0.18, "triangle");
    nota(659.25, t + 0.09, 0.16, 0.2, "triangle");
    nota(783.99, t + 0.18, 0.18, 0.28, "sine");
  };

  S.yanlis = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    nota(220, t, 0.12, 0.16, "sine");
    nota(185, t + 0.1, 0.1, 0.2, "sine");
  };

  S.cek = function () {
    if (!ctx) return;
    nota(392, ctx.currentTime, 0.08, 0.12, "triangle");
  };

  S.bitir = function () {
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, t + i * 0.12, 0.16, 0.32, "triangle"));
  };
})();
