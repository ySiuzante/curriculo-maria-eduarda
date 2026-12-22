/* Bichos e partículas do cenário. Usado por cena.js, no mesmo canvas das tartarugas.
   Mar: cardume, raia e bolhas. Praia: caranguejos e sombras de aves. Mata: borboletas, folhas e vaga-lumes. */
window.Vida = function (gl, programa, c) {
  'use strict';
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  function al(a, b) { return a + Math.random() * (b - a); }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var P = programa(gl, [
    'layout(location=0) in vec3 aP; layout(location=1) in vec3 aC; layout(location=2) in float aK;',
    'layout(location=3) in vec4 iP; layout(location=4) in vec4 iF; layout(location=5) in vec4 iU; layout(location=6) in vec4 iX;',
    'uniform mat4 uProj; uniform highp int uEsp; out vec3 vC,vW,vO; out vec4 vX; out float vA;',
    'void main(){ vec3 p=aP; float f=iF.w; vO=aP; vC=aC; vX=iX; vA=iU.w;',
    '  if(uEsp==0){ float t=1.-p.x; p.z+=sin(f+p.x*2.4)*t*t*.075; }',
    '  else if(uEsp==1){ float s=abs(p.z); p.y+=sin(f-s*1.5)*s*s*.36+cos(f)*.03; }',
    '  else if(uEsp==2&&aK!=0.){ float a=iX.z; float s=abs(p.z); p.y=s*sin(a); p.z=sign(p.z)*s*cos(a); }',
    '  else if(uEsp==4){ p.y+=abs(p.z)*sin(f)*.25; }',
    '  else if(uEsp==5&&aK!=0.){ float w=abs(aK); p.z+=sin(f+w*2.1)*.13*iX.z; p.x+=cos(f+w*2.1)*.05*iX.z; }',
    '  vec3 x=iF.xyz,z=normalize(cross(x,iU.xyz)),y=cross(z,x); vec3 w=(x*p.x+y*p.y+z*p.z)*iP.w+iP.xyz; vW=w; gl_Position=uProj*vec4(w-vec3(0,0,10),1); }'
  ].join('\n'), [
    'in vec3 vC,vW,vO; in vec4 vX; in float vA; uniform highp int uEsp; uniform vec3 uAgua; uniform float uSombra; out vec4 cor;',
    'float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }',
    'void main(){ if(uSombra>.5){ cor=vec4(vec3(.10,.07,.045)*vX.w,vX.w)*vA; return; }',
    '  vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); vec3 o=normalize(vec3(0,0,10)-vW); if(dot(n,o)<0.) n=-n; vec3 L=normalize(vec3(-.18,.86,.52)); float d=max(0.,dot(n,L)); vec3 c=vC;',
    '  float e=pow(max(0.,dot(n,normalize(L+o))),24.);',
    '  if(uEsp==0) c=c*(.42+.75*d)+e*vec3(.7,.85,.8);',
    '  else if(uEsp==1){ if(vC.b>vC.r*1.5){ vec2 g=vO.xz*13.,i=floor(g),f=fract(g)-.5; f-=(vec2(h(i),h(i+7.))-.5)*.5; c=mix(vec3(.80,.90,.88),c,smoothstep(.13,.20,length(f))); } c=c*(.45+.7*d)+e*.18; }',
    '  else if(uEsp==2){ float br=pow(max(0.,dot(n,normalize(vec3(.2,.5,.9)))),2.); c=c*(.55+.75*br)+vC.b*vec3(.10,.30,.45)*pow(br,6.); }',
    '  else if(uEsp==3){ c=mix(vec3(.20,.34,.12),vec3(.62,.42,.14),vX.x)*(.5+.75*d); c*=1.-.35*smoothstep(.035,.0,abs(vO.z)); }',
    '  else c=c*(.72+.42*d);',
    '  c=mix(c,uAgua,vX.y); float a=vA*(1.-vX.y*.45); cor=vec4(c*a,a); }'
  ].join('\n'));

  /* ---------- formas ---------- */
  function forma(fazer) {
    var V = [];
    function pt(q) { V.push(q.p[0], q.p[1], q.p[2], q.c[0], q.c[1], q.c[2], q.k || 0); }
    var f = {
      tri: function (a, b, d) { pt(a); pt(b); pt(d); },
      grade: function (nu, nv, fn) {
        for (var i = 0; i < nu; i++) for (var j = 0; j < nv; j++) {
          var A = fn(i / nu, j / nv), B = fn((i + 1) / nu, j / nv), C = fn(i / nu, (j + 1) / nv), D = fn((i + 1) / nu, (j + 1) / nv);
          pt(A); pt(B); pt(C); pt(C); pt(B); pt(D);
        }
      }
    };
    fazer(f);
    var vao = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 1, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 28, a[2]); });
    gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    for (var i = 0; i < 4; i++) { gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(3 + i, 1); }
    gl.bindVertexArray(null);
    return { vao: vao, ib: ib, n: V.length / 7 };
  }
  var F = [];
  F[0] = forma(function (f) { // peixe
    f.grade(9, 10, function (u, b) {
      var o = b * 2 * PI, h = .31 * Math.pow(Math.max(0, sin(PI * Math.pow(u, .62))), .85) + .025, s = sin(o);
      var cor = s > .55 ? [.12, .30, .36] : s > .12 ? [.86, .80, .28] : s > -.5 ? [.70, .82, .80] : [.90, .95, .90];
      if (u > .08 && u < .2 && s > 0 && s < .7) cor = [.04, .07, .08];
      return { p: [1 - 1.74 * u, s * h, cos(o) * h * .42], c: cor };
    });
    var a = [.84, .76, .24];
    [1, -1].forEach(function (s) { f.tri({ p: [-.66, 0, 0], c: a }, { p: [-1.16, .38 * s, 0], c: a }, { p: [-.90, 0, 0], c: a }); });
    f.tri({ p: [.25, .27, 0], c: [.15, .32, .36] }, { p: [-.05, .46, 0], c: [.15, .32, .36] }, { p: [-.45, .14, 0], c: [.15, .32, .36] });
  });
  F[1] = forma(function (f) { // raia-chita
    function xl(s) { return .55 * (1 - Math.pow(s, 1.6)) - .30 * s; } function xt(s) { return -.42 * (1 - Math.pow(s, .8)) - .30 * s; }
    [1, 0].forEach(function (topo) {
      f.grade(26, 8, function (u, b) {
        var z = u * 2 - 1, s = abs(z), x = xt(s) + (xl(s) - xt(s)) * b, e = sin(PI * b) * Math.pow(1 - s, 1.5);
        return { p: [x, topo ? .15 * e : -.06 * e, z * 1.2], c: topo ? [.07, .14, .21] : [.80, .86, .84] };
      });
    });
    f.grade(8, 10, function (u, b) { var o = b * 2 * PI, r = .15 * Math.sqrt(Math.max(0, 1 - u * u)); return { p: [.38 + .42 * u, .03 + sin(o) * r * .65, cos(o) * r], c: sin(o) > -.2 ? [.07, .14, .21] : [.80, .86, .84] }; });
    f.grade(10, 3, function (u, b) { var o = b * 2 * PI, r = .022 * (1 - u); return { p: [-.38 - 1.9 * u, .02 + sin(o) * r, cos(o) * r], c: [.06, .11, .16] }; });
  });
  F[2] = forma(function (f) { // borboleta-azul
    [1, -1].forEach(function (l) {
      f.grade(5, 22, function (r, b) {
        var t = .12 + b * (PI - .3), R = .30 + .80 * Math.exp(-Math.pow((t - .95) / .44, 2)) + .58 * Math.exp(-Math.pow((t - 2.2) / .5, 2)), q = r > .85;
        var cor = q ? [.02, .03, .07] : [.05 + .10 * r, .34 + .24 * r, .86 + .1 * r];
        if (r > .75 && r < .85 || r === .8) cor = t < 1.1 ? [.02, .03, .07] : [.06, .40, .88];
        return { p: [cos(t) * R * r, 0, l * (sin(t) * R * r + .02)], c: cor, k: l };
      });
    });
    f.grade(6, 6, function (u, b) { var o = b * 2 * PI, r = .05 * sin(PI * (.08 + .84 * u)); return { p: [.38 - .8 * u, sin(o) * r, cos(o) * r], c: [.05, .04, .04] }; });
  });
  F[3] = forma(function (f) { // folha
    f.grade(8, 4, function (u, b) { var x = u * 2 - 1, w = .40 * Math.pow(Math.max(0, 1 - x * x), .7) * (1 - .25 * x), z = (b * 2 - 1) * w; return { p: [x, .22 * x * x - .5 * z * z, z], c: [1, 1, 1] }; });
  });
  F[4] = forma(function (f) { // ave, só a silhueta
    f.grade(20, 2, function (u, b) { var z = u * 2 - 1, s = abs(z), xf = .12 + .24 * Math.min(s * 2.4, 1) - .62 * Math.max(s - .42, 0), w = .27 * Math.pow(1 - s, .6) + .01; return { p: [xf - w * b, 0, z * 1.25], c: [0, 0, 0] }; });
    f.grade(6, 2, function (u, b) { var r = .075 * sin(PI * (.1 + .8 * u)); return { p: [.46 - 1.0 * u, 0, (b * 2 - 1) * r], c: [0, 0, 0] }; });
    [1, -1].forEach(function (s) { f.tri({ p: [-.38, 0, 0], c: [0, 0, 0] }, { p: [-.86, 0, .15 * s], c: [0, 0, 0] }, { p: [-.5, 0, .05 * s], c: [0, 0, 0] }); });
  });
  F[5] = forma(function (f) { // caranguejo maria-farinha
    var corpo = [.93, .87, .72], perna = [.88, .78, .58], garra = [.97, .93, .82];
    f.grade(5, 16, function (r, b) { var o = b * 2 * PI; return { p: [cos(o) * r * .36, .26 * Math.sqrt(1 - r * r * .98), sin(o) * r * .46 * (1 + .12 * cos(o))], c: r > .7 ? [.80, .70, .50] : corpo }; });
    [1, -1].forEach(function (s) {
      for (var i = 0; i < 4; i++) {
        var x = .20 - i * .15, a = [x, .08, s * .38], e = [x + .10 - i * .07, .20, s * .74], t = [x + .02 - i * .14, 0, s * 1.05], k = s * (i + 1 + (s > 0 ? 0 : .5)), w = .038;
        [[a, e, 0, .5], [e, t, .5, 1]].forEach(function (q) {
          var A = { p: [q[0][0] + w, q[0][1], q[0][2]], c: perna, k: q[2] ? k : 0 }, B = { p: [q[0][0] - w, q[0][1], q[0][2]], c: perna, k: q[2] ? k : 0 };
          var ponta = q[3] === 1 ? .008 : w, C = { p: [q[1][0] + ponta, q[1][1], q[1][2]], c: perna, k: k }, D = { p: [q[1][0] - ponta, q[1][1], q[1][2]], c: perna, k: k };
          f.tri(A, B, C); f.tri(C, B, D);
        });
      }
      f.grade(3, 8, function (r, b) { var o = b * 2 * PI, g = s > 0 ? 1.25 : .9; return { p: [.46 + cos(o) * r * .16 * g, .14, s * .30 + sin(o) * r * .09 * g], c: garra }; });
      f.grade(2, 6, function (r, b) { var o = b * 2 * PI; return { p: [.33 + cos(o) * r * .05, .34, s * .12 + sin(o) * r * .05], c: [.04, .03, .03] }; });
    });
  });

  var buf = new Float32Array(16 * 160);
  function lote(esp, lista, agua, sombra) { // cada item: p[3], e, f[3], fase, u[3], alfa, tom, nevoa, aux, forcaSombra
    if (!lista.length) return;
    lista.forEach(function (o, i) { buf.set([o.p[0], o.p[1], o.p[2], o.e, o.f[0], o.f[1], o.f[2], o.fase, o.u[0], o.u[1], o.u[2], o.a, o.tom || 0, o.nevoa || 0, o.aux || 0, o.s || .3], i * 16); });
    gl.useProgram(P.p); gl.bindVertexArray(F[esp].vao); gl.bindBuffer(gl.ARRAY_BUFFER, F[esp].ib); gl.bufferData(gl.ARRAY_BUFFER, buf.subarray(0, lista.length * 16), gl.DYNAMIC_DRAW);
    gl.uniformMatrix4fv(P.u.uProj, false, c.proj()); gl.uniform1i(P.u.uEsp, esp); gl.uniform3fv(P.u.uAgua, agua || [0, 0, 0]); gl.uniform1f(P.u.uSombra, sombra ? 1 : 0);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, F[esp].n, lista.length);
  }

  /* ---------- pontos: bolhas e vaga-lumes ---------- */
  var PT = programa(gl, [
    'layout(location=0) in vec4 a; layout(location=1) in float t; uniform vec2 uT; uniform float uD; out float vA,vT;',
    'void main(){ gl_Position=vec4(a.x/uT.x*2.-1.,1.-a.y/uT.y*2.,0,1); gl_PointSize=a.z*uD; vA=a.w; vT=t; }'
  ].join('\n'), [
    'in float vA,vT; out vec4 cor; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=length(p); if(d>1.) discard;',
    '  if(vT<.5){ float b=smoothstep(.62,.95,d)*smoothstep(1.,.93,d); float l=smoothstep(.30,.05,length(p-vec2(-.36,-.42))); float l2=smoothstep(.55,.0,length(p-vec2(.35,.45)))*.25; float a=(b*.75+l*.95+l2+.05)*vA; cor=vec4(vec3(.80,1.,.96)*a,a*.85); }',
    '  else if(vT>1.5){ float a=smoothstep(1.,.78,d)*vA; cor=vec4(mix(vec3(.86,.60,.32),vec3(.48,.27,.12),smoothstep(-.7,.8,p.x*.5+p.y))*a,a); }',
    '  else { float g=exp(-d*d*7.)*.55+smoothstep(.16,.04,d); g*=smoothstep(1.,.6,d)*vA; cor=vec4(vec3(.86,.96,.32)*g,g*.55); } }'
  ].join('\n'));
  var pv = gl.createVertexArray(), pb = gl.createBuffer(), pd = new Float32Array(5 * 420), pn = 0;
  gl.bindVertexArray(pv); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, pd.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); gl.bindVertexArray(null);
  function ponto(x, y, tam, a, t) { if (pn < 420 && a > .01) pd.set([x, y, tam, a, t], pn++ * 5); }

  /* ---------- estado ---------- */
  var M = c.medidas(), peq = M.L < 800, t = 0;
  var rato = { x: -9999, y: -9999, quando: -99 };
  function mundo(x, y, z) { var k = (10 - (z || 0)) / 10; return [(x / M.L * 2 - 1) * M.largM / 2 * k, (1 - y / M.A * 2) * M.ALT / 2 * k, z || 0]; }
  function tamPx(px) { return px / M.A * M.ALT; }

  var bolhas = [];
  function bolha(x, yPag, r, atraso) { if (bolhas.length < 330) bolhas.push({ x: x, y: yPag, r: r, f: al(0, 6), v: 46 + r * 5 + al(0, 30), esp: atraso || 0, n: al(.6, 1.5) }); }
  function sopro(x, y, n, larg) { for (var i = 0; i < n; i++) bolha(x + al(-larg, larg), y + M.y + al(-8, 8), al(2.5, 9), i * .035); }

  // alimento: afunda devagar; o cardume se junta em volta e come
  var comida = [], pratos = [], fome = 0;
  function alimentar(x, y, n, larg) { for (var i = 0; i < n; i++) comida.push({ x: x + al(-1, 1) * (larg || 26), y: y + M.y + al(-10, 10), v: al(15, 30), f: al(0, 6), r: al(2.6, 4.6), t: 0 }); if (comida.length > 60) comida.splice(0, comida.length - 60); }
  function passoComida(dt, z) {
    for (var i = comida.length - 1; i >= 0; i--) { var o = comida[i]; o.t += dt; o.f += dt * 1.7; o.y += o.v * dt; o.x += sin(o.f) * 11 * dt; if (o.r < 1.1 || o.t > 15 || o.y > z.costa - 110) { if (o.r < 1.1) bolha(o.x, o.y, al(2, 3.5)); comida.splice(i, 1); } }
    pratos = comida.filter(function (o) { return o.y - M.y > -40 && o.y - M.y < M.A + 60; }); fome += ((pratos.length ? 1 : 0) - fome) * Math.min(1, dt * 2.2);
  }

  // cardume: cada peixe persegue seu lugar no grupo e desvia do ponteiro e da tartaruga
  var peixes = [], centro = [M.largM * .75, 0, -2.6];
  for (var i = 0; i < (peq ? 34 : 78); i++) {
    var an = al(0, 2 * PI), ra = Math.sqrt(Math.random());
    peixes.push({ o: [cos(an) * ra * 1.75, sin(an) * ra * .72, al(-.9, .9)], p: [centro[0] + cos(an) * ra * 2, sin(an) * ra, centro[2] + al(-.8, .8)], v: [-1, 0, 0], fase: al(0, 6), e: al(.10, .15) });
  }
  function cardume(dt, dRol, tart) {
    var h = M.largM / 2, k = peq ? .62 : 1;
    centro[0] = sin(t * .21 + 1.7) * h * 1.25; centro[1] = sin(t * .31 + .6) * M.ALT * .26; var gira = t * .35;
    var com = pratos.map(function (o) { return mundo(o.x, o.y - M.y, -.9); });
    if (com.length) for (var n = 0; n < 2; n++) centro[n] += (com.reduce(function (s, q) { return s + q[n]; }, 0) / com.length - centro[n]) * fome;
    var r = !com.length && t - rato.quando < 1.5 ? mundo(rato.x, rato.y, centro[2]) : null;
    peixes.forEach(function (f, i) {
      f.p[1] = lim(f.p[1] + dRol / M.A * M.ALT * .75, -M.ALT * .95, M.ALT * .95); // numa rolagem longa, o cardume espera logo fora da tela
      var a = [centro[0] + (f.o[0] * cos(gira) - f.o[2] * sin(gira)) * k, centro[1] + (f.o[1] + sin(t * 1.1 + i) * .12) * k, centro[2] + (f.o[0] * sin(gira) + f.o[2] * cos(gira)) * k];
      var forca = 1.5; if (com.length && i % 5 < 4) { // quatro em cada cinco vão buscar um grão
        var j0 = i % com.length, q = com[j0]; forca = 2.6; a = [q[0] + f.o[0] * .16, q[1] + f.o[1] * .22, q[2] + f.o[2] * .4]; if (Math.hypot(f.p[0] - q[0], f.p[1] - q[1]) < .2) pratos[j0].r -= dt * .9;
      }
      var ac = [(a[0] - f.p[0]) * forca, (a[1] - f.p[1]) * forca, (a[2] - f.p[2]) * forca];
      [[r, 1.7, 26], [tart, 1.5, 12]].forEach(function (q) {
        if (!q[0]) return; var dx = f.p[0] - q[0][0], dy = f.p[1] - q[0][1], d = Math.hypot(dx, dy) || .01;
        if (d < q[1]) { var s = (q[1] - d) / q[1] * q[2] / d; ac[0] += dx * s; ac[1] += dy * s * .8; }
      });
      for (var j = 0; j < 3; j++) f.v[j] += ac[j] * dt;
      var v = Math.hypot(f.v[0], f.v[1], f.v[2]), mx = 3.6, at = Math.exp(-dt * 1.1);
      for (j = 0; j < 3; j++) { f.v[j] *= (v > mx ? mx / v : 1) * at; f.p[j] += f.v[j] * dt; }
      f.fase -= dt * (6 + v * 5);
      var des = norm([f.v[0] + .001, f.v[1] * .7, f.v[2]]); f.d = f.d ? norm([0, 1, 2].map(function (n) { return f.d[n] + (des[n] - f.d[n]) * Math.min(1, dt * 7); })) : des;
    });
  }

  var raia = { ativa: false, espera: 5 };
  function passoRaia(dt, dRol) {
    if (!raia.ativa) { raia.espera -= dt; if (raia.espera < 0) { var l = Math.random() < .5 ? -1 : 1; raia = { ativa: true, l: l, x: -l * (M.largM * .5 * 1.45 + 2.6), y: al(-.22, .28) * M.ALT, f: al(0, 6), s: al(0, 6) }; } return; }
    raia.x += raia.l * dt * .78; raia.y += dRol / M.A * M.ALT * .6; raia.f += dt * 1.9; raia.s += dt * .4;
    if (abs(raia.x) > M.largM * .5 * 1.45 + 2.8 || abs(raia.y) > M.ALT * 2) raia = { ativa: false, espera: al(9, 18) };
  }

  var caranguejos = [], borboletas = [], folhas = [], vaga = [], aves = { espera: 1.5 };
  for (i = peq ? 2 : 0; i < 4; i++) caranguejos.push({ x: [.12, .34, .86, .93][i], y: al(peq ? .5 : .15, .9), lado: i % 2 ? 1 : -1, ang: al(-.3, .3), anda: 0, para: al(.5, 3), fase: 0 });
  for (i = 0; i < (peq ? 2 : 4); i++) borboletas.push({ x: al(.1, .9), y: null, vx: 0, vy: 0, alvo: null, bate: al(0, 6), rumo: al(0, 6) });
  for (i = 0; i < (peq ? 8 : 16); i++) folhas.push({ y: null, i: i });
  for (i = 0; i < (peq ? 30 : 60); i++) vaga.push({ x: Math.random(), y: Math.random(), f: al(0, 6), b: al(.5, 1.3), r: al(20, 60) });

  function passoCaranguejos(dt, z) {
    var alt = z.fim - z.ini;
    return caranguejos.map(function (k) {
      var x = k.x * M.L, y = z.ini + k.y * alt - M.y, dx = x - rato.x, dy = y - rato.y, d = Math.hypot(dx, dy), foge = t - rato.quando < 2 && d < 170, v = 0;
      if (foge) { k.anda = .5; k.lado = dx > 0 ? 1 : -1; v = 330; } else if (k.anda > 0) { k.anda -= dt; v = 95; } else if ((k.para -= dt) < 0) { k.anda = al(.4, 1.5); k.para = al(1.2, 4.5); if (Math.random() < .5) k.lado = -k.lado; k.ang += al(-.35, .35); k.ang = lim(k.ang, -.5, .5); }
      if (k.x < .03) k.lado = 1; if (k.x > .97) k.lado = -1;
      k.x += k.lado * cos(k.ang) * v * dt / M.L; k.y = lim(k.y + sin(k.ang) * v * dt / alt, .03, .97); k.fase += dt * (v ? 24 + v * .05 : 0); k.v = (k.v || 0) + ((v ? 1 : 0) - (k.v || 0)) * Math.min(1, dt * 12);
      var o = k.ang * -1; // frente do corpo aponta para cima ou para baixo; ele anda de lado
      return { y: y, p: mundo(x, y, 0), e: tamPx(peq ? 17 : 23), f: [-sin(o), cos(o), 0], u: [0, .1, 1], fase: k.fase, a: 1, aux: k.v, s: .30 };
    }).filter(function (o) { return o.y > -60 && o.y < M.A + 60; });
  }
  function passoAves(dt, z) {
    if (!aves.l) { aves.espera -= dt; if (aves.espera < 0) aves = { l: Math.random() < .5 ? 1 : -1, k: 0, n: 1 + Math.floor(al(0, 3)), y: al(.25, .7), inc: al(-.35, .05), f: 0 }; return []; }
    aves.k += dt * (peq ? .34 : .20); aves.f += dt; if (aves.k > 1.35) { aves = { espera: al(4, 9) }; return []; }
    var r = [], x0 = aves.l > 0 ? -.15 : 1.15, ang = Math.atan2(aves.inc * M.A, aves.l * M.L * 1.3);
    for (var n = 0; n < aves.n; n++) { var q = aves.k - n * .07, x = (x0 + aves.l * q * 1.3) * M.L, y = (aves.y + aves.inc * q) * M.A + n * 58; if (y + M.y > z.costa && y + M.y < z.mata - 60) r.push({ p: mundo(x, y, 0), e: tamPx(peq ? 54 : 88), f: [cos(ang), -sin(ang), 0], u: [0, 0, 1], fase: aves.f * 2 + n, a: 1, s: .20 }); }
    return r;
  }
  function passoMata(dt, z, larguraVer) {
    var topo = Math.max(M.y, z.mata + 30), base = Math.min(M.y + M.A, z.pag), visivel = base - topo > 60;
    var ro = c.rosto ? c.rosto() : null; // na foto do jabuti, as borboletas voam em volta do rosto dela, nunca por cima
    var B = borboletas.map(function (b, i) {
      if (b.y === null || b.y < M.y - 500 || b.y > M.y + M.A + 500) { b.y = topo + al(.1, .9) * Math.max(80, base - topo); b.x = Math.random() < .5 ? -40 : M.L + 40; b.alvo = null; }
      if (!b.alvo || Math.hypot(b.alvo[0] - b.x, b.alvo[1] - b.y) < 50) b.alvo = [al(.04, .96) * M.L, topo + al(.05, .95) * Math.max(80, base - topo)];
      if (ro) {
        var gx = b.alvo[0] - ro[0], gy = b.alvo[1] - ro[1], gd = Math.hypot(gx, gy) || 1; if (gd < ro[2]) { b.alvo[0] = ro[0] + gx / gd * ro[2] * 1.3; b.alvo[1] = ro[1] + gy / gd * ro[2] * 1.3; }
        gx = b.x - ro[0]; gy = b.y - ro[1]; gd = Math.hypot(gx, gy) || 1; if (gd < ro[2]) { var gf = (1.2 - gd / ro[2]) * 1500 * dt / gd; b.vx += gx * gf; b.vy += gy * gf; }
      }
      var dx = b.alvo[0] - b.x, dy = b.alvo[1] - b.y, d = Math.hypot(dx, dy) || 1, ry = rato.y + M.y, fx = b.x - rato.x, fy = b.y - ry, fd = Math.hypot(fx, fy);
      b.vx += dx / d * 150 * dt; b.vy += dy / d * 150 * dt; if (fd < 130 && t - rato.quando < 2) { b.vx += fx / fd * 900 * dt; b.vy += fy / fd * 900 * dt; }
      var k = Math.exp(-dt * 1.3); b.vx *= k; b.vy *= k; b.bate += dt * (sin(t * .9 + i * 2) > .55 ? 3 : 15);
      b.x += b.vx * dt; b.y += (b.vy + cos(b.bate) * 38 + sin(t * 2.3 + i) * 22) * dt;
      var a = Math.atan2(b.vy - 45, b.vx), df = Math.atan2(sin(a - b.rumo), cos(a - b.rumo)); b.rumo += df * Math.min(1, dt * 3.5);
      return { y: b.y - M.y, p: mundo(b.x, b.y - M.y, .6), e: tamPx(peq ? 30 : 44), f: norm([cos(b.rumo), -sin(b.rumo), .15]), u: [sin(b.rumo) * .25, .35, 1], fase: 0, aux: .28 + sin(b.bate) * .92, a: suaveMata(b.y) };
    });
    var H = folhas.map(function (f) {
      if (f.y === null || f.y > M.y + M.A + 60 || f.y < M.y - 900) { f.novo = f.y === null; f.y = f.novo ? M.y + al(-.2, 1) * M.A : M.y - al(30, 300); f.x = al(0, 1) * M.L; f.v = al(38, 74); f.g = al(.5, 1.3) * (Math.random() < .5 ? -1 : 1); f.a = al(0, 6); f.tom = Math.random(); f.e = al(9, 17); }
      f.a += dt * f.g; f.y += f.v * dt * (.75 + .35 * sin(f.a * 2.2)); f.x += sin(f.a * 1.7) * 42 * dt + 9 * dt;
      return { y: f.y - M.y, p: mundo(f.x, f.y - M.y, 0), e: tamPx(f.e), f: norm([cos(f.a), sin(f.a * 1.3) * .7, sin(f.a)]), u: norm([sin(f.a * .8), .8, cos(f.a * 1.1)]), fase: 0, tom: f.tom, a: suaveMata(f.y) };
    });
    function suaveMata(y) { return lim((y - z.mata - 20) / 90, 0, 1); }
    function ver(o) { return visivel && o.y > -70 && o.y < M.A + 70 && o.a > .02; }
    vaga.forEach(function (v) {
      var alt = z.pag - z.mata - 200, x = v.x * M.L + sin(t * .33 * v.b + v.f) * v.r, y = z.mata + 200 + v.y * alt + cos(t * .27 * v.b + v.f * 2) * v.r - M.y;
      if (y < -20 || y > M.A + 20) return; var dx = rato.x - x, dy = rato.y - y, d = Math.hypot(dx, dy); if (d < 200 && t - rato.quando < 6) { x += dx * (1 - d / 200) * .55; y += dy * (1 - d / 200) * .55; }
      ponto(x, y, 34, Math.pow(Math.max(0, sin(t * v.b + v.f * 3)), 2) * .9, 1);
    });
    return [B.filter(ver), H.filter(ver)];
  }

  return {
    ponteiro: function (x, y) { // rastro de bolhas quando o movimento é rápido
      var d = Math.hypot(x - rato.x, y - rato.y); if (d > 26 && d < 400 && y + M.y < c.zonas().costa - 60 && Math.random() < .5) bolha(x, y + M.y, al(2, 5)); rato.x = x; rato.y = y; rato.quando = t;
    },
    sopro: sopro, alimentar: alimentar,
    mergulho: function () { M = c.medidas(); for (var i = 0; i < (peq ? 90 : 170); i++) bolha(al(0, 1) * M.L, M.y + al(.35, 1.5) * M.A, al(2, 13) * (Math.random() < .12 ? 1.8 : 1), 0); },
    fundo: function (dt, tempo, dRol, alfa, agua, tart) { // atrás da tartaruga principal
      M = c.medidas(); t = tempo; pn = 0;
      if (alfa <= 0) return;
      passoComida(dt, c.zonas()); cardume(dt, dRol, tart); passoRaia(dt, dRol);
      if (raia.ativa) { var f = norm([raia.l, sin(raia.s) * .14, .12]); lote(1, [{ p: [raia.x, raia.y + sin(raia.s) * .3, -4.5], e: peq ? .95 : 1.5, f: f, u: norm([0, .55, .83]), fase: raia.f, a: alfa, nevoa: .34 }], agua); }
      lote(0, peixes.map(function (p) { return { p: p.p, e: p.e * (peq ? .8 : 1), f: p.d, u: [0, 1, .15], fase: p.fase, a: alfa, nevoa: lim(.30 - p.p[2] * .06, .2, .6) }; }), agua);
    },
    frente: function (dt, alfa) {
      var z = c.zonas(), m = [[], []];
      if (z.costa - M.y < M.A && z.mata - M.y > -80) {
        gl.clear(gl.DEPTH_BUFFER_BIT); var A = passoAves(dt, z); lote(4, A, null, true);
        var C = passoCaranguejos(dt, z), d = tamPx(5);
        lote(5, C.map(function (o) { return Object.assign({}, o, { p: [(o.p[0] + d) * 1.04, (o.p[1] - d * 1.5) * 1.04, -.4] }); }), null, true); lote(5, C);
      }
      if (z.mata - M.y < M.A) { m = passoMata(dt, z); gl.clear(gl.DEPTH_BUFFER_BIT); lote(3, m[1]); lote(2, m[0]); }
      if (alfa > 0) comida.forEach(function (o) { ponto(o.x, o.y - M.y, o.r * 2, Math.min(1, o.t * 4) * alfa, 2); });
      for (var i = bolhas.length - 1; i >= 0; i--) {
        var b = bolhas[i]; if (b.esp > 0) { b.esp -= dt; continue; }
        b.f += dt * 4 * b.n; b.y -= b.v * dt; b.x += sin(b.f) * 16 * dt; var y = b.y - M.y;
        if (y < -40 || b.y < 6 || y > M.A * 2) { bolhas.splice(i, 1); continue; }
        ponto(b.x, y, b.r * 2 * (1 + .06 * sin(b.f * 2)), lim(b.y / 60, 0, 1) * Math.max(alfa, 0) * .9, 0);
      }
      if (pn) {
        gl.useProgram(PT.p); gl.bindVertexArray(pv); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pd.subarray(0, pn * 5));
        gl.uniform2f(PT.u.uT, M.L, M.A); gl.uniform1f(PT.u.uD, c.escala()); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.POINTS, 0, pn); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
      }
    }
  };
};
