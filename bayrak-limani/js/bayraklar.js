// Bayrak Limanı: ülke bilgisi ve soru üretimi. Ekran yok, Node ile de çalışır.
(function (root) {
  const ULKELER = [
    { id: "turkiye", ad: "Türkiye", oran: [2, 3], ipucu: "Kırmızı zeminde beyaz ay ve yıldız vardır. Başkenti Ankara’dır." },
    { id: "abd", ad: "ABD", oran: [10, 19], ipucu: "Mavi köşede 50 yıldız, yanında 13 çizgi vardır. Özgürlük Anıtı bu ülkededir." },
    { id: "almanya", ad: "Almanya", oran: [3, 5], ipucu: "Üç yatay şerit: siyah, kırmızı ve altın sarısı. Başkenti Berlin’dir." },
    { id: "fransa", ad: "Fransa", oran: [2, 3], ipucu: "Üç dikey şerit: mavi, beyaz ve kırmızı. Eyfel Kulesi Paris’tedir." },
    { id: "italya", ad: "İtalya", oran: [2, 3], ipucu: "Üç dikey şerit: yeşil, beyaz ve kırmızı. Çizme biçimli bir yarımadadır." },
    { id: "japonya", ad: "Japonya", oran: [2, 3], ipucu: "Beyaz zeminde kırmızı bir daire vardır. Bu daire güneşi anlatır." },
    { id: "brezilya", ad: "Brezilya", oran: [7, 10], ipucu: "Yeşil zeminde sarı bir baklava ve yıldızlı mavi bir küre vardır." },
    { id: "misir", ad: "Mısır", oran: [2, 3], ipucu: "Kırmızı, beyaz ve siyah şeritlerin ortasında altın bir kartal durur. Piramitler buradadır." },
    { id: "hindistan", ad: "Hindistan", oran: [2, 3], ipucu: "Safran, beyaz ve yeşil şeritlerin ortasında 24 kollu mavi bir tekerlek vardır." },
    { id: "avustralya", ad: "Avustralya", oran: [1, 2], ipucu: "Köşede Birleşik Krallık bayrağı, yanında Güney Haçı yıldızları vardır." },
  ];

  function karistir(list, rnd) {
    const a = list.slice();
    const rand = rnd || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }

  function bul(id) {
    return ULKELER.find((u) => u.id === id) || null;
  }

  // Bir tur: doğru ülke + havuzdan 3 çeldirici, dört direkte karışık.
  function tur(hedefId, rnd) {
    const hedef = bul(hedefId);
    if (!hedef) throw new Error("ülke yok: " + hedefId);
    const diger = karistir(
      ULKELER.filter((u) => u.id !== hedefId).map((u) => u.id),
      rnd
    ).slice(0, 3);
    const secenek = karistir([hedefId].concat(diger), rnd);
    return { hedef: hedefId, ad: hedef.ad, ipucu: hedef.ipucu, secenek: secenek };
  }

  function turlar(rnd) {
    return karistir(
      ULKELER.map((u) => u.id),
      rnd
    ).map((id) => tur(id, rnd));
  }

  function vitrinSayfa(sayfa) {
    const n = ULKELER.length;
    const bas = ((sayfa % 3) + 3) % 3;
    const out = [];
    for (let i = 0; i < 4; i++) out.push(ULKELER[(bas * 4 + i) % n].id);
    return out;
  }

  const api = { ULKELER: ULKELER, bul: bul, tur: tur, turlar: turlar, vitrinSayfa: vitrinSayfa, karistir: karistir };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Bayraklar = api;
})(typeof window !== "undefined" ? window : global);
