/* Textos, fita métrica, kokedama e visor de fotos. */
(function () {
  'use strict';
  var raiz = document.documentElement, calmo = raiz.classList.contains('calmo');
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  /* nome: cada letra sobe como se boiasse; leitores de tela recebem o texto inteiro */
  $$('[data-letras]').forEach(function (el) {
    var texto = el.textContent, n = 0; el.textContent = '';
    var lido = document.createElement('span'); lido.className = 'so-leitor'; lido.textContent = texto; el.append(lido);
    texto.split(' ').forEach(function (p, i) {
      if (i) el.append(' ');
      var w = document.createElement('span'); w.className = 'palavra'; w.setAttribute('aria-hidden', 'true');
      p.split('').forEach(function (l) { var s = document.createElement('span'); s.textContent = l; s.style.setProperty('--n', n++); w.append(s); });
      el.append(w);
    });
  });

  /* fotos: flutuam em alturas diferentes com a rolagem e inclinam com o ponteiro */
  if (!calmo && matchMedia('(min-width: 800px)').matches) {
    var fotos = $$('.fotos button'), pedido = false;
    var flutuar = function () { pedido = false; fotos.forEach(function (b, i) { var q = b.getBoundingClientRect(); if (q.top > innerHeight * 1.5 || q.bottom < -innerHeight * .5) return; b._d = (q.top - (b._d || 0) + q.height / 2 - innerHeight / 2) * [.03, -.07, .10][i % 3]; b.style.translate = '0 ' + b._d.toFixed(1) + 'px'; }); };
    addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(flutuar); } }, { passive: true });
    fotos.forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var q = b.getBoundingClientRect(), x = (e.clientX - q.left) / q.width - .5, y = (e.clientY - q.top) / q.height - .5; b.style.setProperty('--ry', (x * 13).toFixed(2) + 'deg'); b.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg'); });
      b.addEventListener('pointerleave', function () { b.style.removeProperty('--rx'); b.style.removeProperty('--ry'); });
    });
  }

  /* fita: 1 cm = 1 hora, as duas na mesma escala */
  var MAX = 162;
  $$('.fita').forEach(function (f) {
    var h = +f.dataset.horas; f.style.setProperty('--h', h); f.style.setProperty('--max', MAX);
    var faixa = document.createElement('div'), riscos = ''; faixa.className = 'faixa';
    for (var i = 1; i < h; i++) riscos += '<rect x="' + (i / h * 100) + '%" width="' + (i % 5 ? 1 : 1.6) + '" height="' + (i % 10 ? (i % 5 ? 10 : 17) : 25) + '"/>';
    faixa.innerHTML = '<svg width="100%" height="100%">' + riscos + '</svg>';
    for (i = 10; i < h - 4; i += 10) { var s = document.createElement('span'); s.textContent = i; s.style.left = (i / h * 100) + '%'; if (i % 20) s.className = 'impar'; faixa.append(s); }
    var fim = document.createElement('b'); fim.textContent = h; f.append(faixa, fim);
  });

  /* entrada dos blocos */
  var alvos = $$('.emerge, .fita');
  if (calmo || !('IntersectionObserver' in window)) alvos.forEach(function (e) { e.classList.add('visto'); });
  else {
    var ob = new IntersectionObserver(function (es) {
      es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) { e.target.style.transitionDelay = (i * 90) + 'ms'; e.target.classList.add('visto'); ob.unobserve(e.target); });
    }, { rootMargin: '0px 0px -12% 0px' });
    alvos.forEach(function (e) { ob.observe(e); });
  }

  /* kokedama: bola de musgo pintada fio a fio, pendurada num pêndulo */
  var koke = $('#kokedama'), pend = $('.pendulo', koke), cv = $('canvas', koke), g = cv.getContext('2d');
  (function musgo() {
    var c = 220, R = 168, i, a, r, x, y, luz;
    var base = g.createRadialGradient(c - 60, c - 70, 20, c, c, R); base.addColorStop(0, '#5c7a2c'); base.addColorStop(.6, '#33501c'); base.addColorStop(1, '#16260f');
    g.fillStyle = base; g.beginPath(); g.arc(c, c, R - 4, 0, 7); g.fill(); g.lineCap = 'round';
    for (i = 0; i < 15000; i++) {
      a = Math.random() * 6.283; r = Math.sqrt(Math.random()) * R; x = Math.cos(a) * r; y = Math.sin(a) * r;
      luz = Math.max(0, (-x * .5 - y * .75) / R * .6 + Math.sqrt(Math.max(0, 1 - r * r / R / R)) * .62);
      var tufo = Math.sin(x * .075 + Math.sin(y * .06) * 2) * Math.cos(y * .085) * .14, l = Math.min(1, Math.max(0, luz + tufo + (Math.random() - .5) * .22));
      g.strokeStyle = 'hsl(' + (74 + Math.random() * 24 - l * 8) + ' ' + (30 + l * 20) + '% ' + (6 + l * 35) + '%)'; g.lineWidth = .8 + Math.random() * 1.3;
      var k = 5 + Math.random() * 9, d = a + (Math.random() - .5) * 1.5, m = .35 + r / R * .75;
      g.beginPath(); g.moveTo(c + x, c + y); g.quadraticCurveTo(c + x + Math.cos(d) * k * m * .6, c + y + Math.sin(d) * k * m * .6 - 1, c + x + Math.cos(d) * k * m, c + y + Math.sin(d) * k * m + 1.5); g.stroke();
    }
    g.strokeStyle = 'rgba(196,176,134,.6)'; g.lineWidth = 1.6; // barbante
    [[-.5, .34], [.35, .5], [1.2, .3]].forEach(function (b) { g.beginPath(); g.ellipse(c, c, R + 1, R * b[1], b[0], .15, Math.PI - .15); g.stroke(); });
  })();
  if (!calmo) {
    var ang = .05, vel = 0, ant = 0, ligado = false, px = null;
    var passo = function (t) {
      if (!ligado) return;
      var dt = Math.min((t - ant) / 1000, .04); ant = t;
      vel += (-7.5 * Math.sin(ang) - .55 * vel + Math.sin(t / 2300) * .16) * dt; ang += vel * dt;
      pend.style.transform = 'rotate(' + ang.toFixed(4) + 'rad)'; requestAnimationFrame(passo);
    };
    koke.addEventListener('pointermove', function (e) { if (px !== null) vel -= Math.max(-.35, Math.min(.35, (e.clientX - px) * .006)); px = e.clientX; });
    koke.addEventListener('pointerleave', function () { px = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !ligado) { ligado = true; ant = performance.now(); requestAnimationFrame(passo); } else if (!v) ligado = false; }).observe(koke);
  }

  /* beira da mata: fileira de samambaias entre a areia e a sombra */
  (function () {
    var beira = $('#beira'), n = innerWidth < 800 ? 9 : 17, sem = 11;
    function r() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
    for (var fila = 0; fila < 2; fila++) for (var i = 0; i < n; i++) {
      var im = new Image(); im.src = 'assets/plantas/samambaia.webp'; im.alt = ''; im.loading = 'lazy';
      var st = im.style; st.left = ((i + (fila ? .5 : 0) + r() * .5 - .25) / (n - 1) * 100) + '%';
      st.setProperty('--r', ((r() - .5) * 46).toFixed(1) + 'deg'); st.setProperty('--k', (.62 + r() * .62).toFixed(2)); st.setProperty('--e', r() > .5 ? 1 : -1);
      st.filter = 'brightness(' + (fila ? .48 + r() * .3 : .26 + r() * .16).toFixed(2) + ') saturate(.85)'; st.animationDuration = (4.5 + r() * 4).toFixed(1) + 's'; st.animationDelay = (-r() * 8).toFixed(1) + 's';
      beira.append(im);
    }
  })();

  /* visor de fotos */
  var visor = $('#visor'), botoes = $$('[data-foto]'), atual = 0;
  function mostrar(i) {
    atual = (i + botoes.length) % botoes.length; var b = botoes[atual], im = $('img', b) || $('img', b.parentNode), leg = $('.legenda', b), p = $('p', visor);
    $('img', visor).src = im.getAttribute('src'); $('img', visor).alt = im.alt; p.textContent = ''; Array.prototype.forEach.call(leg.childNodes, function (n) { p.append(n.cloneNode(true)); }); // mantém o itálico dos nomes científicos
  }
  botoes.forEach(function (b, i) { b.addEventListener('click', function () { mostrar(i); visor.showModal(); }); });
  $('.fechar', visor).addEventListener('click', function () { visor.close(); });
  $('.ant', visor).addEventListener('click', function () { mostrar(atual - 1); });
  $('.prox', visor).addEventListener('click', function () { mostrar(atual + 1); });
  visor.addEventListener('click', function (e) { if (e.target === visor) visor.close(); });
  visor.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostrar(atual - 1); if (e.key === 'ArrowRight') mostrar(atual + 1); });
  var tx = 0;
  visor.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  visor.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) mostrar(atual + (d < 0 ? 1 : -1)); }, { passive: true });

  $('#imprimir').addEventListener('click', function () { print(); });
})();
