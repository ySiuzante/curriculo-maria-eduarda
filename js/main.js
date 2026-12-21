/* Currículo · Maria Eduarda de Freitas Rodrigues
   Ilustrações originais em SVG (sem logotipos de terceiros), animações leves
   e respeito a "reduzir movimento" (prefers-reduced-motion). */

(function () {
  'use strict';

  var reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- ILUSTRAÇÕES ---------- */
  var ART = {

    /* Tartaruga marinha, cabeça para a direita. Nadadeiras batem via CSS (.fl) */
    turtle: function () {
      return '<svg class="turtle" viewBox="0 0 160 110" role="img" aria-label="Tartaruga marinha">' +
        '<path d="M16 56 L2 48 Q8 56 2 64 L16 58Z" fill="#7cc27a"/>' +
        '<g class="fl a"><ellipse cx="50" cy="90" rx="20" ry="8" fill="#3f8a4c" transform="rotate(20 50 90)"/></g>' +
        '<g class="fl b"><ellipse cx="50" cy="22" rx="20" ry="8" fill="#3f8a4c" transform="rotate(-20 50 22)"/></g>' +
        '<g class="fl c"><ellipse cx="104" cy="94" rx="18" ry="7.5" fill="#62ab5e" transform="rotate(-25 104 94)"/></g>' +
        '<g class="fl d"><ellipse cx="104" cy="18" rx="18" ry="7.5" fill="#62ab5e" transform="rotate(25 104 18)"/></g>' +
        '<ellipse cx="78" cy="58" rx="48" ry="33" fill="#2a5e33"/>' +
        '<ellipse cx="78" cy="56" rx="44" ry="30" fill="#3f7d46"/>' +
        '<ellipse cx="78" cy="56" rx="40" ry="26" fill="none" stroke="#9ed49a" stroke-width="2" opacity="0.6"/>' +
        '<path d="M78 42 L92 50 L92 64 L78 72 L64 64 L64 50Z" fill="#7bbd74"/>' +
        '<path d="M64 50 L50 44 M92 50 L106 44 M64 64 L50 70 M92 64 L106 70" stroke="#6aa86c" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M116 50 Q122 54 118 60 L110 62 Z" fill="#8fd08a"/>' +
        '<ellipse cx="128" cy="54" rx="15" ry="11" fill="#9bd996"/>' +
        '<circle cx="133" cy="50" r="3.2" fill="#0d2b22"/>' +
        '<circle cx="134" cy="49" r="1" fill="#ffffff"/>' +
        '<path d="M134 60 q-5 3 -11 0" stroke="#0d2b22" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '</svg>';
    },

    /* Peixe de frente para a direita (cabeça à direita). Cauda abana via CSS (.cauda). */
    fish: function (cor) {
      return '<svg class="fish" viewBox="0 0 80 40" aria-hidden="true">' +
        '<path class="cauda" d="M14 20 L2 8 Q8 20 2 32 Z" fill="' + cor + '"/>' +
        '<ellipse cx="42" cy="20" rx="26" ry="13" fill="' + cor + '"/>' +
        '<path d="M34 9 Q42 20 34 31" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>' +
        '<path d="M38 8 Q44 3 48 8" fill="' + cor + '"/>' +
        '<circle cx="58" cy="17" r="2.6" fill="#0d2b22"/>' +
        '<circle cx="58.8" cy="16.2" r="0.9" fill="#fff"/>' +
      '</svg>';
    },

    ladybug: function () {
      return '<svg viewBox="0 0 60 50" aria-hidden="true">' +
        '<path d="M6 25 L2 19 M6 27 L0 28 M8 31 L3 36 M16 40 L13 47 M24 41 L22 48 M40 41 L38 48 M48 40 L50 47 M52 31 L57 36" stroke="#2b2b2b" stroke-width="1.6" stroke-linecap="round"/>' +
        '<ellipse cx="30" cy="27" rx="22" ry="18" fill="#e63b2e"/>' +
        '<path d="M30 9 L30 45" stroke="#2b2b2b" stroke-width="2"/>' +
        '<circle cx="20" cy="20" r="4" fill="#2b2b2b"/><circle cx="40" cy="20" r="4" fill="#2b2b2b"/>' +
        '<circle cx="19" cy="30" r="3.5" fill="#2b2b2b"/><circle cx="41" cy="32" r="3.5" fill="#2b2b2b"/><circle cx="30" cy="38" r="2.8" fill="#2b2b2b"/>' +
        '<circle cx="28" cy="16" r="1.6" fill="#fff" opacity="0.5"/>' +
        '<ellipse cx="30" cy="9" rx="8" ry="6" fill="#2b2b2b"/>' +
        '<circle cx="27" cy="8" r="1.1" fill="#fff"/><circle cx="33" cy="8" r="1.1" fill="#fff"/>' +
      '</svg>';
    },

    snail: function () {
      return '<svg viewBox="0 0 90 60" aria-hidden="true">' +
        '<path d="M8 50 Q6 40 18 38 L70 38 Q84 40 82 50 Z" fill="#c9b98a"/>' +
        '<path d="M30 38 Q30 14 50 14 Q68 14 66 30 Q64 42 48 40 Q40 36 44 28" fill="none" stroke="#8a6d3b" stroke-width="3" stroke-linecap="round"/>' +
        '<ellipse cx="48" cy="26" rx="22" ry="20" fill="#a97d45"/>' +
        '<path d="M48 26 m-4 0 a4 4 0 1 1 8 0 a7 7 0 1 1 -14 0 a10 10 0 1 1 20 0" fill="none" stroke="#7a5630" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M70 40 L74 24 M78 40 L82 26" stroke="#7fa05c" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle cx="74" cy="22" r="3" fill="#2b2b2b"/><circle cx="82" cy="24" r="3" fill="#2b2b2b"/>' +
      '</svg>';
    },

    butterfly: function () {
      return '<svg viewBox="0 0 80 60" aria-hidden="true">' +
        '<g class="asa esq"><path d="M38 30 C24 2 2 6 4 22 C6 34 26 36 38 32Z" fill="#f7b538"/>' +
        '<path d="M38 32 C28 46 10 52 14 40 C17 34 30 36 38 32Z" fill="#f08a5d"/>' +
        '<circle cx="14" cy="20" r="3.5" fill="#fff" opacity="0.8"/></g>' +
        '<g class="asa dir"><path d="M42 30 C56 2 78 6 76 22 C74 34 54 36 42 32Z" fill="#f7b538"/>' +
        '<path d="M42 32 C52 46 70 52 66 40 C63 34 50 36 42 32Z" fill="#f08a5d"/>' +
        '<circle cx="66" cy="20" r="3.5" fill="#fff" opacity="0.8"/></g>' +
        '<ellipse cx="40" cy="33" rx="2.6" ry="14" fill="#2b2b2b"/>' +
        '<path d="M39 20 Q34 10 30 8 M41 20 Q46 10 50 8" stroke="#2b2b2b" stroke-width="1.4" fill="none"/>' +
      '</svg>';
    },

    bee: function () {
      return '<svg viewBox="0 0 60 50" aria-hidden="true">' +
        '<ellipse class="asa esq" cx="26" cy="12" rx="9" ry="6" fill="#dff6ff" opacity="0.85" stroke="#8fb8c9" stroke-width="0.8"/>' +
        '<ellipse class="asa dir" cx="36" cy="10" rx="8" ry="5.5" fill="#dff6ff" opacity="0.85" stroke="#8fb8c9" stroke-width="0.8"/>' +
        '<ellipse cx="30" cy="29" rx="20" ry="14" fill="#ffd23f"/>' +
        '<path d="M20 17 Q22 29 20 41 M30 15 Q32 29 30 43 M40 18 Q42 28 40 38" stroke="#2b2b2b" stroke-width="4" fill="none" opacity="0.85"/>' +
        '<circle cx="48" cy="26" r="4.5" fill="#2b2b2b"/>' +
        '<circle cx="49" cy="25" r="1.1" fill="#fff"/>' +
      '</svg>';
    },

    frog: function () {
      return '<svg viewBox="0 0 80 60" aria-hidden="true">' +
        '<path d="M10 50 Q40 60 72 50" stroke="#2d6a4f" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="40" cy="36" rx="26" ry="18" fill="#52b788"/>' +
        '<ellipse cx="40" cy="42" rx="18" ry="9" fill="#b7e4c7"/>' +
        '<circle cx="26" cy="20" r="9" fill="#52b788"/><circle cx="54" cy="20" r="9" fill="#52b788"/>' +
        '<circle class="olho" cx="26" cy="19" r="5" fill="#fff"/><circle class="olho" cx="54" cy="19" r="5" fill="#fff"/>' +
        '<circle cx="27" cy="19.5" r="2.5" fill="#0d2b22"/><circle cx="55" cy="19.5" r="2.5" fill="#0d2b22"/>' +
        '<path d="M30 40 Q40 46 50 40" stroke="#0d2b22" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '</svg>';
    },

    tree: function () {
      return '<svg viewBox="0 0 160 130" aria-hidden="true">' +
        '<path d="M70 130 L70 70 L62 56 M80 130 L80 66 L92 52" stroke="#7a5230" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<g class="copa">' +
          '<circle cx="80" cy="46" r="34" fill="#2d6a4f"/>' +
          '<circle cx="58" cy="60" r="22" fill="#40916c"/>' +
          '<circle cx="102" cy="60" r="22" fill="#40916c"/>' +
          '<circle cx="80" cy="34" r="16" fill="#52b788" opacity="0.9"/>' +
          '<circle cx="66" cy="44" r="3" fill="#ffd166"/><circle cx="96" cy="52" r="3" fill="#ffd166"/>' +
        '</g>' +
        '<path d="M14 128 L146 128" stroke="#2d6a4f" stroke-width="3" stroke-linecap="round" opacity="0.5"/>' +
      '</svg>';
    },

    kokedama: function () {
      return '<svg viewBox="0 0 160 130" aria-hidden="true">' +
        '<path d="M80 8 Q74 30 80 44" stroke="#7a5230" stroke-width="2" fill="none"/>' +
        '<path d="M80 40 Q56 24 42 34 Q58 40 80 42Z" fill="#52b788"/>' +
        '<path d="M80 40 Q104 20 120 30 Q104 40 80 42Z" fill="#40916c"/>' +
        '<path d="M80 42 Q86 26 98 18 Q92 36 80 44Z" fill="#74c69d"/>' +
        '<ellipse cx="80" cy="86" rx="46" ry="38" fill="#6b4f36"/>' +
        '<ellipse cx="80" cy="82" rx="44" ry="34" fill="#2d6a4f"/>' +
        '<g fill="#52b788" opacity="0.8"><circle cx="60" cy="74" r="5"/><circle cx="92" cy="70" r="4"/><circle cx="76" cy="96" r="6"/><circle cx="104" cy="98" r="4"/><circle cx="58" cy="100" r="3.5"/></g>' +
        '<path d="M36 112 L124 112" stroke="#7a5230" stroke-width="2" stroke-dasharray="4 4"/>' +
      '</svg>';
    },

    boat: function () {
      return '<svg viewBox="0 0 160 130" aria-hidden="true">' +
        '<path d="M14 80 L146 80 L128 106 L32 106 Z" fill="#1e5a7a"/>' +
        '<path d="M14 80 L146 80 L142 88 L18 88Z" fill="#f6ecd2"/>' +
        '<rect x="56" y="54" width="44" height="26" rx="3" fill="#f6ecd2"/>' +
        '<rect x="64" y="60" width="10" height="8" fill="#1e5a7a"/><rect x="80" y="60" width="10" height="8" fill="#1e5a7a"/>' +
        '<path d="M100 54 L100 26" stroke="#7a5230" stroke-width="3"/>' +
        '<path class="bandeira" d="M100 28 L122 34 L100 42Z" fill="#f08a5d"/>' +
        '<path class="onda" d="M0 112 Q14 104 28 112 T56 112 T84 112 T112 112 T140 112 T168 112 V130 H0Z" fill="#2a8c8a" opacity="0.8"/>' +
      '</svg>';
    },

    /* Samambaia/mata para as laterais. Gerada em código, uma por lado (o direito é espelhado por CSS). */
    fern: function () {
      var cores = ['#1b4332', '#2d6a4f', '#40916c', '#52b788'];
      var s = '<svg class="mata-svg" viewBox="0 0 140 900" preserveAspectRatio="xMinYMax slice" aria-hidden="true"><g class="sway">';
      var fronds = 14;
      for (var i = 0; i < fronds; i++) {
        var bx = 6 + rnd(0, 26);
        var by = 900 - i * 80 + rnd(-8, 8);
        var tx = 92 + rnd(0, 46);
        var ty = by - 240 - rnd(0, 170);
        var cx = bx + 30 + rnd(0, 20);
        var cy = by - 150 - rnd(0, 60);
        var cor = cores[i % cores.length];
        s += '<path d="M' + bx.toFixed(1) + ' ' + by.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + '" stroke="' + cor + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
        var passos = 14;
        for (var k = 1; k <= passos; k++) {
          var t = k / (passos + 1);
          var px = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * cx + t * t * tx;
          var py = (1 - t) * (1 - t) * by + 2 * (1 - t) * t * cy + t * t * ty;
          var dx = 2 * (1 - t) * (cx - bx) + 2 * t * (tx - cx);
          var dy = 2 * (1 - t) * (cy - by) + 2 * t * (ty - cy);
          var ang = Math.atan2(dy, dx) * 180 / Math.PI;
          var len = 30 * (1 - t * 0.5);
          s += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + len.toFixed(1) + '" ry="' + (len * 0.28).toFixed(1) + '" fill="' + cor + '" opacity="0.9" transform="rotate(' + (ang - 40).toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"/>';
          s += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + (len * 0.8).toFixed(1) + '" ry="' + (len * 0.24).toFixed(1) + '" fill="' + cor + '" opacity="0.9" transform="rotate(' + (ang + 140).toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"/>';
        }
      }
      s += '</g></svg>';
      return s;
    },

    /* Ondas em duas camadas para as divisórias */
    waveBack: function () {
      return '<svg viewBox="0 0 2880 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22 Q90 44 180 22 T360 22 T540 22 T720 22 T900 22 T1080 22 T1260 22 T1440 22 T1620 22 T1800 22 T1980 22 T2160 22 T2340 22 T2520 22 T2700 22 T2880 22 V60 H0 Z" fill="var(--bg)" opacity="0.55"/></svg>';
    },
    waveFront: function () {
      return '<svg viewBox="0 0 2880 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q180 0 360 30 T720 30 T1080 30 T1440 30 T1800 30 T2160 30 T2520 30 T2880 30 V60 H0 Z" fill="var(--bg)"/></svg>';
    }
  };

  /* Tartaruga do caderno: mesma arte, com a classe usada na ficha */
  ART['turtle-ficha'] = ART.turtle;

  /* ---------- PREENCHER ARTE ---------- */
  document.querySelectorAll('[data-art]').forEach(function (el) {
    var nome = el.getAttribute('data-art');
    if (!ART[nome]) return;
    el.innerHTML = ART[nome](el.getAttribute('data-cor'));
  });

  /* Divisórias de onda em duas camadas (paralaxe) */
  document.querySelectorAll('.divider').forEach(function (el) {
    el.innerHTML = '<div class="wave-track back">' + ART.waveBack() + '</div>' +
                   '<div class="wave-track">' + ART.waveFront() + '</div>';
  });

  /* ---------- BARRA DE PROGRESSO E ESTADO DA MATA ---------- */
  var barra = document.querySelector('.progress');
  var hero = document.getElementById('inicio');
  function aoRolar() {
    var doc = document.documentElement;
    var total = doc.scrollHeight - doc.clientHeight;
    var p = total > 0 ? doc.scrollTop / total : 0;
    barra.style.transform = 'scaleX(' + Math.min(1, Math.max(0, p)) + ')';
    var passouHero = window.scrollY > hero.offsetHeight * 0.5;
    document.body.classList.toggle('passou-hero', passouHero);
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  window.addEventListener('resize', aoRolar);
  aoRolar();

  /* ---------- REVELAR AO ROLAR ---------- */
  var revelar = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduzir) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revelar.forEach(function (el) { io.observe(el); });
  } else {
    revelar.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- LINK ATIVO NO MENU ---------- */
  var links = document.querySelectorAll('.topnav li a');
  if ('IntersectionObserver' in window) {
    var ativo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { ativo.observe(s); });
  }

  if (reduzir) return;

  /* ---------- BOLHAS SUBINDO NO HERO ---------- */
  var bolhas = document.querySelector('.bubbles');
  if (bolhas) {
    for (var i = 0; i < 16; i++) {
      var b = document.createElement('span');
      var tam = 8 + Math.random() * 24;
      b.className = 'bubble';
      b.style.width = tam + 'px';
      b.style.height = tam + 'px';
      b.style.left = (Math.random() * 100) + '%';
      b.style.animationDuration = (8 + Math.random() * 9) + 's';
      b.style.animationDelay = (-Math.random() * 16) + 's';
      bolhas.appendChild(b);
    }
  }

  /* ---------- FOLHAS E VAGA-LUMES NA MATA ---------- */
  var emojis = ['🍃', '🌿', '🍂'];
  document.querySelectorAll('.leaves').forEach(function (area) {
    for (var j = 0; j < 9; j++) {
      var f = document.createElement('span');
      f.className = 'leaf';
      f.textContent = emojis[j % emojis.length];
      f.style.left = (Math.random() * 100) + '%';
      f.style.animationDuration = (14 + Math.random() * 10) + 's';
      f.style.animationDelay = (-Math.random() * 20) + 's';
      area.appendChild(f);
    }
    for (var k = 0; k < 12; k++) {
      var v = document.createElement('span');
      v.className = 'vaga';
      v.style.left = (Math.random() * 100) + '%';
      v.style.top = (10 + Math.random() * 80) + '%';
      v.style.animationDuration = (6 + Math.random() * 6) + 's, ' + (2 + Math.random() * 2) + 's';
      v.style.animationDelay = (-Math.random() * 10) + 's, ' + (-Math.random() * 2) + 's';
      area.appendChild(v);
    }
  });
})();
