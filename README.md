# Oyunlar

Çocuklar için Türkçe, eğitici, reklamsız tarayıcı oyunları. Kurulum gerekmez; her oyun kendi klasöründe durur ve kendi adresinde açılır.

| Oyun | Klasör | Adres |
|---|---|---|
| Oyun listesi | `index.html` | https://isinanyavuz-cmd.github.io/oyun/ |
| Küp Mühendisi | `kup-muhendisi/` | https://isinanyavuz-cmd.github.io/oyun/kup-muhendisi/ |
| Fındık ile Ayaz | `findik-ile-ayaz/` | https://isinanyavuz-cmd.github.io/oyun/findik-ile-ayaz/ |
| Oyun Gezegeni | `gezegen/` | https://isinanyavuz-cmd.github.io/oyun/gezegen/ |
| Keşif Atlası | `atlas/` | https://isinanyavuz-cmd.github.io/oyun/atlas/ |
| PatiKod | `patikod/` | https://isinanyavuz-cmd.github.io/oyun/patikod/ |
| Yörünge | `yorunge/` | https://isinanyavuz-cmd.github.io/oyun/yorunge/ |

## Yerelde açmak

```
npm start
```

Oyun listesi http://localhost:3000/ adresinde açılır.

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

İkinci bölüm yeni yılın ilk günü başlar. Köyün dört yanındaki geçitler açılır, Fındık kızağına binip Ayaz'ın anılarını arar: ormanda tilkiyle saklambaç, dağda kızak yarışı, donmuş denizde penguen yavruları, kar kalesinde kartopu savaşı, en sonda buz mağarası. Haritada ayrıca 14 keşif yeri, 40 ışıltı ve ışıltıyla açılan 6 kılık vardır.

Üçüncü bölümden sonra hikâye meydandaki takvimle sürer. Fındık yaprağı çevirir, o ayın diyarına tek başına gider, yeni bir dost edinir ve köye birlikte bir şey kurarlar. Yolda köylü dostlarına iş verir; onlar işlerini kendileri yapar, bitince haber getirir.

