# Kullanım Kılavuzu

*Hazırlayan: Birsu Güler*

## Açmak

- **İnternetten:** https://ismt46.github.io/page-replacement-sim/
- **Bilgisayardan:** Tüm dosyaları aynı klasörde tutup `index.html` dosyasına çift tıklayın. İnternet gerekmez.

## 1. Girdi

| Alan | Ne yazılır |
|---|---|
| **Referans dizisi** | İşlemcinin sırayla istediği sayfa numaraları. Boşluk, virgül veya noktalı virgülle ayırın. 0–99 arası sayılar, en fazla 100 eleman. |
| **Çerçeve sayısı** | Bellekte aynı anda kaç sayfa tutulabileceği (1–10). |
| **Algoritma** | FIFO, LRU, Optimal, Clock veya LFU. |
| **Hazır örnek** | Ders kitabı, Belady anomalisi, döngü, yerellik, tekrarsız dizi, LRU–LFU farkı. |

**Çalıştır** (veya dizi kutusunda Enter) simülasyonu başlatır. **Rastgele dizi** 15 elemanlı rastgele bir dizi üretir. Hatalı girdi yazılırsa kırmızı bir uyarı çıkar.

## 2. Adım adım simülasyon

| Düğme | İşlev |
|---|---|
| ⏮ / ⏭ | Başa / sona git |
| ◀ / ▶ | Bir adım geri / ileri |
| ▶ Oynat / ⏸ Duraklat | Otomatik oynatma |
| Hız | Sağa çekince hızlanır |

**Klavye:** Boşluk = oynat/duraklat, ← → = bir adım geri/ileri.

**Renkler:**
- Kırmızı **F**: sayfa hatası
- Yeşil **✓**: isabet
- Sarı kutu: bu adımda belleğe yeni giren sayfa
- "çıkarılan: 7": bu adımda bellekten atılan sayfa
- Clock: kutunun köşesinde **R=0/1** (referans biti), altında **▲** (ibre)
- LFU: kutunun köşesinde **×n** (kullanım sayısı)

Açıklama satırı her adımda ne olduğunu cümleyle söyler.

## 3. Yan yana oynatma

Beş algoritmanın belleğini aynı adımda gösterir. Yukarıdaki oynatıcıyla birlikte ilerler, kendi ◀ ▶ düğmeleri de vardır. Seçili algoritmanın kartı vurgulanır.

## 4. Karşılaştırma

Her algoritmanın hata, isabet, hata oranı ve OPT'den kaç fazla hata yaptığı. En az hata yapan "en az hata" etiketi alır. Sağda çubuk grafik.

## 5. Belady analizi

Aynı dizi 1'den 8'e kadar her çerçeve sayısıyla çalıştırılır. Çerçeve arttığı halde hata artarsa grafikte **kırmızı halka** ve sağda açıklama çıkar.

## 6. Çıktılar

- **Karşılaştırma raporu (.txt):** tüm algoritmalar, Belady taraması ve adım adım loglar
- **Özet tablo (.csv)** ve **Adım tablosu (.csv):** Excel'de açılır
- **Çalışma logunu göster:** log sayfada da görülebilir (F12 → Console'da da yazılır)

## Konsoldan kullanım

Node.js kuruluysa proje klasöründe:

```bash
node cli.js "1 2 3 4 1 2 5 1 2 3 4 5" 3 --all --log
node run-tests.js
```
