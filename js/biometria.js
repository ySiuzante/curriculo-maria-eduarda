/* Cena da biometria: a tartaruga que nada pela página para sobre a "mesa", perde as cracas
   e recebe a fita métrica no comprimento (CCC) e na largura (LCC) curvilíneos da carapaça.
   Usado por cena.js, no mesmo canvas das tartarugas. As medidas seguem o protocolo do Centro TAMAR/ICMBio. */
window.Biometria = function (gl, programa, RUIDO, c) {
  'use strict';
  var secao = document.getElementById('biometria'), mesa = document.getElementById('mesa');
  if (!secao || !mesa) return null;
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function suave(a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  /* altura da carapaça em (x, z): mesma fórmula da malha em cena.js */
  function topo(x, z) {
    var s = z / .78, r = Math.hypot(x, s);
    for (var i = 0; i < 8; i++) r = Math.hypot(x, s / (.9 + .16 * (r ? x / r : 0)));
    r = Math.min(r, 1);
    return .40 * Math.pow(1 - Math.pow(r, 2.3), .62) * (1 + .12 * x) + .022 * Math.exp(-z * z * 160) * (1 - r);
  }
  var X0 = .168, ZM = .7127; // região mais larga da carapaça

  /* ---------- fita: o caminho acompanha a curvatura e a sobra fica enrolada na ponta ---------- */
  var MEIA = .052, ESP = .013, PASSO = .0125;
  function trilha(fn, B, solta) {
    var n = 700, P = [], S = [0], i, j, saida = [], v = [];
    for (i = 0; i <= n; i++) P.push(fn(i / n));
    for (i = 1; i <= n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
    var medida = S[n], total = medida + 1.1, k = 0, fim = null, p, T;
    for (var s = 0; s <= total; s += PASSO) {
      if (s <= medida) {
        while (k < n - 1 && S[k + 1] < s) k++;
        var f = (s - S[k]) / (S[k + 1] - S[k] || 1), a = Math.max(0, k - 5), b = Math.min(n, k + 6);
        p = [0, 1, 2].map(function (q) { return mix(P[k][q], P[k + 1][q], f); }); T = norm([P[b][0] - P[a][0], P[b][1] - P[a][1], P[b][2] - P[a][2]]);
      } else { // sai da borda pela tangente e segue reta
        fim = fim || { p: p.slice(), T: T, s: s - PASSO }; var g = suave(0, .15, s - fim.s);
        T = norm([mix(fim.T[0], solta[0], g), mix(fim.T[1], solta[1], g), mix(fim.T[2], solta[2], g)]);
        p = [p[0] + T[0] * PASSO, p[1] + T[1] * PASSO, p[2] + T[2] * PASSO];
      }
      var N = norm(cruz(T, B)); saida.push({ p: p.slice(), T: T, N: N });
    }
    saida.forEach(function (o, i) { for (j = -1; j < 2; j += 2) v.push(o.p[0] + o.N[0] * .012, o.p[1] + o.N[1] * .012, o.p[2] + o.N[2] * .012, o.N[0], o.N[1], o.N[2], i * PASSO, j); });
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 32, a[2]); }); gl.bindVertexArray(null);
    return { vao: vao, n: saida.length * 2, B: B, medida: medida, total: (saida.length - 1) * PASSO, em: function (s) {
      var i = lim(s / PASSO, 0, saida.length - 1.001), a = saida[Math.floor(i)], b = saida[Math.floor(i) + 1], f = i % 1;
      function m(q) { return [0, 1, 2].map(function (n) { return mix(a[q][n], b[q][n], f); }); }
      var N = norm(m('N')), p = m('p'); return { p: [p[0] + N[0] * .012, p[1] + N[1] * .012, p[2] + N[2] * .012], T: norm(m('T')), N: N };
    } };
  }
  var CCC = trilha(function (k) { var x = .996 * Math.cos(k * Math.PI); return [x, topo(x, 0), 0]; }, [0, 0, 1], [-1, -.06, 0]);
  var LCC = trilha(function (k) { var z = -ZM * .997 * Math.cos(k * Math.PI); return [X0, topo(X0, z) + .020 * Math.exp(-z * z * 160), z]; }, [1, 0, 0], [0, -.06, 1]);

  var fita = programa(gl, [
    'layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aS;',
    'uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uPos,uB,uFP,uFT,uFN; uniform float uTam,uF,uRaio,uEsp,uMeia; out vec3 vN,vW; out vec2 vS; out float vR;',
    'void main(){ float s=aS.x; vec3 p=aP,n=aN; vR=smoothstep(.02,.10,s-uF);',
    // o que ainda não foi estendido fica no rolo, em espiral, encostado na frente da fita
    '  if(s>uF){ float r=sqrt(max(uRaio*uRaio-(s-uF)*uEsp/3.14159,.0016)); float a=6.28318/uEsp*(uRaio-r); n=uFN*cos(a)-uFT*sin(a); p=uFP+uFN*uRaio-n*r; }',
    '  p+=uB*aS.y*uMeia; vS=aS; vN=uRot*n; vec3 w=uRot*(p*uTam)+uPos; vW=w; gl_Position=uProj*vec4(w-vec3(0,0,10),1); }'
  ].join('\n'), [
    'in vec3 vN,vW; in vec2 vS; in float vR; uniform vec3 uAgua; uniform float uAlfa,uT; out vec4 cor;', RUIDO,
    'void main(){ vec3 n=normalize(vN),o=normalize(vec3(0,0,10)-vW); if(dot(n,o)<0.) n=-n; float s=vS.x,w=vS.y*.5+.5,px=fwidth(s);',
    '  vec3 c=vec3(.94,.90,.16); float k=floor(s/.05+.5),d=abs(s-k*.05); float comp=mod(k,10.)<.5?.64:mod(k,5.)<.5?.48:.30; float larg=mod(k,5.)<.5?.0055:.0038;',
    '  float some=mod(k,5.)<.5?1.:smoothstep(.016,.008,px); c=mix(c,vec3(.07,.075,.03),smoothstep(larg+px*.7,larg-px*.3,d)*step(w,comp)*some*(1.-.9*vR));',
    '  c*=1.-.30*smoothstep(.40,.5,abs(w-.5)); c=mix(c,vec3(.74,.78,.80),step(s,.045));',
    '  vec3 L=normalize(vec3(-.18,.86,.52)),h=normalize(L+o); float dif=max(0.,dot(n,L))*.55+.62; float ca=luzes(vW.xz*1.5+vec2(uT*.12,vW.y),uT*1.15);',
    '  vec3 r=c*dif*vec3(1.02,1.05,.98)+pow(max(0.,dot(n,h)),30.)*.25+c*ca*.35; r=mix(r,uAgua,.05); cor=vec4(r*uAlfa,uAlfa); }'
  ].join('\n'));

  /* ---------- cracas: cones baixos de seis placas, presos à carapaça ---------- */
  var crV = [];
  (function () {
    var PER = [[1.08, 0], [1.0, .10], [.84, .32], [.62, .49], [.47, .53], [.38, .45], [.31, .28], [0, .25]], nv = 36;
    function pt(i, j) {
      var o = j / nv * 6.28318, sut = Math.pow(Math.abs(Math.cos(o * 3)), 18), q = PER[i], r = q[0] * (1 + .05 * Math.cos(o * 6 + .6) - .05 * sut), y = q[1] * (1 - .16 * sut);
      var cor = i < 1 ? [.44, .47, .26] : i < 5 ? [.86 - .30 * sut, .83 - .33 * sut, .72 - .34 * sut] : i === 5 ? [.40, .32, .20] : [.10, .075, .05];
      if (i === 7 || (i === 6 && Math.abs(Math.sin(o)) < .5)) cor = [.56, .48, .33];
      return [Math.cos(o) * r, y, Math.sin(o) * r].concat(cor);
    }
    for (var i = 0; i < PER.length - 1; i++) for (var j = 0; j < nv; j++) { var A = pt(i, j), B = pt(i + 1, j), C = pt(i, j + 1), D = pt(i + 1, j + 1); crV = crV.concat(A, B, C, C, B, D); }
  })();
  // x, z, tamanho: um grupo na borda dianteira, como na foto, e outras espalhadas
  var CR = [[.80, .34, .060], [.70, .46, .072], [.60, .39, .050], [.56, .53, .062], [.42, .61, .054], [.72, .30, .040], [.47, .43, .042], [.30, -.12, .070], [.18, -.20, .048], [.05, .10, .062], [-.18, .30, .066], [-.30, .22, .044], [-.42, -.33, .058], [-.62, .08, .064], [-.72, -.16, .046], [.62, -.36, .050], [.14, .52, .046], [-.08, -.48, .052]].map(function (q, i) {
    var e = .006, dx = (topo(q[0] + e, q[1]) - topo(q[0] - e, q[1])) / (2 * e), dz = (topo(q[0], q[1] + e) - topo(q[0], q[1] - e)) / (2 * e), N = norm([-dx, 1, -dz]), y = topo(q[0], q[1]);
    return { p: [q[0] - N[0] * .006, y - N[1] * .006, q[1] - N[2] * .006], N: N, e: q[2], ang: i * 1.7, t: .035 + ((i * 7) % 18) / 18 * .125, dx: ((i * 5) % 9 - 4) * .11, f: 0, foi: false };
  });
  var crBuf = new Float32Array(12 * CR.length), crVao = gl.createVertexArray(), crIb = gl.createBuffer(); gl.bindVertexArray(crVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(crV), gl.STATIC_DRAW);
  [[0, 0], [1, 12]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], 3, gl.FLOAT, false, 24, a[1]); });
  gl.bindBuffer(gl.ARRAY_BUFFER, crIb); gl.bufferData(gl.ARRAY_BUFFER, crBuf.byteLength, gl.DYNAMIC_DRAW);
  [2, 3, 4].forEach(function (l, i) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null);
  var craca = programa(gl, [
    'layout(location=0) in vec3 aP; layout(location=1) in vec3 aC; layout(location=2) in vec4 iP; layout(location=3) in vec4 iN; layout(location=4) in vec4 iW;',
    'uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uPos; uniform float uTam; out vec3 vC,vW;',
    'void main(){ float a=iN.w+iW.w*3.,b=iW.w*4.; vec3 p=vec3(aP.x*cos(a)-aP.z*sin(a),aP.y,aP.x*sin(a)+aP.z*cos(a)); p.yz=vec2(p.y*cos(b)-p.z*sin(b),p.y*sin(b)+p.z*cos(b));',
    '  vec3 y=iN.xyz,x=normalize(cross(y,vec3(.12,.1,.98))),z=cross(x,y); vec3 m=iP.xyz+(x*p.x+y*p.y+z*p.z)*iP.w; vec3 w=uRot*(m*uTam)+uPos+iW.xyz; vC=aC; vW=w; gl_Position=uProj*vec4(w-vec3(0,0,10),1); }'
  ].join('\n'), [
    'in vec3 vC,vW; uniform vec3 uAgua; uniform float uAlfa; out vec4 cor;',
    'void main(){ vec3 n=normalize(cross(dFdx(vW),dFdy(vW))),o=normalize(vec3(0,0,10)-vW); if(dot(n,o)<0.) n=-n; vec3 L=normalize(vec3(-.18,.86,.52)); float d=max(0.,dot(n,L))*.62+.50;',
    '  vec3 r=vC*d*vec3(1.,1.05,.99)+pow(max(0.,dot(n,normalize(L+o))),18.)*.10; r=mix(r,uAgua,.08); cor=vec4(r*uAlfa,uAlfa); }'
  ].join('\n'));

  /* ---------- textos e rótulos ---------- */
  var passos = [].slice.call(secao.querySelectorAll('.passo')), rot = {}, atual = -1;
  [['nucal', [.93, topo(.93, 0) + .03, 0], .60, -.44], ['supra', [-.99, .02, 0], .60, .34], ['esq', [X0, .02, -ZM], -.40, .58], ['dir', [X0, .02, ZM], .40, .58]].forEach(function (q) {
    var el = mesa.querySelector('[data-ponto="' + q[0] + '"]'), linha = document.createElement('i'); el.prepend(linha);
    rot[q[0]] = { el: el, linha: linha, txt: el.querySelector('b'), m: q[1], dx: q[2], dy: q[3] };
  });
  secao.addEventListener('focusin', function (e) { // quem navega por teclado vê o passo onde está o link
    var i = passos.indexOf(e.target.closest('.passo')); if (i >= 0 && !c.calmo) setTimeout(function () { scrollTo({ top: secao.getBoundingClientRect().top + scrollY + (secao.offsetHeight - innerHeight) * [.1, .5, .94][i] }); }, 60); // depois da rolagem do próprio navegador
  });

  var S = { p: c.calmo ? 1 : 0, presa: false, visivel: false, tam: 1, centro: [0, 0], giro: 0, tomba: 0, ccc: 0, lcc: 0, enc: c.calmo ? 1 : 0 }, primeira = true;
  function estado(dt, t, camX, camY) {
    var q = secao.getBoundingClientRect(), m = mesa.getBoundingClientRect(), M = c.medidas(), alvo = lim(-q.top / Math.max(1, q.height - M.A), 0, 1);
    if (c.calmo) alvo = q.top < M.A ? 1 : 0;
    S.p = primeira || c.calmo ? alvo : S.p + (alvo - S.p) * (1 - Math.exp(-dt * 7)); primeira = false;
    var p = S.p, cy = m.top + m.height / 2;
    S.visivel = m.bottom > -40 && m.top < M.A + 40; S.presa = S.visivel && cy < M.A * .98; // só se solta quando a mesa já saiu da tela
    S.centro = [((m.left + m.width / 2) / M.L * 2 - 1) * M.largM / 2, (1 - cy / M.A * 2) * M.ALT / 2];
    S.tam = Math.min(m.width / M.A * M.ALT / 3.05, m.height / M.A * M.ALT / 2.85);
    S.ccc = c.calmo ? 1 : suave(.30, .58, p) * S.enc; S.lcc = c.calmo ? 1 : suave(.69, .90, p) * S.enc;
    var a = suave(.24, .36, p) * (1 - suave(.60, .72, p)), b = suave(.62, .76, p); // a: lado, para ver o arco do CCC; b: por trás, para ver o da LCC
    S.giro = c.calmo ? -.34 : .20 * (1 - a) * (1 - b) - .74 * a + .12 * b + Math.sin(t * .42) * .05 + camX * .5;
    S.tomba = c.calmo ? -.34 : -.26 * (1 - a) * (1 - b) - .10 * a - .62 * b + Math.sin(t * .31 + 1) * .035 + camY * .35;
    var i = p < .27 ? 0 : p < .655 ? 1 : 2; if (i !== atual) { atual = i; passos.forEach(function (e, n) { e.classList.toggle('ativo', n === i); e.classList.toggle('passou', n < i); }); }
    return S;
  }
  /* sombra de contato, placas em destaque e algas: usados pelo shader da tartaruga */
  function casco() {
    var f = CCC.em(Math.min(S.ccc * CCC.medida, CCC.medida)), g = LCC.em(Math.min(S.lcc * LCC.medida, LCC.medida)), some = 1 - suave(.655, .70, S.p);
    return { sombra: [S.ccc > .002 ? f.p[0] : 2, S.lcc > .002 ? g.p[2] : -2], realce: c.calmo ? [.6, .6] : [suave(.27, .31, S.p) * some, suave(.54, .58, S.p) * some], alga: 1 - suave(.04, .20, S.p) };
  }
  function uniformes(P, R, p, tam, agua, alfa) {
    gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uProj, false, c.proj()); gl.uniformMatrix3fv(P.u.uRot, false, R); gl.uniform3f(P.u.uPos, p[0], p[1], p[2]); gl.uniform1f(P.u.uTam, tam); gl.uniform3fv(P.u.uAgua, agua); gl.uniform1f(P.u.uAlfa, alfa);
  }
  function tela(R, p, tam, m) {
    var M = c.medidas(), w = [0, 1, 2].map(function (i) { return (R[i] * m[0] + R[3 + i] * m[1] + R[6 + i] * m[2]) * tam + p[i]; }), k = 10 / (10 - w[2]);
    return [(w[0] * k / M.largM + .5) * M.L, (.5 - w[1] * k / M.ALT) * M.A];
  }
  function desenhar(R, p, tam, agua, alfa, t) {
    var n = 0;
    CR.forEach(function (o) {
      o.f = c.calmo ? (S.p > .5 ? 1 : 0) : lim((S.p - o.t) / .085, 0, 1); if (o.f >= 1) return;
      if (o.f > .02 && !o.foi) { o.foi = true; if (S.presa && c.sopro) { var q = tela(R, p, tam, o.p); c.sopro(q[0], q[1], 5, 7); } } else if (o.f <= 0) o.foi = false;
      var f = o.f, sobe = Math.pow(f, 1.3); crBuf.set([o.p[0], o.p[1], o.p[2], o.e * (1 - suave(.6, 1, f)), o.N[0], o.N[1], o.N[2], o.ang, o.dx * sobe * tam, sobe * tam * .85, (f - f * f * .3) * tam * .5, f], 12 * n++);
    });
    if (n) { uniformes(craca, R, p, tam, agua, alfa); gl.bindVertexArray(crVao); gl.bindBuffer(gl.ARRAY_BUFFER, crIb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, crBuf.subarray(0, n * 12)); gl.drawArraysInstanced(gl.TRIANGLES, 0, crV.length / 6, n); }
    [[CCC, S.ccc], [LCC, S.lcc]].forEach(function (q) {
      if (q[1] <= .001 || !S.visivel) return; var T = q[0], F = q[1] * (T.medida + .09), f = T.em(F); uniformes(fita, R, p, tam, agua, alfa); var u = fita.u;
      gl.uniform3fv(u.uB, T.B); gl.uniform3fv(u.uFP, f.p); gl.uniform3fv(u.uFT, f.T); gl.uniform3fv(u.uFN, f.N); gl.uniform1f(u.uF, F); gl.uniform1f(u.uRaio, Math.sqrt(.0016 + (T.total - F) * ESP / Math.PI)); gl.uniform1f(u.uEsp, ESP); gl.uniform1f(u.uMeia, MEIA); gl.uniform1f(u.uT, t);
      gl.bindVertexArray(T.vao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, T.n);
    });
    if (S.visivel) rotulos(R, p, tam);
  }
  function rotulos(R, p, tam) {
    var m = mesa.getBoundingClientRect(), M = c.medidas(), un = tam / M.ALT * M.A, pp = S.p;
    var ver = c.calmo ? { nucal: 1, supra: 1, esq: 1, dir: 1 } : { nucal: S.ccc > .02 && pp < .67, supra: S.ccc > .96 && pp < .67, esq: S.lcc > .03, dir: S.lcc > .96 };
    Object.keys(rot).forEach(function (k) {
      var o = rot[k]; if (o.v !== !!ver[k]) { o.v = !!ver[k]; o.el.classList.toggle('visivel', o.v); } if (!o.v) return;
      var q = tela(R, p, tam, o.m), x = q[0] - m.left, y = q[1] - m.top, w = o.txt.offsetWidth, ex = x + o.dx * un, ey = y + o.dy * un;
      var esq = lim(o.dx < 0 ? ex - w : ex, 6, m.width - w - 6); ex = o.dx < 0 ? esq + w : esq; ey = lim(ey, 20, m.height - 20);
      o.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; o.txt.style.transform = 'translate(' + (esq - x).toFixed(1) + 'px,' + (ey - y).toFixed(1) + 'px) translateY(-50%)';
      o.linha.style.width = Math.hypot(ex - x, ey - y).toFixed(1) + 'px'; o.linha.style.transform = 'rotate(' + Math.atan2(ey - y, ex - x).toFixed(4) + 'rad)';
    });
  }
  return { estado: estado, casco: casco, desenhar: desenhar, encaixe: function (k) { S.enc = k; } }; // a fita só corre com a tartaruga já na mesa
};
