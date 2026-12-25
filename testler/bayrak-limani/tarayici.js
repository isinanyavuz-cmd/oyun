const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");

exports.start = async (w, h) => {
  const port = 3456 + Math.floor(Math.random() * 200);
  const child = spawn(process.execPath, [path.join(__dirname, "../../server.js")], {
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"],
  });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("sunucu açılmadı")), 8000);
    child.stdout.on("data", (d) => {
      if (String(d).includes("Bayrak Limanı")) {
        clearTimeout(t);
        resolve();
      }
    });
    child.on("exit", (c) => reject(new Error("sunucu çıktı " + c)));
  });
  const b = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("HATA " + e.message));
  p.on("console", (m) => {
    if (m.type() === "error" || /shader|THREE/.test(m.text())) errs.push(m.type() + " " + m.text());
  });
  p.on("requestfailed", (r) => errs.push("istek " + r.url().slice(0, 90) + " " + (r.failure() && r.failure().errorText)));
  await p.goto("http://localhost:" + port + "/bayrak-limani/");
  return {
    p,
    errs,
    url: "http://localhost:" + port + "/bayrak-limani/",
    end: async () => {
      console.log(errs.length ? errs.join("\n") : "hata yok");
      await b.close();
      child.kill();
    },
  };
};
