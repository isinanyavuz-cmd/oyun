# Oyunlar

Çocuklar için Türkçe, eğitici, reklamsız tarayıcı oyunları. Kurulum gerekmez; her oyun kendi klasöründe durur ve kendi adresinde açılır.

| Oyun | Klasör | Adres |
|---|---|---|
| Oyun listesi | `index.html` | https://isinanyavuz-cmd.github.io/oyun/ |
| Küp Mühendisi | `kup-muhendisi/` | https://isinanyavuz-cmd.github.io/oyun/kup-muhendisi/ |

## Yeni oyun eklemek

1. Kökte yeni bir klasör aç (küçük harf, Türkçe karaktersiz: `yeni-oyun/`) ve içine `index.html` koy. Dosya adresleri göreli olsun (`game.js`, `/game.js` değil).
2. Klasöre 1200×675 bir `kapak.jpg` ekle.
3. Ana sayfadaki `index.html` içinde bir `<li>` bloğunu kopyalayıp oyuna göre değiştir, yukarıdaki tabloya da bir satır ekle.
4. Kaydı `localStorage`'da oyuna özel bir anahtarla tut. Bütün sayfalar aynı alan adını paylaştığı için ortak anahtar kullanma.

Depo herkese açık: çocuğa ait bilgi, şifre ya da belirteç yazma.

## Küp Mühendisi

9 yaş ve çevresi için 3 boyutlu uzamsal zekâ oyunu: 12 bölüm, 36 soru. Önden, sağdan ve üstten görünüşe bakıp yapı kurma, gizli küpleri sayma, küp açınımlarını adım adım açıp katlama.

| Dosya | İçinde ne var |
|---|---|
| `logic.js` | Soru üretimi ve cevap denetimi (ekran yok) |
| `city.js` | Şehirdeki 12 bina |
| `game.js` | Sahne, görevler, katlama, kayıt, ses |
| `three.min.js` | three.js r160 (MIT) |
| `yazdir/` | A4 sertifika ve rozet sayfası (PDF) |

Yıldızlar oynanan cihazda, tarayıcı kaydında saklanır.

## Test

```
node testler/kup-muhendisi/mantik.test.js
```

Tarayıcı denemeleri [Playwright](https://playwright.dev) ister:

```
node testler/kup-muhendisi/geometri.js
node testler/kup-muhendisi/oynat.js 1024 768 0 12
```

`oynat.js` ekran genişliği, yüksekliği, ilk ve son bölümü alır; bölümleri baştan sona oynar. Telefon için sona `mob` ekle.
