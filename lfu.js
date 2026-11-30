/**
 * lfu.js — Least Frequently Used (En Az Sıklıkla Kullanılan)  [Final — İsmet Karsız]
 * ------------------------------------------------------------
 * Her çerçevedeki sayfanın, belleğe girdiğinden beri KAÇ KEZ
 * kullanıldığı sayılır. Bellek doluyken sayfa hatası olursa
 * sayacı EN KÜÇÜK olan sayfa çıkarılır.
 *
 * Eşitlik kuralı: sayaçlar eşitse belleğe EN ÖNCE girmiş olan
 * çıkarılır (yani eşitlikte FIFO gibi davranır).
 * Sayaç kuralı: sayfa çıkarılınca sayacı silinir; tekrar gelirse 1'den başlar.
 *
 * LRU'dan farkı: LRU "ne zaman" kullanıldığına, LFU "kaç kez"
 * kullanıldığına bakar. Zayıf yanı: başta çok kullanılıp sonra hiç
 * kullanılmayan bir sayfa, yüksek sayacı yüzünden bellekte kalabilir.
 *
 * Step.meta = { counts: [...] }  → arayüz her çerçevenin sayacını gösterir
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.algorithms = PageSim.algorithms || {};

PageSim.algorithms.LFU = function lfu(input) {
  var frames = PageSim.emptyFrames(input.frameCount);
  var counts = [];          // counts[f]   = çerçeve f'deki sayfanın kullanım sayısı
  var loadedAt = [];        // loadedAt[f] = sayfanın belleğe girdiği adım (eşitlik için)
  for (var k = 0; k < input.frameCount; k++) { counts.push(0); loadedAt.push(0); }
  var steps = [];

  function meta() { return { counts: counts }; }

  input.reference.forEach(function (page, i) {
    var where = frames.indexOf(page);

    if (where !== -1) {
      counts[where]++;
      steps.push(PageSim.createStep(i, page, frames, false, null, where,
        page + " bellekte → isabet, sayacı " + counts[where] + " oldu", meta()));
      return;
    }

    var empty = frames.indexOf(null);
    if (empty !== -1) {
      frames[empty] = page;
      counts[empty] = 1;
      loadedAt[empty] = i;
      steps.push(PageSim.createStep(i, page, frames, true, null, empty,
        page + " boş çerçeveye (#" + empty + ") yüklendi", meta()));
      return;
    }

    // Bellek dolu: sayacı en küçük olanı seç; eşitse en önce gireni
    var victim = 0;
    for (var f = 1; f < frames.length; f++) {
      if (counts[f] < counts[victim] ||
          (counts[f] === counts[victim] && loadedAt[f] < loadedAt[victim])) victim = f;
    }
    var evicted = frames[victim];
    var oldCount = counts[victim];
    frames[victim] = page;
    counts[victim] = 1;
    loadedAt[victim] = i;
    steps.push(PageSim.createStep(i, page, frames, true, evicted, victim,
      evicted + " çıkarıldı (en az kullanılan: " + oldCount + " kez), yerine " + page + " geldi", meta()));
  });

  return PageSim.createResult("LFU", input.reference, input.frameCount, steps);
};

if (typeof module !== "undefined") module.exports = PageSim;
