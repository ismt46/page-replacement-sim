/**
 * simulator.js — Simülasyon motoru  [İsmet Karsız]
 * ------------------------------------------------------------
 * Arayüz algoritmalara doğrudan değil, bu motor üzerinden erişir.
 * Yeni bir algoritma eklemek = yeni bir dosyada
 * PageSim.algorithms.AD = function (input) {...} tanımlamak kadar kolaydır;
 * algoritma listesi, karşılaştırma ve grafikler onu otomatik görür.
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.algorithms = PageSim.algorithms || {};

PageSim.NotImplementedError = function (name) {
  this.name = "NotImplementedError";
  this.message = name + " henüz uygulanmadı.";
};
PageSim.NotImplementedError.prototype = Object.create(Error.prototype);

/** Ekranda gösterilecek uzun adlar */
PageSim.DISPLAY_NAMES = {
  FIFO: "FIFO", LRU: "LRU", OPT: "Optimal (OPT)",
  CLOCK: "Clock (İkinci Şans)", LFU: "LFU",
};

/**
 * Yığın algoritmaları (stack algorithms): n çerçevede bellekte olan
 * sayfalar n+1 çerçevede de bellekte olur → Belady anomalisi ASLA görülmez.
 */
PageSim.STACK_ALGORITHMS = ["LRU", "OPT"];

/** Kayıtlı algoritma adları, yüklenme sırasıyla: ["FIFO", "LRU", "OPT", "CLOCK", "LFU"] */
PageSim.listAlgorithms = function () {
  return Object.keys(PageSim.algorithms);
};

/** Tek bir algoritmayı çalıştırır → SimulationResult */
PageSim.run = function (algorithmName, input) {
  var algo = PageSim.algorithms[algorithmName];
  if (!algo) throw new Error("Bilinmeyen algoritma: " + algorithmName);
  return algo(input);
};

/**
 * Tüm algoritmaları çalıştırır (karşılaştırma ekranı ve grafik için).
 * Hata veren bir algoritma { algorithm, error } olarak döner, uygulama çökmez.
 */
PageSim.runAll = function (input) {
  return PageSim.listAlgorithms().map(function (name) {
    try { return PageSim.run(name, input); }
    catch (e) { return { algorithm: name, error: e.message }; }
  });
};

/** Aynı dizi için 1..maxFrames çerçevede hata sayıları: [{frameCount, faults}, ...] */
PageSim.faultsByFrameCount = function (algorithmName, reference, maxFrames) {
  var out = [];
  for (var f = 1; f <= maxFrames; f++) {
    out.push({ frameCount: f, faults: PageSim.run(algorithmName, { reference: reference, frameCount: f }).faults });
  }
  return out;
};

/**
 * Belady anomalisi tespiti: çerçeve sayısı ARTTIĞI halde hata sayısının
 * da ARTTIĞI noktaları döndürür.
 * Örn. FIFO, "1 2 3 4 1 2 5 1 2 3 4 5" → [{ from: 3, to: 4, faultsFrom: 9, faultsTo: 10 }]
 */
PageSim.findBeladyAnomalies = function (points) {
  var out = [];
  for (var k = 1; k < points.length; k++) {
    if (points[k].faults > points[k - 1].faults) {
      out.push({
        from: points[k - 1].frameCount, to: points[k].frameCount,
        faultsFrom: points[k - 1].faults, faultsTo: points[k].faults,
      });
    }
  }
  return out;
};

/** Tüm algoritmalar için Belady taraması: { FIFO: {points, anomalies}, LRU: {...}, ... } */
PageSim.beladyScan = function (reference, maxFrames) {
  var out = {};
  PageSim.listAlgorithms().forEach(function (name) {
    try {
      var points = PageSim.faultsByFrameCount(name, reference, maxFrames);
      out[name] = { points: points, anomalies: PageSim.findBeladyAnomalies(points) };
    } catch (e) { /* çalışmayan algoritma atlanır */ }
  });
  return out;
};

if (typeof module !== "undefined") module.exports = PageSim;