| Bölüm | Ay | Oyunlar | Köye kurulan |
|---|---|---|---|
| 3. Kar Postası | Ocak | uçan zarflar, ipucuyla kapı bulma, tek seferde kar küreme, paket kulesi | Postane |
| 4. Buzlar Çözülürken | Mart | buzdan buza geçiş, balık tutma, su kanalları, buz salı | Buz Köşkü |
| 5. Bulut Bahçesi | Temmuz | balon, simetri tezgâhı, bulut kuzuları, sayılı taşlar | Bulut Bahçesi |
| 6. Rüzgâr Yaylası | Ekim | kestane, dişliler, siperli boğaz, uçurtma uçuşu | Uçurtma Tepesi |
| 7. İlk Kar | Aralık | siste fener yolu, gölgeden heykel, ipucuyla ağaç süsleme, ışık nöbeti | Kervan durağı |
| 8. Altınkum Vahası | Ocak | karışan izleri sürme, testiyle su ölçme, aynayla ışık taşıma, deve kervanı | Vaha bahçesi |
| 9. Kristal Mağara | Şubat | uzaklık ipucuyla kazı, dönen makaslar, renk karışımı, çarpma kapılı maden arabası | Kristal bahçesi |
| 10. Arı Vadisi | Mart | çit labirenti, sayı peteği, arıya yol tarifi, kurala uyan kelebekler | Kovan bahçesi |
| 11. Yıldız Tepesi | Nisan | tek çizgide takımyıldız, gezegen halkaları, ayın evreleri, kuyruklu yıldız izleme | Küçük gözlemevi |
| 12. Çalgılar Limanı | Mayıs | davul kulesi, ters ve baş aşağı ezgi, sahne ışıkları, ritim halkası | Kabuk sahne |
| 13. Güneş Bostanı | Haziran | her sırada farklı sebze, kantarla ağır karpuz, bahçeyi dikdörtgenlere bölme, fide sulama | Sebze tezgâhı |
| 14. Mercan Koyu | Temmuz | kayan mozaik, akıntıda denizatı, eş inciler, yavru balık sürüsü | Mercan havuzu |
| 15. Işıklı Panayır | Ağustos | son şeker, on beşlik kare, tam puanlı top atma, kat sayılı balonlar | Atlıkarınca |
| 16. Kitap Kulesi | Eylül | dağılan harfler, alfabe rafı, üç renkli kilit, uyuyan kütüphane kedisi | Minik kitaplık |
| 17. Kozalak Ormanı | Ekim | yaprak altındaki uykucular, salla karşıya geçirme, tomruk itme, sallanan köprü | Palamut ev |
| 18. Düdüklü Vadi | Kasım | vagon sıralama, ipuçlarıyla koltuk bulma, durakta frenleme, yük katarı | Gar evi |
| 19. Oyuncak Atölyesi | Aralık | kuralı değişen bant, kutuya parça sığdırma, iki yandan görünen küpler, eğilen bilye tepsisi | Boncuklu ev |
| 20. Dumanlı Dağ | Ocak | sayılarla kemik kazısı, yumurtaları sıcak tutma, lavda akılda kalan yol, dinozorla koşu | Kazı evi |
| 21. Ay Üssü | Şubat | ikiye katlanan lambalar, sayı yolunda zıplama, kesişmeyen kablolar, yumuşak iniş | Kubbe ev |
| 22. Korsan Adası | Mart | pusulayla hazine kazma, ikiz yengeçler, doğru söyleyen levha, topla fıçı vurma | Kaptan evi |
| 23. Kök Altı Kasabası | Nisan | köprülü yolda çıkışı bulma, domino zinciri, değişen eşya, böcek caddesi | Ceviz ev |
| 24. Boya Vadisi | Mayıs | üç renkle harita boyama, çeyrek tur dönen resim, taşan boya, silgilerden kaçırarak boyama | Fırça ev |
| 25. Kunduz Nehri | Haziran | sıraları dolduran kütükler, yer değiştiren kurbağalar, yarıya bölerek derinlik bulma, sızıntı tıpaları | Kunduz yuvası |
| 26. Şövalye Kalesi | Temmuz | satranç atı, birbirini görmeyen nöbetçiler, üçlü arma takımı, kalkan | Nöbetçi evi |
| 27. Saatler Şehri | Ağustos | saat kurma, iki kum saatiyle ölçme, dişli birleştirme, kendi geçmişiyle kapı açma | Saatçi evi |
| 28. Bulut Adaları | Eylül | sayısı kadar köprü kurma, uzaklıklı tahterevalli, buluta giren kuşları sayma, zıplayarak tırmanma | Pervaneli ev |
| 29. Kâğıt Şehir | Ekim | katlanıp delinen kâğıt, küp açılımı, kaydırılmış harfler, dörtlü dizmece | Zarf ev |
| 30. Mucitler Kasabası | Kasım | VE/VEYA kapıları, gizli kurallı sayı makinesi, üst üste plakalar, seken top | Somun ev |
| 31. Kurabiye Kasabası | Aralık | krep çevirme, üçlü şeker, kavanozlara ayırma, jöle ayı labirenti | Pasta ev |
| 32. Kuzey Işıkları | Ocak | renk akıntısı, gün gece tahtası, zıplayan penguenler, buz hokeyi | Kutup evi |
| 33. Halı Diyarı | Şubat | dolaşan ipler, kayan desen, tek iple dokuma, halı altındaki toz topakları | Dokuma evi |
| 34. Mantar Ormanı | Mart | çadır kurma, işlem kapıları, eşit sepetler, palamut golfü | Mantar ev |
| 35. Rüya Ülkesi | Nisan | eş kapılar, yastık kuleleri, iki rüyanın farkları, ışıklı ilmek | Yatak odası |
| 36. Film Stüdyosu | Mayıs | fotoğrafı çeken kamera, eksik kare, kukla kolları, tabak kulesi | Stüdyo |
| 37. Piramit Vadisi | Haziran | simgeli denklemler, devrilen taş, onluk piramit, büyüyen top | Kum ev |
| 38. Ters Şehir | Temmuz | para yolunu tamamlama, bağlama sözcüğü köprüsü, yazım düzeltme, İngilizce karşıtlar | Ters ev |
| 39. Yüzen Çarşı | Ağustos | keseleri sıralama, istek/şikâyet/öneri/tebrik mektubu, eş anlamlı nilüferler, İngilizce tarif edilen müşteri | Sal ev |
| 40. Sevimli Canavar Okulu | Eylül | para bozdurma, noktalama, neden-sonuç ipleri, İngilizce canavar yapma | Yurt |
| 41. Masal Ormanı | Ekim | eşit para kartları, ana fikir ağacı, iki metni karşılaştırma, İngilizce kahraman bulma | Masal evi |
| 42. Gece Müzesi | Kasım | para terazisi, neden-sonuç cümlesi kurma, metnin konusu, İngilizce vücut bölümleri | Depo |
| 43. Cam Küre Köyü | Aralık | para karşılaştırma bandı, başlıktan tahmin, bağlama sözcüğü köprüsü, İngilizce karşıt kartlar | Kar evi |
| 44. Gazete Kulesi | Ocak | para üstü yolu, doğru yazım bandı, noktalama, İngilizce sözcük sayfaları | Basımevi |
| 45. Uçan Balon Şenliği | Şubat | tam tutan alışveriş, neden-sonuç cümlesi, eş anlamlı basamaklar, İngilizce iki adımlı yönerge | Balon evi |

