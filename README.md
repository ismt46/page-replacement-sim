# Sayfa Değiştirme Algoritmaları Simülatörü

BİM 361 İşletim Sistemleri dönem projesi.

Kullanıcı bir **sayfa referans dizisi** ve **çerçeve (frame) sayısı** girer. Uygulama seçilen algoritmayı adım adım canlandırır, her adımda bellekte hangi sayfaların olduğunu gösterir, **sayfa hatalarını (page fault)** kırmızıyla işaretler, beş algoritmayı yan yana karşılaştırır ve Belady anomalisini otomatik bulur.

**Canlı sürüm:** https://ismt46.github.io/page-replacement-sim/

İlgili İS kavramları: bellek yönetimi, sanal bellek, sayfalama (paging), sayfa değiştirme, Belady anomalisi.

## Özellikler

- **5 algoritma:** FIFO, LRU, Optimal (OPT), Clock (İkinci Şans), LFU
- **Adım adım animasyon:** oynat, duraklat, ileri, geri, başa/sona, hız ayarı, klavye kısayolları
- **Bellek görünümü:** yeni yüklenen sayfa sarı, isabet yeşil, çıkarılan sayfa kırmızı; Clock için R bitleri ve ibre, LFU için kullanım sayaçları
- **Yan yana oynatma:** beş algoritmanın belleği aynı adımda, aynı ekranda
- **Karşılaştırma:** hata, isabet, hata oranı, OPT'ye göre fark; çubuk grafik
- **Belady analizi:** 1–8 çerçeve için hata grafiği, anomaliler otomatik işaretlenir
- **Çıktılar:** adım adım çalışma logu, karşılaştırma raporu (.txt), Excel'de açılan tablolar (.csv)
- **Konsol arayüzü** ve **42 otomatik test**
- Kurulum, internet ve harici kütüphane gerektirmez

## Çalıştırma

### 1) Web arayüzü
- **Linkten:** https://ismt46.github.io/page-replacement-sim/
- **Bilgisayardan:** GitHub'da **Code → Download ZIP**, klasöre açın, **`index.html`** dosyasına çift tıklayın.

Kullanım ayrıntıları: [`KULLANIM_KILAVUZU.md`](KULLANIM_KILAVUZU.md)

### 2) Konsol arayüzü (Node.js 18+)
```bash
node cli.js                                          # ders kitabı örneği, FIFO
node cli.js "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1" 3 CLOCK
node cli.js "1 2 3 4 1 2 5 1 2 3 4 5" 3 --all        # 5 algoritma + Belady taraması
node cli.js "1 2 3 4 1 2 5 1 2 3 4 5" 3 --all --log  # aynısı + logs/ klasörüne .txt ve .csv
node cli.js --random 4 --all                         # rastgele dizi
```
Algoritma adları: `FIFO`, `LRU`, `OPT`, `CLOCK`, `LFU`.

### 3) Testler
```bash
node run-tests.js
```
Beklenen: `42 geçti, 0 başarısız`.

## Doğrulama

Ders kitabı (Silberschatz, *Operating System Concepts*, Bölüm 10) örnekleriyle birebir aynı sonuçlar:

| Dizi | Çerçeve | FIFO | LRU | OPT | Clock | LFU |
|---|---|---|---|---|---|---|
| `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1` | 3 | **15** | **12** | **9** | 14 | 13 |
| `1 2 3 4 1 2 5 1 2 3 4 5` | 3 | **9** | 10 | 7 | 9 | 10 |
| `1 2 3 4 1 2 5 1 2 3 4 5` | 4 | **10** (Belady) | 8 | 6 | 10 (Belady) | 8 |

Kalın değerler ders kitabında elle çözülmüş olanlardır.

## Dosyalar

| Dosya | Görev | Sorumlu |
|---|---|---|
| `types.js` | Çekirdek veri yapıları: `Step`, `SimulationResult` | İsmet |
| `simulator.js` | Motor: `run`, `runAll`, Belady taraması ve tespiti | İsmet |
| `fifo.js`, `lru.js`, `optimal.js`, `clock.js`, `lfu.js` | Sayfa değiştirme algoritmaları | İsmet |
| `index.html`, `style.css` | Sayfa yapısı ve tasarım | Birsu |
| `table.js` | Adım tablosu ve bellek kutuları | Birsu |
| `player.js` | Animasyon oynatıcı | Birsu |
| `app.js` | Tüm modülleri birleştiren entegrasyon, yan yana oynatma | Birsu |
| `KULLANIM_KILAVUZU.md` | Kullanım kılavuzu | Birsu |
| `parser.js` | Girdi okuma ve doğrulama, rastgele dizi | Tuğba |
| `logger.js` | Metrikler, çalışma logu, CSV ve rapor | Tuğba |
| `chart.js` | SVG çubuk ve çizgi grafikler | Tuğba |
| `cli.js` | Konsol arayüzü, log dosyası yazma | Tuğba |
| `run-tests.js` | Test çalıştırıcı (42 test) | Tuğba |
| `node-loader.js` | Dosyaları Node.js'te sırayla yükler | Tuğba |
| `ornek_karsilastirma_log.txt` | Konsol arayüzünün örnek çıktısı | Tuğba |

## Veri akışı

```
Kullanıcı metni ─parser─▶ SimulationInput ─algoritma─▶ SimulationResult ─┬─▶ oynatıcı, tablo, yan yana görünüm (Birsu)
                                                                          └─▶ metrik, log, grafik (Tuğba)
```

```js
// SimulationInput
{ reference: [7, 0, 1, 2, 0, 3], frameCount: 3 }
// Step (her referans için bir tane)
{ index: 3, page: 2, frames: [2, 0, 1], fault: true, evicted: 7, frameIndex: 0,
  note: "7 çıkarıldı (en eski), yerine 2 geldi", meta: null }
// Clock'ta meta: { refBits: [1, 0, 0], pointer: 1 }   LFU'da meta: { counts: [1, 2, 1] }
// SimulationResult
{ algorithm: "FIFO", reference: [...], frameCount: 3, steps: [...], faults: 15, hits: 5, faultRate: 0.75 }
```

Yeni bir algoritma eklemek için yeni bir dosyada `PageSim.algorithms.AD = function (input) { ... }` tanımlayıp `index.html` ve `node-loader.js` içine eklemek yeterlidir; algoritma listesi, yan yana görünüm, karşılaştırma ve grafikler onu otomatik görür.

## Ekip

| Üye | Rol |
|---|---|
| İsmet Karsız | Algoritmalar ve simülasyon motoru |
| Birsu Güler | Arayüz, animasyon, entegrasyon ve yayın |
| Tuğba Ölmez | Girdi, metrikler, grafikler, test ve dokümantasyon |

## Kaynak

A. Silberschatz, P. B. Galvin, G. Gagne, *Operating System Concepts*, Bölüm 10: Virtual Memory.
