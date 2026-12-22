/* Fotos das práticas: a bolha que amplia as cracas, a água do tanque que continua no mar e os carimbos no papel pardo. */
(function () {
  'use strict';
  var raiz = document.documentElement, calmo = raiz.classList.contains('calmo'), $ = function (s) { return document.querySelector(s); };
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function enquantoVisivel(el, fn) { // chama fn(dt, t) a cada quadro, só com o elemento na tela
    if (!('IntersectionObserver' in window)) return; var ligado = false, ant = 0;
    function passo(t) { if (!ligado) return; fn(Math.min((t - ant) / 1000, .05), t / 1000); ant = t; requestAnimationFrame(passo); }
    new IntersectionObserver(function (es) { var v = es[es.length - 1].isIntersecting; if (v && !ligado) { ligado = true; ant = performance.now(); requestAnimationFrame(passo); } else if (!v) ligado = false; }).observe(el);
  }

  /* ---------- epibiontes: a bolha passeia pelas cracas e segue o ponteiro ---------- */
  (function () {
    var caixa = $('#foto-epi [data-foto]'), foto = caixa && caixa.querySelector('img'); if (!foto) return;
    var el = document.createElement('span'), im = new Image(), Z = 2.05; el.className = 'lente'; el.setAttribute('aria-hidden', 'true'); im.alt = ''; im.loading = 'lazy'; im.src = foto.getAttribute('src'); el.append(im); caixa.append(el);
    // em fração da foto: grupo de cracas, pinça, borda da carapaça e cabeça
    var PTS = [[.51, .735], [.455, .575], [.42, .635], [.66, .755], [.585, .84], [.40, .87], [.29, .87], [.85, .83]], i = 0, espera = 1.2, x = PTS[0][0], y = PTS[0][1], alvo = null, cresce = 0;
    function por(t) {
      var w = foto.clientWidth, h = foto.clientHeight, d = el.offsetWidth, px = x * w, py = y * h, s = cresce * (1 + (calmo ? 0 : .018 * Math.sin(t * 2.1))); if (im.width !== Math.round(w * Z)) im.width = Math.round(w * Z);
      el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + (py + (calmo ? 0 : Math.sin(t * 1.3) * 3)).toFixed(1) + 'px) scale(' + s.toFixed(3) + ',' + (2 * cresce - s).toFixed(3) + ')'; im.style.transform = 'translate(' + (d / 2 - px * Z).toFixed(1) + 'px,' + (d / 2 - py * Z).toFixed(1) + 'px)';
    }
    if (calmo) { cresce = 1; addEventListener('load', function () { por(0); }); addEventListener('resize', function () { por(0); }); foto.addEventListener('load', function () { por(0); }); por(0); return; }
    caixa.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var q = foto.getBoundingClientRect(); alvo = [lim((e.clientX - q.left) / q.width, 0, 1), lim((e.clientY - q.top) / q.height, 0, 1)]; });
    caixa.addEventListener('pointerleave', function () { alvo = null; espera = 1.4; });
    enquantoVisivel(caixa, function (dt, t) {
      cresce += (1 - cresce) * (1 - Math.exp(-dt * 3)); if (!alvo && (espera -= dt) < 0) { i = (i + 1) % PTS.length; espera = 3.1; }
      var a = alvo || PTS[i], k = 1 - Math.exp(-dt * (alvo ? 11 : 2.3)); x += (a[0] - x) * k; y += (a[1] - y) * k; por(t);
    });
  })();

  /* ---------- manejo alimentar: os peixes nadam na água da foto, atrás da mão e da borda do tanque ---------- */
  (function () {
    var caixa = $('.manejo .imagem'), foto = caixa && caixa.querySelector('img'); if (!foto || !raiz.classList.contains('com-gl')) return;
    var f = new Image(+foto.getAttribute('width'), +foto.getAttribute('height')); f.loading = 'lazy'; f.src = foto.getAttribute('src'); f.className = 'frente'; f.alt = ''; f.setAttribute('aria-hidden', 'true'); foto.after(f); if (calmo || !window.Cena) return;
    var falta = 1.4; // de tempos em tempos, a mão solta alimento
    enquantoVisivel(caixa, function (dt) {
      falta -= dt; if (falta > 0) return; falta = 5.5; var q = caixa.getBoundingClientRect(), y = q.top + q.height * .65; if (y > 40 && y < innerHeight - 60) Cena.alimentar(q.left + q.width * .692, y, 4, 9);
    });
  })();

  /* ---------- educação ambiental: carimbos de tartaruga no papel pardo ---------- */
  (function () {
    var papel = $('#papel'), botao = $('#carimbar'); if (!papel || !botao) return;
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), marcas = [], D = 1, W = 0, H = 0; cv.setAttribute('aria-hidden', 'true'); papel.prepend(cv);
    var T = 260, tintas = [0, 1, 2].map(matriz);
    function matriz() { // silhueta como a dos carimbos da oficina, com as falhas da tinta
      var c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = T; k.translate(T / 2, T * .47); k.scale(T * .43, T * .43); k.fillStyle = '#1465a2';
      [1, -1].forEach(function (s) {
        k.beginPath(); k.moveTo(s * .24, -.42); k.bezierCurveTo(s * .52, -.80, s * 1.0, -.66, s * 1.06, -.02); k.bezierCurveTo(s * .88, -.30, s * .66, -.26, s * .40, -.10); k.fill();
        k.beginPath(); k.moveTo(s * .22, .42); k.bezierCurveTo(s * .46, .42, s * .64, .64, s * .58, .94); k.bezierCurveTo(s * .42, .84, s * .24, .74, s * .12, .58); k.fill();
      });
      k.beginPath(); k.ellipse(0, -.74, .15, .21, 0, 0, 7); k.fill(); k.beginPath(); k.moveTo(-.07, .6); k.lineTo(0, .88); k.lineTo(.07, .6); k.fill();
      function casco() { k.beginPath(); k.moveTo(0, -.58); k.bezierCurveTo(.40, -.58, .54, -.12, .40, .28); k.bezierCurveTo(.30, .56, .12, .66, 0, .68); k.bezierCurveTo(-.12, .66, -.30, .56, -.40, .28); k.bezierCurveTo(-.54, -.12, -.40, -.58, 0, -.58); }
      k.globalCompositeOperation = 'destination-out'; casco(); k.lineWidth = .11; k.stroke(); k.globalCompositeOperation = 'source-over'; casco(); k.fill();
      k.globalCompositeOperation = 'destination-out'; k.lineWidth = .032; k.lineCap = 'round'; // sulcos das placas
      [[-.36, -.02], [-.04, .28]].concat([]).forEach(function (q) { k.beginPath(); k.moveTo(-.13, q[0]); k.lineTo(.13, q[0]); k.lineTo(.21, (q[0] + q[1]) / 2); k.lineTo(.13, q[1]); k.lineTo(-.13, q[1]); k.lineTo(-.21, (q[0] + q[1]) / 2); k.closePath(); k.stroke(); });
      [[.21, -.19, .47, -.24], [.21, .12, .46, .14], [-.21, -.19, -.47, -.24], [-.21, .12, -.46, .14], [0, .28, 0, .62], [0, -.36, 0, -.54]].forEach(function (l) { k.beginPath(); k.moveTo(l[0], l[1]); k.lineTo(l[2], l[3]); k.stroke(); });
      for (var i = 0; i < 900; i++) { k.globalAlpha = Math.random() * .55; k.beginPath(); k.arc((Math.random() - .5) * 2.3, (Math.random() - .5) * 2.2, .004 + Math.pow(Math.random(), 4) * .035, 0, 7); k.fill(); }
      return c;
    }
    function borda(k) { // contorno rasgado à mão, sempre igual
      var s = 5; function r() { s = (s * 16807) % 2147483647; return s / 2147483647; } var m = 7; k.beginPath(); k.moveTo(m, m);
      for (var x = m; x < W - m; x += 22) k.lineTo(x, m + r() * 3.5); for (var y = m; y < H - m; y += 22) k.lineTo(W - m - r() * 4, y); for (x = W - m; x > m; x -= 22) k.lineTo(x, H - m - r() * 4); for (y = H - m; y > m; y -= 22) k.lineTo(m + r() * 3.5, y); k.closePath();
    }
    function papelPardo() {
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.save(); borda(g); g.clip(); var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#cfa677'); gr.addColorStop(.55, '#c2976a'); gr.addColorStop(1, '#b68759'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (var i = 0; i < W * H / 260; i++) { var x = Math.random() * W, y = Math.random() * H, a = Math.random() * 3.14, l = 3 + Math.random() * 11; g.strokeStyle = Math.random() < .5 ? 'rgba(92,58,28,.13)' : 'rgba(246,220,178,.16)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * .5); g.stroke(); }
      [[.30, .02, .34, .98], [.67, .02, .63, .98]].forEach(function (v) { // vincos da dobra
        g.lineWidth = 1.4; g.strokeStyle = 'rgba(84,52,24,.30)'; g.beginPath(); g.moveTo(v[0] * W, v[1] * H); g.lineTo(v[2] * W, v[3] * H); g.stroke(); g.strokeStyle = 'rgba(255,232,196,.34)'; g.beginPath(); g.moveTo(v[0] * W + 1.8, v[1] * H); g.lineTo(v[2] * W + 1.8, v[3] * H); g.stroke();
      }); g.restore();
    }
    function tam() { return lim(W * .15, 74, 132); }
    function imprimir(m) { var e = tam() * m.e; g.save(); borda(g); g.clip(); g.translate(m.x * W, m.y * H); g.rotate(m.a); g.globalAlpha = m.f; g.drawImage(tintas[m.t], -e / 2, -e / 2, e, e); g.restore(); }
    function medir() { var w = papel.clientWidth, h = papel.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; papelPardo(); marcas.forEach(imprimir); }
    function nova(x, y, a) { return { x: x, y: y, a: a, e: .92 + Math.random() * .16, f: .84 + Math.random() * .16, t: Math.floor(Math.random() * 3) }; }
    function carimbar(m) {
      marcas.push(m); if (marcas.length > 70) { marcas.shift(); }
      if (calmo || !cv.animate) { imprimir(m); return; }
      var e = tam() * m.e, el = document.createElement('canvas'); el.className = 'carimbo'; el.width = el.height = T; el.getContext('2d').drawImage(tintas[m.t], 0, 0); el.style.cssText = 'width:' + e + 'px;height:' + e + 'px;opacity:1;filter:none'; botao.before(el);
      var em = 'translate(' + (m.x * W - e / 2) + 'px,' + (m.y * H - e / 2) + 'px) rotate(' + m.a + 'rad) ';
      el.animate([{ transform: em + 'scale(1.5)', opacity: 0 }, { transform: em + 'scale(.94)', opacity: m.f, offset: .6 }, { transform: em, opacity: m.f }], { duration: 230, easing: 'cubic-bezier(.3,.1,.2,1)' }).onfinish = function () { imprimir(m); el.remove(); };
      dispatchEvent(new Event('carimbo'));
    }
    medir(); addEventListener('resize', medir); addEventListener('load', medir); if (window.ResizeObserver) new ResizeObserver(medir).observe(papel);
    var peq = innerWidth < 800, INI = peq ? [[.17, .34, -.4], [.42, .55, .3], [.72, .33, .9], [.17, .72, -.2]] : [[.10, .27, -.5], [.245, .55, .25], [.385, .25, .8], [.405, .70, -.35]];
    if (calmo || !('IntersectionObserver' in window)) INI.forEach(function (q) { carimbar(nova(q[0], q[1], q[2])); });
    else { var ob = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; ob.disconnect(); INI.forEach(function (q, i) { setTimeout(function () { carimbar(nova(q[0], q[1], q[2])); }, 350 + i * 420); }); }, { threshold: .45 }); ob.observe(papel); }
    // prévia do próximo carimbo, só com mouse
    var previa = document.createElement('canvas'), ang = .2; previa.className = 'carimbo'; previa.width = previa.height = T; previa.getContext('2d').drawImage(tintas[0], 0, 0); botao.before(previa);
    botao.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var s = tam(); previa.classList.add('pronto'); previa.style.width = previa.style.height = s + 'px'; previa.style.transform = 'translate(' + (e.offsetX - s / 2) + 'px,' + (e.offsetY - s / 2) + 'px) rotate(' + ang + 'rad)'; });
    botao.addEventListener('pointerleave', function () { previa.classList.remove('pronto'); });
    botao.addEventListener('click', function (e) { var tec = e.detail === 0; carimbar(nova(tec ? .1 + Math.random() * .7 : e.offsetX / W, tec ? .2 + Math.random() * .6 : e.offsetY / H, ang)); ang = (Math.random() - .5) * 2.4; });
  })();
})();
