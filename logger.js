/**
 * logger.js — Metrikler, çalışma logu ve CSV çıktısı  [Tuğba Ölmez]
 * ------------------------------------------------------------
 * Simülasyon sonucundan (SimulationResult) analiz çıktıları üretir:
 *   - metrics()          : hata/isabet sayıları ve oranları
 *   - toLogText()        : adım adım çalışma logu (konsol / .txt dosyası)
 *   - summaryCSV()       : algoritma karşılaştırma tablosu (.csv, Excel'de açılır)
 *   - stepsCSV()         : tek algoritmanın adım adım tablosu (.csv)
 *   - comparisonReport() : tüm algoritmalar + Belady taraması, tek metin rapor
 * Hem tarayıcı (İndir düğmeleri) hem konsol (cli.js --log) aynı fonksiyonları kullanır.
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});

/** Bir sonucun temel metrikleri */
PageSim.metrics = function (result) {
  var cold = 0, replace = 0;
  result.steps.forEach(function (s) {
    if (s.fault && s.evicted === null) cold++;   // boş çerçeveye yükleme (zorunlu hata)
    if (s.fault && s.evicted !== null) replace++; // bir sayfa çıkarılarak yükleme
  });
  var n = result.reference.length;
  return {
    algorithm: result.algorithm,
    frameCount: result.frameCount,
    length: n,
    faults: result.faults,
    hits: result.hits,
    faultRate: n ? result.faults / n : 0,
    hitRate: n ? result.hits / n : 0,
    coldFaults: cold,
    replacements: replace,
  };
};

function pct(x) { return "%" + (x * 100).toFixed(1); }
function pad(s, n) { s = String(s); while (s.length < n) s += " "; return s; }
function padL(s, n) { s = String(s); while (s.length < n) s = " " + s; return s; }

/** Adım adım çalışma logu (düz metin) */
PageSim.toLogText = function (result) {
  var lines = [];
  lines.push("=== " + result.algorithm + " | " + result.frameCount + " çerçeve | dizi: " + result.reference.join(" ") + " ===");
  result.steps.forEach(function (s) {
    var mem = s.frames.map(function (v) { return v === null ? "." : v; }).join(" ");
    lines.push(
      "[adım " + padL(s.index + 1, 2) + "] sayfa=" + padL(s.page, 2) +
      "  " + (s.fault ? "FAULT" : "HIT  ") +
      "  bellek=[" + mem + "]" +
      "  çıkarılan=" + (s.evicted === null ? "-" : s.evicted) +
      (s.meta && s.meta.refBits ? "  R=[" + s.meta.refBits.join(" ") + "] ibre=" + s.meta.pointer : "") +
      (s.meta && s.meta.counts ? "  sayaç=[" + s.meta.counts.join(" ") + "]" : "") +
      "  | " + s.note
    );
  });
  var m = PageSim.metrics(result);
  lines.push("TOPLAM: " + m.faults + " hata, " + m.hits + " isabet, hata oranı " + pct(m.faultRate) +
    " (zorunlu yükleme: " + m.coldFaults + ", değiştirme: " + m.replacements + ")");
  return lines.join("\n");
};

/** CSV hücresi: noktalı virgül ayırıcı (Türkçe Excel varsayılanı) */
function csvRow(cells) {
  return cells.map(function (c) {
    c = String(c);
    return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
  }).join(";");
}

/** Karşılaştırma tablosu (her satır bir algoritma) */
PageSim.summaryCSV = function (results) {
  var rows = [["algoritma", "cerceve", "dizi_uzunlugu", "hata", "isabet", "hata_orani", "isabet_orani", "zorunlu_yukleme", "degistirme"]];
  results.forEach(function (r) {
    if (r.error) return;
    var m = PageSim.metrics(r);
    rows.push([m.algorithm, m.frameCount, m.length, m.faults, m.hits,
      m.faultRate.toFixed(3), m.hitRate.toFixed(3), m.coldFaults, m.replacements]);
  });
  return "﻿" + rows.map(csvRow).join("\n"); // BOM: Excel Türkçe karakterleri doğru okusun
};

/** Tek algoritmanın adım adım tablosu */
PageSim.stepsCSV = function (result) {
  var head = ["adim", "sayfa", "durum"];
  for (var f = 0; f < result.frameCount; f++) head.push("cerceve_" + f);
  head.push("cikarilan", "aciklama");
  var rows = [head];
  result.steps.forEach(function (s) {
    var r = [s.index + 1, s.page, s.fault ? "FAULT" : "HIT"];
    s.frames.forEach(function (v) { r.push(v === null ? "" : v); });
    r.push(s.evicted === null ? "" : s.evicted, s.note);
    rows.push(r);
  });
  return "﻿" + rows.map(csvRow).join("\n");
};

/** Tüm algoritmaları çalıştırıp tek bir metin rapor üretir */
PageSim.comparisonReport = function (input, maxFrames) {
  maxFrames = maxFrames || 7;
  var results = PageSim.runAll(input);
  var out = [];
  out.push("SAYFA DEĞİŞTİRME KARŞILAŞTIRMA RAPORU");
  out.push("Tarih      : " + new Date().toLocaleString("tr-TR"));
  out.push("Dizi       : " + input.reference.join(" ") + "  (" + input.reference.length + " referans)");
  out.push("Çerçeve    : " + input.frameCount);
  out.push("");
  out.push(pad("Algoritma", 10) + padL("Hata", 6) + padL("İsabet", 8) + padL("Hata %", 9) + padL("İsabet %", 10));
  out.push("-".repeat(43));
  results.forEach(function (r) {
    if (r.error) { out.push(pad(r.algorithm, 10) + "  (" + r.error + ")"); return; }
    var m = PageSim.metrics(r);
    out.push(pad(m.algorithm, 10) + padL(m.faults, 6) + padL(m.hits, 8) + padL(pct(m.faultRate), 9) + padL(pct(m.hitRate), 10));
  });

  var ok = results.filter(function (r) { return !r.error; });
  var opt = ok.filter(function (r) { return r.algorithm === "OPT"; })[0];
  if (opt) {
    out.push("");
    out.push("OPT'ye göre fazladan hata (OPT = teorik en iyi):");
    ok.forEach(function (r) {
      if (r.algorithm !== "OPT") out.push("  " + pad(r.algorithm, 6) + "+" + (r.faults - opt.faults));
    });
  }

  out.push("");
  out.push("BELADY TARAMASI (1.." + maxFrames + " çerçeve, hata sayıları):");
  var scan = PageSim.beladyScan(input.reference, maxFrames);
  Object.keys(scan).forEach(function (name) {
    var s = scan[name];
    out.push("  " + pad(name, 6) + s.points.map(function (p) { return padL(p.faults, 3); }).join(""));
    s.anomalies.forEach(function (a) {
      out.push("     ! ANOMALİ: " + a.from + " → " + a.to + " çerçeve, hata " + a.faultsFrom + " → " + a.faultsTo + " (arttı)");
    });
  });

  out.push("");
  ok.forEach(function (r) { out.push(PageSim.toLogText(r)); out.push(""); });
  return out.join("\n");
};

if (typeof module !== "undefined") module.exports = PageSim;
