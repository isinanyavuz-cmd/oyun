const B = require("../../bayrak-limani/js/bayraklar.js");
const A = require("assert");
const fs = require("fs");
const path = require("path");

A.equal(B.ULKELER.length, 10);
const ids = B.ULKELER.map((u) => u.id);
A.deepEqual(ids, ["turkiye", "abd", "almanya", "fransa", "italya", "japonya", "brezilya", "misir", "hindistan", "avustralya"]);

for (const u of B.ULKELER) {
  A(u.ad && u.ipucu && u.ipucu.length > 20, u.id);
  A.equal(u.oran.length, 2);
  const f = path.join(__dirname, "../../bayrak-limani/bayraklar", u.id + ".webp");
  A(fs.existsSync(f), f);
  A(fs.statSync(f).size > 2000, u.id + " küçük");
}

let seed = 1;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

for (let n = 0; n < 40; n++) {
  const turlar = B.turlar(rnd);
  A.equal(turlar.length, 10);
  A.equal(new Set(turlar.map((t) => t.hedef)).size, 10);
  for (const t of turlar) {
    A.equal(t.secenek.length, 4);
    A.equal(new Set(t.secenek).size, 4);
    A(t.secenek.includes(t.hedef));
    A.equal(t.ad, B.bul(t.hedef).ad);
  }
}

A.deepEqual(B.vitrinSayfa(0), ids.slice(0, 4));
A.deepEqual(B.vitrinSayfa(1), ids.slice(4, 8));
A.deepEqual(B.vitrinSayfa(2), ids.slice(8, 10).concat(ids.slice(0, 2)));
A.deepEqual(B.vitrinSayfa(3), B.vitrinSayfa(0));

const kok = path.join(__dirname, "../..");
for (const f of ["package.json", "server.js", "bayrak-limani/index.html", "bayrak-limani/lib/three-0.160.0.min.js"]) {
  A(fs.existsSync(path.join(kok, f)), f);
}
const pkg = JSON.parse(fs.readFileSync(path.join(kok, "package.json"), "utf8"));
A.equal(pkg.scripts.start, "node server.js");
const html = fs.readFileSync(path.join(kok, "index.html"), "utf8");
A(html.includes('href="bayrak-limani/"'));
console.log("TAMAM");