Her bölümde ayrıca üç dost işi, bir kulübe işi, 6 keşif yeri ve kılık açan 10 küçük eşya vardır. Hikâye son bölümde bitmez, takvime yeni yaprak eklenir.

| Dosya | İçinde ne var |
|---|---|
| `js/voxel.js` | Küp modeller, ışık ve kar gölgelendiricileri |
| `js/models.js` | Fındık, Ayaz, evler, eşyalar |
| `js/world.js` | Köy, göl, ağaçlar, çarpışma |
| `js/diyar.js` | Dört diyarın yapıları ve canlıları |
| `js/bolum2.js` | İkinci bölüm: görevler, mini oyunlar, gece, kılıklar |
| `js/yil.js` | Üçüncü ve sonraki bölümlerin ortak altyapısı: takvim, harita kurma, dost işleri, köydeki yapılar |
| `js/yolculuk.js` | Sekizinci ve sonraki bölümlerin takımı: yer şekli, üç aşamalı oyun, levhalar, sayı levhası, dost işleri, rehber, keşif, kulübe içi, bitkiler |
| `js/bolum3.js` … `js/bolum45.js` | Her dosyada bir bölüm: harita, oyunlar, konuşmalar |
| `js/ders.js` | 38. bölümden sonraki ders oyunları (`Y.ders`), yazı levhası, İngilizce seslendirme, kısa bölüm kurucusu (`Y.dersBolum`) |
| `js/uyku.js` | Ayaz'ın uykusu: gündüz kestirme, gece takke, yorgan ve ninni. Fındık'ın yatağı `odalar.js` içinde |
| `js/kulube.js` | Yeni bölümlerin kulübelerindeki işler |
| `js/kayit.js` | Bölüm sırası, boş kayıt, kaydın kısa koda çevrilmesi |
| `js/odalar.js` | Evlerin içi ve oradaki işler |
| `js/zihin.js` | İşlerin sayıları, desenleri ve zorluğu (ekran yok) |
| `js/ugras.js` | Odalarda ortak kullanılan iş parçaları: seçip taşıma, tepsi dizme, ağırlık asma, simetri, gözle izleme, sırayla dokunma |
| `js/bulut.js` | İsimle devam: kaydı veri kutusundan okur, kutuya yazar |
| `js/oyun.js` | Oyun akışı, kamera, girdiler, kayıt |
| `js/ui.js`, `js/audio.js` | Konuşma ve geçişler, ses |
| `yazi/akkoy.woff2` | Konuşmaların ve yer adlarının piksel yazısı; `arac/ayaz-piksel-yazi.py` çizer |
| `lib/` | three.js r160 (MIT) |

Yön tuşları ya da WASD ile yürünür, Boşluk ile dokunulur; tekerlek ya da H köyü yukarıdan gösterir, uzaktayken sağ tuşla (her yerde orta tuş ya da Shift ile) harita sürüklenir. Telefonda parmak sürüklenir, iki parmak yaklaştırılınca köy yukarıdan görünür, iki parmak birlikte kaydırılınca harita sürüklenir. Yürüyünce ya da "Geri dön" düğmesiyle kamera Fındık'a döner. İkinci bölümde F ya da kızak düğmesi kızağa bindirir.

