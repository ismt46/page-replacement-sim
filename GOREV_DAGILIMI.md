# Görev Paylaşımı

## Roller

| Üye | Rol |
|---|---|
| **İsmet Karsız** | Algoritmalar ve simülasyon motoru |
| **Birsu Güler** | Arayüz, animasyon, modül entegrasyonu ve yayın |
| **Tuğba Ölmez** | Girdi işleme, metrikler, grafikler, test ve dokümantasyon |

## Sprint 1 — 1. ara değerlendirme (21 Ekim)

| Üye | Teslim edilen | Dosyalar |
|---|---|---|
| İsmet | Veri yapıları, simülasyon motoru, çalışan FIFO, LRU/OPT iskeletleri | `types.js`, `simulator.js`, `fifo.js` |
| Birsu | Web sayfası, giriş formu, adım adım statik tablo | `index.html`, `style.css`, `table.js`, `app.js` |
| Tuğba | Depo ve README, girdi okuma, test altyapısı (14 test), konsol demosu | `README.md`, `parser.js`, `run-tests.js`, `cli.js`, `node-loader.js` |

## Sprint 2 — 2. ara değerlendirme (11 Kasım)

| Üye | Teslim edilen | Dosyalar |
|---|---|---|
| İsmet | LRU ve Optimal algoritmaları; Belady anomalisi tespiti | `lru.js`, `optimal.js`, `simulator.js` |
| Birsu | Animasyon oynatıcı, bellek kutuları, karşılaştırma ve Belady bölümleri, modül entegrasyonu | `player.js`, `table.js`, `app.js`, `index.html`, `style.css` |
| Tuğba | Metrikler ve log (txt/csv), SVG grafikler, konsolda `--all` ve `--log`, testler 14 → 32 | `logger.js`, `chart.js`, `cli.js`, `run-tests.js` |

## Final teslimi

| Üye | Teslim edilen | Dosyalar |
|---|---|---|
| İsmet | Clock (İkinci Şans) ve LFU algoritmaları; Step'e algoritmaya özel `meta` alanı; yığın algoritması listesi | `clock.js`, `lfu.js`, `types.js`, `simulator.js` |
| Birsu | Beş algoritmayı yan yana oynatma, Clock bitleri / ibre ve LFU sayaçlarının gösterimi, klavye kısayolları, yeni hazır örnekler, kullanım kılavuzu, GitHub Pages yayını | `app.js`, `table.js`, `index.html`, `style.css`, `KULLANIM_KILAVUZU.md` |
| Tuğba | Clock ve LFU testleri, uç durum testleri (testler 32 → 42), loga R biti ve sayaç bilgisi, final README ve görev dağılımı | `run-tests.js`, `logger.js`, `cli.js`, `node-loader.js`, `README.md`, `GOREV_DAGILIMI.md` |
