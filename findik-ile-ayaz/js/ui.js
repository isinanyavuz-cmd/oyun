/* Arayüz: videodaki yazı kutusu gibi beyaz konuşma kutusu, üstünde piksel kişi, kenarında biriken kar.
   Geçişler ve son yazı da aynı kar ızgarasını kullanır. */
(function () {
  'use strict';
  const K = window.K, $ = id => document.getElementById(id), UI = (K.ui = {});
  K.az = matchMedia('(prefers-reduced-motion: reduce)').matches; // az hareket isteyen oyuncu
  UI.nesil = 0; UI.durak = false; UI.kapandi = 0; // nesil değişince eski oyunun bekleyen sahneleri uyanmaz
  const C = { w: '#eaf2fb', s: '#c3d9ee', h: '#4e4e48', H: '#6d6d66', c: '#cc6c58', d: '#b05746', n: '#cc8478', e: '#2a1512', t: '#fcdecc', g: '#97978c', k: '#ffffff', l: '#fbd5bf', b: '#dbe7f3' };

  /* Piksel kişiler. Kardan adam, videodaki çizimin ölçülerine sadık. */
  const SP = {
    ayaz: ['.....hhhh......', '.....hhhh......', '.....hhhh......', '...hhhhhhhh....', '....swwwww.....', '....swewweww...', '....swwwwnnnn..', '....sswwwws....', '...swwwwwwws...', '...swwwwewwww..', '..sswwwwwwwww..', '..sswwwwewwww..', '..ssswwwwwwws..', '.sswwwwwwwwwww.', '.sswwwwwwwwwwww', '.ssswwwwwwwwwww', '.sssssssswwwwws'],
    bassiz: ['...............', '...............', '...............', '...............', '...............', '...............', '...............', '....sswwwws....', '...swwwwwwws...', '...swwwwwwwww..', '..sswwwwwwwww..', '..sswwwwwwwww..', '..ssswwwwwwws..', '.sswwwwwwwwwww.', '.sswwwwwwwwwwww', '.ssswwwwwwwwwww', '.sssssssswwwwws'],
    findik: ['......k......', '.....ccc.....', '....ccccc....', '...ccccccc...', '..cckkkkkcc..', '..cktttttkc..', '..cktettetkc.', '..cktttttkc..', '...ckkkkkc...', '...ccccccc...', '..cccceccccc.', '..hccccccch..', '...cccecccl..', '..kkkkkkkkhl.', '....hh.hh.hh.', '....hh.hh....'],
    nine: ['.....bb......', '....bbbb.....', '...bbbbbb....', '..bbbbbbbb...', '..bttttttb...', '..bhhthhtb...', '..bhlhhlhb...', '...tttntt....', '...hhhhhh....', '..hhhhhhhh...', '..sbbbbbbs...', '..sbbbbbbs...', '..sbbbbbbs...', '..kkkkkkkk...', '...hh..hh....'],
    usta: ['...wwwwww....', '..swwwwwww...', '..swwwwwww...', '...swwwww....', '...tttttt....', '...tetett....', '...tttntt....', '...hhhhhh....', '...tttttt....', '..sswwwwbb...', '..sswwwwbb...', '..tswwwwbt...', '..sswwwwbb...', '...swwwww....', '...hh..hh....'],
    kandil: ['...hhhhhh....', '..hhhhhhhh...', '..hhhhhhhh...', '...tttttt....', '...tetett....', '...tttntt....', '...ggwwgg....', '..swwwwwws...', '..HwwwwwwH...', '..HHwwwwHH...', '..HHHwwHHH...', '..HHHHHHHH...', '..HHHHHHHH...', '..HHHHHHHH...', '...hh..hh....'],
    kedi: ['..............', '..............', '.h...h........', '.hs.sh......h.', '.swwww......h.', '.sewew......s.', '.swcwwsshhhss.', '.sswwwwwhhwww.', '..swwwwwwwwss.', '..sw.sw.sw.sw.', '..ss.ss.ss.ss.']
  };
  Object.assign(SP, {
    tilki: ['.h.......h...', '.cc.....cc...', '.ccc...ccc...', '.ccccccccc...', '.cceccceccc..', '.ckcccccckc..', '..kkkekkkk...', '...kkkkkk....', '...cccccc..kk', '..cckkkccc.kc', '..cckkkccccc.', '..ccccccccc..', '..hh....hh...'],
    paytak: ['....hhhhh....', '...hhhhhhh...', '...hkkhkkh...', '...hkekekh...', '...hkcccckk..', '..ccccccccc..', '..hkkkkkcch..', '.hhkkkkkcchh.', '.hhkkkkkkkhh.', '.h.kkkkkkk.h.', '...kkkkkkk...', '...hkkkkkh...', '...cc...cc...'],
    poyraz: ['...cccccc....', '..cccccccc...', '..cccccccc...', '..hhhhhhhh...', '..hhtttthh...', '...tetett....', '...tttntt....', '...tttttt....', '..cccccccc...', '..bbbbbbbb...', '..bbbbbbbb...', '..bbbbbbbbt..', '..bbbbbbbb...', '...hh..hh....', '...hh..hh....'],
    kral: ['..l..l..l....', '..llllllll...', '..llllllll...', '..kkkkkkkk...', '.kkkkkkkkkk..', '.kkeekkeekk..', '.kkeekkeekk..', '.kkkkcckkkk..', 'cckhhhhhhkcc.', 'cckkkkkkkkcc.', '.skkkkkkkks..', '..sssssssss..'],
    baykus: ['..g......g...', '..gkkkkkkg...', '..kkkkkkkk...', '..lllkklll...', '..lelkklel...', '..lllcclll...', '..kkkcckkk...', '.gkkkkkkkkg..', '.gkgkkgkkkg..', '.gkkkgkkgkg..', '.gkkkkkkkkg..', '..kkkkkkkk...', '...cc..cc....']
  });
  UI.kisiEkle = (k, ad, r) => { ADI[k] = ad; if (r) SP[k] = r; }; // sonraki bölümlerin kişileri
  UI.sprite = function (cv, name, px) {
    const r = SP[name] || SP.findik, w = Math.max(...r.map(a => a.length)), dpr = Math.min(3, window.devicePixelRatio || 1);
    px = px || 3; cv.width = w * px * dpr; cv.height = r.length * px * dpr; cv.style.width = w * px + 'px'; cv.style.height = r.length * px + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr); g.clearRect(0, 0, 999, 999);
    r.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (C[row[x]]) { g.fillStyle = C[row[x]]; g.fillRect(x * px, y * px, px + .02, px + .02); } });
  };

  /* Konuşurken Ayaz'da yalnız o ana dek takılan parçalar görünür */
  const ayazSimdi = () => { const v = UI.ayaz || {}; SP.ayazSimdi = SP.ayaz.map((r, y) => { if (!v.sapka && y < 4) return '.'.repeat(15); if (!v.havuc) r = r.replace('nnnn', 'ww..'); if (!v.komur) r = r.replace(/e/g, 'w'); return r; }); return 'ayazSimdi'; };

  /* HUD'daki parça simgeleri */
  const IC = {
    sapka: ['..hhhh..', '..hhhh..', '..hhhh..', '..cccc..', 'hhhhhhhh', '........'],
    havuc: ['.H......', 'HHcc....', '.ccccc..', '.cccccc.', '..ccc...', '........'],
    komur: ['..hh....', '.hhhh...', '.hhhh.hh', '..hh.hhh', '.....hhh', '........'],
    atki: ['.cccccc.', 'cc....cc', '.cccccc.', '....cc..', '....cc..', '....dd..'],
    tane: ['..g..g..', '.g.gg.g.', '..gccg..', '..gccg..', '.g.gg.g.', '..g..g..'],
    kor: ['...c....', '..ccc...', '.cclcc..', '.clllc..', '..ccc...', '........']
  };
  UI.ICONS = IC;
  UI.icon = function (cv, name, dolu) {
    const px = 3, r = IC[name], dpr = Math.min(3, window.devicePixelRatio || 1); cv.width = 8 * px * dpr; cv.height = 6 * px * dpr; cv.style.width = 8 * px + 'px'; cv.style.height = 6 * px + 'px';
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    r.forEach((row, y) => { for (let x = 0; x < 8; x++) if (row[x] !== '.') { g.fillStyle = dolu ? C[row[x]] : '#dfe5ea'; g.fillRect(x * px, y * px, px, px); } });
  };

  /* Kenarda biriken kar: videoda yazı kutusunun üstüne konan noktalar */
  UI.karla = function (el, n) {
    let k = el.querySelector(':scope>.kenar'); if (!k) { k = document.createElement('div'); k.className = 'kenar'; k.setAttribute('aria-hidden', 'true'); el.appendChild(k); }
    k.textContent = ''; const W = Math.max(40, el.clientWidth - 40), col = Math.floor(W / K.CELL);
    for (let i = 0; i < n; i++) { const d = document.createElement('i'), b = Math.random() < .35; d.style.left = 20 + (Math.random() * col | 0) * K.CELL + 'px'; if (b) d.className = 'b'; d.style.animationDelay = (Math.random() * 2.4) + 's'; k.appendChild(d); }
  };

  /* Konuşma kutusu */
  const ADI = { ayaz: 'Ayaz', bassiz: '???', findik: 'Fındık', nine: 'Zemberek Nine', usta: 'Somun Usta', kandil: 'Kandil Dede', kedi: 'Pamuk', tilki: 'Kıvılcım', paytak: 'Paytak Anne', poyraz: 'Poyraz', kral: 'Kral Topaç', baykus: 'Baykuş', kapi: 'Kapibara' };
  let q = null; UI.konusuyor = false;
  /* Cümle kutuya baştan bütünüyle dizilir, harfler sırayla görünür olur. Böylece sözcük yarıda alt satıra kaymaz, kutu da büyümez. */
  const gor = document.createElement('span'), sak = document.createElement('span'); sak.className = 'sakli'; $('metin').append(gor, sak);
  const yazdir = (s, n) => { gor.textContent = s.slice(0, n); sak.textContent = s.slice(n); };
  UI.say = function (lines) { // lines: [[kim, metin], ...]
    if (!Array.isArray(lines[0])) lines = [lines];
    return new Promise(res => {
      const eski = q; if (eski) { clearInterval(eski.iv); eski.res(); }
      q = { lines, i: -1, res, iv: 0, full: true }; UI.konusuyor = true; document.body.classList.add('konus'); $('kutu').hidden = false; ileri();
    });
  };
  function ileri() {
    if (!q) return;
    if (!q.full) { q.full = true; clearInterval(q.iv); yazdir(q.txt, q.txt.length); $('devam').classList.add('gor'); return; }
    q.i++;
    if (q.i >= q.lines.length) { const r = q.res; clearInterval(q.iv); q = null; UI.konusuyor = false; UI.kapandi = performance.now(); $('kutu').hidden = true; document.body.classList.remove('konus'); r(); return; }
    const [kim, txt] = q.lines[q.i], not = kim === 'not' || kim === '';
    $('kim').textContent = not ? '' : (ADI[kim] || kim); $('kim').hidden = not; $('kutu').classList.toggle('anlati', not);
    const s = $('kisi'); s.hidden = !SP[kim]; if (SP[kim]) UI.sprite(s, kim === 'ayaz' ? ayazSimdi() : kim, 4);
    UI.karla($('kutu'), 16 + q.i * 3);
    q.txt = txt; q.full = false; let n = 0; yazdir(txt, 0); $('devam').classList.remove('gor'); $('okuma').textContent = (not ? '' : (ADI[kim] || kim) + ': ') + txt;
    q.iv = setInterval(() => { n += 1; if (n % 3 === 0) K.ses.harf(); yazdir(txt, n); if (n >= txt.length) { clearInterval(q.iv); q.full = true; $('devam').classList.add('gor'); } }, K.hizli ? 1 : 24);
  }
  UI.ileri = ileri;

  /* Kısa bildirim. Görev yazısı uzayıp yoluna çıkarsa onun altına iner */
  UI.bildirYer = () => { const q = $('sol').getBoundingClientRect(); $('bildirim').style.top = H > 520 && !document.body.classList.contains('icerde') && q.right > (W - Math.min(520, W * .92)) / 2 ? Math.max(W <= 700 ? 150 : 92, Math.ceil(q.bottom) + 8) + 'px' : ''; };
  let bt = 0;
  UI.bildir = function (m, ms) { const b = $('bildirim'); b.textContent = m; UI.bildirYer(); b.classList.add('gor'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('gor'), Math.max(ms || 3200, m.length * 62)); }; // uzun cümle okunacak kadar kalır

  /* Ekranın ortasında bir an görünen büyük yazı: ekrana sığacak en büyük tam piksel boyuyla */
  UI.vur = function (x) {
    const e = $('vurus'), o = document.createElement('canvas').getContext('2d'); o.font = font10; e.textContent = x; yaz('--b5', Math.min(H < 520 ? 7 : 10, (W - 32) / Math.max(1, o.measureText(x).width)), Math.floor);
    e.classList.remove('gor'); void e.offsetWidth; e.classList.add('gor');
  };

  /* Tam ekran kar geçişi: hücreler dolar, sahne değişir, hücreler boşalır */
  const cv = $('perde'), g = cv.getContext('2d'); let W = 0, H = 0, D = 1;
  /* Piksel yazı: --b küçük, --b2 konuşma, --b3 başlık, --b4 oyun adı, --b5 büyük sayım yazısında bir karenin kenarı.
     Hepsi tam ekran noktasına yuvarlanır ki kareler bulanmasın */
  let dn = 1; UI.tam = x => Math.round(x * dn) / dn; const font10 = '10px "Akkoy Piksel"', yaz = (ad, x, f) => document.documentElement.style.setProperty(ad, Math.max(1, (f || Math.round)(x * dn + .001)) / dn + 'px');
  UI.boyut = function () {
    dn = window.devicePixelRatio || 1; D = Math.min(2, dn); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
    const alcak = H < 520; yaz('--b', 1.7); yaz('--b2', alcak ? 1.6 : 2); yaz('--b3', alcak ? 2 : W < 700 ? 2.4 : 3); yaz('--b4', Math.min(alcak ? 3 : 5, (W - 40) / 67), Math.floor);
  };
  /* Yazı tipinde çizilmiş harfler. Oyuncunun yazdığı ad ve kod da bunlarla sınırlıdır, yoksa araya başka yazı tipi karışır */
  UI.HARF = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~°·ÀÁÂÄÇÈÉÊËÍÎÑÓÔÖ×ÚÛÜàáâäçèéêëíîñóôö÷úûüĞğİıŞş–—‘’“”•…€←↑→↓−♥✓';
  UI.temiz = s => [...String(s).normalize('NFC')].filter(c => UI.HARF.includes(c)).join('');
  for (const id of ['ad', 'kod-gir']) { const e = $(id), duz = () => { const y = UI.temiz(e.value); if (y !== e.value) { const k = UI.temiz(e.value.slice(0, e.selectionStart)).length; e.value = y; e.setSelectionRange(k, k); } }; e.addEventListener('input', q => { if (!q.isComposing) duz(); }); e.addEventListener('compositionend', duz); e.addEventListener('change', duz); }
  function cells() {
    const s = K.CELL * 5, a = []; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) a.push([x, y, Math.random() * .7 + (1 - y / H) * .3, Math.random()]); return [a, s];
  }
  // Molada duran, baştan başlanınca bir daha hiç uyanmayan ortak saat
  const saat = (ms, f, bitti) => { const n = UI.nesil; let g = 0, s = performance.now(); (function k() {
    if (n !== UI.nesil) return; const t = performance.now(), ge = Math.min(250, t - s); s = t; if (UI.durak) return requestAnimationFrame(k);
    g += ge; const p = Math.min(1, g / (K.hizli ? 1 : Math.max(1, ms))); if (f(p) === false) return; p < 1 ? requestAnimationFrame(k) : bitti();
  })(); };
  const anim = (ms, f) => new Promise(r => saat(ms, p => { f(p); }, r));
  UI.anim = anim;
  UI.perde = async function (orta, ms) {
    ms = K.az ? 150 : ms || 520; UI.gecis = true; const [a, s] = cells();
    const ciz = (lo, hi) => { g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); if (K.az) { g.fillStyle = `rgba(255,255,255,${lo < 0 ? Math.min(1, hi) : 1 - Math.min(1, lo)})`; g.fillRect(0, 0, W, H); return; } for (const c of a) if (c[2] >= lo && c[2] <= hi) { g.fillStyle = c[3] < .10 ? '#eaf2fb' : '#fff'; g.fillRect(c[0], c[1], s + .5, s + .5); } };
    try { await anim(ms, p => ciz(-1, p * 1.02)); ciz(-1, 2); if (orta) await orta(); await UI.bekle(90); await anim(ms, p => ciz(p * 1.02, 2)); }
    finally { g.clearRect(0, 0, W, H); UI.gecis = false; }
  };

  /* Prolog kartları */
  UI.kart = async function (txt, ms) {
    const k = $('kart'); k.textContent = txt; k.hidden = false; k.classList.remove('gor'); void k.offsetWidth; k.classList.add('gor');
    await UI.bekle(ms || 3400, true); k.classList.remove('gor'); await UI.bekle(K.hizli ? 0 : 500); k.hidden = true;
  };
  let atla = null; UI.atla = () => { if (atla) { atla(); return true; } return false; };
  UI.bekle = (ms, gecilir) => new Promise(r => { let son = false; const bit = () => { if (son) return; son = true; if (atla === bit) atla = null; r(); }; if (gecilir) atla = bit; saat(ms, () => !son, bit); });

  /* Baştan başlarken yarım kalan konuşma, bekleme ve geçişleri bırak */
  UI.sifirla = function () {
    UI.nesil++; UI.durak = UI.konusuyor = UI.gecis = false; if (q) clearInterval(q.iv); q = null; atla = null;
    $('kutu').hidden = $('kart').hidden = true; $('bildirim').classList.remove('gor'); document.body.classList.remove('konus'); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
  };

  /* Son yazı: düşen kar taneleri ızgarada yer bulup harflere dönüşür */
  UI.yazi = function (satirlar, renk) {
    /* Harfler piksel yazı tipinden okunur: 10 birimlik boyda her kare bir noktadır, k×k kar tanesiyle dizilir */
    const oc = document.createElement('canvas'), o = oc.getContext('2d', { willReadFrequently: true }), en = s => { o.font = font10; return Math.max(1, Math.ceil(o.measureText(s).width)); };
    const L = satirlar.map(s => UI.temiz(s).trim()).filter(Boolean), uz = Math.max(...L.map(en)), cell = Math.min(K.CELL, H * .15 / 18, (W - 24) / (en(L[0]) * 2 + 2), (W - 24) / (uz + 2)), cols = Math.floor((W - 24) / cell);
    let pts = [], y0 = 0; const rows = [];
    for (const s of L) {
      const w = en(s), k = w * 2 < cols ? 2 : 1, sol = Math.floor((cols - w * k) / 2), r = [];
      oc.width = w; oc.height = 13; o.font = font10; o.textBaseline = 'alphabetic'; o.fillStyle = '#000'; o.fillText(s, 0, 10);
      const d = o.getImageData(0, 0, w, 13).data; for (let y = 0; y < 13; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 120) for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) r.push([sol + x * k + a, y * k + b]);
      rows.push([r, y0]); y0 += 13 * k;
    }
    const top = Math.max(8, Math.floor(H * .22 / cell - y0 / 2));
    rows.forEach(([r, y], i) => r.forEach(([x, yy]) => pts.push({ tx: x, ty: y + yy + top, x: Math.max(0, Math.min(cols - 1, x + (Math.random() * 14 - 7 | 0))), y: -(Math.random() * H / cell * 1.1 | 0) - 2, c: i % 2 ? (renk && renk[1]) || '#cc6c58' : (renk && renk[0]) || '#4e4e48' })));
    let t = 0, last = performance.now(), run = true, dus = false; const ox = (W - cols * cell) / 2, sz = cell * .8;
    (function f(now) {
      if (!run) { g.clearRect(0, 0, W, H); return; }
      t += Math.min(80, now - last || 0); last = now;
      while (t > 26) { t -= 26; for (const p of pts) { if (dus) { if (Math.random() < .5) p.y++; } else if (p.y < p.ty) { p.y++; if (p.x !== p.tx && (Math.random() < .3 || p.ty - p.y < 9)) p.x += Math.sign(p.tx - p.x); } else p.x = p.tx; } }
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      for (const p of pts) if (p.y >= 0) { g.fillStyle = p.c; g.fillRect(ox + p.x * cell, p.y * cell, sz, sz); }
      requestAnimationFrame(f);
    })(last);
    return { dagit() { dus = true; }, bitir() { run = false; } };
  };
  UI.boyut();
})();
