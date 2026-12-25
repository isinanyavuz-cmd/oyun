# Oyunlar

Çocuklar için Türkçe, eğitici, reklamsız tarayıcı oyunları. Kurulum gerekmez; her oyun kendi klasöründe durur ve kendi adresinde açılır.

| Oyun | Klasör | Adres |
|---|---|---|
| Oyun listesi | `index.html` | https://isinanyavuz-cmd.github.io/oyun/ |
| Küp Mühendisi | `kup-muhendisi/` | https://isinanyavuz-cmd.github.io/oyun/kup-muhendisi/ |
| Fındık ile Ayaz | `findik-ile-ayaz/` | https://isinanyavuz-cmd.github.io/oyun/findik-ile-ayaz/ |
| Bayrak Limanı | `bayrak-limani/` | https://isinanyavuz-cmd.github.io/oyun/bayrak-limani/ |
| Oyun Gezegeni | `gezegen/` | https://isinanyavuz-cmd.github.io/oyun/gezegen/ |
| Keşif Atlası | `atlas/` | https://isinanyavuz-cmd.github.io/oyun/atlas/ |
| PatiKod | `patikod/` | https://isinanyavuz-cmd.github.io/oyun/patikod/ |
| Yörünge | `yorunge/` | https://isinanyavuz-cmd.github.io/oyun/yorunge/ |

## Yeni oyun eklemek

1. Kökte yeni bir klasör aç (küçük harf, Türkçe karaktersiz: `yeni-oyun/`) ve içine `index.html` koy. Dosya adresleri göreli olsun (`game.js`, `/game.js` değil).
2. Klasöre 1200×675 bir `kapak.jpg` ekle.
3. Ana sayfadaki `index.html` içinde bir `<li>` bloğunu kopyalayıp oyuna göre değiştir, yukarıdaki tabloya da bir satır ekle.
4. Kaydı `localStorage`'da oyuna özel bir anahtarla tut. Bütün sayfalar aynı alan adını paylaştığı için ortak anahtar kullanma.

Depo herkese açık: çocuğa ait bilgi, şifre ya da belirteç yazma.

## Küp Mühendisi

9 yaş ve çevresi için 3 boyutlu uzamsal zekâ oyunu: 12 bölüm, 36 soru. Önden, sağdan ve üstten görünüşe bakıp yapı kurma, gizli küpleri sayma, küp açınımlarını düğmelerle adım adım veya yüzleri tutup elle açıp katlama.

| Dosya | İçinde ne var |
|---|---|
| `logic.js` | Soru üretimi ve cevap denetimi (ekran yok) |
| `city.js` | Şehirdeki 12 bina |
| `game.js` | Sahne, görevler, katlama, kayıt, ses |
| `three.min.js` | three.js r160 (MIT) |
| `yazdir/` | A4 sertifika ve rozet sayfası (PDF) |

Yıldızlar oynanan cihazda, tarayıcı kaydında saklanır.

## Fındık ile Ayaz

Karlı bir köyde geçen 3 boyutlu macera. Yılın son gecesi fırtına fenerleri söndürür, kardan adam Ayaz'ı dağıtır. Minik adam Fındık karda yürür, evlere girip kısa bulmacalar çözer, parçaları bulup Ayaz'ı gece yarısından önce toplar.

| Dosya | İçinde ne var |
|---|---|
| `js/voxel.js` | Küp modeller, ışık ve kar gölgelendiricileri |
| `js/models.js` | Fındık, Ayaz, evler, eşyalar |
| `js/world.js` | Köy, göl, ağaçlar, çarpışma |
| `js/odalar.js` | Evlerin içi ve bulmacalar |
| `js/oyun.js` | Oyun akışı, kamera, girdiler, kayıt |
| `js/ui.js`, `js/audio.js` | Konuşma ve geçişler, ses |
| `lib/` | three.js r160 (MIT) |

Yön tuşları ya da WASD ile yürünür, Boşluk ile dokunulur; tekerlek ya da H köyü yukarıdan gösterir. Telefonda parmak sürüklenir, iki parmak yaklaştırılınca köy yukarıdan görünür. Kayıt anahtarı `findik-ile-ayaz-1`.

## Bayrak Limanı

