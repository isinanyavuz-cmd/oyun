// Şehrin binaları. Her bina 8 × 8 tabanlı küçük küplerden oluşur; ön yüz z = 7 tarafıdır.
(function (root) {
  const C = {
    cream: '#fff3dc', coral: '#f0583f', red: '#d93a34', yellow: '#ffc53a', orange: '#ff8f3a', blue: '#2f6fe0', navy: '#23408f',
    teal: '#2fb3bd', mint: '#8fdcc0', green: '#56b05c', leaf: '#3f9250', stone: '#d9dde4', grey: '#9aa5b8', dark: '#40415e',
    brown: '#9a6240', wood: '#d99a5b', pink: '#ee7fae', violet: '#8a6bd8', glass: '#a9e4f5', white: '#ffffff',
  };

  function pen() {
    const m = new Map();
    const p = {
      m,
      box(x0, y0, z0, x1, y1, z1, c) {
        for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) m.set(x + ',' + y + ',' + z, C[c]);
        return p;
      },
      at(x, y, z, c) { return p.box(x, y, z, x, y, z, c); },
      cut(x0, y0, z0, x1, y1, z1) {
        for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) m.delete(x + ',' + y + ',' + z);
        return p;
      },
      // yuvarlak taban: merkez 3.5, 3.5
      disc(y0, y1, r, c) {
        for (let x = 0; x < 8; x++) for (let z = 0; z < 8; z++)
          if (Math.hypot(x - 3.5, z - 3.5) <= r) p.box(x, y0, z, x, y1, z, c);
        return p;
      },
    };
    return p;
  }

  const DRAW = [
    // Şantiye kulübesi
    p => p.box(1, 0, 2, 6, 2, 6, 'orange').box(2, 0, 6, 3, 1, 6, 'dark').box(5, 1, 6, 5, 1, 6, 'glass').box(6, 1, 3, 6, 1, 5, 'glass')
      .box(0, 3, 1, 7, 3, 7, 'navy').box(1, 4, 2, 6, 4, 6, 'blue').box(2, 5, 3, 5, 5, 5, 'blue').box(5, 5, 3, 5, 6, 3, 'stone')
      .box(0, 0, 7, 0, 0, 7, 'wood').box(7, 0, 7, 7, 0, 7, 'yellow'),
    // Fırın
    p => {
      p.box(1, 0, 1, 6, 3, 5, 'cream').box(1, 4, 1, 6, 4, 5, 'wood').box(2, 5, 2, 5, 5, 4, 'wood');
      for (let x = 0; x < 8; x++) p.at(x, 3, 6, x % 2 ? 'white' : 'coral').at(x, 2, 7, x % 2 ? 'white' : 'coral');
      p.box(2, 0, 5, 3, 1, 5, 'brown').box(5, 1, 5, 6, 1, 5, 'glass').box(1, 5, 1, 1, 7, 1, 'red').box(4, 0, 7, 6, 0, 7, 'wood').at(5, 1, 7, 'yellow');
    },
    // Okul
    p => p.box(0, 0, 1, 7, 3, 5, 'yellow').box(2, 0, 5, 5, 5, 6, 'coral').box(3, 0, 6, 4, 1, 6, 'dark').box(0, 4, 1, 7, 4, 5, 'red').box(2, 6, 5, 5, 6, 6, 'cream')
      .box(3, 4, 6, 4, 4, 6, 'white').at(0, 1, 5, 'glass').at(0, 2, 5, 'glass').at(7, 1, 5, 'glass').at(7, 2, 5, 'glass').box(7, 1, 2, 7, 2, 2, 'glass').box(7, 1, 4, 7, 2, 4, 'glass')
      .box(7, 5, 1, 7, 8, 1, 'stone').box(5, 7, 1, 6, 8, 1, 'red'),
    // Oyun parkı
    p => {
      p.box(0, 0, 0, 7, 0, 7, 'green').box(1, 0, 4, 3, 0, 6, 'yellow');
      for (const [x, z] of [[1, 1], [3, 1], [1, 3], [3, 3]]) p.box(x, 1, z, x, 5, z, 'violet');
      p.box(1, 3, 1, 3, 3, 3, 'teal').box(1, 6, 1, 3, 6, 3, 'coral').at(2, 7, 2, 'yellow');
      p.at(4, 3, 2, 'yellow').at(5, 2, 2, 'yellow').at(6, 1, 2, 'yellow').at(7, 1, 2, 'yellow');
      p.box(5, 1, 5, 5, 3, 5, 'blue').box(7, 1, 5, 7, 3, 5, 'blue').box(5, 4, 5, 7, 4, 5, 'blue').at(6, 2, 5, 'coral');
    },
    // Kütüphane: üst üste kitaplar
    p => p.box(0, 0, 1, 7, 1, 6, 'coral').box(7, 0, 2, 7, 1, 5, 'cream').box(1, 2, 1, 7, 3, 6, 'teal').box(7, 2, 2, 7, 3, 5, 'cream')
      .box(0, 4, 1, 6, 5, 6, 'yellow').box(6, 4, 2, 6, 5, 5, 'cream').box(1, 6, 2, 6, 7, 5, 'violet').box(6, 6, 3, 6, 7, 4, 'cream')
      .box(3, 0, 6, 4, 1, 6, 'dark').at(1, 0, 6, 'glass').at(6, 0, 6, 'glass').at(2, 4, 6, 'glass').at(4, 4, 6, 'glass'),
    // Hastane
    p => p.box(0, 0, 1, 7, 2, 5, 'cream').box(1, 0, 1, 6, 7, 4, 'white').box(1, 8, 1, 6, 8, 4, 'teal')
      .box(2, 4, 4, 2, 6, 4, 'blue').box(5, 4, 4, 5, 6, 4, 'blue').box(3, 5, 4, 4, 5, 4, 'blue')
      .box(3, 0, 5, 4, 1, 5, 'glass').box(2, 2, 6, 5, 2, 6, 'teal').box(6, 3, 2, 6, 3, 3, 'glass').box(6, 5, 2, 6, 5, 3, 'glass').at(1, 1, 5, 'glass').at(6, 1, 5, 'glass')
      .box(2, 9, 2, 2, 9, 2, 'red'),
    // İtfaiye
    p => p.box(0, 0, 1, 7, 3, 5, 'red').box(0, 4, 1, 7, 4, 5, 'cream').box(0, 0, 5, 2, 2, 5, 'white').box(4, 0, 5, 6, 2, 5, 'white').box(0, 1, 5, 2, 1, 5, 'stone').box(4, 1, 5, 6, 1, 5, 'stone')
      .box(0, 5, 1, 2, 8, 3, 'red').box(0, 7, 3, 2, 7, 3, 'glass').box(2, 7, 1, 2, 7, 2, 'glass').box(0, 9, 1, 2, 9, 3, 'yellow').at(1, 10, 2, 'coral')
      .box(4, 0, 6, 6, 1, 7, 'coral').at(6, 1, 7, 'glass').at(4, 2, 6, 'stone').at(5, 2, 6, 'stone'),
    // Stadyum
    p => {
      p.disc(0, 0, 4.4, 'stone').disc(1, 1, 4.4, 'blue').disc(2, 2, 4.4, 'coral').disc(3, 3, 4.4, 'cream');
      p.cut(1, 3, 2, 6, 3, 5).cut(2, 2, 2, 5, 2, 5).cut(2, 1, 2, 5, 1, 5).box(2, 0, 2, 5, 0, 5, 'green').box(3, 0, 2, 3, 0, 5, 'leaf').box(5, 0, 2, 5, 0, 5, 'leaf');
      for (const [x, z] of [[0, 1], [7, 1], [0, 6], [7, 6]]) p.box(x, 3, z, x, 6, z, 'grey').at(x, 7, z, 'yellow');
      p.box(3, 0, 7, 4, 1, 7, 'dark');
    },
    // Rasathane
    p => p.disc(0, 3, 3.7, 'cream').disc(4, 4, 3.7, 'navy').disc(5, 5, 3.3, 'violet').disc(6, 6, 2.6, 'violet').disc(7, 7, 1.6, 'violet')
      .box(3, 5, 4, 4, 7, 7, 'dark').cut(3, 5, 7, 4, 7, 7).box(3, 6, 6, 4, 6, 7, 'yellow').box(3, 0, 7, 4, 1, 7, 'brown').at(1, 2, 6, 'glass').at(6, 2, 6, 'glass'),
    // Müze
    p => {
      p.box(0, 0, 0, 7, 0, 7, 'stone').box(0, 1, 0, 7, 1, 6, 'white').box(1, 2, 0, 6, 4, 4, 'wood').box(3, 2, 4, 4, 3, 4, 'dark');
      for (const x of [0, 2, 5, 7]) p.box(x, 2, 5, x, 4, 5, 'white');
      for (const z of [0, 3]) p.box(7, 2, z, 7, 4, z, 'white').box(0, 2, z, 0, 4, z, 'white');
      p.box(0, 5, 0, 7, 5, 6, 'cream').box(1, 6, 0, 6, 6, 5, 'coral').box(2, 7, 0, 5, 7, 5, 'coral').box(3, 8, 0, 4, 8, 5, 'yellow');
    },
    // Deniz feneri
    p => {
      p.disc(0, 0, 4, 'stone').disc(1, 1, 3.4, 'grey');
      for (let y = 2; y <= 9; y++) p.disc(y, y, y < 5 ? 2.6 : 2.2, (y >> 1) % 2 ? 'coral' : 'white');
      p.disc(10, 10, 3, 'dark').disc(11, 12, 1.6, 'yellow').disc(13, 13, 2.2, 'red').box(3, 14, 3, 4, 14, 4, 'red').box(3, 2, 5, 4, 3, 6, 'brown');
    },
    // Gökdelen
    p => {
      p.box(0, 0, 0, 7, 1, 7, 'stone').box(1, 2, 1, 6, 9, 6, 'blue').box(2, 10, 2, 5, 14, 5, 'teal').box(3, 15, 3, 4, 17, 4, 'yellow').box(3, 18, 3, 3, 20, 3, 'red');
      for (let y = 3; y <= 9; y += 2) p.box(1, y, 6, 6, y, 6, 'glass').box(6, y, 1, 6, y, 6, 'glass').box(1, y, 1, 1, y, 6, 'glass');
      for (let y = 11; y <= 13; y += 2) p.box(2, y, 5, 5, y, 5, 'glass').box(5, y, 2, 5, y, 5, 'glass').box(2, y, 2, 2, y, 5, 'glass');
      p.box(3, 0, 7, 4, 1, 7, 'glass');
    },
  ];

  // Dışarıdan görünmeyen küpleri atar, alttan üste sıralar.
  root.BUILDINGS = DRAW.map(d => {
    const p = pen(); d(p);
    const out = [];
    for (const [k, c] of p.m) {
      const [x, y, z] = k.split(',').map(Number);
      const hid = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, -1]].every(([a, b, e]) => p.m.has(x + a + ',' + (y + b) + ',' + (z + e)));
      if (!hid) out.push({ x, y, z, c });
    }
    out.sort((a, b) => a.y - b.y || a.x + a.z - b.x - b.z);
    return { vox: out, top: Math.max(...out.map(v => v.y)) + 1 };
  });
  root.CITY_COLORS = C;
})(self);
