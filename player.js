/**
 * player.js — Adım adım animasyon oynatıcı  [Sprint 2 — Birsu Güler]
 * ------------------------------------------------------------
 * Bir SimulationResult'ın steps dizisi üzerinde ileri/geri gezinir.
 * Algoritmayı tekrar çalıştırmaz; algoritmanın ürettiği adımları
 * sırayla ekrana verir. Bu yüzden her algoritmayla aynı şekilde çalışır.
 *
 *   var p = new PageSim.Player(onStep);   // onStep(result, adımNo) her değişimde çağrılır
 *   p.load(result); p.play(); p.pause(); p.next(); p.prev(); p.first(); p.last();
 *   p.setSpeed(ms);                       // adımlar arası bekleme (milisaniye)
 */
var PageSim = (globalThis.PageSim = globalThis.PageSim || {});

PageSim.Player = function (onStep) {
  this.onStep = onStep;
  this.result = null;
  this.pos = -1;        // -1 = henüz hiçbir adım gösterilmedi (bellek boş)
  this.timer = null;
  this.delay = 700;
};

PageSim.Player.prototype.load = function (result) {
  this.pause();
  this.result = result;
  this.pos = -1;
  this.render();
};

PageSim.Player.prototype.render = function () {
  if (this.result) this.onStep(this.result, this.pos, this.isPlaying());
};

PageSim.Player.prototype.go = function (pos) {
  if (!this.result) return;
  var last = this.result.steps.length - 1;
  this.pos = Math.max(-1, Math.min(last, pos));
  if (this.pos === last) this.pause();
  this.render();
};

PageSim.Player.prototype.next = function () { this.go(this.pos + 1); };
PageSim.Player.prototype.prev = function () { this.go(this.pos - 1); };
PageSim.Player.prototype.first = function () { this.pause(); this.go(-1); };
PageSim.Player.prototype.last = function () { this.pause(); this.go(Infinity); };
PageSim.Player.prototype.isPlaying = function () { return this.timer !== null; };

PageSim.Player.prototype.play = function () {
  if (!this.result || this.isPlaying()) return;
  if (this.pos >= this.result.steps.length - 1) this.pos = -1; // sondaysa baştan başla
  var self = this;
  this.timer = setInterval(function () { self.next(); }, this.delay);
  this.render();
};

PageSim.Player.prototype.pause = function () {
  if (this.timer !== null) { clearInterval(this.timer); this.timer = null; this.render(); }
};

PageSim.Player.prototype.toggle = function () {
  if (this.isPlaying()) this.pause(); else this.play();
};

PageSim.Player.prototype.setSpeed = function (ms) {
  this.delay = ms;
  if (this.isPlaying()) { this.pause(); this.play(); }
};

if (typeof module !== "undefined") module.exports = PageSim;
