/**
 * clock.js — Clock (Second Chance / İkinci Şans) sayfa değiştirme  [Final — İsmet Karsız]
 * ------------------------------------------------------------
 * LRU'nun gerçek işletim sistemlerinde kullanılan ucuz bir yaklaşığıdır.
 * Her çerçevenin bir "referans biti" (R) vardır:
 *   - Sayfa yüklenince veya kullanılınca (isabet) R = 1 yapılır.
 * Çerçeveler bir saat kadranı gibi daire şeklinde düşünülür; bir
 * "ibre" (pointer) sıradaki aday çerçeveyi gösterir.
 * Bellek doluyken sayfa hatası olursa:
 *   - İbrenin gösterdiği çerçevenin R biti 1 ise: "ikinci şans" verilir,
 *     R = 0 yapılır ve ibre bir ilerler.
 *   - R biti 0 ise: o sayfa çıkarılır, yeni sayfa yazılır (R = 1),
 *     ibre bir ilerler.
 *
 * Neden önemli? LRU her erişimde zaman bilgisi tutmayı gerektirir ve
 * bu pahalıdır. Clock'ta donanım sadece 1 bit ayarlar.
 * Clock bir "yığın algoritması" değildir; FIFO gibi Belady anomalisi
 * gösterebilir.
 *
 * Step.meta = { refBits: [...], pointer: n }  → arayüz bitleri ve ibreyi çizer
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.algorithms = PageSim.algorithms || {};

PageSim.algorithms.CLOCK = function clock(input) {
  var n = input.frameCount;
  var frames = PageSim.emptyFrames(n);
  var refBits = [];
  for (var k = 0; k < n; k++) refBits.push(0);
  var pointer = 0;          // ibre: sıradaki aday çerçeve
  var steps = [];

  function meta() { return { refBits: refBits, pointer: pointer }; }

  input.reference.forEach(function (page, i) {
    var where = frames.indexOf(page);

    if (where !== -1) {
      // HIT: referans bitini 1 yap (ibre hareket etmez)
      refBits[where] = 1;
      steps.push(PageSim.createStep(i, page, frames, false, null, where,
        page + " bellekte → isabet, R biti 1 yapıldı", meta()));
      return;
    }

    // FAULT, boş çerçeve var: sırayla doldur, ibre doldurulan çerçevenin bir sonrasına geçer
    var empty = frames.indexOf(null);
    if (empty !== -1) {
      frames[empty] = page;
      refBits[empty] = 1;
      pointer = (empty + 1) % n;
      steps.push(PageSim.createStep(i, page, frames, true, null, empty,
        page + " boş çerçeveye (#" + empty + ") yüklendi", meta()));
      return;
    }

    // Bellek dolu: R biti 0 olan çerçeveyi bulana kadar ibreyi döndür
    var secondChances = [];
    while (refBits[pointer] === 1) {
      refBits[pointer] = 0;                 // ikinci şans: biti sıfırla
      secondChances.push(frames[pointer]);
      pointer = (pointer + 1) % n;
    }
    var victim = pointer;
    var evicted = frames[victim];
    frames[victim] = page;
    refBits[victim] = 1;
    pointer = (victim + 1) % n;

    var note = evicted + " çıkarıldı (R biti 0'dı), yerine " + page + " geldi";
    if (secondChances.length === n) {
      note = "Tüm R bitleri 1'di: ibre tam tur atıp hepsini 0 yaptı; " + note;
    } else if (secondChances.length) {
      note = secondChances.join(", ") + " ikinci şans aldı (R → 0); " + note;
    }
    steps.push(PageSim.createStep(i, page, frames, true, evicted, victim, note, meta()));
  });

  return PageSim.createResult("CLOCK", input.reference, input.frameCount, steps);
};

if (typeof module !== "undefined") module.exports = PageSim;
