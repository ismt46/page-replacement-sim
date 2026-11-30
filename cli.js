#!/usr/bin/env node
/**
 * cli.js — Konsol arayüzü  [Tuğba Ölmez]
 *
 * Kullanım:
 *   node cli.js                                    ders kitabı örneği, 3 çerçeve, FIFO
 *   node cli.js "7 0 1 2 0 3 0 4" 3 LRU            tek algoritma, adım adım
 *                                                  (FIFO, LRU, OPT, CLOCK, LFU)
 *   node cli.js "1 2 3 4 1 2 5 1 2 3 4 5" 3 --all  tüm algoritmaları karşılaştır + Belady taraması
 *   node cli.js "..." 3 --all --log                aynı rapor + logs/ klasörüne .txt ve .csv yaz
 *   node cli.js --random 4 --all                   rastgele dizi
 */
const fs = require("fs");
const path = require("path");
const PageSim = require("./node-loader.js");

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--") && a !== "--random"));
const pos = args.filter((a) => !a.startsWith("--") || a === "--random");

let refText = pos[0] || "7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1";
const frameText = pos[1] || "3";
const algorithm = (pos[2] || "FIFO").toUpperCase();
if (refText === "--random") refText = PageSim.randomReference(15, 7).join(" ");

const RED = "\x1b[31m", GREEN = "\x1b[32m", DIM = "\x1b[2m", RESET = "\x1b[0m";
const color = (txt) => txt
  .replace(/FAULT/g, RED + "FAULT" + RESET)
  .replace(/HIT  /g, GREEN + "HIT  " + RESET)
  .replace(/! ANOMALİ/g, RED + "! ANOMALİ" + RESET);

try {
  const input = PageSim.parseInput(refText, frameText);
  console.log(DIM + "Girdi hafızaya alındı: " + JSON.stringify(input) + RESET + "\n");

  let report, csv, name;
  if (flags.has("--all")) {
    report = PageSim.comparisonReport(input, 7);
    csv = PageSim.summaryCSV(PageSim.runAll(input));
    name = "karsilastirma";
  } else {
    const result = PageSim.run(algorithm, input);
    report = PageSim.toLogText(result);
    csv = PageSim.stepsCSV(result);
    name = result.algorithm.toLowerCase();
  }
  console.log(color(report));
  if (!flags.has("--all")) console.log(DIM + "\nİpucu: tüm algoritmaları karşılaştırmak için sona --all ekleyin." + RESET);

  if (flags.has("--log")) {
    const dir = path.join(__dirname, "logs");
    fs.mkdirSync(dir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const txt = path.join(dir, `${name}_${stamp}.txt`);
    const csvFile = path.join(dir, `${name}_${stamp}.csv`);
    fs.writeFileSync(txt, report, "utf8");
    fs.writeFileSync(csvFile, csv, "utf8");
    console.log(`\n${GREEN}Log dosyaları yazıldı:${RESET}\n  ${txt}\n  ${csvFile}`);
  }
} catch (e) {
  console.error(`${RED}Hata:${RESET} ${e.message}`);
  process.exit(1);
}
