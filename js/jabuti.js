/* Jabuti-piranga em 3D: anda sobre a terra que continua a foto, come as flores oferecidas
   e se recolhe no casco quando é tocado. Usado por cena.js, no mesmo canvas das tartarugas. */
window.Jabuti = function (gl, programa, RUIDO, c) {
  'use strict';
  var secao = document.getElementById('jabuti'), foto = secao && secao.querySelector('.imagem');
  if (!foto) return null;
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, sem = 23;
  function rnd() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  function al(a, b) { return a + Math.random() * (b - a); }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function suave(a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
  function pot(v, e) { return (v < 0 ? -1 : 1) * Math.pow(abs(v), e); }

  /* ---------- malha (meio casco = 1; o chão é y = 0) ---------- */
  var V = [], I = [];
  function grade(nu, nv, fn, parte, lado, inv) { // vértice: posição, normal, uv, (parte, t, lado)
    var b0 = V.length / 11, P = [], N = [], i, j, w = nv + 1;
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) { P.push(fn(i / nu, j / nv)); N.push([0, 0, 0]); }
    function tri(a, b, d) {
      var A = P[a].p, B = P[b].p, D = P[d].p, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      [a, b, d].forEach(function (k) { N[k][0] += n[0]; N[k][1] += n[1]; N[k][2] += n[2]; }); I.push(b0 + a, b0 + b, b0 + d);
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { tri(i * w + j, (i + 1) * w + j, i * w + j + 1); tri(i * w + j + 1, (i + 1) * w + j, (i + 1) * w + j + 1); }
    if (!inv || inv !== 'aberta') for (i = 0; i <= nu; i++) { var a = N[i * w], z = N[i * w + nv]; for (j = 0; j < 3; j++) a[j] = z[j] = a[j] + z[j]; }
    P.forEach(function (q, k) { var n = N[k], l = Math.hypot(n[0], n[1], n[2]) || 1, s = inv === true ? -1 : 1; V.push(q.p[0], q.p[1], q.p[2], n[0] / l * s, n[1] / l * s, n[2] / l * s, q.u || 0, q.v || 0, parte, q.t || 0, lado || 0); });
  }
  var LARG = .67;
  function contorno(o) { var x = pot(cos(o), .82), z = pot(sin(o), .82); return [x, z * (1 - .05 * Math.exp(-x * x / .12))]; } // alongado, com leve cintura
  function perfil(r) { return .17 + .53 * Math.pow(1 - Math.pow(r, 3), .60); }
  var ARC = [[0, 0]]; (function () { var s = 0, a = perfil(0); for (var i = 1; i <= 400; i++) { var b = perfil(i / 400); s += Math.hypot(.84 / 400, b - a); a = b; ARC.push([i / 400, s]); } ARC.forEach(function (q) { q[1] /= s; }); })();
  function raioDe(a) { for (var i = 1; i < ARC.length; i++) if (ARC[i][1] >= a) { var p = ARC[i - 1], q = ARC[i]; return p[0] + (q[0] - p[0]) * (a - p[1]) / (q[1] - p[1] || 1); } return 1; }
  grade(34, 88, function (a, b) { // carapaça: a textura acompanha o comprimento de arco, sem esticar nos lados
    var o = b * 2 * PI, k = contorno(o), r = raioDe(a), aba = suave(.90, 1, a) * .035;
    return { p: [k[0] * (r + aba * abs(k[0])), perfil(r) - .03 * suave(.6, 1, a) * k[0] * k[0], k[1] * LARG * (r + aba * .4)], u: k[0] * a * .5 + .5, v: k[1] * a * .5 + .5 };
  }, 0);
  grade(8, 60, function (a, b) { var k = contorno(b * 2 * PI), r = sin(a * PI / 2); return { p: [k[0] * r * .985, .165 - .115 * Math.pow(1 - r * r * r, .6), k[1] * LARG * r * .985], u: k[0], v: k[1] }; }, 1);
  var CAB = [[0, .105, .115, .245], [.34, .085, .092, .275], [.50, .115, .120, .315], [.68, .128, .134, .325], [.84, .102, .104, .312], [.95, .058, .062, .292], [1, 0, 0, .282]];
  grade(30, 26, function (s, b) { // pescoço e cabeça
    for (var i = 0; i < CAB.length - 2 && s > CAB[i + 1][0]; i++); var A = CAB[i], B = CAB[i + 1], k = lim((s - A[0]) / (B[0] - A[0]), 0, 1); k = k * k * (3 - 2 * k);
    function q(n) { return A[n] + (B[n] - A[n]) * k; } var o = b * 2 * PI - PI / 2;
    return { p: [.60 + .80 * s, q(3) + sin(o) * q(1), cos(o) * q(2)], u: s * 12, v: b * 15, t: s };
  }, 2);
  [1, -1].forEach(function (l) {
    function perna(q, pe, r0, r1, parte) { // coluna curta, com o pé alargado
      grade(14, 18, function (t, b) {
        var o = b * 2 * PI, r = (r0 + (r1 - r0) * t) * (1 + .22 * suave(.78, .95, t)) * (t > .97 ? .72 : 1), dob = sin(t * PI) * .07 * (parte === 3 ? 1 : -1);
        return { p: [q[0] + (pe[0] - q[0]) * t + dob + cos(o) * r * (parte === 3 ? .86 : 1), q[1] + (pe[1] - q[1]) * t, l * (q[2] + (pe[2] - q[2]) * t) + sin(o) * r], u: t * 7, v: b * 11, t: t };
      }, parte, l);
    }
    perna([.60, .27, .36], [.72, .0, .53], .135, .105, 3); perna([-.60, .27, .36], [-.70, .0, .50], .150, .125, 4);
    grade(8, 12, function (a, b) { var p = a * PI, o = b * 2 * PI, r = .031; return { p: [1.205 + r * sin(p) * cos(o), .362 + r * cos(p), l * .112 + r * sin(p) * sin(o)], t: .75 }; }, 5);
  });
  grade(6, 10, function (t, b) { var o = b * 2 * PI, r = .055 * (1 - t); return { p: [-.93 - .17 * t, .15 - .07 * t + sin(o) * r, cos(o) * r], u: t * 2, v: b * 3 }; }, 6);
  var nBicho = I.length;
  grade(6, 40, function (a, b) { var o = b * 2 * PI; return { p: [cos(o) * a * 1.32, -.015, sin(o) * a * .98 + .04], t: a }; }, 9); // sombra
  var nSombra = I.length - nBicho, iniFlor = I.length;
  for (var k = 0; k < 5; k++) (function (k) { // hibisco: cinco pétalas onduladas e a coluna de estames
    grade(9, 8, function (u, v) {
      var w = v * 2 - 1, meio = .70 * Math.pow(sin(PI * lim(u * .84 + .06, 0, 1)), .7), a = k * 2 * PI / 5 + w * meio * .95 + .12, r = .06 + u * .94;
      return { p: [cos(a) * r, .05 + .34 * u - .30 * u * u * u + .05 * sin(w * 7 + k * 2) * u + (k % 2) * .02, sin(a) * r], u: u, v: w };
    }, 7, 0, 'aberta');
  })(k);
  grade(10, 7, function (t, b) { var o = b * 2 * PI, r = t > .55 ? .055 + .02 * sin(t * 40) : .028; if (t > .98) r = 0; return { p: [cos(o) * r + .10 * t, .10 + .85 * t, sin(o) * r + .06 * t], u: t }; }, 8);
  var nFlor = I.length - iniFlor;

  /* ---------- casco pintado: placas escuras, anéis de crescimento e aréola amarelada ---------- */
  function pintar() {
    var T = 1024, cor = document.createElement('canvas'), alt = document.createElement('canvas'); cor.width = cor.height = alt.width = alt.height = T;
    var g = cor.getContext('2d'), h = alt.getContext('2d'); g.fillStyle = '#0d0a07'; g.fillRect(0, 0, T, T); h.fillStyle = '#000'; h.fillRect(0, 0, T, T);
    function X(v) { return (v * .5 + .5) * T; }
    function placa(pts, foco, aureola) {
      function cam(x, s) { x.beginPath(); pts.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](X(foco[0] + (p[0] - foco[0]) * s), X(foco[1] + (p[1] - foco[1]) * s)); }); x.closePath(); }
      g.save(); cam(g, 1); g.clip(); g.fillStyle = ['#1f1710', '#19130d', '#251b12'][Math.floor(rnd() * 3)]; g.fill();
      for (var i = 0; i < 260; i++) { var a = rnd() * 6.28, d = rnd() * 130; g.fillStyle = rnd() < .5 ? 'rgba(92,66,38,.10)' : 'rgba(0,0,0,.16)'; g.beginPath(); g.arc(X(foco[0]) + cos(a) * d, X(foco[1]) + sin(a) * d, 3 + rnd() * 9, 0, 7); g.fill(); }
      for (i = 1; i < 10; i++) { cam(g, 1 - i * .078); g.strokeStyle = i % 2 ? 'rgba(0,0,0,.55)' : 'rgba(120,88,52,.34)'; g.lineWidth = 3.2; g.stroke(); }
      var fx = X(foco[0]), fy = X(foco[1]), R = aureola * T * .5, gr = g.createRadialGradient(fx, fy, R * .1, fx, fy, R); gr.addColorStop(0, '#bb9d66'); gr.addColorStop(.42, '#a27f4b'); gr.addColorStop(.74, 'rgba(108,76,40,.66)'); gr.addColorStop(1, 'rgba(90,54,22,0)');
      cam(g, aureola > .1 ? .62 : .80); g.save(); g.clip(); g.fillStyle = gr; g.fillRect(fx - R, fy - R, R * 2, R * 2); g.restore();
      g.restore(); cam(g, 1); g.strokeStyle = '#080604'; g.lineWidth = 8; g.stroke();
      h.save(); cam(h, 1); h.clip(); for (i = 0; i < 10; i++) { cam(h, 1 - i * .078); var t = Math.round(120 + i * 11 + (i % 2 ? 16 : 0)); h.fillStyle = 'rgb(' + t + ',' + t + ',' + t + ')'; h.fill(); } h.restore(); cam(h, 1); h.strokeStyle = '#000'; h.lineWidth = 10; h.stroke();
    }
    function anel(k, o) { var q = contorno(o); return [q[0] * k, q[1] * k]; }
    function zAnel(x) { for (var i = 0; i < 400; i++) { var q = anel(.79, i / 400 * PI / 2); if (q[0] <= abs(x)) return q[1]; } return .7; }
    var S = [.79, .47, .14, -.19, -.51, -.79], B = .20, M = .315, SUP = .16; function meio(i) { return (S[i] + S[i + 1]) / 2; }
    [1, -1].forEach(function (s) {
      for (var m = 0; m < 11; m++) { var pts = [], q0 = (PI - SUP) * m / 11, q1 = (PI - SUP) * (m + 1) / 11, j; for (j = 0; j <= 6; j++) pts.push(anel(1.03, s * (q0 + (q1 - q0) * j / 6))); for (j = 6; j >= 0; j--) pts.push(anel(.79, s * (q0 + (q1 - q0) * j / 6))); placa(pts, anel(.965, s * (q0 + q1) / 2), .085); }
      for (var k = 0; k < 4; k++) {
        var x0 = k ? meio(k) : .74, x1 = k === 3 ? -.74 : meio(k + 1), p = k ? [[x0, s * M], [S[k + 1], s * B], [x1, s * M]] : [[.70, s * .24], [S[0] - .22, s * .28], [meio(0), s * M], [S[1], s * B], [x1, s * M]];
        if (k === 3) p = [[x0, s * M], [S[4], s * B], [meio(4), s * M], [-.70, s * .24]];
        for (var t = 0; t <= 8; t++) { var x = x1 + (x0 - x1) * t / 8; p.push([x, s * Math.max(zAnel(x), .24)]); } placa(p, [(x0 + x1) / 2, s * .50], .17);
      }
    });
    var sp = [], n; for (n = -4; n <= 4; n++) sp.push(anel(1.03, PI + SUP * n / 4)); for (n = 4; n >= -4; n--) sp.push(anel(.79, PI + SUP * n / 4)); placa(sp, anel(.95, PI), .09); // uma só supracaudal, sem nucal
    for (n = 0; n < 5; n++) { var f = n ? B : .235, r = n === 4 ? .235 : B; placa([[S[n], f], [meio(n), M], [S[n + 1], r], [S[n + 1], -r], [meio(n), -M], [S[n], -f]], [meio(n), 0], .185); }
    return [cor, alt];
  }

  var P = programa(gl, [
    'layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec3 aI;',
    'uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uPos; uniform float uTam,uPasso,uRec,uOlha,uBaixa,uBal; out vec3 vN,vO,vNo,vW,vI; out vec2 vU;',
    'vec3 ry(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c); }',
    'vec3 rz(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z); }',
    'void main(){ vec3 p=aP,n=aN; float parte=aI.x,t=aI.y,l=aI.z; vO=aP; vNo=aN; vU=aU; vI=aI;',
    '  if((parte>1.5&&parte<2.5)||(parte>4.5&&parte<5.5)){ vec3 s=vec3(.66,.25,0); float k=smoothstep(0.,.55,t); float a=-uBaixa*.62*k+uBal*.05*k,b=uOlha*k; p=s+ry(rz(p-s,a),b); n=ry(rz(n,a),b); p.x-=uRec*.66; p.yz=mix(vec2(.25,0.),p.yz,1.-.22*uRec); }',
    // andar em diagonal: dianteira de um lado com a traseira do outro
    '  else if(parte>2.5&&parte<4.5){ vec3 s=vec3(parte<3.5?.60:-.60,.27,.36*l); float f=uPasso+(l*(parte<3.5?1.:-1.)>0.?0.:3.14159); p=s+rz(p-s,sin(f)*.40*(1.-uRec)); n=rz(n,sin(f)*.40); p.y+=max(0.,cos(f))*.075*t*step(.001,uBal)*(1.-uRec); p.y=max(p.y,0.);',
    '    p=mix(p,s+(p-s)*vec3(.55,.42,.50)+vec3(parte<3.5?-.14:.14,.0,-.10*l),uRec); }',
    '  if(parte<6.5) p.y+=uBal*(.012+.012*sin(uPasso*2.))-uRec*.035;',
    '  vN=uRot*n; vec3 w=uRot*(p*uTam)+uPos; vW=w; gl_Position=uProj*vec4(w-vec3(0,0,10),1); }'
  ].join('\n'), [
    'in vec3 vN,vO,vNo,vW,vI; in vec2 vU; uniform sampler2D uCor,uAlt; uniform float uAlfa,uT; out vec4 cor;', RUIDO,
    'vec3 pele(vec2 u,float cores){ vec2 i=floor(u),f=fract(u); float a=9.,b=9.; vec2 q=vec2(0); for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),o=g+.5+(vec2(h1(i+g),h1(i+g+19.))-.5)*.6-f; float d=dot(o,o); if(d<a){b=a;a=d;q=i+g;}else if(d<b)b=d; }',
    '  float e=sqrt(b)-sqrt(a),r=h1(q+3.); vec3 k=mix(vec3(.10,.085,.07),vec3(.20,.16,.12),h1(q+8.)); if(r<cores) k=r<cores*.45?vec3(.62,.17,.07):r<cores*.75?vec3(.74,.38,.12):vec3(.76,.60,.28); return mix(vec3(.045,.038,.032),k*(.75+.45*smoothstep(0.,.45,e)),smoothstep(.03,.13,e)); }',
    'void main(){ float parte=vI.x; if(parte>8.5){ float a=.78*smoothstep(1.,.52,vI.y)*uAlfa; cor=vec4(vec3(.045,.03,.018)*a,a); return; }',
    '  vec3 n=normalize(vN),o=normalize(vec3(0,0,10)-vW); if(dot(n,o)<0.) n=-n; vec3 c; float br=.10,du=16.;',
    '  if(parte<.5){ c=texture(uCor,vU).rgb; float h=texture(uAlt,vU).r; vec3 dx=dFdx(vW),dy=dFdy(vW),r1=cross(dy,n),r2=cross(n,dx); float det=dot(dx,r1); n=normalize(abs(det)*n-sign(det)*(dFdx(h)*r1+dFdy(h)*r2)*.045); c=pow(c,vec3(1.05))*1.14*(.82+.34*fb(vO.xz*11.)); c=mix(c,vec3(.36,.27,.17),.20*smoothstep(.45,.8,fb(vO.xz*7.+4.))+.35*smoothstep(.30,.17,vO.y)); br=.30; du=22.; }',
    '  else if(parte<1.5) c=vec3(.34,.24,.13)*(.7+.5*fb(vO.xz*9.));',
    '  else if(parte<2.5){ float cab=smoothstep(.40,.52,vI.y); c=pele(vU,mix(.10,.62,cab)); c=mix(c,vec3(.10,.085,.07),(1.-cab)*.55); vec3 e=vec3(1.205,.362,.115*sign(vO.z)); c=mix(vec3(.80,.58,.24),c,smoothstep(.040,.060,length(vO-e))); float boca=.288+(1.40-vO.x)*.06; c*=1.-.7*smoothstep(.008,.002,abs(vO.y-boca))*smoothstep(1.20,1.24,vO.x); }',
    '  else if(parte<4.5){ c=pele(vU,.46*smoothstep(.15,.4,vI.y)); if(vI.y>.93) c=vec3(.22,.18,.13); }',
    '  else if(parte<5.5){ c=vec3(.02,.016,.012); br=1.4; du=80.; } else if(parte<6.5) c=pele(vU,.3);',
    '  else if(parte<7.5){ float u=vU.x; c=mix(vec3(.26,.008,.035),vec3(.66,.045,.085),smoothstep(.02,.45,u)); c*=.86+.22*smoothstep(.55,.95,fb(vec2(vU.y*9.,u*2.5)+vec2(vO.x,vO.z)))+.10*u; br=.05; } else c=mix(vec3(.62,.07,.09),vec3(.88,.66,.20),smoothstep(.50,.62,vU.x));',
    '  vec3 L=normalize(vec3(-.30,.80,.55)); float d=max(0.,dot(n,L)),folha=.80+.34*smoothstep(.35,.65,fb(vW.xy*1.5+vec2(uT*.05,uT*.03))); vec3 r=c*(d*1.02*folha+.36)*vec3(1.05,1.02,.92)+pow(max(0.,dot(n,normalize(L+o))),du)*br*vec3(1.,.95,.8); cor=vec4(r*uAlfa,uAlfa); }'
  ].join('\n'));
  var vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gl.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 3, 32]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 44, a[2]); }); gl.bindVertexArray(null);
  pintar().forEach(function (im, i) { // unidades 2 e 3: a 0 e a 1 são da tartaruga
    gl.activeTexture(gl.TEXTURE2 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }); gl.activeTexture(gl.TEXTURE0);

  /* ---------- comportamento: x em fração do trecho de terra ---------- */
  var FRENTE = .42, b = { x: .16, alvo: .55, psi: FRENTE, passo: 0, anda: 0, para: 0, olha: 0, olhaAlvo: 0, baixa: 0, rec: 0, recolhido: 0, come: null }, flores = [], q, G;
  function medir() {
    var M = c.medidas(), peq = M.L < 800; q = foto.getBoundingClientRect();
    G = { M: M, ini: peq ? M.L * .08 : Math.max(M.L * .05, q.left - q.width * .74), fim: peq ? M.L * .92 : q.left + q.width * .80, y: q.top + q.height * (peq ? .905 : .893), m: q.width * (peq ? .125 : .128) }; // m: meio casco em px
    G.larg = G.fim - G.ini; return q.bottom > -80 && q.top < M.A + 80;
  }
  function px(x) { return G.ini + x * G.larg; }
  function mundo(x, y) { return [(x / G.M.L * 2 - 1) * G.M.largM / 2, (1 - y / G.M.A * 2) * G.M.ALT / 2, 0]; }
  var CIMA = [0, .74, .673], PERTO = [0, -.673, .74]; // o chão é visto de cima, como na foto
  function base(psi, incl) { var f = [cos(psi), PERTO[1] * sin(psi), PERTO[2] * sin(psi)], u = CIMA; if (incl) { u = [incl[0], CIMA[1], CIMA[2] + incl[1]]; var l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l]; } return c.rotacao(f, u); }

  function pensar(dt) {
    var e = 1 - Math.exp(-dt * 4), flor = flores.filter(function (f) { return f.chao && !f.fim; })[0];
    if (b.recolhido > 0) { b.recolhido -= dt; b.rec += (1 - b.rec) * (1 - Math.exp(-dt * 9)); b.anda += (0 - b.anda) * e; b.baixa += (0 - b.baixa) * e; return; }
    b.rec += (0 - b.rec) * (1 - Math.exp(-dt * 1.5)); if (b.rec > .25) return;
    if (flor && b.come !== flor) { b.come = flor; b.para = 0; }
    if (b.come && b.come.fim) { b.come = null; b.para = 1.2; }
    var dir = cos(b.psi) > 0 ? 1 : -1, cab = 1.30 * G.m / G.larg, alvo = b.come ? b.come.x - (b.come.x > b.x ? 1 : -1) * cab : b.alvo, d = alvo - b.x, perto = abs(d) * G.larg < 5, v = 0;
    if (b.come && perto) { // come em mordidas
      b.baixa += (1 - b.baixa) * e; if (b.baixa > .8) { b.come.t = (b.come.t || 0) + dt; b.come.e = 1 - .9 * suave(0, 3.4, b.come.t); if (b.come.t > 3.4) b.come.fim = true; } b.mast = (b.mast || 0) + dt;
    } else {
      b.baixa += (0 - b.baixa) * e;
      if (b.para > 0) { b.para -= dt; if (Math.random() < dt * .5) b.olhaAlvo = al(-.7, .7); if (b.para <= 0) { b.alvo = al(0, 1); if (abs(b.alvo - b.x) < .2) b.alvo = b.x > .5 ? al(0, .3) : al(.7, 1); } }
      else if (perto && !b.come) { b.para = al(1.5, 4); b.olhaAlvo = al(-.6, .6); }
      else { // vira devagar e anda para a frente
        var quer = d > 0 ? FRENTE : PI - FRENTE, falta = quer - b.psi; b.olhaAlvo = 0; b.psi += lim(falta, -1, 1) * Math.min(1, dt * 1.6); v = abs(falta) < .5 ? 1 : .35;
      }
    }
    b.olha += (b.olhaAlvo - b.olha) * (1 - Math.exp(-dt * 2)); b.anda += ((v > 0 ? 1 : 0) - b.anda) * e;
    var passo = G.m * .40 * v * (b.come ? 1.5 : 1) * dt; if (v === 1) b.x = lim(b.x + dir * passo / G.larg, -.02, 1.02); b.passo += passo / G.m * 5.2;
  }
  function queda(dt) {
    flores.forEach(function (f) {
      if (f.chao) return; f.vy = Math.min((f.vy || 60) + 260 * dt, 330); f.y += f.vy * dt; f.g += dt * f.w; f.s += dt * 3; if (f.y >= 0) { f.y = 0; f.chao = true; }
    }); flores = flores.filter(function (f) { return !f.fim; }).slice(-6);
  }
  function peca(R, p, tam, ini, n) { gl.uniformMatrix3fv(P.u.uRot, false, R); gl.uniform3f(P.u.uPos, p[0], p[1], p[2]); gl.uniform1f(P.u.uTam, tam); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, ini * 2); }
  function desenhar(dt, t) {
    if (!medir()) return; if (!c.calmo) { pensar(dt); queda(dt); } else flores[0].x = b.x + 1.85 * G.m / G.larg;
    var un = G.M.ALT / G.M.A, tam = G.m * un, p = mundo(px(b.x), G.y), R = base(b.psi);
    gl.useProgram(P.p); gl.bindVertexArray(vao); gl.uniform1i(P.u.uCor, 2); gl.uniform1i(P.u.uAlt, 3); gl.uniformMatrix4fv(P.u.uProj, false, c.proj()); gl.uniform1f(P.u.uAlfa, 1); gl.uniform1f(P.u.uT, t);
    gl.uniform1f(P.u.uPasso, b.passo); gl.uniform1f(P.u.uRec, b.rec); gl.uniform1f(P.u.uOlha, b.olha + sin(t * .7) * .06); gl.uniform1f(P.u.uBaixa, b.baixa + (b.baixa > .5 ? sin((b.mast || 0) * 9) * .10 : 0)); gl.uniform1f(P.u.uBal, b.anda);
    peca(R, p, tam, nBicho, nSombra); gl.clear(gl.DEPTH_BUFFER_BIT); peca(R, p, tam, 0, nBicho);
    flores.forEach(function (f) { var alto = -f.y, w = mundo(px(f.x) + sin(f.s) * 14 * lim(alto / 60, 0, 1), G.y + G.m * .16 + f.y); w[2] = .35; peca(base(f.g, f.chao ? null : [sin(f.s) * .7, cos(f.s * .8) * .5]), w, tam * .27 * (f.e === undefined ? 1 : f.e), iniFlor, nFlor); });
  }
  if (c.calmo) { b.x = .30; flores.push({ x: .46, y: 0, g: 1, s: 0, chao: true }); }

  function noBicho(x, y) { return medir() && Math.hypot((x - px(b.x)) / 1.25, y - (G.y - G.m * .55)) < G.m * 1.0; }
  if (!c.calmo) secao.addEventListener('click', function (e) { // antes do botão da foto: tocar no jabuti ou no chão não abre a foto
    if (!medir() || e.detail === 0) return; var x = e.clientX, y = e.clientY;
    if (noBicho(x, y)) { b.recolhido = 2.6; b.come = null; }
    else if (y > G.y - G.m * 1.1 || !e.target.closest('[data-foto]')) { if (flores.length < 6) flores.push({ x: lim((x - G.ini) / G.larg, .02, .98), y: Math.min(-60, y - G.y), g: al(0, 6), w: al(-2, 2), s: al(0, 6) }); }
    else return;
    e.preventDefault(); e.stopPropagation();
  }, true);
  return { desenhar: desenhar, estado: b, flores: function () { return flores; } };
};
