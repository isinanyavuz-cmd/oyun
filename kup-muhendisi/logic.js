// Küp Mühendisi: soru üreticileri ve denetleyiciler. Ekranla ilgisi yoktur, Node ile de çalışır.
// Yapılar h[x][z] yükseklik tablosudur. x soldan sağa, z arkadan öne artar. Havada küp yoktur.
(function (root) {
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const pick = a => a[rnd(0, a.length - 1)];

  // ---------- Yapılar ----------
  const empty = n => Array.from({ length: n }, () => Array(n).fill(0));
  const total = h => h.flat().reduce((a, b) => a + b, 0);
  const frontOf = h => h.map(col => Math.max(...col));
  const rightOf = h => h[0].map((_, z) => Math.max(...h.map(col => col[z])));

  // Görünüşler: satırlar yukarıdan aşağı, sütunlar bakan kişinin solundan sağına.
  function views(h, H) {
    const n = h.length, f = frontOf(h), r = rightOf(h);
    const side = a => Array.from({ length: H }, (_, row) => a.map(v => v >= H - row));
    return {
      front: side(f),
      right: side(r.slice().reverse()), // sağdan bakınca sol taraf yapının önüdür
      top: Array.from({ length: n }, (_, z) => h.map(col => col[z] > 0)),
    };
  }
  const sameViews = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function connected(h) {
    const n = h.length, cells = [];
    for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) if (h[x][z]) cells.push([x, z]);
    if (!cells.length) return false;
    const seen = new Set([cells[0].join()]), q = [cells[0]];
    while (q.length) {
      const [x, z] = q.pop();
      for (const [a, b] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]])
        if (h[a]?.[b] && !seen.has(a + ',' + b)) { seen.add(a + ',' + b); q.push([a, b]); }
    }
    return seen.size === cells.length;
  }

  // Aynı üç görünüşü veren en az küplü yapı. Her sütun ya 1'dir ya da izin verilen en büyük yüksekliktir.
  function minimal(h) {
    const n = h.length, f = frontOf(h), r = rightOf(h), out = h.map(c => c.map(v => (v ? 1 : 0)));
    const free = [];
    for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) {
      const cap = Math.min(f[x], r[z]);
      if (h[x][z] && cap > 1) free.push([x, z, cap]);
    }
    let best = Infinity, sol = null;
    (function go(i, sum) {
      if (sum >= best) return;
      if (i === free.length) {
        const a = frontOf(out), b = rightOf(out);
        if (a.every((v, k) => v === f[k]) && b.every((v, k) => v === r[k])) { best = sum; sol = out.map(c => c.slice()); }
        return;
      }
      const [x, z, cap] = free[i];
      go(i + 1, sum);
      out[x][z] = cap; go(i + 1, sum + cap - 1); out[x][z] = 1;
    })(0, total(out));
    return sol;
  }

  function randomShape(n, H, min, max, opt = {}) {
    for (let k = 0; k < 6000; k++) {
      const h = empty(n), want = rnd(min, max);
      let x = rnd(0, n - 1), z = rnd(0, n - 1);
      h[x][z] = 1;
      for (let i = 1, guard = 0; i < want && guard < 400; guard++) {
        const a = rnd(0, n - 1), b = rnd(0, n - 1);
        const near = h[a][b] || h[a + 1]?.[b] || h[a - 1]?.[b] || h[a][b + 1] || h[a][b - 1];
        if (near && h[a][b] < H) { h[a][b]++; i++; }
      }
      const c = total(h), top = Math.max(...h.flat());
      if (c < min || c > max || !connected(h) || top < 2) continue;
      if (opt.full && (frontOf(h).includes(0) || rightOf(h).includes(0))) continue;
      if (opt.tall && top < H) continue;
      return h;
    }
    throw new Error('yapı üretilemedi');
  }

  function makeBuild(t) {
    for (;;) {
      let sol = randomShape(t.n, t.H, t.min, t.max, { full: t.full, tall: t.tall });
      const least = minimal(sol), leastN = total(least);
      if (t.budget) {
        // Küp sınırı ancak bol küplü bir çözüm de varken anlamlıdır.
        const f = frontOf(sol), r = rightOf(sol);
        const most = total(sol.map((c, x) => c.map((v, z) => (v ? Math.min(f[x], r[z]) : 0))));
        if (most - leastN < 3) continue;
        sol = least;
      }
      return { ...t, sol, least: leastN, budget: t.budget ? leastN : 0, views: views(sol, t.H) };
    }
  }

  // Oyuncunun yapısını denetler. İlk uyuşmazlığı çocuğun anlayacağı biçimde döndürür.
  function checkBuild(q, h) {
    const want = q.views, got = views(h, q.H), n = q.n;
    if (sameViews(want, got)) {
      const c = total(h);
      return q.budget && c > q.budget ? { ok: false, why: 'budget', used: c } : { ok: true, used: c, least: c === q.least };
    }
    for (let z = 0; z < n; z++) for (let x = 0; x < n; x++)
      if (want.top[z][x] !== got.top[z][x]) return { ok: false, why: want.top[z][x] ? 'topMissing' : 'topExtra', view: 'top' };
    const hgt = (v, c) => v.filter(row => row[c]).length;
    for (const view of ['front', 'right']) for (let c = 0; c < n; c++) {
      const a = hgt(want[view], c), b = hgt(got[view], c);
      if (a !== b) return { ok: false, why: 'height', view, col: c + 1, want: a, got: b };
    }
    return { ok: false, why: 'height' };
  }

  function makeCount(t) {
    const h = randomShape(t.n, t.H, t.min, t.max, { full: true, tall: t.tall });
    const box = t.n * t.n * t.H, c = total(h);
    const layers = Array.from({ length: t.H }, (_, y) => h.flat().filter(v => v > y).length).filter(Boolean);
    return { ...t, h, box, layers, count: c, answer: t.missing ? box - c : c };
  }

  // ---------- Küp açınımları ----------
  const norm = cells => {
    const mc = Math.min(...cells.map(c => c[0])), mr = Math.min(...cells.map(c => c[1]));
    return cells.map(([c, r]) => [c - mc, r - mr]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  };
  const turn = cells => norm(cells.map(([c, r]) => [-r, c]));
  const flip = cells => norm(cells.map(([c, r]) => [-c, r]));
  const variants = cells => {
    const out = []; let a = norm(cells), b = flip(cells);
    for (let i = 0; i < 4; i++) { out.push(a, b); a = turn(a); b = turn(b); }
    return out;
  };
  const canon = cells => variants(cells).map(v => JSON.stringify(v)).sort()[0];

  function hexominoes() {
    let set = new Set([canon([[0, 0]])]);
    for (let k = 1; k < 6; k++) {
      const next = new Set();
      for (const s of set) {
        const cells = JSON.parse(s), has = new Set(cells.map(String));
        for (const [c, r] of cells) for (const [a, b] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]])
          if (!has.has(a + ',' + b)) next.add(canon([...cells, [a, b]]));
      }
      set = next;
    }
    return [...set].map(s => JSON.parse(s));
  }

  // Küpü şeklin üstünde yuvarlar: her karenin küpün hangi yüzü olduğunu verir.
  // Yüzler: 0 alt, 1 üst, 2 kuzey, 3 güney, 4 doğu, 5 batı. Karşılıklılar: 0-1, 2-3, 4-5.
  function facesOf(cells) {
    const has = new Set(cells.map(String)), face = {};
    (function roll(c, r, s) {
      const k = c + ',' + r;
      if (!has.has(k) || k in face) return;
      const [B, T, N, S, E, W] = s;
      face[k] = B;
      roll(c + 1, r, [E, W, N, S, T, B]);
      roll(c - 1, r, [W, E, N, S, B, T]);
      roll(c, r - 1, [N, S, T, B, E, W]);
      roll(c, r + 1, [S, N, B, T, E, W]);
    })(cells[0][0], cells[0][1], [0, 1, 2, 3, 4, 5]);
    return cells.map(c => face[String(c)]);
  }
  const folds = cells => new Set(facesOf(cells)).size === 6;

  const ALL = hexominoes();
  const GOOD = ALL.filter(folds), BAD = ALL.filter(c => !folds(c));
  const looksBad = cells => {
    const has = new Set(cells.map(String));
    const square = cells.some(([c, r]) => has.has(c + 1 + ',' + r) && has.has(c + ',' + (r + 1)) && has.has(c + 1 + ',' + (r + 1)));
    const line = cells.some(([c, r]) => [0, 1, 2, 3, 4].every(i => has.has(c + i + ',' + r)) || [0, 1, 2, 3, 4].every(i => has.has(c + ',' + (r + i))));
    return square || line;
  };
  const BAD_EASY = BAD.filter(looksBad), BAD_HARD = BAD.filter(c => !looksBad(c));

  // Kart ve sahne için geniş duran bir yön seçer.
  const pose = cells => pick(variants(cells).filter(v => Math.max(...v.map(c => c[0])) >= Math.max(...v.map(c => c[1]))));

  function makeNet(t) {
    const bad = t.hard ? BAD_HARD : BAD_EASY;
    const list = t.odd ? [...shuffle(GOOD).slice(0, 3), pick(BAD_HARD)] : [pick(GOOD), ...shuffle(bad).slice(0, 3)];
    const nets = shuffle(list.map(pose));
    return { ...t, nets, answer: nets.findIndex(c => folds(c) !== !!t.odd) };
  }

  const opposite = f => f ^ 1;
  function makeOpposite(t) {
    const net = pose(pick(GOOD)), faces = facesOf(net), marks = shuffle([0, 1, 2, 3, 4, 5]);
    const a = rnd(0, 5), b = faces.indexOf(opposite(faces[a]));
    return { ...t, net, marks, ask: marks[a], answer: marks[b], choices: shuffle(marks.filter(m => m !== marks[a])) };
  }

  const make = t => ({ build: makeBuild, count: makeCount, net: makeNet, opposite: makeOpposite })[t.t](t);

  // ---------- Bölümler ----------
  const LEVELS = [
    { ad: 'Şantiye Kulübesi', mod: 'kur', bilgi: 'Bir küpün 6 yüzü, 12 ayrıtı ve 8 köşesi vardır.', is: [
      { t: 'build', n: 3, H: 2, min: 3, max: 4, live: 1 }, { t: 'build', n: 3, H: 2, min: 4, max: 6, live: 1 }, { t: 'build', n: 3, H: 3, min: 5, max: 7, live: 1, tall: 1 }] },
    { ad: 'Fırın', mod: 'say', bilgi: 'Eni, boyu ve yüksekliği 3 küp olan büyük küpün içinde 27 küçük küp vardır.', is: [
      { t: 'count', n: 3, H: 2, min: 5, max: 7 }, { t: 'count', n: 3, H: 3, min: 7, max: 10 }, { t: 'count', n: 3, H: 3, min: 10, max: 13 }] },
    { ad: 'Okul', mod: 'katla', bilgi: 'Altı eş kareyi kenar kenara birleştirip küp açınımı yapmanın tam 11 farklı yolu vardır.', is: [
      { t: 'net' }, { t: 'net' }, { t: 'net', hard: 1 }] },
    { ad: 'Oyun Parkı', mod: 'kur', bilgi: 'Mimarlar ve mühendisler de çizimlerinde önden, yandan ve üstten görünüş kullanır.', is: [
      { t: 'build', n: 3, H: 3, min: 6, max: 8, live: 1, full: 1 }, { t: 'build', n: 3, H: 3, min: 8, max: 10, live: 1, full: 1 }, { t: 'build', n: 3, H: 3, min: 7, max: 9, full: 1 }] },
    { ad: 'Kütüphane', mod: 'say', bilgi: 'Bir kutuya kaç birim küp sığdığını bulmak için en, boy ve yüksekliği çarparız.', is: [
      { t: 'count', n: 3, H: 3, min: 13, max: 17 }, { t: 'count', n: 3, H: 4, min: 15, max: 21, tall: 1 }, { t: 'count', n: 3, H: 3, min: 19, max: 23, missing: 1, tall: 1 }] },
    { ad: 'Hastane', mod: 'katla', bilgi: 'Zarda karşılıklı iki yüzdeki noktaların toplamı hep 7 eder.', is: [
      { t: 'net', hard: 1 }, { t: 'net', hard: 1 }, { t: 'net', odd: 1 }] },
    { ad: 'İtfaiye', mod: 'kur', bilgi: 'Önden aynı görünen iki yapının arkası bambaşka olabilir. Bu yüzden tek görünüş yetmez.', is: [
      { t: 'build', n: 3, H: 3, min: 8, max: 11, full: 1 }, { t: 'build', n: 3, H: 4, min: 9, max: 13, full: 1, tall: 1 }, { t: 'build', n: 3, H: 4, min: 11, max: 15, full: 1, tall: 1 }] },
    { ad: 'Stadyum', mod: 'say', bilgi: 'Bal peteğinin gözleri altıgendir. Altıgenler arada boşluk bırakmadan yan yana dizilir.', is: [
      { t: 'count', n: 3, H: 3, min: 14, max: 19, missing: 1, tall: 1 }, { t: 'count', n: 4, H: 3, min: 20, max: 28 }, { t: 'count', n: 3, H: 3, min: 10, max: 15, missing: 1, tall: 1 }] },
    { ad: 'Rasathane', mod: 'katla', bilgi: 'Bir küpe tam köşesinden bakarsan dış çizgisi düzgün altıgen görünür.', is: [
      { t: 'opposite' }, { t: 'opposite' }, { t: 'opposite' }] },
    { ad: 'Müze', mod: 'kur', bilgi: 'Mısır piramitlerinin tabanı kare, yan yüzleri üçgendir.', is: [
      { t: 'build', n: 4, H: 3, min: 10, max: 14, full: 1, live: 1 }, { t: 'build', n: 4, H: 3, min: 12, max: 17, full: 1 }, { t: 'build', n: 3, H: 3, min: 9, max: 14, full: 1, budget: 1 }] },
    { ad: 'Deniz Feneri', mod: 'say', bilgi: 'Sofra tuzunun tanecikleri minik küp kristallerdir.', is: [
      { t: 'count', n: 4, H: 4, min: 26, max: 36, tall: 1 }, { t: 'count', n: 4, H: 3, min: 28, max: 38, missing: 1, tall: 1 }, { t: 'count', n: 4, H: 4, min: 40, max: 50, missing: 1, tall: 1 }] },
    { ad: 'Gökdelen', mod: 'usta', bilgi: '64 hem 8 × 8 eder hem de 4 × 4 × 4. Yani hem kare sayıdır hem küp sayı.', is: [
      { t: 'build', n: 3, H: 4, min: 11, max: 17, full: 1, tall: 1, budget: 1 }, { t: 'opposite' }, { t: 'count', n: 4, H: 4, min: 30, max: 42, missing: 1, tall: 1 }] },
  ];

  const api = { rnd, pick, shuffle, empty, total, views, sameViews, connected, minimal, checkBuild, facesOf, folds, opposite, make, LEVELS, GOOD, BAD, BAD_EASY, BAD_HARD, ALL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Logic = api;
})(typeof self !== 'undefined' ? self : this);
