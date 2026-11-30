/**
 * optimal.js — Optimal (OPT / Belady) sayfa değiştirme  [Sprint 2 — İsmet Karsız]
 * ------------------------------------------------------------
 * Bellek doluyken sayfa hatası olursa, GELECEKTE EN GEÇ kullanılacak
 * (ya da bir daha hiç kullanılmayacak) sayfa çıkarılır.
 *
 * Gerçek bir işletim sisteminde uygulanamaz, çünkü işletim sistemi
 * programın gelecekte hangi sayfaları isteyeceğini bilemez. Ama
 * mümkün olan EN AZ hata sayısını verir; bu yüzden diğer
 * algoritmaları ölçmek için referans (alt sınır) olarak kullanılır.
 *
 * Eşitlik kuralı: birden fazla sayfa hiç kullanılmayacaksa en küçük
 * numaralı çerçevedeki seçilir (sonuç her çalıştırmada aynı olsun diye).
 *
 * Kabul testi: 7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1, 3 çerçeve → 9 hata
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.algorithms = PageSim.algorithms || {};

/** page sayfasının, from adımından itibaren ilk kullanılacağı adım (yoksa Infinity) */
function nextUse(reference, page, from) {
  for (var k = from; k < reference.length; k++) {
    if (reference[k] === page) return k;
  }
  return Infinity;
}

PageSim.algorithms.OPT = function optimal(input) {
  var ref = input.reference;
  var frames = PageSim.emptyFrames(input.frameCount);
  var steps = [];

  ref.forEach(function (page, i) {
    var where = frames.indexOf(page);

    if (where !== -1) {
      steps.push(PageSim.createStep(i, page, frames, false, null, where,
        page + " bellekte → isabet"));
      return;
    }

    var empty = frames.indexOf(null);
    if (empty !== -1) {
      frames[empty] = page;
      steps.push(PageSim.createStep(i, page, frames, true, null, empty,
        page + " boş çerçeveye (#" + empty + ") yüklendi"));
      return;
    }

    // Bellek dolu: her çerçevedeki sayfanın bir sonraki kullanımına bak
    var victim = 0, farthest = -1;
    for (var f = 0; f < frames.length; f++) {
      var n = nextUse(ref, frames[f], i + 1);
      if (n > farthest) { farthest = n; victim = f; }
    }
    var evicted = frames[victim];
    var why = farthest === Infinity
      ? "bir daha hiç kullanılmayacak"
      : (farthest + 1) + ". adımda, en geç kullanılacak";
    frames[victim] = page;
    steps.push(PageSim.createStep(i, page, frames, true, evicted, victim,
      evicted + " çıkarıldı (" + why + "), yerine " + page + " geldi"));
  });

  return PageSim.createResult("OPT", ref, input.frameCount, steps);
};

if (typeof module !== "undefined") module.exports = PageSim;