Yeni yer eklerken: evler `world.js` içindeki `W.EV` listesine, diyar yerleri `W.YER2` listesine girer, haritadaki adları kendiliğinden piksel baloncukla çıkar. Mağara gibi içine yürünen bir girişin `W.ev` kaydına `ic` (kapı noktasından içeri yürünebilen derinlik) ve `acik` (kapalıyken `false` döndüren işlev) yazılır; dibine yürüyen oyuncu içeri girer. Konuşmalar `UI.say` ile yazılır, kutuya harf harf gelir; cümleler kurallı ve günlük Türkçeyle kurulur. Yazı tipinde olmayan bir harf kullanılırsa `npm test` söyler.

Evlerdeki işler zihinden hesap ve dikkat ister ama soru tahtası gibi durmaz: sayı, evin sahibinin o an ihtiyacı olan şeydir. Fırında odunlar itilir, sonra siparişler çarpma ve bölmeyle hazırlanır; saatçide ağırlıklar toplanıp asılır ve saatlerin şarkısı hatırlanır; boş evde mum sırası (örüntü) ve yarım kar tanesi (simetri) tamamlanır; kedili evde Pamuk'un yolu, buz evde yer değiştiren kalıplar izlenir. Sorular her seferinde yeniden üretilir, zorluk 0-3 arasında kendiliğinden ayarlanır ve kaydın `ders` alanında durur (kayıt koduna girmez). İş bitince ödül yoktur, hikâyedeki parça alınır. Birinci bölüm bitince ev sahipleri yeni sayılarla yeniden iş verir.

Yeni bir odaya iş eklemek için `K.ugras` parçalarından biri odaya kurulur, soru `K.zihin` ile üretilir:

```js
const cuval = K.ugras.sec(r, { yer: [[1.5, 5.5], [3.5, 5.5], [5.5, 5.5], [7.5, 5.5]], al: 'Çuvalı al', hedef: { x: 4.5, z: 2.4, r: 1.3, ad: 'Hamuru fırına ver' } });
const s = K.zihin.siparis(G.S, 'carp'); // 'carp', 'carp2' (iki haneli), 'bol'
const yanlis = await cuval.sor({ siklar: s.siklar.map(n => ({ m: K.ugras.esya.cuval(), yazi: n, ad: String(n) })), dogru: s.siklar.indexOf(s.dogru), yanlis: async n => UI.say([['usta', s.ipucu]]) });
K.zihin.bitti(G.S, s.tur, yanlis); // zorluğu ayarlar
```

| Parça | Ne yapılır | Soru |
|---|---|---|
| `K.ugras.sec` | Doğru eşyayı bul, taşı, yerine ver | `Z.siparis` (`carp`, `carp2`), `Z.mumlar` |
| `K.ugras.tepsi` | Eşit gruplara böl, rafa diz | `Z.siparis(S, 'bol')` |
| `K.ugras.agirlik` | Toplamı ya da eksik kalanı tuttur | `Z.agirlik(S, asiliMi)` |
| `K.ugras.simetri` | Yarım deseni aynadaki gibi tamamla | `Z.karTanesi` |
| `K.ugras.izle` | Yer değiştirenlerin içinden birini izle | `Z.izle(S, kolay)` |
| `K.ugras.sira` | Duyulan sırayı aynen dokun | `Z.sarki(S, tur)` |

Odanın `hazirla` işlevinde her parçanın `birak()` işlevi çağrılır, `gorev()` işlevi üstteki kısa hedefi verir. `G.al(...)` bütün işler bittikten sonra çağrılır. Yarım kalan iş `U.yarim(anahtar)` ile kaydın `yarim` alanında durur (aşama, soru, sorunun yarım hâli); eve yeniden girince ya da oyun kapanıp açılınca aynı yerden sürer. `anlat()` o anki görevin tam anlatımını verir, sol üstteki "Görevi hatırlat" düğmesi bunu yeniden söyler. Kulübelerde ikisini de `kulube.js` kendisi yapar: işi `adim` listesine aşama aşama yaz, soruyu `o.soru`, sözleri `o.anlat` ile ver. Sınaması: `node testler/findik-ile-ayaz/evler.js [ev adı…] [mob]`.

