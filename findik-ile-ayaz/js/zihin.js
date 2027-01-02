/* Zihin: evlerdeki işlerin sayıları, desenleri ve zorluğu. Ekran gerektirmez, node ile sınanır.
   Zorluk 0-3 arasıdır, 1'den başlar: iki iş üst üste ilk denemede olursa artar, bir işte iki kez yanılınca azalır.
   Kayıtta S.ders alanında durur; eski kayıtlarda yoktur, ilk işte açılır. Hiçbir zorluk hikâyeyi kilitlemez. */
(function (kok) {
  'use strict';
  const Z = { rnd: Math.random };
  const r = n => Math.floor(Z.rnd() * n), ara = (a, b) => a + r(b - a + 1), sec = L => L[r(L.length)];
  const kar = L => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  Object.assign(Z, { ara, sec, kar });

  /* ---- Zorluk ---- */
  const ders = S => { const d = S.ders || (S.ders = {}); d.z = d.z || {}; d.s = d.s || {}; d.t = d.t || {}; return d; };
  Z.zor = (S, ad) => { const v = ders(S).z[ad]; return v >= 0 && v <= 3 ? v : 1; };
  Z.bitti = (S, ad, yanlis) => { // bir iş bitti: kaç kez yanılındı
    const d = ders(S); let v = Z.zor(S, ad), s = d.s[ad] || 0;
    if (!yanlis) { if (++s >= 2) { v = Math.min(3, v + 1); s = 0; } } else { s = 0; if (yanlis > 1) v = Math.max(0, v - 1); }
    d.z[ad] = v; d.s[ad] = s;
  };

  /* ---- Çarpım tablosu: 4'lerden 9'lara. Az görülen ve yanılınan önce gelir, böylece bütün tablo dolaşır ---- */
  const TABLO = []; for (let a = 4; a <= 9; a++) for (let b = a; b <= 9; b++) TABLO.push([a, b]);
  Z.TABLO = TABLO; const ad = (a, b) => Math.min(a, b) + 'x' + Math.max(a, b);
  const cift = (S, uygun) => {
    const t = ders(S).t, L = TABLO.filter(([a, b]) => uygun(a, b)), en = Math.min(...L.map(([a, b]) => t[ad(a, b)] || 0)), q = sec(L.filter(([a, b]) => (t[ad(a, b)] || 0) === en));
    return r(2) ? q : [q[1], q[0]];
  };
  Z.tabloYaz = (S, a, b, yanlis) => { if (a < 4 || b < 4 || a > 9 || b > 9) return; const t = ders(S).t, k = ad(a, b); t[k] = (t[k] || 0) + (yanlis ? -1 : 1); };

  /* Zihinden çarpmanın kısa yolu: a tane grup, her birinde b */
  Z.kisayol = (a, b, ad) => {
    if (b > 9) { const o = Math.floor(b / 10) * 10, k = b - o; return k ? `Önce ${a} kere ${o}, ${a * o} eder. Sonra ${a} kere ${k}, ${a * k} eder. İkisini topla.` : `${a} kere ${o / 10}, ${a * o / 10} eder. Sonuna bir sıfır koy.`; }
    if (a === 9) return `10 ${ad} olsaydı ${10 * b} ederdi. Bir ${ad} eksik, ${b} çıkar.`;
    if (a === 8) return `4 ${ad} ${4 * b} eder. 8 ${ad} onun iki katıdır.`;
    if (a === 7) return `5 ${ad} ${5 * b} eder, 2 ${ad} ${2 * b} eder. İkisini topla.`;
    if (a === 6) return `5 ${ad} ${5 * b} eder. Bir ${ad} daha ekle.`;
    if (a === 5) return `10 ${ad} ${10 * b} eder. 5 ${ad} onun yarısıdır.`;
    if (a === 4) return `2 ${ad} ${2 * b} eder. 4 ${ad} onun iki katıdır.`;
    if (a > 10 && a < 20) return `10 ${ad} ${10 * b} eder. ${a - 10} ${ad} daha ${(a - 10) * b} eder. İkisini topla.`;
    return `2 ${ad} ${2 * b} eder. Üstüne ${a - 2} ${ad} daha ekle.`;
  };
  /* Yakın ama yanlış sayılar: bir grup eksik, bir fazla, komşu satır, on kaymış */
  const yakin = (d, L, n) => { const a = [...new Set(kar(L).filter(x => x > 0 && x !== d && Number.isInteger(x)))].slice(0, n); for (let k = 1; a.length < n; k++) if (d + k * 2 !== d && !a.includes(d + k * 2)) a.push(d + k * 2); return kar([d, ...a]); };

  /* ---- Somun Usta'nın siparişleri ---- */
  const CARP = [
    (a, b) => ['masa', `Meydana ${a} masa kuruyoruz. Her masaya ${b} simit koyacağım.`, `${a} masa, her masaya ${b} simit`],
    (a, b) => ['kızak', `Sabah ${a} kızak yola çıkacak. Her kızağa ${b} simit yükleyeceğim.`, `${a} kızak, her kızağa ${b} simit`],
    (a, b) => ['torba', `Kapılara ${a} torba asacağım. Her torbada ${b} simit olacak.`, `${a} torba, her torbada ${b} simit`],
    (a, b) => ['ip', `Simitleri ${a} ipe dizeceğim. Her ipe ${b} simit sığıyor.`, `${a} ip, her ipte ${b} simit`]
  ], CARP2 = [
    (a, b) => ['sandık', `Balıkçılara ${a} sandık göndereceğim. Bir sandık ${b} simit alıyor.`, `${a} sandık, her sandıkta ${b} simit`],
    (a, b) => ['gün', `Dağ evinde ${a} gün kalacaklar. Günde ${b} simit yiyorlar.`, `${a} gün, günde ${b} simit`],
    (a, b) => ['salon', `Kaplıcada ${a} salon var. Her salona ${b} simit gidecek.`, `${a} salon, her salona ${b} simit`]
  ], BOL = [
    (n, b) => [`Değirmene ${n} simit gidecek. Bir tepsiye ${b} simit sığıyor.`, `${n} simit, her tepside ${b} simit`],
    (n, b) => [`Okul ${n} simit istedi. Bir tepsi ${b} simit alıyor.`, `${n} simit, her tepside ${b} simit`],
    (n, b) => [`Kızakçılar ${n} simit ısmarladı. Bir tepside ${b} simit pişiyor.`, `${n} simit, her tepside ${b} simit`]
  ];
  Z.siparis = (S, tur) => {
    const z = Z.zor(S, tur);
    if (tur === 'carp') {
      const [a, b] = z === 0 ? cift(S, (a, b) => a < 7 && b < 8) : z === 1 ? cift(S, (a, b) => a + b > 9) : cift(S, (a, b) => a > 5 || b > 7), [g, metin, kisa] = sec(CARP)(a, b), d = a * b;
      return { tur, a, b, dogru: d, metin, kisa, siklar: yakin(d, [d - b, d + b, d - a, d + a, (a - 1) * (b + 1), d + 10, d - 10], 3), ipucu: Z.kisayol(a, b, g) };
    }
    if (tur === 'carp2') {
      let a, b; do { [a, b] = z === 0 ? [ara(2, 4), ara(11, 15)] : z === 1 ? [ara(3, 5), ara(12, 25)] : z === 2 ? [ara(4, 8), ara(13, 29)] : [sec([6, 7, 8, 9, 11, 12, 20]), ara(13, 39)]; } while (b % 10 === 0 || a * b > 480);
      const [g, metin, kisa] = sec(CARP2)(a, b), d = a * b, o = Math.floor(b / 10) * 10, k = b - o;
      return { tur, a, b, dogru: d, metin, kisa, siklar: yakin(d, [d - 10, d + 10, d + a, d - a, a * o + k, d + 20], 3), ipucu: Z.kisayol(a, b, g) };
    }
    let b, q; if (z < 2) { const c = z === 0 ? cift(S, (a, b) => a < 7 && b < 8 && a * b > 19) : cift(S, (a, b) => a * b > 23); [b, q] = c; } else do { b = ara(4, 8); q = ara(z === 2 ? 11 : 12, z === 2 ? 13 : 14); } while (b * q > 99);
    const n = b * q, [metin, kisa] = sec(BOL)(n, b);
    return { tur: 'bol', n, b, dogru: q, a: q, metin, kisa, ipucu: q > 10 ? `10 tepsi ${10 * b} simit eder. Geriye ${n - 10 * b} simit kalır.` : q > 5 ? `5 tepsi ${5 * b} simit eder. Geriye ${n - 5 * b} simit kalır.` : `2 tepsi ${2 * b} simit eder. ${n} olana kadar devam et.` };
  };

  /* ---- Saat ağırlıkları: seçilenlerin toplamı tam tutmalı, tek bir seçim doğru ---- */
  const altlar = L => { const a = []; for (let m = 1; m < 1 << L.length; m++) a.push([m, L.reduce((t, x, i) => t + (m >> i & 1 ? x : 0), 0)]); return a; };
  Z.agirlik = (S, asiliMi) => {
    const z = Z.zor(S, 'topla'), k = z < 2 ? 2 : 3, n = z === 0 ? 4 : z === 3 ? 6 : 5;
    for (;;) {
      const L = []; while (L.length < n) { const x = ara(z === 0 ? 11 : 13, z === 0 ? 38 : 49); if (!L.includes(x) && (x % 10 || z === 0)) L.push(x); }
      const c = L.slice(0, k), top = c.reduce((a, b) => a + b, 0); if (z > 0 && c.reduce((t, x) => t + x % 10, 0) < 10) continue; // elde gerektirsin
      if (top > (z < 2 ? 88 : 130)) continue;
      const asili = asiliMi ? (z < 2 ? 100 : 150) - top : 0; if (asiliMi && (asili < 11 || asili > 68)) continue;
      if (altlar(L).filter(q => q[1] === top).length !== 1) continue;
      const g = kar(L); return { agirliklar: g, lazim: top, asili, hedef: top + asili, cozum: c.map(x => g.indexOf(x)).sort((a, b) => a - b) };
    }
  };

  /* ---- Mum sırası: boy ve renk kendi düzeninde yineler, biri eksik ---- */
  const tekrar = L => { for (let p = 1; p * 2 <= L.length; p++) if (L.every((x, i) => i < p || x === L[i - p])) return p; return 0; };
  Z.duzenli = sira => !!(tekrar(sira.map(q => q.boy)) && tekrar(sira.map(q => q.renk)));
  Z.mumYeri = s => s.siklar.findIndex(q => q.renk === s.dogru.renk && q.boy === s.dogru.boy); // doğru mumun seçeneklerdeki sırası
  Z.mumlar = S => {
    const z = Z.zor(S, 'oruntu'), n = z < 2 ? 6 : 8;
    for (;;) {
      const R = kar([0, 1, 2]), RP = z === 0 ? sec([[0, 1], [0, 1, 2]]) : z === 1 ? sec([[0, 1, 2], [0, 0, 1], [0, 1, 1]]) : z === 2 ? sec([[0, 1, 2], [0, 0, 1], [0, 1, 1]]) : sec([[0, 0, 1, 2], [0, 1, 0, 2], [0, 1, 2, 2]]), BP = z === 0 ? [1] : z === 1 ? sec([[1], [0, 2]]) : z === 2 ? sec([[0, 2], [0, 1]]) : sec([[0, 1, 2], [2, 0, 1], [0, 0, 2]]);
      const sira = Array.from({ length: n }, (_, i) => ({ renk: R[RP[i % RP.length]], boy: BP[i % BP.length] })), eksik = ara(z === 0 ? n - 2 : 1, n - 1), d = sira[eksik];
      const hep = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== d.renk || b !== d.boy) hep.push({ renk: a, boy: b });
      if (!Z.duzenli(sira) || hep.some(q => Z.duzenli(sira.map((x, i) => i === eksik ? q : x)))) continue;
      const benzer = kar(hep.filter(q => q.renk === d.renk || q.boy === d.boy)); // çeldirici ya rengi ya boyu tutar
      return { sira, eksik, siklar: kar([d, ...benzer.slice(0, 3)]), dogru: d };
    }
  };

  /* ---- Yarım kar tanesi: solu hazır, sağı aynadaki gibi tamamlanır ---- */
  Z.EN = 4; Z.BOY = 5;
  Z.karTanesi = S => {
    const z = Z.zor(S, 'simetri'), w = Z.EN, h = Z.BOY, adet = [7, 9, 10, 11][z], iki = z > 1;
    for (;;) {
      const m = Array.from({ length: h }, () => Array(w).fill(0)), Q = [[ara(1, 3), w - 1]]; m[Q[0][0]][w - 1] = 1; let k = 1;
      for (let g = 0; g < 300 && k < adet; g++) { const [a, b] = sec(Q), [c, e] = sec([[1, 0], [-1, 0], [0, 1], [0, -1]]), y = a + c, x = b + e; const koy = (y, x) => { if (y < 0 || x < 0 || y >= h || x >= w || m[y][x]) return; m[y][x] = 1; k++; Q.push([y, x]); }; koy(y, x); if (z === 0) koy(h - 1 - y, x); }
      if (m.some(s => !s.some(Boolean) || s.every(Boolean))) continue; // her satırda yapılacak bir şey olsun
      if (z > 0 && m.every((s, y) => s.join() === m[h - 1 - y].join())) continue;
      if (iki) { Q.forEach(([y, x]) => { if (r(5) < 2) m[y][x] = 2; }); const n2 = m.flat().filter(v => v === 2).length; if (n2 < 3 || n2 > 6) continue; }
      return { sol: m, sag: m.map(s => s.slice().reverse()), renk: iki ? 2 : 1 };
    }
  };

  /* ---- Pamuk'un sessiz yolu: kapıdan sepete, kendine değmeden ---- */
  Z.yol = S => {
    const n = [8, 10, 12, 14][Z.zor(S, 'iz')], W = 5, H = 6;
    for (;;) {
      const Y = [[2, 5]], var_ = (c, q) => Y.some(a => a[0] === c && a[1] === q);
      for (;;) {
        const [c, q] = Y[Y.length - 1]; if (c === 2 && q === 0) break;
        const L = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [c + a, q + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && !var_(a, b) && Y.filter(e => Math.abs(e[0] - a) + Math.abs(e[1] - b) === 1).length === 1);
        if (!L.length || Y.length >= n) break; Y.push(sec(L));
      }
      const [c, q] = Y[Y.length - 1]; if (c === 2 && q === 0 && Y.length === n) return Y;
    }
  };

  /* ---- Yer değiştiren kalıplar: kor hangisinde kaldı ---- */
  Z.izle = (S, kolay) => {
    const z = Math.max(0, Z.zor(S, 'izle') - (kolay || 0)), n = [3, 3, 4, 5][z], adet = [4, 6, 7, 9][z], bas = r(n), takas = []; let y = bas, son = '';
    while (takas.length < adet) {
      const kendi = r(3) < 2, a = kendi ? y : r(n), b = r(n), k = [a, b].sort((p, q) => p - q).join(); if (a === b || k === son || Math.abs(a - b) > 2) continue;
      takas.push([a, b]); son = k; y = y === a ? b : y === b ? a : y;
    }
    return { n, bas, takas, son: y, ms: [640, 540, 480, 430][z] };
  };

  /* ---- Saatlerin şarkısı ---- */
  Z.sarki = (S, tur) => { const n = [[3, 4], [4, 5], [5, 6], [5, 7]][Z.zor(S, 'sarki')][tur], L = []; while (L.length < n) { const k = r(4); if (k !== L[L.length - 1]) L.push(k); } return L; };

  /* ---- Sayı dizisi: kuralı bul, boş yeri doldur ---- kural: komşular arasındaki farklar */
  Z.dizi = S => {
    const z = Z.zor(S, 'dizi'), n = z < 2 ? 5 : 6;
    for (;;) {
      let a = ara(2, z < 2 ? 20 : 40), F, kural; const k = ara(z ? 4 : 2, z ? 9 : 5), m = ara(2, 6);
      if (z === 0) { F = Array(n - 1).fill(k); kural = `Her adımda ${k} ekleniyor.`; }
      else if (z === 1) { const eks = r(2); if (eks) a += k * n; F = Array(n - 1).fill(eks ? -k : k); kural = eks ? `Her adımda ${k} çıkıyor.` : `Her adımda ${k} ekleniyor.`; }
      else if (z === 2) { if (m === k) continue; F = Array.from({ length: n - 1 }, (_, i) => i % 2 ? -m : k); if (k < m) a += 12; kural = `Sırayla önce ${k} ekleniyor, sonra ${m} çıkıyor.`; }
      else { const b = ara(1, 5); F = Array.from({ length: n - 1 }, (_, i) => b + i); kural = `Eklenen sayı her adımda bir büyüyor: önce ${b}, sonra ${b + 1}.`; }
      const L = [a]; F.forEach(f => L.push(L[L.length - 1] + f)); if (L.some(x => x < 1 || x > 99)) continue;
      const bos = ara(z ? 2 : 3, n - 1), d = L[bos]; return { dizi: L, bos, dogru: d, siklar: yakin(d, [d - 1, d + 1, d + k, d - k, d + 2, d - 2, d + 10], 3), kural };
    }
  };

  /* ---- Süre: başlama saatine dakika eklemek ---- saatler gece yarısını geçmez */
  Z.saat = dk => Math.floor(dk / 60) + '.' + String(dk % 60).padStart(2, '0');
  Z.sure = S => {
    const z = Z.zor(S, 'sure');
    for (;;) {
      const bas = ara(18, 21) * 60 + (z === 0 ? sec([0, 30]) : z === 1 ? sec([0, 15, 30, 45]) : ara(1, 11) * 5), sure = z === 0 ? sec([30, 60, 90]) : z === 1 ? sec([15, 30, 45, 60]) : z === 2 ? ara(5, 11) * 5 : ara(13, 26) * 5, son = bas + sure;
      if (z === 2 && Math.floor(bas / 60) === Math.floor(son / 60)) continue; const L = kar([...new Set([son - 60, son + 60, son - 10, son + 10, son + 15, son - 15].filter(x => x > bas && x < 24 * 60 && x !== son))]).slice(0, 3); if (son >= 24 * 60 || L.length < 3) continue;
      const kalan = 60 - bas % 60; return { bas, sure, son, dogru: Z.saat(son), siklar: kar([son, ...L]).map(Z.saat), ipucu: sure > kalan && kalan < 60 ? `Saat ${Z.saat(bas + kalan)} olana kadar ${kalan} dakika var. Geriye ${sure - kalan} dakika kalıyor.` : sure >= 60 ? `Önce bir saat ekle: ${Z.saat(bas + 60)}. Sonra kalan dakikaları ekle.` : `Yalnız dakikaları topla: ${bas % 60} ile ${sure}. Altmış dakika bir saat eder.` };
    }
  };

  /* ---- Kesir: bütünün bir parçası ---- 12 dilimin dörtte üçü */
  Z.PAY = { '1/2': 'yarısı', '1/3': 'üçte biri', '1/4': 'dörtte biri', '2/3': 'üçte ikisi', '3/4': 'dörtte üçü', '1/5': 'beşte biri', '2/5': 'beşte ikisi', '3/5': 'beşte üçü' };
  Z.kesir = S => { const z = Z.zor(S, 'kesir'), [p, q] = sec([[[1, 2], [1, 4]], [[1, 2], [1, 3], [1, 4]], [[2, 3], [3, 4], [1, 5]], [[2, 3], [3, 4], [2, 5], [3, 5]]][z]), k = ara(z ? 3 : 2, [5, 6, 7, 9][z]), n = k * q, d = k * p; return { n, p, q, ad: Z.PAY[p + '/' + q], dogru: d, siklar: yakin(d, [n - d, k, d + 1, d - 1, d + k, d + 2, n / 2].filter(x => x < n), 3), ipucu: `${n} dilimi ${q} eşit gruba ayır, her grupta ${k} dilim olur.` + (p > 1 ? ` Senden ${p} grup isteniyor.` : '') }; };
  /* ---- Derinlik: inilen ve çıkılan metreler ---- */
  Z.derin = S => { const z = Z.zor(S, 'derin'); for (;;) { const a = ara(z ? 14 : 8, [20, 45, 60, 85][z]), b = ara(z ? 6 : 3, [9, 19, 28, 38][z]), c = ara(z ? 4 : 2, [6, 18, 27, 36][z]), d = a + b - c; if (c >= a || d === a || d < 3 || (z && (a % 10) + (b % 10) < 10)) continue; return { a, b, c, dogru: d, siklar: yakin(d, [a + b, a - b + c, d + 10, d - 10, d + 1, d - 1, a + b + c], 3), ipucu: `İnince sayı büyür: ${a} ile ${b}, ${a + b} eder. Çıkınca küçülür: ${c} çıkar.` }; } };
  /* ---- Para üstü ---- */
  Z.para = S => { const z = Z.zor(S, 'para'), v = [20, 50, 100, 200][z]; for (;;) { const n = z ? ara(2, z + 2) : 2, f = ara(z ? 6 : 3, [9, 19, 28, 38][z]), t = n * f, d = v - t; if (d < 3 || d > v * .6 || t % 10 === 0) continue; const o = Math.ceil(t / 10) * 10; return { n, f, v, dogru: d, siklar: yakin(d, [d + 10, d - 10, t, d + 1, d - 1, v - f, d + 2], 3), ipucu: `${n} bilet ${t} lira eder. ${t} liradan ${o} liraya ${o - t} lira var` + (v > o ? `, oradan ${v} liraya ${v - o} lira daha.` : '.') }; } };
  /* ---- Hafta ve gün ---- */
  Z.hafta = S => { const z = Z.zor(S, 'hafta'), h = ara(2, [3, 5, 8, 11][z]), g = ara(z ? 1 : 0, 6), d = h * 7 + g; return { h, g, dogru: d, siklar: yakin(d, [d + 7, d - 7, h * 5 + g, d + 1, d - 1, h * 7, h * 10 + g].filter(x => x !== d), 3), ipucu: `Bir hafta 7 gündür. ${h} hafta ${h * 7} gün eder.` + (g ? ` Üstüne ${g} gün ekle.` : '') }; };
  /* İki adımlı iş: a kutuda b'şer tane, sonra c tanesi eksilir */
  Z.iki = S => { const z = Z.zor(S, 'iki'), a = ara(z ? 3 : 2, [5, 6, 8, 9][z]), b = ara(z ? 4 : 3, [5, 7, 8, 9][z]), c = ara(2, [4, 7, 9, 14][z]), t = a * b, d = t - c; if (d < 3 || c % b === 0) return Z.iki(S); return { a, b, c, dogru: d, siklar: yakin(d, [t, t + c, d + b, d - b, d + 1, d - 1, d + 2], 3), ipucu: `Önce hepsini bul: ${a} çarpı ${b}, ${t} eder. Sonra ${c} tanesini çıkar.` }; };
  /* Tarif: n kişiye k ölçü gerekiyorsa m kişiye kaç ölçü gerekir (m, n'nin c katı) */
  Z.tarif = S => { const z = Z.zor(S, 'tarif'), n = ara(2, [3, 4, 5, 6][z]), c = ara(2, [3, 4, 6, 7][z]), m = n * c; let k = ara(2, [4, 6, 8, 9][z]); if (k === n) k++; const d = k * c; return { n, k, m, c, dogru: d, siklar: yakin(d, [k + m - n, m, d + k, d - k, k * n, d + 1, d - 1, d + 2], 3), ipucu: `${n} çarpı ${c}, ${m} eder. Öbür sayıyı da ${c} ile çarp: ${k} çarpı ${c}.` }; };
  /* Dikdörtgenin çevresi */
  Z.cevre = S => { const z = Z.zor(S, 'cevre'), b = ara(2, [4, 7, 12, 18][z]), a = b + ara(1, [4, 6, 9, 14][z]), d = 2 * (a + b); return { a, b, dogru: d, siklar: yakin(d, [a + b, a * b, 2 * a + b, a + 2 * b, d + 2, d - 2, d + 4], 3), ipucu: `Bir uzun ve bir kısa kenar ${a + b} metre eder. Karşıda aynısından bir çift daha var.` }; };
  /* En yakın onluğa (ya da yüzlüğe) yuvarlama */
  Z.yuvarla = S => { const z = Z.zor(S, 'yuvarla'), b = z > 2 ? 100 : 10; let n; do { n = ara(z > 2 ? 110 : 11, [49, 99, 499, 989][z]); } while (n % b === 0 || n % b === b / 2); const d = Math.round(n / b) * b, lo = Math.floor(n / b) * b, hi = lo + b; return { n, b, dogru: d, siklar: yakin(d, [d === lo ? hi : lo, d + 2 * b, d - 2 * b, d + 3 * b, d + 4 * b].filter(x => x > 0), 3), ipucu: `${n}, ${lo} ile ${hi} arasında duruyor. Hangisine daha yakın, say bakalım.` }; };
  /* Eşit paylaşma: toplayıp kişi sayısına bölmek */
  Z.ort = S => { const z = Z.zor(S, 'ort'), k = [2, 3, 3, 4][z], d = ara(4, [8, 9, 14, 19][z]); for (;;) { const L = Array.from({ length: k - 1 }, () => ara(1, 2 * d - 1)), t = k * d, s = t - L.reduce((a, b) => a + b, 0); if (s < 1 || s > 2 * d + 3 || new Set([...L, s]).size < k) continue; L.push(s); return { L, k, dogru: d, siklar: yakin(d, [t, d + 1, d - 1, d + 2, d - 2, d + 3], 3), ipucu: `Hepsini topla: ${t} eder. Sonra bunu ${k} eşit parçaya böl.` }; } };
  /* Metreyi santimetreye çevirmek */
  Z.olcu = S => { const z = Z.zor(S, 'olcu'), a = ara(2, [6, 7, 9, 9][z]), b = z === 0 ? 0 : z === 1 ? ara(1, 9) * 10 : z === 2 ? ara(11, 98) : ara(1, 9), d = a * 100 + b; return { a, b, dogru: d, siklar: yakin(d, [a * 10 + b, a * 100 + (b < 10 ? b * 10 : 0) || a * 1000, a * 1000 + b, d + 100, d - 100, d + 10].filter(x => x !== d), 3), ipucu: `Bir metre 100 santimdir. ${a} metre ${a * 100} santim eder.` + (b ? ` Üstüne ${b} santim ekle.` : '') }; };
  /* Eksik çarpan: a kere kaç, c eder? */
  Z.eksik = S => { const z = Z.zor(S, 'eksik'), a = ara(z ? 3 : 2, [5, 6, 8, 9][z]), d = ara(z ? 3 : 2, [6, 9, 9, 12][z]), c = a * d, r = d === 5 ? 4 : 5; return { a, c, dogru: d, siklar: yakin(d, [d + 1, d - 1, d + 2, d - 2, c - a, d + 3], 3), ipucu: `${a} kere ${r}, ${a * r} eder. ${c} için oradan ${d > r ? 'ileri' : 'geri'} say.` }; };
  /* Yaş: kardeşin bugünkü yaşı, sonra geçen yıllar */
  Z.yas = S => { const z = Z.zor(S, 'yas'), i = z > 1 && r(2) ? -1 : 1, f = ara(2, [5, 8, 12, 19][z]), x = ara(6, [12, 19, 38, 57][z]) + (i < 0 ? f : 0), y = ara(2, [5, 9, 15, 25][z]), d = x + i * f + y; return { x, f, i, y, dogru: d, siklar: yakin(d, [x + y, x + i * f, x - i * f + y, d + 1, d - 1, d + 10, d + 2], 3), ipucu: `Önce bugünkü yaşını bul: ${x + i * f}. Sonra ${y} yıl ekle.` }; };
  /* Toplamı ve farkı bilinen iki sayı */
  Z.paylas = S => { const z = Z.zor(S, 'paylas'), f = ara(1, [3, 5, 9, 15][z]) * 2, a = ara(z ? 5 : 3, [9, 16, 32, 48][z]), b = a + f, cok = r(2), d = cok ? b : a; return { t: a + b, f, cok, dogru: d, siklar: yakin(d, [cok ? a : b, (a + b) / 2, a + b - f, d + 1, d - 1, d + 2], 3), ipucu: `Fazla olan ${f} taneyi kenara ayır, ${a * 2} kalır. Onu ikiye böl: ${a}.` + (cok ? ` Sonra ${f} ekle.` : '') }; };
  /* Köşesi kesilmiş kâğıdın alanı */
  Z.alan = S => { const z = Z.zor(S, 'alan'), a = ara(4, [6, 8, 10, 12][z]), b = ara(3, [5, 7, 9, 10][z]), c = ara(1, Math.min(a - 2, [2, 2, 3, 5][z])), d = ara(1, Math.min(b - 1, [1, 2, 3, 4][z])), k = a * b - c * d; return { a, b, c, d, dogru: k, siklar: yakin(k, [a * b, a * b - c - d, k + 2, k - 1, 2 * (a + b), k + 5], 3), ipucu: `Bütün kâğıtta ${a} kere ${b}, yani ${a * b} kare var. Kesilen ${c * d} kareyi çıkar.` }; };
  /* İşlem sırası: önce çarpma */
  Z.islem = S => { const z = Z.zor(S, 'islem'), b = ara(2, [5, 6, 9, 9][z]), c = ara(2, [4, 7, 8, 12][z]), i = z > 1 && r(2) ? -1 : 1, a = i < 0 ? b * c + ara(3, 30) : ara(2, [9, 19, 40, 80][z]), d = a + i * b * c; return { a, b, c, i, dogru: d, siklar: yakin(d, [Math.abs(a + i * b) * c, a + b + c, d + 10, d - 10, d + b, d - c], 3), ipucu: `Önce çarpma yapılır: ${b} kere ${c}, ${b * c} eder. Sonra ${i < 0 ? `${a} sayısından çıkar` : `${a} ile topla`}.` }; };
  /* Kutulara bölününce artan */
  Z.kalan = S => { const z = Z.zor(S, 'kalan'), b = ara(z ? 4 : 3, [5, 7, 9, 12][z]), q = ara(2, [5, 8, 9, 12][z]), d = ara(1, b - 1), n = b * q + d; return { n, b, dogru: d, siklar: yakin(d, [b - d, q, d + 1, d - 1, d + 2, d + 3], 3), ipucu: `${b} kere ${q}, ${b * q} eder. ${n} olması için kaç tane daha var?` }; };
  /* Sıfırın altından ısınma */
  Z.isi = S => { const z = Z.zor(S, 'isi'), x = ara(2, [5, 9, 15, 24][z]), y = ara(1, [5, 9, 14, 20][z]), d = x + y; return { x, y, dogru: d, siklar: yakin(d, [Math.abs(y - x), y, x, d + 1, d - 1, d + 10], 3), ipucu: `Eksi ${x} dereceden sıfıra ${x} adım var. Sıfırdan ${y} dereceye ${y} adım daha.` }; };

  /* İki işin yeniden aynı ana gelmesi: ortak kat */
  Z.birlikte = S => { const z = Z.zor(S, 'birlikte'), [a, b] = sec([[[2, 3], [2, 5], [3, 4], [2, 4]], [[3, 5], [4, 6], [3, 4], [4, 5]], [[6, 8], [4, 10], [6, 9], [5, 8]], [[8, 12], [9, 12], [10, 15], [12, 18]]][z]), e = (x, y) => (y ? e(y, x % y) : x), d = a * b / e(a, b); return { a, b, dogru: d, siklar: yakin(d, [a + b, d + a, d + b, d * 2, d - 1, d + 1], 3), ipucu: `${b} günde bir olanı say: ${b}, ${b * 2}, ${b * 3}… Hangisi ${a} günde bir olana da denk gelir?` }; };
  /* Yüzde: yarım, çeyrek, onda bir */
  Z.yuzde = S => { const z = Z.zor(S, 'yuzde'), p = sec([[50, 10], [50, 25, 10], [25, 20, 75], [20, 30, 75, 40]][z]), k = p % 25 ? 10 : p === 50 ? 2 : 4, n = k * ara(z ? 3 : 2, [8, 12, 15, 24][z]), d = n * p / 100; return { n, p, dogru: d, siklar: yakin(d, [n - d, n / k, d + k, d + 1, d - 1, d + 2, d * 2], 3), ipucu: p === 50 ? `Yüzde 50 yarısı demektir. ${n} sayısını ikiye böl.` : `${n} sayısını ${k} eşit parçaya böl: ${n / k}.` + (p * k / 100 > 1 ? ` Bunun ${p * k / 100} katını al.` : ' Bir parçası yeter.') }; };
  /* Gece yarısını aşan süre, saat olarak */
  Z.gece = S => { const z = Z.zor(S, 'gece'), y = ara([20, 20, 19, 18][z], 23), k = ara([5, 6, 6, 5][z], [8, 9, 10, 11][z]), d = k + 24 - y; return { y, k, dogru: d, siklar: yakin(d, [y - k, 24 - y, k, d + 1, d - 1, d + 2], 3), ipucu: `Gece yarısına kadar ${24 - y} saat var. Sonra sabaha kadar ${k} saat daha.` }; };
  /* İki çeşit biletin toplamı */
  Z.bilet = S => { const z = Z.zor(S, 'bilet'), x = ara(2, [4, 6, 9, 12][z]), y = ara(2, [3, 5, 6, 8][z]), a = ara(1, [3, 4, 6, 8][z]), b = ara(2, [4, 6, 8, 9][z]), d = a * x + b * y; return { a, b, x, y, dogru: d, siklar: yakin(d, [(a + b) * (x + y), a * x + y, d + x, d - y, d + 10, d + 1, d - 1], 3), ipucu: `Önce büyükleri bul: ${a} kere ${x}, ${a * x} eder. Sonra çocukları: ${b} kere ${y}, ${b * y} eder.` }; };
  /* Küplerden örülen bloğun küp sayısı */
  Z.hacim = S => { const z = Z.zor(S, 'hacim'), a = ara(2, [4, 5, 6, 8][z]), b = ara(2, [3, 4, 5, 6][z]), c = ara(2, [2, 4, 5, 5][z]), d = a * b * c; return { a, b, c, dogru: d, siklar: yakin(d, [a * b, a + b + c, a * b + c, d + a * b, d - a, d + b], 3), ipucu: `Bir katta ${a} kere ${b}, yani ${a * b} taş var. ${c} kat olduğuna göre ${c} ile çarp.` }; };

  /* ---- Para işleri (3. sınıf, madenî ve kâğıt paralar: MAT.3.1.16) ---- */
  const PR = [5, 10, 20, 50];
  Z.kurus = S => { const z = Z.zor(S, 'kurus'), a = ara(1, [3, 5, 9, 15][z]), b = ara(1, 19) * 5, d = a * 100 + b; return { a, b, dogru: d, siklar: yakin(d, [a * 10 + b, d + 100, d - 100, a * 1000 + b, d + 5, a + b], 3), ipucu: `1 lira 100 kuruş eder. Önce ${a} liranın kaç kuruş olduğunu bul, sonra ${b} kuruşu ekle.` }; };
  Z.ustu = S => { const z = Z.zor(S, 'ustu'), v = [20, 50, 100, 200][z]; for (;;) { const f = ara(v * .35 | 0, v - 3), d = v - f, o = Math.ceil(f / 10) * 10; if (f % 10 === 0) continue; return { f, v, dogru: d, siklar: yakin(d, [d + 10, d - 10, f, d + 1, d - 1, d + 2], 3), ipucu: `${f} liradan başla, ${v} liraya kadar say. Önce ${o} liraya çık, sonra onar onar ilerle.` }; } };
  Z.toplam3 = S => { const z = Z.zor(S, 'toplam3'), M = [9, 18, 38, 58][z], x = ara(3, M), y = ara(3, M), w = ara(2, M), d = x + y + w; return { x, y, w, dogru: d, siklar: yakin(d, [x + y, d + 10, d - 10, y + w, d + 1, d - 1], 3), ipucu: `Önce iki fiyatı topla: ${x} ile ${y}, ${x + y} eder. Üstüne ${w} lira daha ekle.` }; };
  Z.tane = S => { const z = Z.zor(S, 'tane'), b = PR[ara(0, [1, 2, 3, 3][z])], k = ara(2, [5, 7, 9, 12][z]), q = Math.min(k, 200 / b), n = b * q; return { n, b, dogru: q, siklar: yakin(q, [q + 1, q - 1, q + 2, b, q * 2, q + 5], 3), ipucu: `${b} liraları üst üste say: ${b}, ${b * 2}… ${n} liraya kaç sayışta varıyorsun?` }; };
  Z.madeni = S => { const z = Z.zor(S, 'madeni'), c = z ? [50, 25][ara(0, 1)] : 50, e = 100 / c, d = ara(2, [5, 8, 10, 15][z]), n = d * e; return { n, c, dogru: d, siklar: yakin(d, [n, d + 1, d - 1, d * 2, d + 5, d + 2], 3), ipucu: `${e} tane ${c} kuruş 1 lira eder. ${n} tane para kaç tane ${e} tanelik küme olur?` }; };
  Z.karma = S => { const z = Z.zor(S, 'karma'), x = PR[ara(1, [1, 2, 3, 3][z])], y = x > 10 ? [5, 10][ara(0, 1)] : 5, a = ara(1, [3, 3, 3, 3][z]), b = ara(2, [3, 4, 5, 6][z]), t = ara(1, [3, 4, 4, 4][z]), d = a * x + b * y + t; return { a, x, b, y, t, dogru: d, siklar: yakin(d, [a + b + t, d + 5, d - 5, d + 10, a * x + b * y, d + 1], 3), ipucu: `Büyük paradan başla: ${a} tane ${x} lira, ${a * x} lira eder. Sonra ${b} tane ${y} lirayı, en son birleri ekle.` }; };
  Z.harca = S => { const z = Z.zor(S, 'harca'), v = [20, 50, 100, 200][z]; for (;;) { const x = ara(3, v * .6 | 0), y = ara(2, v * .5 | 0), d = v - x - y; if (d < 2 || d === x || d === y) continue; return { v, x, y, dogru: d, siklar: yakin(d, [v - x, v - y, x + y, d + 10, d - 10, d + 1], 3), ipucu: `İki harcamayı topla: ${x} ile ${y}, ${x + y} eder. Bunu ${v} liradan çıkar.` }; } };
  Z.gun = S => { const z = Z.zor(S, 'gun'), a = ara(2, [5, 6, 9, 9][z]), d = ara(3, [6, 8, 10, 14][z]), h = a * d; return { a, h, dogru: d, siklar: yakin(d, [d + 1, d - 1, h - a, a, d + 2, d * 2], 3), ipucu: `Her gün ${a} lira: ${a}, ${a * 2}, ${a * 3}… ${h} liraya varana kadar kaç gün geçtiğini say.` }; };
  /* Tam ödeme: eldeki paralardan tutarı oluşturan tek seçim */
  Z.ode = S => { const z = Z.zor(S, 'ode'), P = [[1, 5, 10, 20], [1, 5, 10, 20, 50], [1, 5, 10, 20, 50, 100], [1, 5, 10, 20, 50, 100]][z], k = [2, 3, 3, 4][z]; for (;;) { const L = kar(P), c = kar(L.map((_, i) => i)).slice(0, k).sort((a, b) => a - b), h = c.reduce((t, i) => t + L[i], 0); if (h > 200) continue; return { agirliklar: L, cozum: c, hedef: h, lazim: h, asili: 0 }; } };

  /* ---- Fırındaki odunların dizilişi: hepsi çözülür (sınaması testler/ içinde) ---- */
  Z.KUTUK = [
    ['#..OOO...', '...TTT...', '..#......', '..L..L#..', '....L....', '#..#...#.'], ['#..OOO...', '...TTT...', '#.L.L....', '.........', '..#.L.#..', '..#.....#'], ['#..OOO...', '...TTT...', '...L.L..#', '........#', '#.L......', '.#...#...'],
    ['#..OOO...', '...TTT...', '...#..L..', '...LL..#.', '#........', '..#...#..'], ['#..OOO...', '...TTT...', '..L.L....', '...L#..#.', '......#..', '.#....#..']
  ].map(L => ['###OOO###', ...L, '....D....']);

  if (typeof module !== 'undefined' && module.exports) module.exports = Z; else kok.K.zihin = Z;
})(this);
