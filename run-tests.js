/**
 * run-tests.js — Bağımlılıksız test çalıştırıcı  [Tuğba Ölmez]
 * Çalıştırma:  node run-tests.js
 *
 * Beklenen değerler ders kitabındaki (Silberschatz, Operating System
 * Concepts, Bölüm 10) elle çözülmüş örneklerden ve elle çözdüğümüz
 * küçük örneklerden alınmıştır.
 */
const PageSim = require("./node-loader.js");

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log("  ✓ " + name); }
  catch (e) { failed++; console.log("  ✗ " + name + "\n      " + e.message); }
}
function eq(actual, expected, msg) {
  const a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error((msg || "") + " beklenen " + b + ", gelen " + a);
}
function throws(fn) { let ok = false; try { fn(); } catch (e) { ok = true; } if (!ok) throw new Error("Hata fırlatması bekleniyordu"); }

const TEXTBOOK = "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1";
const BELADY = "1 2 3 4 1 2 5 1 2 3 4 5";
const ALL = ["FIFO", "LRU", "OPT", "CLOCK", "LFU"];
const run = (algo, ref, f) => PageSim.run(algo, PageSim.parseInput(ref, String(f)));

console.log("\nGirdi okuma (parser)");
test("boşluk/virgül/noktalı virgül ile ayrılmış diziyi okur", () => eq(PageSim.parseReference("7, 0 1;2"), [7, 0, 1, 2]));
test("boş diziyi reddeder", () => throws(() => PageSim.parseReference("   ")));
test("harf içeren diziyi reddeder", () => throws(() => PageSim.parseReference("1 a 2")));
test("negatif sayıyı reddeder", () => throws(() => PageSim.parseReference("1 -2")));
test("0 ve 11 çerçeveyi reddeder", () => { throws(() => PageSim.parseFrameCount("0")); throws(() => PageSim.parseFrameCount("11")); });
test("rastgele dizi istenen uzunlukta", () => eq(PageSim.randomReference(12, 5).length, 12));

console.log("\nFIFO");
test("ders kitabı örneği, 3 çerçeve → 15 hata", () => eq(run("FIFO", TEXTBOOK, 3).faults, 15));
test("ilk 3 adım boş çerçevelere yüklenir", () => {
  const r = run("FIFO", TEXTBOOK, 3);
  eq(r.steps[2].frames, [7, 0, 1]);
  eq(r.steps.slice(0, 3).map((s) => s.evicted), [null, null, null]);
});
test("4. adımda en eski sayfa (7) çıkarılır", () => {
  const s = run("FIFO", TEXTBOOK, 3).steps[3];
  eq([s.fault, s.evicted, s.frames], [true, 7, [2, 0, 1]]);
});
test("isabet sırayı değiştirmez (5. adım 0 → isabet)", () => eq(run("FIFO", TEXTBOOK, 3).steps[4].fault, false));
test("1 çerçeve: tekrar etmeyen her erişim hata", () => eq(run("FIFO", "1 1 2 2 1", 1).faults, 3));
test("isabet + hata = dizi uzunluğu", () => { const r = run("FIFO", TEXTBOOK, 4); eq(r.hits + r.faults, 20); });

console.log("\nLRU");
test("ders kitabı örneği, 3 çerçeve → 12 hata", () => eq(run("LRU", TEXTBOOK, 3).faults, 12));
test("ders kitabı örneği, 4 çerçeve → 8 hata", () => eq(run("LRU", TEXTBOOK, 4).faults, 8));
test("7. adımda (0) isabet olur", () => eq(run("LRU", TEXTBOOK, 3).steps[6].fault, false));
test("isabet son kullanımı günceller: 1 2 3 1 4 → 2 çıkar (FIFO'da 1 çıkar)", () => {
  eq(run("LRU", "1 2 3 1 4", 3).steps[4].evicted, 2);
  eq(run("FIFO", "1 2 3 1 4", 3).steps[4].evicted, 1);
});

console.log("\nOptimal");
test("ders kitabı örneği, 3 çerçeve → 9 hata", () => eq(run("OPT", TEXTBOOK, 3).faults, 9));
test("4. adımda 7 çıkarılır (en geç, 18. adımda kullanılacak)", () => eq(run("OPT", TEXTBOOK, 3).steps[3].evicted, 7));
test("hiç kullanılmayacak sayfa önce çıkar: 1 2 3 4 1 2 → 3 çıkar", () => eq(run("OPT", "1 2 3 4 1 2", 3).steps[3].evicted, 3));
test("OPT her dizide en az hatayı verir (50 rastgele dizi × 5 çerçeve × 4 algoritma)", () => {
  for (let k = 0; k < 50; k++) {
    const ref = PageSim.randomReference(20, 7).join(" ");
    for (let f = 1; f <= 5; f++) {
      const o = run("OPT", ref, f).faults;
      ["FIFO", "LRU", "CLOCK", "LFU"].forEach((a) => {
        if (run(a, ref, f).faults < o) throw new Error(a + " OPT'den iyi çıktı: " + ref + " / " + f);
      });
    }
  }
});