9 yaş için 3 boyutlu liman oyunu. Kale burcunda dört direkte 10 ülke bayrağı rüzgârda dalgalanır: Türkiye, ABD, Almanya, Fransa, İtalya, Japonya, Brezilya, Mısır, Hindistan, Avustralya.

**Bayrak Avı:** ülke adı ve kısa bir ipucu gelir; dört bayraktan doğrusunu seç. **Vitrin / Keşif:** bayrakları dörder dörder incele, çekip indir, rüzgârı ayarla, kamerayı çevir.

Kurulum gerekmeden tarayıcıda açılır. Yerelde tek komut:

```
npm install && npm start
```

Sonra tarayıcıda http://localhost:3000/bayrak-limani/ adresini aç. Oyun listesi http://localhost:3000/ adresindedir.

| Dosya | İçinde ne var |
|---|---|
| `js/bayraklar.js` | Ülkeler, ipuçları, soru üretimi |
| `js/sahne.js` | Liman, deniz, direkler, bayrak gölgelendiricisi |
| `js/oyun.js` | İki oyun kipi ve kayıt |
| `js/ses.js` | Kısa zil sesleri |
| `bayraklar/` | 2048 px bayrak dokuları |
| `lib/` | three.js r160 (MIT) |

Kayıt anahtarı `bayrak-limani-1`. Bayraklar `arac/bayrak-uret.py` ile yeniden üretilebilir.

## Oyun Gezegeni

Her biri üç seviyeli 38 kısa oyun: örüntü, küp sayma, sudoku, terazi, devre kurma, hafıza ve benzerleri.

| Dosya | İçinde ne var |
|---|---|
| `index.html`, `assets/anasayfa.js` | Oyun kartları, kategoriler, favoriler |
| `oyunlar/` | Her oyunun sayfası |
| `assets/ortak.js` | Simgeler, ses, tarayıcıda kayıt |
| `assets/seviye.js`, `assets/oyun.js` | Seviyeler; turlar, puan, rekor |
| `assets/etkinlik.js` | Oyunların ortak yardımcıları |

Gezegene yeni oyun eklemek için:

1. `gezegen/assets/<oyun>.js` içinde `playRound()` yaz, gerekirse yanına bir `.css` koy.
2. `gezegen/oyunlar/` içindeki bir sayfayı çoğaltıp oyuna göre değiştir.
3. `gezegen/assets/anasayfa.js` listesine kart, `gezegen/assets/kapak-N.webp` olarak 828×462 kapak ekle. Blender ile çizilen kapakların sahnesi `arac/gezegen-kapak-sahnesi.py` dosyasındadır.
4. Ana sayfadaki oyun sayısını güncelle, `testler/gezegen/mantik.test.js` dosyasına kontrol ekle.

Değişen `.js` ve `.css` dosyalarının sayfalardaki `?v=` sayısını artır, yoksa tarayıcı eski dosyayı gösterebilir. Kayıt anahtarları `enes-` ile başlar; değişirse eski rekorlar kaybolur.

## Keşif Atlası, PatiKod, Yörünge

Üçü de tek dosyadır: her şey klasörün `index.html` dosyasındadır, varsa yazı tipi ve resimler yanındaki `assets/` klasöründedir.

| Oyun | İçinde ne var | Kayıt anahtarı |
|---|---|---|
| Keşif Atlası | Harita, bayrak ve doğa soruları; `atlas/#bayrak` doğrudan Bayrak Avı'nı açar | `enesAtlas2` |
| PatiKod | 28 bölümlük blok kodlama | `patikod-v1` |
| Yörünge | 36 görevlik uydu kodlama simülasyonu | `yorunge-mission-1`, `yr-db-…` |

## Test

```
node testler/kup-muhendisi/mantik.test.js
node testler/bayrak-limani/mantik.test.js
node testler/gezegen/mantik.test.js
node testler/gezegen/parca-birlestirme.test.js
```

Tarayıcı denemeleri [Playwright](https://playwright.dev) ister:

```
node testler/kup-muhendisi/geometri.js
node testler/kup-muhendisi/katlama.js
node testler/kup-muhendisi/oynat.js 1024 768 0 12
node testler/gezegen/oynat.js
```

`oynat.js` ekran genişliği, yüksekliği, ilk ve son bölümü alır; bölümleri baştan sona oynar. Telefon için sona `mob` ekle. `gezegen/oynat.js` 38 oyunu üç seviyede sonuna kadar oynar.
