// Bayrak Avı ve Vitrin / Keşif akışı.
(function () {
  const B = window.Bayraklar;
  const S = window.BayrakSahne;
  const Ses = window.BayrakSes;
  const $ = (id) => document.getElementById(id);
  const KEY = "bayrak-limani-1";

  const G = (window.__bayrak = {
    mod: "baslik",
    tur: 0,
    puan: 0,
    seri: 0,
    enSeri: 0,
    kilit: false,
    soru: null,
    turlar: [],
    sayfa: 0,
    cekili: true,
    ruzgar: 0.85,
    sahneHazir: false,
  });

  function kaydet() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ enSeri: G.enSeri, puan: G.puan }));
    } catch (e) {}
  }

  function goster(id, acik) {
    $(id).hidden = !acik;
  }

  function baslik() {
    G.mod = "baslik";
    G.kilit = false;
    goster("baslik", true);
    goster("avi", false);
    goster("vitrin", false);
    goster("son", false);
    S.orbitAcik = true;
    vitrinKur(0, true);
  }

  async function vitrinKur(sayfa, hemen) {
    G.sahneHazir = false;
    G.sayfa = ((sayfa % 3) + 3) % 3;
    const ids = B.vitrinSayfa(G.sayfa);
    S.hepsiniCek(false);
    await wait(hemen ? 0 : 420);
    for (let i = 0; i < 4; i++) await S.bayrakKoy(i, ids[i], false);
    if (G.cekili) S.hepsiniCek(true);
    $("vitrin-ad").textContent = ids.map((id) => B.bul(id).ad).join(" · ");
    $("sayfa").textContent = G.sayfa + 1 + " / 3";
    if (G.cekili) await bekleAcik();
    G.sahneHazir = true;
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function bekleAcik() {
    const t0 = Date.now();
    while (!S.acikMi() && Date.now() - t0 < 4000) await wait(50);
  }

  async function aviBasla() {
    Ses.baslat();
    G.mod = "avi";
    G.tur = 0;
    G.puan = 0;
    G.seri = 0;
    G.turlar = B.turlar();
    G.kilit = false;
    goster("baslik", false);
    goster("vitrin", false);
    goster("son", false);
    goster("avi", true);
    S.orbitAcik = false;
    await sonrakiTur();
  }

  async function sonrakiTur() {
    if (G.tur >= G.turlar.length) return bitir();
    G.kilit = true;
    G.sahneHazir = false;
    G.soru = G.turlar[G.tur];
    $("tur").textContent = G.tur + 1 + " / 10";
    $("puan").textContent = String(G.puan);
    $("seri").textContent = String(G.seri);
    $("ulke").textContent = G.soru.ad;
    $("ipucu").textContent = G.soru.ipucu;
    $("geri").textContent = "";
    S.hepsiniCek(false);
    await wait(500);
    for (let i = 0; i < 4; i++) await S.bayrakKoy(i, G.soru.secenek[i], false);
    Ses.cek();
    S.hepsiniCek(true);
    await bekleAcik();
    G.sahneHazir = true;
    G.kilit = false;
  }

  async function cevap(index) {
    if (G.mod !== "avi" || G.kilit || index == null) return;
    G.kilit = true;
    const id = G.soru.secenek[index];
    const dogru = id === G.soru.hedef;
    if (dogru) {
      G.puan += 10 + G.seri * 2;
      G.seri += 1;
      G.enSeri = Math.max(G.enSeri, G.seri);
      $("geri").textContent = "Doğru! " + G.soru.ad + " bayrağı bu direkte.";
      Ses.dogru();
    } else {
      G.seri = 0;
      $("geri").textContent = "Bu " + B.bul(id).ad + ". Doğrusu " + G.soru.ad + ".";
      Ses.yanlis();
    }
    $("puan").textContent = String(G.puan);
    $("seri").textContent = String(G.seri);
    kaydet();
    await wait(1400);
    G.tur += 1;
    await sonrakiTur();
  }

  function bitir() {
    G.mod = "son";
    goster("avi", false);
    goster("son", true);
    $("son-puan").textContent = String(G.puan);
    $("son-seri").textContent = String(G.enSeri);
    Ses.bitir();
    kaydet();
  }

  async function vitrinAc() {
    Ses.baslat();
    G.mod = "vitrin";
    G.cekili = true;
    goster("baslik", false);
    goster("avi", false);
    goster("son", false);
    goster("vitrin", true);
    S.orbitAcik = true;
    $("cek").textContent = "İndir";
    await vitrinKur(G.sayfa, true);
  }

  function dongu() {
    S.kare();
    requestAnimationFrame(dongu);
  }

  function bagla() {
    $("b-avi").onclick = () => aviBasla();
    $("b-vitrin").onclick = () => vitrinAc();
    $("b-geri").onclick = () => baslik();
    $("b-geri-vitrin").onclick = () => baslik();
    $("b-tekrar").onclick = () => aviBasla();
    $("b-son-geri").onclick = () => baslik();
    $("onceki").onclick = () => vitrinKur(G.sayfa - 1, false);
    $("sonraki").onclick = () => vitrinKur(G.sayfa + 1, false);
    $("cek").onclick = () => {
      G.cekili = !G.cekili;
      S.hepsiniCek(G.cekili);
      $("cek").textContent = G.cekili ? "İndir" : "Çek";
      Ses.cek();
    };
    $("ruzgar").oninput = (e) => {
      G.ruzgar = Number(e.target.value);
      S.ruzgar(G.ruzgar);
      $("ruzgar-yazi").textContent = G.ruzgar < 0.35 ? "hafif" : G.ruzgar < 0.9 ? "orta" : "kuvvetli";
    };
    $("ses").onclick = () => {
      Ses.baslat();
      Ses.ayarla(!Ses.acik);
      $("ses").setAttribute("aria-pressed", Ses.acik ? "false" : "true");
      $("ses").textContent = Ses.acik ? "Ses açık" : "Ses kapalı";
    };
    window.addEventListener("keydown", (e) => {
      if (e.key >= "1" && e.key <= "4") cevap(Number(e.key) - 1);
    });
    S.onPick = (i) => {
      if (G.mod === "avi") cevap(i);
    };
  }

  window.addEventListener("DOMContentLoaded", async () => {
    S.kur($("sahne"));
    S.ruzgar(G.ruzgar);
    bagla();
    dongu();
    baslik();
    G.hazir = true;
  });

  G.cevap = cevap;
  G.aviBasla = aviBasla;
  G.vitrinAc = vitrinAc;
})();
