/**
 * chart.js — Bağımlılıksız SVG grafikler  [Sprint 2 — Tuğba Ölmez]
 * ------------------------------------------------------------
 * İnternet bağlantısı veya harici kütüphane gerektirmez; grafikler
 * SVG olarak doğrudan sayfaya çizilir.
 *   PageSim.chart.bar(kapsayıcı, [{label, value, color}], {title, unit})
 *   PageSim.chart.line(kapsayıcı, [{name, color, points:[{x,y}], anomalies}], {xLabel, yLabel})
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.chart = PageSim.chart || {};

PageSim.chart.COLORS = { FIFO: "#2f5bea", LRU: "#c2410c", OPT: "#12805c", CLOCK: "#7c3aed", LFU: "#a16207" };

function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

/** Yatay çubuk grafik: her algoritmanın toplam hata sayısı */
PageSim.chart.bar = function (container, items, opts) {
  opts = opts || {};
  var max = Math.max.apply(null, items.map(function (d) { return d.value; }).concat([1]));
  var rowH = 34, left = 64, right = 70, w = 520, h = items.length * rowH + 10;
  var inner = w - left - right;
  var svg = ['<svg viewBox="0 0 ' + w + " " + h + '" class="chart" role="img" aria-label="' + esc(opts.title || "çubuk grafik") + '">'];
  items.forEach(function (d, k) {
    var y = 6 + k * rowH, bw = Math.max(2, (d.value / max) * inner);
    svg.push('<text x="' + (left - 10) + '" y="' + (y + 18) + '" text-anchor="end" class="ch-label">' + esc(d.label) + "</text>");
    svg.push('<rect x="' + left + '" y="' + y + '" width="' + bw + '" height="24" rx="4" fill="' + d.color + '"></rect>');
    svg.push('<text x="' + (left + bw + 8) + '" y="' + (y + 18) + '" class="ch-value">' + esc(d.value + (opts.unit || "")) + "</text>");
  });
  svg.push("</svg>");
  container.innerHTML = svg.join("");
};

/** Çizgi grafik: çerçeve sayısına göre hata sayısı (Belady analizi) */
PageSim.chart.line = function (container, series, opts) {
  opts = opts || {};
  var w = 560, h = 300, L = 46, R = 16, T = 16, B = 44;
  var xs = [], ys = [];
  series.forEach(function (s) { s.points.forEach(function (p) { xs.push(p.x); ys.push(p.y); }); });
  var xMin = Math.min.apply(null, xs), xMax = Math.max.apply(null, xs);
  var yMax = Math.max.apply(null, ys.concat([1]));
  var yStep = yMax > 12 ? Math.ceil(yMax / 6) : yMax > 6 ? 2 : 1;
  yMax = Math.ceil(yMax / yStep) * yStep;
  var X = function (v) { return L + ((v - xMin) / Math.max(1, xMax - xMin)) * (w - L - R); };
  var Y = function (v) { return T + (1 - v / yMax) * (h - T - B); };

  var svg = ['<svg viewBox="0 0 ' + w + " " + h + '" class="chart" role="img" aria-label="çerçeve sayısına göre hata sayısı">'];
  for (var v = 0; v <= yMax; v += yStep) {
    svg.push('<line x1="' + L + '" x2="' + (w - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="ch-grid"></line>');
    svg.push('<text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end" class="ch-tick">' + v + "</text>");
  }
  for (var x = xMin; x <= xMax; x++) {
    svg.push('<text x="' + X(x) + '" y="' + (h - B + 18) + '" text-anchor="middle" class="ch-tick">' + x + "</text>");
  }
  svg.push('<text x="' + ((L + w - R) / 2) + '" y="' + (h - 6) + '" text-anchor="middle" class="ch-axis">' + esc(opts.xLabel || "") + "</text>");
  svg.push('<text transform="translate(12 ' + ((T + h - B) / 2) + ') rotate(-90)" text-anchor="middle" class="ch-axis">' + esc(opts.yLabel || "") + "</text>");

  series.forEach(function (s) {
    var d = s.points.map(function (p, k) { return (k ? "L" : "M") + X(p.x) + " " + Y(p.y); }).join(" ");
    svg.push('<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.5"></path>');
    s.points.forEach(function (p) {
      svg.push('<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="4" fill="' + s.color + '"><title>' + esc(s.name + ": " + p.x + " çerçeve → " + p.y + " hata") + "</title></circle>");
    });
    (s.anomalies || []).forEach(function (a) {
      svg.push('<circle cx="' + X(a.to) + '" cy="' + Y(a.faultsTo) + '" r="10" fill="none" stroke="#d92d20" stroke-width="2.5"></circle>');
      svg.push('<text x="' + X(a.to) + '" y="' + (Y(a.faultsTo) - 16) + '" text-anchor="middle" class="ch-anomaly">Belady!</text>');
    });
  });
  svg.push("</svg>");

  var legend = '<div class="ch-legend">' + series.map(function (s) {
    return '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + "</span>";
  }).join("") + "</div>";
  container.innerHTML = svg.join("") + legend;
};

if (typeof module !== "undefined") module.exports = PageSim;
