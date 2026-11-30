/**
 * lru.js — Least Recently Used sayfa değiştirme  [Sprint 2 — İsmet Karsız]
 * ------------------------------------------------------------
 * Bellek doluyken sayfa hatası olursa, EN UZUN SÜREDİR KULLANILMAYAN
 * sayfa çıkarılır. Fikir: "yakın geçmişte kullanılan sayfa yakın
 * gelecekte de kullanılır" (zamansal yerellik).
 *
 * FIFO'dan farkı: isabet (hit) olduğunda da sayfanın "son kullanım
 * zamanı" güncellenir. FIFO'da isabet sırayı değiştirmez.
 *
 * Veri yapısı: lastUsed[çerçeveNo] = o çerçevedeki sayfanın en son
 * kullanıldığı adım. Kurban = lastUsed değeri EN KÜÇÜK olan çerçeve.
 *
 * Kabul testi: 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1, 3 çerçeve → 12 hata
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.algorithms = PageSim.algorithms || {};

PageSim.algorithms.LRU = function lru(input) {
  var frames = PageSim.emptyFrames(input.frameCount);
  var lastUsed = [];          // lastUsed[f] = çerçeve f'deki sayfanın son kullanım adımı
  var steps = [];

  input.reference.forEach(function (page, i) {
    var where = frames.indexOf(page);

    if (where !== -1) {
      // HIT: sayfa bellekte → son kullanım zamanını güncelle
      lastUsed[where] = i;
      steps.push(PageSim.createStep(i, page, frames, false, null, where,
        page + " bellekte → isabet (son kullanım zamanı güncellendi)"));
      return;
    }

    // FAULT: boş çerçeve varsa oraya yükle
    var empty = frames.indexOf(null);
    if (empty !== -1) {
      frames[empty] = page;
      lastUsed[empty] = i;
      steps.push(PageSim.createStep(i, page, frames, true, null, empty,
        page + " boş çerçeveye (#" + empty + ") yüklendi"));
      return;
    }

    // Bellek dolu: en uzun süredir kullanılmayan çerçeveyi bul
    var victim = 0;
    for (var f = 1; f < frames.length; f++) {
      if (lastUsed[f] < lastUsed[victim]) victim = f;
    }
    var evicted = frames[victim];
    var idle = i - lastUsed[victim];
    frames[victim] = page;
    lastUsed[victim] = i;
    steps.push(PageSim.createStep(i, page, frames, true, evicted, victim,
      evicted + " çıkarıldı (" + idle + " adımdır kullanılmıyordu), yerine " + page + " geldi"));
  });

  return PageSim.createResult("LRU", input.reference, input.frameCount, steps);
};

if (typeof module !== "undefined") module.exports = PageSim;
