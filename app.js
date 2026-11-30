/**
 * app.js — Modül entegrasyonu  [Birsu Güler]
 * ------------------------------------------------------------
 * Sayfadaki bütün bileşenleri birbirine bağlar:
 *   parser (Tuğba) → algoritmalar + motor (İsmet) → oynatıcı + tablo (Birsu)
 *   → karşılaştırma, grafikler, log (Tuğba)
 */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var NAMES = PageSim.DISPLAY_NAMES;
  var state = { input: null, result: null, all: [] };

  // Algoritma seçim kutusu, kayıtlı algoritmalardan otomatik dolar
  PageSim.listAlgorithms().forEach(function (name) {
    var opt = document.createElement("option");
    opt.value = name;
    opt.textContent = NAMES[name] || name;
    $("algorithm").appendChild(opt);
  });

  // --- Yan yana görünüm: her algoritma için küçük bir kart ---
  function renderSide(pos) {
    var ok = state.all.filter(function (r) { return !r.error; });
    var html = ok.map(function (r) {
      var s = pos >= 0 ? r.steps[pos] : null;
      var done = r.steps.slice(0, pos + 1).filter(function (x) { return x.fault; }).length;
      var badge = s ? (s.fault ? '<span class="st st-fault">F</span>' : '<span class="st st-hit">✓</span>') : "";
      var sel = r.algorithm === state.result.algorithm ? " selected" : "";
      return '<div class="side-card' + sel + '" style="border-top-color:' + (PageSim.chart.COLORS[r.algorithm] || "#888") + '">' +
        '<div class="side-head"><b>' + (NAMES[r.algorithm] || r.algorithm) + "</b>" + badge + "</div>" +
        '<div class="side-mem" data-algo="' + r.algorithm + '"></div>' +
        '<div class="side-foot">hata: <b class="fault-text">' + done + "</b> / " + r.faults + "</div></div>";
    });
    $("side").innerHTML = html.join("");
    ok.forEach(function (r) {
      PageSim.ui.renderMemory($("side").querySelector('[data-algo="' + r.algorithm + '"]'), r, pos, { compact: true });
    });
  }

  // --- Oynatıcı: her adım değişiminde ekranı günceller ---
  var player = new PageSim.Player(function (result, pos, playing) {
    var s = pos >= 0 ? result.steps[pos] : null;
    PageSim.ui.renderTable($("output"), result, pos);
    PageSim.ui.renderMemory($("memory"), result, pos);
    renderSide(pos);

    var done = result.steps.slice(0, pos + 1);
    var f = done.filter(function (x) { return x.fault; }).length;
    $("live-faults").textContent = f;
    $("live-hits").textContent = done.length - f;

    var cp = $("cur-page");
    cp.textContent = s ? s.page : "–";
    cp.className = "cur-page" + (s ? (s.fault ? " is-fault" : " is-hit") : "");
    $("caption").textContent = s
      ? "Adım " + (pos + 1) + ": " + (s.fault ? "SAYFA HATASI — " : "İSABET — ") + s.note
      : "Bellek boş. Oynat'a basın ya da ▶ ile adım adım ilerleyin.";
    var counter = "Adım " + (pos + 1) + " / " + result.steps.length;
    $("p-counter").textContent = counter;
    $("s-counter").textContent = counter;
    $("p-play").textContent = playing ? "⏸ Duraklat" : "▶ Oynat";
    $("s-play").textContent = playing ? "⏸ Duraklat" : "▶ Oynat";
  });

  $("p-play").onclick = $("s-play").onclick = function () { player.toggle(); };
  $("p-next").onclick = $("s-next").onclick = function () { player.pause(); player.next(); };
  $("p-prev").onclick = $("s-prev").onclick = function () { player.pause(); player.prev(); };
  $("p-first").onclick = function () { player.first(); };
  $("p-last").onclick = function () { player.last(); };
  $("p-speed").oninput = function () { player.setSpeed(1650 - Number(this.value)); };
  player.setSpeed(1650 - Number($("p-speed").value));

  // Klavye: boşluk = oynat/duraklat, ← → = adım (bir giriş kutusundayken çalışmaz)
  document.addEventListener("keydown", function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === " ") { e.preventDefault(); player.toggle(); }
    if (e.key === "ArrowRight") { player.pause(); player.next(); }
    if (e.key === "ArrowLeft") { player.pause(); player.prev(); }
  });

  // --- Karşılaştırma tablosu + çubuk grafik ---
  function renderComparison() {
    var ok = state.all.filter(function (r) { return !r.error; });
    var best = Math.min.apply(null, ok.map(function (r) { return r.faults; }));
    var opt = ok.filter(function (r) { return r.algorithm === "OPT"; })[0];
    var rows = ok.map(function (r) {
      var m = PageSim.metrics(r);
      var c = PageSim.chart.COLORS[r.algorithm] || "#888";
      return "<tr" + (r.algorithm === state.result.algorithm ? ' class="selected"' : "") + ">" +
        '<td><span class="dot" style="background:' + c + '"></span>' + (NAMES[r.algorithm] || r.algorithm) +
        (r.faults === best ? '<span class="badge">en az hata</span>' : "") + "</td>" +
        "<td>" + m.faults + "</td><td>" + m.hits + "</td><td>%" + (m.faultRate * 100).toFixed(1) + "</td>" +
        "<td>" + (opt ? (r.faults - opt.faults === 0 ? "—" : "+" + (r.faults - opt.faults)) : "") + "</td></tr>";
    });
    $("cmp-table").innerHTML = '<table class="cmp"><thead><tr><th>Algoritma</th><th>Hata</th><th>İsabet</th><th>Hata oranı</th><th>OPT farkı</th></tr></thead><tbody>' + rows.join("") + "</tbody></table>";
    $("cmp-sub").textContent = state.input.frameCount + " çerçeve · " + state.input.reference.length + " referans";
    PageSim.chart.bar($("cmp-chart"), ok.map(function (r) {
      return { label: r.algorithm, value: r.faults, color: PageSim.chart.COLORS[r.algorithm] || "#888" };
    }), { title: "Toplam sayfa hatası", unit: " hata" });
  }

  // --- Belady analizi: 1..8 çerçeve ---
  function renderBelady() {
    var distinct = new Set(state.input.reference).size;
    var maxF = Math.max(4, Math.min(8, distinct + 1));
    var scan = PageSim.beladyScan(state.input.reference, maxF);
    var series = Object.keys(scan).map(function (name) {
      return {
        name: name, color: PageSim.chart.COLORS[name] || "#888",
        points: scan[name].points.map(function (p) { return { x: p.frameCount, y: p.faults }; }),
        anomalies: scan[name].anomalies,
      };
    });
    PageSim.chart.line($("belady-chart"), series, { xLabel: "Çerçeve sayısı", yLabel: "Sayfa hatası" });

    var found = [];
    Object.keys(scan).forEach(function (name) {
      scan[name].anomalies.forEach(function (a) {
        found.push("<b>" + (NAMES[name] || name) + "</b>: " + a.from + " → " + a.to + " çerçeve, hata " + a.faultsFrom + " → <b>" + a.faultsTo + "</b>");
      });
    });
    var stack = PageSim.STACK_ALGORITHMS.join(" ve ");
    $("belady-text").innerHTML = found.length
      ? '<p class="alert"><b>Belady anomalisi bulundu.</b><br>' + found.join("<br>") + "</p>" +
        "<p>Çerçeve sayısı arttığı halde hata sayısı da arttı. Bu, “yığın algoritması” olmayan yöntemlerde (FIFO, Clock, LFU) görülebilir. " +
        stack + " yığın algoritmasıdır: daha fazla çerçeve onlarda asla daha fazla hata vermez.</p>"
      : '<p class="ok">Bu dizide Belady anomalisi yok: çerçeve arttıkça hata azalıyor ya da aynı kalıyor.</p>' +
        "<p>Anomaliyi görmek için <b>Hazır örnek → Belady anomalisi</b> seçin.</p>";
  }

  // --- Log ve indirme ---
  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }
  $("dl-log").onclick = function () { download("karsilastirma_raporu.txt", PageSim.comparisonReport(state.input, 7), "text/plain;charset=utf-8"); };
  $("dl-csv").onclick = function () { download("ozet.csv", PageSim.summaryCSV(state.all), "text/csv;charset=utf-8"); };
  $("dl-steps").onclick = function () { download(state.result.algorithm.toLowerCase() + "_adimlar.csv", PageSim.stepsCSV(state.result), "text/csv;charset=utf-8"); };

  // --- Ana akış ---
  function simulate(autoplay) {
    $("error").textContent = "";
    try {
      state.input = PageSim.parseInput($("reference").value, $("frames").value);
    } catch (e) {
      $("error").textContent = e.message;
      return;
    }
    state.result = PageSim.run($("algorithm").value, state.input);
    state.all = PageSim.runAll(state.input);

    PageSim.ui.renderSummary($("summary"), state.result);
    player.load(state.result);
    renderComparison();
    renderBelady();
    $("log").textContent = PageSim.toLogText(state.result);
    console.log(PageSim.toLogText(state.result)); // F12 → Console'da da log görünür
    if (autoplay) player.play(); else player.last();
  }

  $("run").onclick = function () { simulate(true); };
  $("algorithm").onchange = function () { simulate(false); };
  $("frames").onchange = function () { simulate(false); };
  $("random").onclick = function () {
    $("reference").value = PageSim.randomReference(15, 7).join(" ");
    $("preset").value = "";
    simulate(true);
  };
  $("preset").onchange = function () {
    if (!this.value) return;
    var parts = this.value.split("|");
    $("reference").value = parts[0];
    $("frames").value = parts[1];
    simulate(false);
  };
  $("reference").onkeydown = function (e) { if (e.key === "Enter") simulate(true); };

  simulate(false);
})();
