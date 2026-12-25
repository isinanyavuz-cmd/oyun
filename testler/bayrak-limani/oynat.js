const { start } = require("./tarayici.js");
const fs = require("fs");
const path = require("path");

(async () => {
  const g = await start(1280, 800);
  const p = g.p;
  await p.waitForFunction(() => window.__bayrak && window.__bayrak.hazir, null, { timeout: 20000 });
  await p.waitForFunction(() => window.__bayrak.sahneHazir && window.BayrakSahne.acikMi(), null, { timeout: 20000 });
  await p.waitForTimeout(400);
  const out = process.env.ARTIFACTS || "/tmp";
  fs.mkdirSync(out, { recursive: true });
  await p.screenshot({ path: path.join(out, "bayrak-limani-baslik.png") });

  await p.click("#b-vitrin");
  await p.waitForFunction(() => window.__bayrak.mod === "vitrin" && window.__bayrak.sahneHazir, null, { timeout: 20000 });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(out, "bayrak-limani-vitrin.png") });
  await p.click("#sonraki");
  await p.waitForTimeout(1400);
  await p.click("#cek");
  await p.waitForTimeout(700);
  await p.click("#cek");
  await p.locator("#ruzgar").fill("1.2");
  await p.waitForTimeout(400);
  const vitrin = await p.evaluate(() => window.BayrakSahne.durum().map((d) => d.id));
  if (vitrin.filter(Boolean).length !== 4) console.log("VITRIN EKSIK", vitrin);

  await p.click("#b-geri-vitrin");
  await p.click("#b-avi");
  await p.waitForFunction(() => window.__bayrak.mod === "avi" && !window.__bayrak.kilit && window.__bayrak.sahneHazir, null, { timeout: 20000 });
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, "bayrak-limani-avi.png") });

  for (let i = 0; i < 10; i++) {
    await p.waitForFunction(() => window.__bayrak.mod === "avi" && !window.__bayrak.kilit && window.__bayrak.soru, null, { timeout: 20000 });
    const idx = await p.evaluate(() => {
      const s = window.__bayrak.soru;
      return s.secenek.indexOf(s.hedef);
    });
    await p.keyboard.press(String(idx + 1));
    await p.waitForTimeout(200);
  }
  await p.waitForFunction(() => window.__bayrak.mod === "son", null, { timeout: 25000 });
  await p.screenshot({ path: path.join(out, "bayrak-limani-son.png") });
  const puan = await p.evaluate(() => window.__bayrak.puan);
  if (puan < 100) console.log("PUAN DUSUK", puan);
  if (g.errs.length) {
    console.log(g.errs.join("\n"));
    await g.end();
    process.exit(1);
  }
  console.log("TAMAM", puan);
  await g.end();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
