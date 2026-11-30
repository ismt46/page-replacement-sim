/**
 * node-loader.js — Tarayıcıdaki <script> sırasını Node.js için taklit eder.  [Tuğba Ölmez]
 * Testler ve konsol arayüzü (cli.js) bu dosyayı require eder.
 * Sıra önemli: önce çekirdek, sonra algoritmalar, en son analiz.
 */
require("./types.js");
require("./parser.js");
require("./simulator.js");
require("./fifo.js");
require("./lru.js");
require("./optimal.js");
require("./clock.js");
require("./lfu.js");
require("./logger.js");
module.exports = globalThis.PageSim;