Yeni bölüm eklemek için `kayit.js` içindeki `YIL` listesinin sonuna bir anahtar, `index.html`'e bölümün dosyası, dosyada da `K.yil.bolum(anahtar, { ad, ay, sonra, sahne(r, D), yapi, kilik, … })` yazılır; takvim, mola listesi ve kayıt kodu kendiliğinden uzar. Haritalar hep kayda göre dizilir (`r.hazirla`), ilerleme ile karşılığı aynı anda yazılır; oyun nerede kapanırsa kapansın bölüm bitirilebilir. Kulübedeki iş `kulube.js`'e eklenir. Sekizinci bölümden sonra ortak işler `Y.takim(r, D)` ile yazılır, örnek için `bolum12.js` okunur; her oyunun kuralı `Y.KULE` gibi ekrandan ayrı bir nesnede durur ve çözücüsüyle sınanır. Kayıt kodunda bölüm sayısı 8 bit tutulur, 255 bölüme kadar yer vardır. Bir bölümü doğrudan denemek için adrese `?deneme` yazılır: açılışta her bölüm için bir düğme çıkar, asıl kayda dokunulmaz. Kılık numarası bölüm sayısının üç fazlasıdır; kayıt kodunda 14 fazlası 6 bit tutulduğu için 74. bölümden sonra genişletilmelidir.

### Müfredata göre bölümler (38 ve sonrası)

Her bölümde beş ders işi vardır: **2 matematik** (haritada bir, kulübede bir), **2 Türkçe** ve **1 İngilizce** (haritada). Konular, bölümün eklendiği okul haftasının 3. sınıf kazanımlarından (Türkiye Yüzyılı Maarif Modeli) seçilir. Kazanım oyunun hamlesinin kendisidir: oyunu ilerletmek için o bilgi kullanılır, oyuna sonradan soru eklenmez. Yanlış hamle bölümü bitirmez, kısa bir ipucu verir.

2026-2027 okul yılı: 1. hafta 14 Eylül 2026, ara tatil 16-20 Kasım, 16. hafta 28 Aralık-3 Ocak, 19. hafta 18-22 Ocak, yarıyıl tatili 25 Ocak-5 Şubat, ikinci dönem 8 Şubat, ara tatil 8-12 Mart, bitiş 25 Haziran. Tatilde o güne kadarki konular tekrar edilir.

