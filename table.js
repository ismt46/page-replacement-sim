/**
 * table.js — Bellek görünümü ve adım adım tablo  [Birsu Güler]
 * ------------------------------------------------------------
 * renderTable  : satırlar = çerçeveler, sütunlar = adımlar. upto
 *                verilirse yalnızca o adıma kadar doldurulur (animasyon).
 * renderMemory : o anki adımda belleğin kutu görünümü.
 * Renkler: kırmızı = sayfa hatası, yeşil = isabet, sarı = yeni yüklenen sayfa.
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});
PageSim.ui = PageSim.ui || {};

PageSim.ui.renderTable = function (container, result, upto) {
  if (upto === undefined) upto = result.steps.length - 1;
  var html = ['<table class="sim-table"><thead><tr><th>Ref.</th>'];
  result.steps.forEach(function (s, k) {
    var cls = k > upto ? "future" : (s.fault ? "fault" : "hit");
    if (k === upto) cls += " current";
    html.push('<th class="' + cls + '">' + s.page + "</th>");
  });
  html.push("</tr></thead><tbody>");

  for (var f = 0; f < result.frameCount; f++) {
    html.push("<tr><th>Çerçeve " + f + "</th>");
    result.steps.forEach(function (s, k) {
      if (k > upto) { html.push('<td class="future"></td>'); return; }
      var v = s.frames[f];
      var cls = s.frameIndex === f ? (s.fault ? "cell-new" : "cell-hit") : "";
      if (k === upto) cls += " current";
      html.push('<td class="' + cls + '">' + (v === null ? "" : v) + "</td>");
    });
    html.push("</tr>");
  }

  html.push('<tr class="status-row"><th>Durum</th>');
  result.steps.forEach(function (s, k) {
    if (k > upto) { html.push('<td class="future"></td>'); return; }
    html.push('<td class="' + (s.fault ? "fault" : "hit") + (k === upto ? " current" : "") +
      '" title="' + s.note + '">' + (s.fault ? "F" : "✓") + "</td>");
  });
  html.push("</tr></tbody></table>");
  container.innerHTML = html.join("");

  // Animasyon sırasında güncel sütunu görünür alanda tut
  var cur = container.querySelector("th.current");
  if (cur && cur.scrollIntoView) {
    var box = container.getBoundingClientRect(), c = cur.getBoundingClientRect();
    if (c.right > box.right || c.left < box.left + 80) container.scrollLeft += c.left - box.left - box.width / 2;
  }
};

/**
 * Bellek kutuları: o adımdaki çerçeve içerikleri.
 * opts.compact = true → yan yana görünüm için küçük kutular.
 * Clock için her kutuda R biti ve ibre (▲), LFU için kullanım sayacı gösterilir.
 */
PageSim.ui.renderMemory = function (container, result, pos, opts) {
  opts = opts || {};
  var s = pos >= 0 ? result.steps[pos] : null;
  var frames = s ? s.frames : PageSim.emptyFrames(result.frameCount);
  var meta = s ? s.meta : null;
  var html = ['<div class="mem-frames' + (opts.compact ? " compact" : "") + '">'];
  frames.forEach(function (v, f) {
    var cls = "mem-frame";
    if (s && s.frameIndex === f) cls += s.fault ? " is-new" : " is-hit";
    var extra = "";
    if (meta && meta.refBits && v !== null) extra = '<span class="mem-meta" title="Referans biti">R=' + meta.refBits[f] + "</span>";
    if (meta && meta.counts && v !== null) extra = '<span class="mem-meta" title="Kullanım sayısı">×' + meta.counts[f] + "</span>";
    var ptr = meta && meta.refBits && meta.pointer === f ? '<span class="mem-ptr" title="Clock ibresi">▲</span>' : "";
    html.push('<div class="' + cls + '"><span class="mem-idx">#' + f + '</span><span class="mem-val">' +
      (v === null ? "–" : v) + "</span>" + extra + ptr + "</div>");
  });
  html.push("</div>");
  if (s && s.evicted !== null) html.push('<div class="mem-evicted">çıkarılan: <b>' + s.evicted + "</b></div>");
  else if (opts.compact) html.push('<div class="mem-evicted">&nbsp;</div>');
  container.innerHTML = html.join("");
};

PageSim.ui.renderSummary = function (container, result) {
  container.innerHTML =
    "<strong>" + result.algorithm + "</strong> · " + result.frameCount + " çerçeve · " +
    '<span class="fault-text">' + result.faults + " sayfa hatası</span> · " +
    result.hits + " isabet · hata oranı %" + (result.faultRate * 100).toFixed(1);
};

if (typeof module !== "undefined") module.exports = PageSim;
