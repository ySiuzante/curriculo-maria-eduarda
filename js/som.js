/* Som ambiente feito na hora pelo navegador (sem arquivos de áudio). Começa desligado.
   O som acompanha a rolagem: fundo do mar, ondas na areia e mata. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext, bot = document.getElementById('som');
  if (!AC || !bot) return;
  bot.hidden = false;
  var ac, geral, G = {}, ligado = false, timer = 0, relogio = 0;
  function ruido(marrom) {
    var n = ac.sampleRate * 5, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), u = 0, i;
    for (i = 0; i < n; i++) { var w = Math.random() * 2 - 1; if (marrom) { u = (u + .02 * w) / 1.02; d[i] = u * 3.2; } else d[i] = w * .5; }
    for (i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[n - 4000 + i] * (1 - i / 4000); // emenda do laço
    var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ac.sampleRate; s.start(); return s;
  }
  function filtro(tipo, f, q) { var x = ac.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q || .7; return x; }
  function ganho(v, para) { var g = ac.createGain(); g.gain.value = v; if (para) g.connect(para); return g; }
  function balanco(param, freq, prof) { var o = ac.createOscillator(), g = ganho(prof); o.frequency.value = freq; o.connect(g); g.connect(param); o.start(); }
  function montar() {
    ac = new AC(); geral = ganho(0, ac.destination); G.mar = ganho(0, geral); G.praia = ganho(0, geral); G.mata = ganho(0, geral);
    var f = filtro('lowpass', 260); ruido(true).connect(f); var g = ganho(.9, G.mar); f.connect(g); balanco(f.frequency, .09, 90); balanco(g.gain, .13, .2);
    var p = filtro('bandpass', 620, .45), o = ganho(.30, G.praia); ruido(false).connect(p); p.connect(o); balanco(o.gain, .0828, .24); balanco(p.frequency, .0828, 330); // mesmo ritmo da onda na tela
    var grave = filtro('lowpass', 180), gg = ganho(.5, G.praia); ruido(true).connect(grave); grave.connect(gg);
    var v = filtro('bandpass', 900, .3), gv = ganho(.10, G.mata); ruido(true).connect(v); v.connect(gv); balanco(gv.gain, .11, .06);
  }
  function tom(f0, f1, dur, vol, para, tipo, quando) {
    var o = ac.createOscillator(), g = ganho(0, para), t = ac.currentTime + (quando || 0); o.type = tipo || 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .2); g.gain.exponentialRampToValueAtTime(.0004, t + dur);
    o.connect(g); o.start(t); o.stop(t + dur + .05);
  }
  function canto() { var b = 1900 + Math.random() * 1500, n = 2 + Math.floor(Math.random() * 4); for (var i = 0; i < n; i++) tom(b * (1 + Math.random() * .12), b * (Math.random() < .5 ? 1.35 : .78), .09 + Math.random() * .1, .035, G.mata, 'sine', i * .17); }
  function grilo() { for (var i = 0; i < 7; i++) tom(4300, 4250, .035, .010, G.mata, 'triangle', i * .058); }
  function borbulha() { for (var i = 0; i < 4; i++) { var f = 260 + Math.random() * 420; tom(f, f * 1.9, .09, .05, G.mar, 'sine', i * .08 + Math.random() * .05); } }
  function topo(id) { return document.getElementById(id).getBoundingClientRect().top / innerHeight; }
  function mistura() {
    var o = topo('orla'), m = topo('producoes'), cl = function (v) { return Math.max(0, Math.min(1, v)); };
    var mata = cl(1.1 - m), praia = cl(1.25 - o) * (1 - mata), mar = 1 - Math.max(praia, mata), t = ac.currentTime;
    G.mar.gain.setTargetAtTime(mar * .9, t, .5); G.praia.gain.setTargetAtTime(praia * .8, t, .5); G.mata.gain.setTargetAtTime(mata, t, .5);
    relogio++;
    if (mata > .4) { if (Math.random() < .10) canto(); if (relogio % 5 === 0) grilo(); } if (mar > .5 && Math.random() < .05) borbulha();
  }
  function trocar(v) {
    if (!ac) montar(); ligado = v; ac.resume(); geral.gain.setTargetAtTime(v ? .55 : 0, ac.currentTime, .35);
    clearInterval(timer); if (v) { mistura(); timer = setInterval(mistura, 220); } else setTimeout(function () { if (!ligado) ac.suspend(); }, 1500);
    bot.setAttribute('aria-pressed', v); bot.querySelector('span').textContent = v ? 'Desligar som' : 'Ligar som';
  }
  bot.addEventListener('click', function () { trocar(!ligado); });
  document.addEventListener('visibilitychange', function () { if (ac && ligado) { if (document.hidden) ac.suspend(); else ac.resume(); } });
  addEventListener('bolhas', function () { if (ligado) borbulha(); });
  addEventListener('carimbo', function () { if (ligado) { tom(170, 62, .13, .34, geral, 'sine'); tom(900, 240, .035, .05, geral, 'triangle'); } });
})();