| Hafta | Matematik | Türkçe | İngilizce |
|---|---|---|---|
| 16 (bölüm 38-45) | MAT.3.1.16: paraları karşılaştırma, dönüştürme, aynı değeri başka paralarla gösterme (200 TL'ye kadar) | Tema 4 "Bilgi Hazinemiz": bağlama ögeleri, neden-sonuç, konu ve ana fikir, iki metni karşılaştırma, eş anlam, noktalama, yazım, istek/şikâyet/öneri/tebrik, başlıktan tahmin | Theme 3 "Personal Life": görünüş, kişilik, vücudun bölümleri, to be, have got |
| 17 | MAT.3.2.1: toplama ve çıkarmada tahmin, zihinden işlem | Tema 4'ün devamı | Theme 3'ün devamı |

Kaynak: tymm.meb.gov.tr öğretim programları ve yayımlanmış ünitelendirilmiş yıllık planlar (ör. kazanimcepte.com/yillik-plan/3-sinif). Planlar arasında bir haftalık kayma olabilir, yeni hafta eklenirken yeniden bakılır.

Bölüm dosyası `Y.dersBolum(anahtar, { … })` ile yazılır, oyunlar `(d, i, X, Z) => d.kese(i, X, Z, { … })` biçiminde `Y.ders` içinden seçilir; örnek `bolum41.js`. Kulübedeki para işleri `kulube.js` içinde `akca`, sınama oyuncusu `testler/findik-ile-ayaz/ders-yol.js`.

45 dakika oynanınca Fındık uykusunun geldiğini söyler, esner, eve gidip yatar (`js/oyun.js`, `oy`). Süre bitmemiş bir bölümün içinde dolarsa bölüm bitene ya da bölümden çıkılana dek beklenir. Bu uyku gerçek saatle sekiz saat sürer, o sırada oyun açılmaz; aynı isimle açılan öbür cihazda da geçerlidir. Süre dolmadan elle uyutulan Fındık hemen uyandırılabilir ama bu, süreyi sıfırlamaz. Yalnız oynanan zaman sayılır; süre sayfa yenilenince sürer, yarım saat ara verilince sıfırlanır. Sınama: `node testler/findik-ile-ayaz/sure.js [mob]`; öbür sınamalarda süre kapalıdır. Beklemeden denemek için `?deneme` adresi ayrı kayıt ve ayrı süre kullanır.

Uyku ve oyunu bırakma sınaması: `node testler/findik-ile-ayaz/uyku.js [mob]`, eve ışınlanma: `node testler/findik-ile-ayaz/evegit.js`. Fındık yatağında uyuyunca hava kararır, "Ekranı kapat" ve "Vazgeç" çıkar; uyuduğu an kaydedilir. Bölümün ortasında eve gidilince yer `S.yil.donus` alanında durur (`{ k, y: [x, z] }`): uyanınca ve oyun yeniden açılınca oraya dönülür, evden uyumadan çıkarken bölüm ya da köy sorulur.

Yeni bölümlerin oynatma sınaması: `node testler/findik-ile-ayaz/yil.js [3 … 45] [mob] [hizli] [kulube]`. Sekizinci bölümden sonrakileri `bolum-yol.js` oynar, bölümün sınama dosyası yalnız her oyunun hamlesini verir. Bölümü baştan sona oynar, sonra her kaydın alındığı anda kapatıp açar ve oradan bitirir.

İlerleme tarayıcıda kendiliğinden kaydedilir, giriş gerekmez. Kayıt anahtarı `findik-ile-ayaz-1`; ikinci bölüm aynı kaydın `b2` alanındadır, eski kayıtlar olduğu gibi açılır. Başka cihazda sürdürmek için oyuncunun açılışta aynı ismi yazması yeter: kayıt, ismin karıştırılmış hâliyle (SHA-256) Firebase Realtime Database'de durur, ismin kendisi gönderilmez. Şifre yoktur; aynı ismi yazan herkes o oyunu açar. Gelen kayıt kodla yeniden kurulur, içindeki yazılar oyuna girmez. Cihazdaki kayıt asıldır: internet yoksa oyun yine oynanır. Aynı oyunda en çok oynanmış kayıt kazanır, isimde başka oyun varsa oyuncuya sorulur. Kutunun adresi `js/bulut.js` içindeki `ADRES`'tir ve gizli değildir; boşsa oyun yalnız cihaza kaydeder. Sınaması: `node testler/findik-ile-ayaz/isim.js [mob]` (sahte kutuyla). Kutunun kuralları:

```json
{"rules":{"ayaz":{"$k":{
".read":"$k.length == 40",
".write":"$k.length == 40 && newData.exists()",
".validate":"newData.hasChildren(['n','s','v'])",
"n":{".validate":"newData.isString() && newData.val().length < 20"},
"s":{".validate":"newData.isNumber()"},
"v":{".validate":"newData.isString() && newData.val().length < 20000"},
"$x":{".validate":false}}}}}
```

`js/` ya da `stil.css` değişince `index.html` içindeki `?v=` sayısını artır.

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
node testler/findik-ile-ayaz/mantik.test.js
node testler/gezegen/mantik.test.js
node testler/gezegen/parca-birlestirme.test.js
```

Tarayıcı denemeleri [Playwright](https://playwright.dev) ister:

```
node testler/kup-muhendisi/geometri.js
node testler/kup-muhendisi/katlama.js
node testler/kup-muhendisi/oynat.js 1024 768 0 12
node testler/gezegen/oynat.js
node testler/findik-ile-ayaz/oynat.js
```

`oynat.js` ekran genişliği, yüksekliği, ilk ve son bölümü alır; bölümleri baştan sona oynar. Telefon için sona `mob` ekle. `gezegen/oynat.js` 38 oyunu üç seviyede sonuna kadar oynar.