console.log("\nClock (İkinci Şans)");
test("ders kitabı örneği, 3 çerçeve → 14 hata", () => eq(run("CLOCK", TEXTBOOK, 3).faults, 14));
test("isabette R biti 1 olur, ibre hareket etmez", () => {
  const s = run("CLOCK", TEXTBOOK, 3).steps;
  eq([s[3].meta.pointer, s[4].meta.refBits, s[4].meta.pointer], [1, [1, 1, 0], 1]);
});
test("tüm R bitleri 1 iken ibre tam tur atar ve ilk sayfayı çıkarır", () => {
  const s = run("CLOCK", "1 2 3 4", 3).steps[3];
  eq([s.evicted, s.frames, s.meta.refBits, s.meta.pointer], [1, [4, 2, 3], [1, 0, 0], 1]);
});
test("ikinci şans: R biti 1 olan sayfa korunur (1 2 3 4 2 5 → 3 çıkar)", () => {
  // 4 geldiğinde bitler sıfırlanır, 1 çıkar; 2 isabet (R=1); 5 gelince 2 atlanır, 3 çıkar
  eq(run("CLOCK", "1 2 3 4 2 5", 3).steps[5].evicted, 3);
});
test("Belady dizisinde Clock da anomali gösterir (3 → 4 çerçeve: 9 → 10)", () => {
  eq([run("CLOCK", BELADY, 3).faults, run("CLOCK", BELADY, 4).faults], [9, 10]);
});

console.log("\nLFU");
test("ders kitabı örneği, 3 çerçeve → 13 hata", () => eq(run("LFU", TEXTBOOK, 3).faults, 13));
test("en az kullanılan çıkar: 1 1 2 3 4 → 2 çıkar (1 iki kez kullanıldı)", () => eq(run("LFU", "1 1 2 3 4", 3).steps[4].evicted, 2));
test("eşitlikte en önce giren çıkar: 1 2 3 4 → 1 çıkar", () => eq(run("LFU", "1 2 3 4", 3).steps[3].evicted, 1));
test("sayaçlar Step.meta içinde: 1 1 2 → [2, 1, 0]", () => eq(run("LFU", "1 1 2", 3).steps[2].meta.counts, [2, 1, 0]));
test("LRU ile farkı: 1 1 1 2 2 3 4 5 1 2 1 4 → LFU 6, LRU 8 hata", () => {
  eq([run("LFU", "1 1 1 2 2 3 4 5 1 2 1 4", 3).faults, run("LRU", "1 1 1 2 2 3 4 5 1 2 1 4", 3).faults], [6, 8]);
});

console.log("\nUç durumlar (tüm algoritmalar)");
test("tekrarsız dizi: her erişim hata", () => ALL.forEach((a) => eq(run(a, "1 2 3 4 5 6 7 8", 3).faults, 8, a)));
test("hep aynı sayfa: yalnızca ilk erişim hata", () => ALL.forEach((a) => eq(run(a, "5 5 5 5 5 5", 3).faults, 1, a)));
test("1 çerçeve: her sayfa değişimi hata", () => ALL.forEach((a) => eq(run(a, "1 1 2 2 1 3", 1).faults, 4, a)));
test("çerçeve ≥ farklı sayfa sayısı → hata = farklı sayfa sayısı", () => ALL.forEach((a) => eq(run(a, TEXTBOOK, 6).faults, 6, a)));
test("100 elemanlı dizi, 10 çerçeve çalışır", () => {
  const ref = PageSim.randomReference(100, 30).join(" ");
  ALL.forEach((a) => eq(run(a, ref, 10).steps.length, 100, a));
});
test("döngü dizisi (4 sayfa, 3 çerçeve): FIFO ve LRU her adımda hata", () => {
  eq(run("FIFO", "1 2 3 4 1 2 3 4 1 2 3 4", 3).faults, 12);
  eq(run("LRU", "1 2 3 4 1 2 3 4 1 2 3 4", 3).faults, 12);
  eq(run("OPT", "1 2 3 4 1 2 3 4 1 2 3 4", 3).faults, 6);
});

console.log("\nBelady taraması ve metrikler");
test("FIFO'da Belady anomalisi bulunur (3 → 4 çerçeve, 9 → 10)", () => {
  const s = PageSim.beladyScan(PageSim.parseReference(BELADY), 7);
  eq(s.FIFO.anomalies, [{ from: 3, to: 4, faultsFrom: 9, faultsTo: 10 }]);
});
test("yığın algoritmalarında (LRU, OPT) 200 rastgele dizide hiç anomali yok", () => {
  for (let k = 0; k < 200; k++) {
    const s = PageSim.beladyScan(PageSim.randomReference(15, 6), 7);
    if (s.LRU.anomalies.length || s.OPT.anomalies.length) throw new Error("anomali bulundu");
  }
});
test("metrikler: zorunlu yükleme + değiştirme = hata", () => {
  const m = PageSim.metrics(run("FIFO", TEXTBOOK, 3));
  eq([m.coldFaults, m.replacements, m.coldFaults + m.replacements], [3, 12, 15]);
});
test("log metni her adım için bir satır içerir", () => {
  const lines = PageSim.toLogText(run("LRU", TEXTBOOK, 3)).split("\n").filter((l) => l.startsWith("[adım"));
  eq(lines.length, 20);
});
test("Clock logu R bitlerini, LFU logu sayaçları içerir", () => {
  if (!PageSim.toLogText(run("CLOCK", "1 2", 2)).includes("R=[1 1]")) throw new Error("R bitleri yok");
  if (!PageSim.toLogText(run("LFU", "1 1", 2)).includes("sayaç=[2 0]")) throw new Error("sayaç yok");
});
test("karşılaştırma CSV'si başlık + 5 algoritma satırı", () => {
  const csv = PageSim.summaryCSV(PageSim.runAll(PageSim.parseInput(TEXTBOOK, "3")));
  eq(csv.trim().split("\n").length, 6);
});

console.log(`\nSonuç: ${passed} geçti, ${failed} başarısız\n`);
process.exit(failed ? 1 : 0);
