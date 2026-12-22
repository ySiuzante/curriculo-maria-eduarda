/* Cenário em WebGL2, sem bibliotecas.
   Dois canvas fixos: o fundo (mar, arrebentação, areia e mata) e as tartarugas em 3D.
   Script clássico, para o site abrir direto do index.html. */
(function () {
  'use strict';
  var parado = false;
  function desligar(e) { if (parado) return; parado = true; document.documentElement.classList.remove('com-gl'); document.documentElement.classList.add('sem-gl'); console.warn('Cenário desligado:', e.message); }
  try { cenario(); } catch (e) { desligar(e); }

  function cenario() {
  var raiz = document.documentElement;
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]calmo\b/.test(location.search);
  if (calmo) raiz.classList.add('calmo');

  var cFundo = document.getElementById('fundo');
  var cTart = document.getElementById('tartarugas');
  var gf = cFundo.getContext('webgl2', { alpha: false, antialias: false });
  var gt = gf && cTart.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gf || !gt) { raiz.classList.add('sem-gl'); return; }
  [cFundo, cTart].forEach(function (c) { c.addEventListener('webglcontextlost', function () { desligar(new Error('contexto perdido')); }); });

  /* ---------- utilitários ---------- */
  function programa(gl, vs, fs) { // compila em segundo plano: o resultado só é conferido no primeiro uso das variáveis (u)
    var p = gl.createProgram(), u = null, partes = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(function (s) {
      var sh = gl.createShader(s[0]);
      gl.shaderSource(sh, '#version 300 es\nprecision highp float;\n' + s[1]); gl.compileShader(sh); gl.attachShader(p, sh); return sh;
    });
    gl.linkProgram(p);
    return { p: p, get u() {
      if (u) return u;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(partes.map(function (sh) { return gl.getShaderInfoLog(sh); }).join('') || gl.getProgramInfoLog(p) || 'shader');
      u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var nome = gl.getActiveUniform(p, i).name; u[nome] = gl.getUniformLocation(p, nome); }
      return u;
    } };
  }
  var semente = 7;
  function rnd() { semente = (semente * 16807) % 2147483647; return semente / 2147483647; }
  function entre(a, b) { return a + rnd() * (b - a); }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function suave(a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }

  var RUIDO = [
    'float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }',
    'float grao(vec2 p){ return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453); }',
    'float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);',
    '  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }',
    'float fb(vec2 p){ return ru(p)*.55+ru(p*2.03+7.1)*.29+ru(p*4.1+3.7)*.16; }',
    // rede de luz: linhas finas onde ondas deformadas se anulam
    'float luzes(vec2 p,float t){ p+=vec2(sin(p.y*1.3+t*.9),cos(p.x*1.1-t*.7))*.55; p+=vec2(cos(p.y*2.1-t*.6),sin(p.x*1.9+t*.8))*.28;',
    '  float v=abs(sin(p.x*1.6+t*.5)+sin(p.y*1.7-t*.4)+.6*sin((p.x+p.y)*1.2+t*.3)); return pow(1.-min(v/1.5,1.),3.); }'
  ].join('\n');

  /* ---------- fundo ---------- */
  var fundo = programa(gf,
    'void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0,1); }',
    [
      'uniform vec2 uTela; uniform float uEsc,uT,uRolagem,uCosta,uMata,uMerg; uniform vec4 uOnda[8];',
      'out vec4 cor;', RUIDO,
      'vec3 fundoMar(vec2 q){',
      '  float y=q.y+uRolagem; float praCosta=uCosta-q.y;',
      '  vec3 sup=vec3(.36,.74,.73), meio=vec3(.055,.36,.43), fundo=vec3(.030,.205,.290), raso=vec3(.20,.62,.62);',
      '  vec3 c=mix(sup,meio,smoothstep(-60.,uTela.y*.55,y));',
      '  c=mix(c,fundo,smoothstep(uTela.y*.4,uTela.y*2.1,y));',
      '  c=mix(raso,c,smoothstep(60.,uTela.y*.75,praCosta));',
      // raios de sol, presos à superfície
      '  float ang=(q.x-uTela.x*.62)/(y+uTela.y*.55);',
      '  float r=ru(vec2(ang*9.+uT*.05,uT*.12))*.6+ru(vec2(ang*23.-uT*.07,uT*.17+9.))*.4;',
      '  c+=vec3(.33,.50,.42)*smoothstep(.42,.95,r)*exp(-max(y,0.)/(uTela.y*.95))*.75;',
      // brilho da superfície vista por baixo
      '  c+=vec3(.55,.62,.52)*luzes(vec2(q.x/52.,(y+20.)/17.)+fb(vec2(q.x/90.,y/40.+uT*.1))*2.,uT)*exp(-max(y,0.)/95.)*.75;',
      // grandes manchas de água
      '  c*=.90+.20*fb(vec2(q.x/520.+uT*.02,y/420.-uT*.015));',
      // neve marinha
      '  for(int i=0;i<3;i++){ float k=float(i); float g=95.+k*60.; vec2 s=vec2(q.x+sin(uT*.25+k)*18.,q.y+uRolagem*(.55+.2*k)-uT*(7.+4.*k));',
      '    vec2 id=floor(s/g); vec2 f=fract(s/g)-.5; vec2 o=(vec2(h1(id+k),h1(id+k+31.))-.5)*.7; float d=length(f-o)*g;',
      '    c+=vec3(.55,.72,.66)*smoothstep(2.4-.4*k,.3,d)*(.18+.35*h1(id+5.))*smoothstep(uTela.y*.2,uTela.y*.8,praCosta); }',
      '  return c; }',
      'vec3 areia(vec2 q,float y){',
      '  float g=grao(vec2(q.x,mod(y,977.))); float o=fb(vec2(q.x/190.,y/70.+fb(vec2(q.x/330.,y/300.))*2.));',
      '  vec3 c=mix(vec3(.735,.675,.585),vec3(.845,.795,.710),o)+(g-.5)*.055;',
      '  vec2 id=floor(vec2(q.x,y)/46.); vec2 f=fract(vec2(q.x,y)/46.)-.5; float a=h1(id)*6.3; f-=(vec2(h1(id+3.),h1(id+9.))-.5)*.7; f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;',
      '  if(h1(id+17.)>.87) c*=1.-.45*smoothstep(uTela.y*.72,uTela.y*.5,q.y-uCosta)*smoothstep(.05,.02,length(f*vec2(.35,1.6))); return c; }',
      'vec3 mata(vec2 q,float y){',
      '  float n=fb(vec2(q.x/520.,y/620.)); vec3 c=mix(vec3(.030,.105,.080),vec3(.070,.200,.130),smoothstep(.25,.75,n));',
      // sol entre as folhas: discos de luz desfocados, que balançam com o vento
      '  for(int i=0;i<3;i++){ float k=float(i),g=150.+k*95.; vec2 v=vec2(sin(uT*(.32+.07*k)+k*2.),cos(uT*(.25+.05*k)+k))*(9.+5.*k); vec2 s=(vec2(q.x,y+uRolagem*(-.10*k))+v)/g+k*13.7;',
      '    vec2 id=floor(s),f=fract(s)-.5; float a=h1(id+k*5.); if(a>.52){ vec2 o=(vec2(h1(id+2.),h1(id+8.))-.5)*.45; float R=.13+.13*h1(id+4.); float d=length(f-o);',
      '      float grupo=smoothstep(.45,.70,fb(vec2(q.x/430.+3.,y/390.+k)));',
      '      float disco=smoothstep(R,R-.035-.03*k,d)*(.65+.35*smoothstep(R*.4,R,d)); c+=mix(vec3(.16,.27,.10),vec3(.34,.36,.12),h1(id+6.))*disco*grupo*(.42-.09*k)*(.75+.25*sin(uT*.7+a*30.)); } }',
      '  c+=(grao(vec2(q.x,mod(y,977.)))-.5)*.014; return c; }',
      'void main(){',
      '  vec2 q=vec2(gl_FragCoord.x,0.)/uEsc; q.y=uTela.y-gl_FragCoord.y/uEsc;',
      // mergulho: a linha d'água sobe pela tela
      '  if(uMerg>.5){ float l=uMerg+sin(q.x/150.+uT*2.6)*20.+sin(q.x/61.-uT*3.4)*8.+(ru(vec2(q.x/28.,uT*3.))-.5)*14.; float d=l-q.y;',
      '    if(d>0.){ vec3 ceu=mix(vec3(.55,.80,.85),vec3(.95,.97,.965),clamp(d/uTela.y*1.5,0.,1.)); ceu=mix(ceu,vec3(1),smoothstep(9.,0.,d)*.9); cor=vec4(ceu,1); return; } q.y-=uMerg; }',
      // ondulações do ponteiro
      '  float brilho=0.; for(int i=0;i<8;i++){ vec4 o=uOnda[i]; if(o.w<=0.) continue; vec2 v=q-vec2(o.x,o.y-uRolagem); float d=length(v)+.001,R=o.z*230.; float w=sin((d-R)/11.)*exp(-abs(d-R)/30.)*exp(-o.z*1.9)*o.w; q+=v/d*w*11.; brilho+=w; }',
      '  float y=q.y+uRolagem;',
      '  float curva=sin(q.x/330.+1.)*34.+(ru(vec2(q.x/120.,3.))-.5)*50.;',
      '  float vai=sin(uT*.52)*.5+.5; float f=q.y-uCosta-curva-(vai*70.-20.)-(ru(vec2(q.x/85.,uT*.16))-.5)*46.;',
      '  float seco=q.y-uCosta-curva-60.; vec3 c;',
      '  if(f<0.){ c=fundoMar(q); float d=-f;',
      '    float perto=smoothstep(420.,0.,d);',
      '    if(perto>0.){ vec3 rasa=mix(vec3(.62,.80,.74),vec3(.20,.62,.62),smoothstep(0.,300.,d)); c=mix(c,rasa,perto*perto);',
      '      c+=vec3(.25)*luzes(vec2(q.x,y)/40.+fb(vec2(q.x,y)/70.)*2.2,uT*1.1)*perto*.8;',
      '      float renda=fb(vec2(q.x/34.,(d*1.5+uT*9.)/30.)); float fina=fb(vec2(q.x/11.,d/12.-uT*.3));',
      '      float esp=smoothstep(.60-.42*exp(-d/38.),.74-.3*exp(-d/38.),renda*.7+fina*.3)*exp(-d/120.);',
      '      esp=max(esp,smoothstep(9.,2.,d)*.9);',
      '      for(int i=0;i<2;i++){ float a=fract(uT*.045+float(i)*.5); float cr=mix(400.,40.,a)+(ru(vec2(q.x/150.,float(i)*7.+floor(uT*.045+float(i)*.5)))-.5)*110.; float e=d-cr;',
      '        esp=max(esp,smoothstep(0.,7.,e)*smoothstep(48.,6.,e)*smoothstep(.36,.62,renda*.6+fina*.4+.12)*sin(a*3.14)); }',
      '      c=mix(c,vec3(.965,.985,.97),clamp(esp,0.,1.)*.93); }',
      '  } else { c=areia(q,y); float molhado=smoothstep(150.,-10.,seco);',
      '    c=mix(c,c*vec3(.66,.70,.72)+vec3(.0,.02,.03),molhado); c*=1.-.28*smoothstep(16.,0.,f);',
      '    float m=q.y-uMata+(ru(vec2(q.x/70.,1.))-.5)*30.; if(m>-40.) c=mix(c*(1.-.35*smoothstep(-40.,0.,m)),mata(q,y),smoothstep(-14.,14.,m)); }',
      '  if(f<0.) c+=vec3(.10,.17,.15)*max(brilho,-.4); cor=vec4(c,1); }'
    ].join('\n'));

  /* ---------- malha da tartaruga (comprimento do casco = 2) ---------- */
  var V = [], I = [];
  // cada vértice: posição 3, normal 3, uv 2, info 3 (parte, t ao longo do membro, lado)
  function grade(nu, nv, fn, parte, lado) {
    var base = V.length / 11, i, j;
    var P = [];
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) P.push(fn(i / nu, j / nv));
    var N = P.map(function () { return [0, 0, 0]; });
    function id(a, b) { return a * (nv + 1) + b; }
    function tri(a, b, c) {
      var A = P[a].p, B = P[b].p, C = P[c].p;
      var ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
      var n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      [a, b, c].forEach(function (k) { N[k][0] += n[0]; N[k][1] += n[1]; N[k][2] += n[2]; });
      I.push(base + a, base + b, base + c);
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { tri(id(i, j), id(i + 1, j), id(i, j + 1)); tri(id(i, j + 1), id(i + 1, j), id(i + 1, j + 1)); }
    for (i = 0; i <= nu; i++) { // costura
      var a = N[id(i, 0)], b = N[id(i, nv)];
      for (j = 0; j < 3; j++) a[j] = b[j] = a[j] + b[j];
    }
    P.forEach(function (q, k) {
      var n = N[k], l = Math.hypot(n[0], n[1], n[2]) || 1;
      if (lado > 0 && parte < 5) l = -l; // no lado espelhado a volta dos triângulos inverte
      V.push(q.p[0], q.p[1], q.p[2], n[0] / l, n[1] / l, n[2] / l, q.u, q.v, parte, q.t || 0, lado || 0);
    });
  }
  function meiaLargura(x) { return 0.78 * Math.sqrt(Math.max(0, 1 - x * x)) * (0.9 + 0.16 * x); }
  function casco(topo) {
    return function (a, b) {
      var r = Math.sin(a * Math.PI / 2), o = b * Math.PI * 2, x = r * Math.cos(o);
      var z = r * Math.sin(o) * 0.78 * (0.9 + 0.16 * Math.cos(o));
      var y = topo ? 0.40 * Math.pow(1 - Math.pow(r, 2.3), 0.62) * (1 + 0.12 * x) : -0.17 * Math.pow(1 - r * r * r, 0.6);
      if (topo) y += 0.022 * Math.exp(-z * z * 160) * (1 - r);
      return { p: [x, y, z], u: x * 0.5 + 0.5, v: z / 1.7 + 0.5 };
    };
  }
  grade(30, 84, casco(true), 0);
  grade(12, 84, casco(false), 1);

  function perfil(chaves, s) {
    for (var i = 0; i < chaves.length - 1; i++) {
      var A = chaves[i], B = chaves[i + 1];
      if (s <= B[0]) { var k = (s - A[0]) / (B[0] - A[0]); k = k * k * (3 - 2 * k); return [1, 2, 3].map(function (n) { return A[n] + (B[n] - A[n]) * k; }); }
    }
    return chaves[chaves.length - 1].slice(1);
  }
  var CABECA = [[0, .16, .19, -.01], [.28, .125, .135, .02], [.5, .165, .150, .045], [.68, .172, .152, .05], [.82, .135, .118, .032], [.92, .088, .074, .008], [.975, .045, .036, -.012], [1, 0, 0, -.02]];
  grade(34, 28, function (s, b) {
    var r = perfil(CABECA, s), o = b * Math.PI * 2 - Math.PI / 2; // costura embaixo
    return { p: [0.70 + 0.82 * s, r[2] + Math.sin(o) * r[0], Math.cos(o) * r[1]], u: s * 7.5, v: b * 9, t: s };
  }, 2);

  [1, -1].forEach(function (lado) {
    function membro(raizX, raizY, raizZ, centro, corda, grossura, nu, parte, ku, kv) {
      grade(nu, 22, function (t, b) {
        var c = centro(t), d = centro(t + 0.001), dx = d[0] - c[0], dz = d[1] - c[1], l = Math.hypot(dx, dz);
        var o = b * Math.PI * 2, h = corda(t), off = Math.cos(o) * h;
        return { p: [c[0] + dz / l * off, raizY + Math.sin(o) * grossura(t) * (0.75 + 0.35 * Math.cos(o)), lado * (c[1] - dx / l * off)], u: t * ku, v: off * kv, t: t };
      }, parte, lado);
    }
    membro(.6, -.03, .4, function (t) { return [.60 + .34 * t - .92 * t * t, .38 + 1.2 * t * (1 - .1 * t)]; },
      function (t) { return .145 * (1 + .30 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * Math.pow(Math.max(0, 1 - Math.pow(t, 3)), .62); },
      function (t) { return .062 * (1 - .55 * t) * Math.pow(Math.max(0, 1 - Math.pow(t, 5)), .5); }, 34, 3, 13, 17);
    membro(-.66, -.05, .3, function (t) { return [-.62 - .52 * t, .28 + .36 * t - .1 * t * t]; },
      function (t) { return .10 * (1 + .55 * Math.sin(Math.PI * t * .9)) * Math.pow(Math.max(0, 1 - Math.pow(t, 3.4)), .55); },
      function (t) { return .040 * (1 - .5 * t) * Math.pow(Math.max(0, 1 - Math.pow(t, 5)), .5); }, 16, 4, 6, 17);
    grade(10, 14, function (a, b) { // olho
      var p = a * Math.PI, o = b * Math.PI * 2, r = .043;
      return { p: [1.285 + r * Math.sin(p) * Math.cos(o), .092 + r * Math.cos(p), lado * .122 + r * Math.sin(p) * Math.sin(o)], u: 0, v: 0, t: .7 };
    }, 5);
  });
  grade(8, 12, function (t, b) { var o = b * Math.PI * 2, r = .06 * (1 - t); return { p: [-.9 - .24 * t, -.05 + Math.sin(o) * r * .6, Math.cos(o) * r], u: t * 3, v: b * 4, t: t }; }, 4);

  /* ---------- casco pintado: placas vertebrais, costais e marginais ---------- */
  function pintarCasco() {
    var T = 1024, cor = document.createElement('canvas'), alt = document.createElement('canvas');
    cor.width = cor.height = alt.width = alt.height = T;
    var g = cor.getContext('2d'), a = alt.getContext('2d');
    function X(x) { return (x * .5 + .5) * T; } function Y(z) { return (z / 1.7 + .5) * T; }
    g.fillStyle = '#2a2115'; g.fillRect(0, 0, T, T); a.fillStyle = '#000'; a.fillRect(0, 0, T, T);
    function placa(pts, foco) {
      function caminho(c) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); c.closePath(); }
      g.save(); caminho(g); g.clip();
      g.fillStyle = ['#4a3018', '#3b2814', '#573b1d'][Math.floor(rnd() * 3)]; g.fill();
      var fx = X(foco[0]), fy = Y(foco[1]);
      for (var i = 0; i < 150; i++) { // raios de crescimento
        var an = rnd() * 6.283, l = entre(60, 330), w = entre(.008, .045);
        g.fillStyle = ['rgba(208,142,62,', 'rgba(20,13,8,', 'rgba(142,92,42,', 'rgba(84,72,38,', 'rgba(20,13,8,'][Math.floor(rnd() * 5)] + entre(.16, .5).toFixed(2) + ')';
        var r0 = entre(0, 50);
        g.beginPath(); g.moveTo(fx + Math.cos(an) * r0, fy + Math.sin(an) * r0);
        g.lineTo(fx + Math.cos(an - w) * l, fy + Math.sin(an - w) * l); g.lineTo(fx + Math.cos(an + w) * l, fy + Math.sin(an + w) * l); g.fill();
      }
      for (i = 1; i < 6; i++) { g.strokeStyle = 'rgba(20,14,8,.13)'; g.lineWidth = 2; g.beginPath(); g.ellipse(fx, fy, i * 26, i * 22, 0, 0, 7); g.stroke(); }
      caminho(g); g.strokeStyle = 'rgba(206,170,96,.55)'; g.lineWidth = 13; g.stroke();
      caminho(g); g.strokeStyle = '#1a130a'; g.lineWidth = 6; g.stroke(); g.restore();
      caminho(a); a.fillStyle = '#fff'; a.fill(); a.strokeStyle = '#000'; a.lineWidth = 9; a.stroke();
    }
    var lim_ = [.80, .50, .15, -.21, -.55, -.88], B = .13, M = .265, NUC = .052;
    function meio(i) { return (lim_[i] + lim_[i + 1]) / 2; }
    function borda(x, k) { return meiaLargura(x) * k; }
    [1, -1].forEach(function (s) {
      for (var m = 0; m < 12; m++) { // marginais; a última de cada lado é a supracaudal
        var pts = [], j, q, k0 = NUC + (1 - NUC) * m / 12, k1 = NUC + (1 - NUC) * (m + 1) / 12;
        for (j = 0; j <= 6; j++) { q = Math.PI * (k0 + (k1 - k0) * j / 6); pts.push([Math.cos(q) * 1.01, s * Math.sin(q) * .79 * (.9 + .16 * Math.cos(q))]); }
        for (j = 6; j >= 0; j--) { q = Math.PI * (k0 + (k1 - k0) * j / 6); pts.push([Math.cos(q) * .84, s * Math.sin(q) * .79 * .82 * (.9 + .16 * Math.cos(q))]); }
        var qm = Math.PI * (k0 + k1) / 2 + .1; placa(pts, [Math.cos(qm) * .95, s * Math.sin(qm) * .72]);
      }
      for (var c = 0; c < 4; c++) { // costais
        var x0 = meio(c), x1 = meio(c + 1), o0 = c ? x0 - .03 : .70, o1 = c === 3 ? x1 - .02 : x1 - .03, p = [[x0, s * M], [lim_[c + 1], s * B], [x1, s * M]];
        for (var t = 0; t <= 6; t++) { var xo = o1 + (o0 - o1) * t / 6; p.push([xo, s * Math.max(borda(xo, .815), M * .9)]); }
        if (!c) p.push([.72, s * .2]);
        placa(p, [(x0 + x1) / 2 - .08, s * .44]);
      }
    });
    (function () { // nucal
      var pts = [], j, q, a = Math.PI * NUC; for (j = -4; j <= 4; j++) { q = a * j / 4; pts.push([Math.cos(q) * 1.01, Math.sin(q) * .79 * 1.06]); }
      for (j = 4; j >= -4; j--) { q = a * j / 4 * 1.12; pts.push([Math.cos(q) * .82, Math.sin(q) * .79 * .82 * 1.06]); } placa(pts, [.84, 0]);
    })();
    for (var v = 0; v < 5; v++) { // vertebrais
      var f = v ? B : .2, r = v === 4 ? .2 : B, mm = meio(v);
      placa([[lim_[v], f], [mm, M], [lim_[v + 1], r], [lim_[v + 1], -r], [mm, -M], [lim_[v], -f]], [mm - .1, 0]);
    }
    return [cor, alt];
  }

  var tart = programa(gt, [
    'layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aU; layout(location=3) in vec3 aI;',
    'uniform mat4 uProj; uniform mat3 uRot; uniform vec3 uPos; uniform float uTam,uFase,uAmp,uCurva,uAndar,uFilhote;',
    'out vec3 vN,vO,vNo,vW; out vec2 vU; out vec3 vI;',
    'vec3 rx(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c); }',
    'vec3 ry(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c); }',
    'vec3 rz(vec3 v,float a){ float c=cos(a),s=sin(a); return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z); }',
    'void main(){ vec3 p=aP,n=aN; float parte=aI.x,t=aI.y,l=aI.z; vO=aP; vNo=aN; vU=aU; vI=aI;',
    '  if(parte>2.5&&parte<3.5){ float f=uFase+(l>0.?uAndar*3.1416:0.); vec3 s=vec3(.6,-.03,.36*l);',
    '    float sobe=(sin(f-1.15*t)*(.42+.62*t)*uAmp+.10)*mix(1.,.35,uAndar)-uAndar*.05; float frente=(cos(f-.5*t)*.26*uAmp-.04+uCurva*l*.18)*mix(1.,2.1,uAndar);',
    '    float tor=cos(f-1.15*t)*.62*uAmp*t; p.y+=aU.y/17.*tor; n=normalize(n+vec3(-tor*.8,0,0)*sign(n.y)*.6);',
    '    p=s+ry(rx(p-s,-l*sobe),l*frente); n=ry(rx(n,-l*sobe),l*frente); }',
    '  else if(parte>3.5&&parte<4.5){ vec3 s=vec3(-.62,-.05,.26*l); float a=(sin(uFase*1.+l*uAndar*1.57+2.)*.16*uAmp-.06)*(.3+t); float b=uCurva*.5*t+uAndar*l*sin(uFase+(l>0.?0.:3.14))*.35;',
    '    p=s+ry(rx(p-s,-l*a),b); n=ry(rx(n,-l*a),b); }',
    '  else if((parte>1.5&&parte<2.5)||parte>4.5){ vec3 s=vec3(.72,0,0); float k=smoothstep(0.,.5,t); float a=(.10-sin(uFase)*.05*uAmp)*k,b=uCurva*.45*k; float z=1.+.18*uFilhote*k;',
    '    p=s+ry(rz(p-s,a),b)*z; n=ry(rz(n,a),b); }',
    '  vN=uRot*n; vec3 w=uRot*(p*uTam)+uPos; vW=w; gl_Position=uProj*vec4(w-vec3(0,0,10),1); }'
  ].join('\n'), [
    'in vec3 vN,vO,vNo,vW; in vec2 vU; in vec3 vI; out vec4 cor;',
    'uniform sampler2D uCor,uAlt; uniform mat3 uRot; uniform vec3 uAgua; uniform float uT,uNevoa,uAlfa,uFilhote,uAlga; uniform vec2 uRealce,uSombra;', RUIDO,
    'vec3 pele(vec2 u,float claro){ vec2 i=floor(u),f=fract(u); float a=9.,b=9.; vec2 q=vec2(0);',
    '  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),o=g+.5+(vec2(h1(i+g),h1(i+g+19.))-.5)*.62-f; float d=dot(o,o); if(d<a){b=a;a=d;q=i+g;}else if(d<b)b=d; }',
    '  float e=sqrt(b)-sqrt(a); float r=h1(q+3.); vec3 placa=mix(vec3(.13,.115,.075),vec3(.33,.245,.125),r*r); placa*=.8+.4*smoothstep(.0,.5,e);',
    '  return mix(mix(vec3(.78,.70,.47),vec3(.62,.58,.40),claro),placa,smoothstep(.05,.17,e)); }',
    'void main(){ vec3 n=normalize(vN); vec3 olho=normalize(vec3(0,0,10)-vW); float parte=vI.x; vec3 c; float brilho=.22,dureza=22.;',
    '  if(parte<.5){ c=texture(uCor,vU).rgb; float k=1.6/512.; float hx=texture(uAlt,vU+vec2(k,0)).r-texture(uAlt,vU-vec2(k,0)).r, hz=texture(uAlt,vU+vec2(0,k)).r-texture(uAlt,vU-vec2(0,k)).r;',
    '    n=normalize(n-uRot*vec3(hx,0,hz)*.30); c*=.82+.36*fb(vO.xz*9.); c=pow(c,vec3(1.18))*vec3(1.42,1.30,1.22); brilho=.42; dureza=34.;',
    '    if(uAlga>0.){ float al=smoothstep(.44,.70,fb(vO.xz*4.3+vec2(3.,8.)))*uAlga; c=mix(c,vec3(.115,.225,.05)*(.5+1.1*fb(vO.xz*36.)),al*.80); brilho*=1.-.6*al; }',
    '    float nuc=step(0.,vO.x)*smoothstep(.815,.835,length(vec2(vO.x,vO.z/.837)))*smoothstep(.172,.150,abs(atan(vO.z/.837,vO.x)));',
    '    float sup=step(vO.x,0.)*smoothstep(.83,.85,length(vec2(vO.x,vO.z/.585)))*smoothstep(.262,.240,abs(atan(vO.z/.585,-vO.x))); c=mix(c,vec3(.95,.90,.24),.62*(nuc*uRealce.x+sup*uRealce.y));',
    '    c*=1.-.55*smoothstep(.115,.045,abs(vO.z))*smoothstep(uSombra.x-.01,uSombra.x+.05,vO.x); c*=1.-.55*smoothstep(.115,.045,abs(vO.x-.168))*smoothstep(uSombra.y+.01,uSombra.y-.05,vO.z); }',
    '  else if(parte<1.5) c=vec3(.86,.79,.58)*(.86+.2*fb(vO.xz*6.));',
    '  else if(parte>4.5){ c=vec3(.018,.016,.012); brilho=1.6; dureza=90.; }',
    '  else { c=pele(vU,0.); vec3 creme=vec3(.70,.64,.47)*(.9+.15*fb(vO.xz*14.)); float baixo=smoothstep(.05,-.45,normalize(vNo).y);',
    '    c=mix(c,creme,baixo*(parte<2.5?.8:.55));',
    '    if(parte<2.5){ vec3 o=vec3(1.285,.092,.128*sign(vO.z)); float d=length((vO-o)*vec3(1,1.15,.8)); c=mix(vec3(.70,.62,.42),c,smoothstep(.052,.072,d)); c=mix(vec3(.05),c,smoothstep(.046,.052,d));',
    '      float boca=-.028+(1.52-vO.x)*.02; c*=1.-.75*smoothstep(.009,.002,abs(vO.y-boca))*smoothstep(1.22,1.27,vO.x); c=mix(c,vec3(.50,.43,.27),smoothstep(1.42,1.47,vO.x)*.7); }',
    '    else c=mix(c,vec3(.80,.73,.52),smoothstep(.90,1.,vI.y)*.0); }',
    '  if(uFilhote>.5){ float cl=dot(c,vec3(.4)); c=mix(vec3(.070,.072,.082),vec3(.30,.29,.30),cl*1.4); if(parte>.5&&parte<1.5) c=vec3(.7); if(parte>2.5&&parte<4.5) c=mix(c,vec3(.75,.74,.70),smoothstep(.80,.95,abs(vU.y/17.)/.17)); if(parte<.5) c=mix(c,vec3(.55,.54,.5),smoothstep(.93,1.,length(vec2(vO.x,vO.z/(.78*(.9+.16*vO.x)))))); if(parte>1.5&&parte<2.5) c*=1.25; }',
    '  if(uFilhote>1.5){ cor=vec4(vec3(.10,.07,.045)*.34,.34)*uAlfa; return; }',
    '  if(dot(n,olho)<0.) n=-n;',
    '  vec3 L=normalize(vec3(-.18,.86,.52)); float dif=max(0.,dot(n,L)*.78+.22); float ceu=n.y*.5+.5; vec3 h=normalize(L+olho); float esp=pow(max(0.,dot(n,h)),dureza)*brilho;',
    '  float borda=pow(1.-max(0.,dot(n,olho)),3.);',
    '  if(uFilhote>.5){ c=c*(dif*1.1+.35)+esp*.5; cor=vec4(c,1)*uAlfa; return; }',
    '  float ca=luzes(vW.xz*vec2(1.5,1.5)+vec2(uT*.12,vW.y),uT*1.15)*max(0.,n.y*.9+.25);',
    '  vec3 r=c*(dif*vec3(1.12,1.15,1.02)+mix(uAgua*.55,vec3(.36,.60,.58),ceu)*.72); r+=c*ca*vec3(1.1,1.2,1.0)+ca*.05; r+=esp*vec3(.75,.95,.9)+borda*vec3(.10,.30,.31);',
    '  r=mix(r,uAgua,uNevoa); float al=uAlfa*(1.-uNevoa*.45); cor=vec4(r*al,al); }'
  ].join('\n'));

  var vao = gt.createVertexArray(); gt.bindVertexArray(vao);
  gt.bindBuffer(gt.ARRAY_BUFFER, gt.createBuffer()); gt.bufferData(gt.ARRAY_BUFFER, new Float32Array(V), gt.STATIC_DRAW);
  gt.bindBuffer(gt.ELEMENT_ARRAY_BUFFER, gt.createBuffer()); gt.bufferData(gt.ELEMENT_ARRAY_BUFFER, new Uint16Array(I), gt.STATIC_DRAW);
  [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 3, 32]].forEach(function (a) { gt.enableVertexAttribArray(a[0]); gt.vertexAttribPointer(a[0], a[1], gt.FLOAT, false, 44, a[2]); });
  pintarCasco().forEach(function (c, i) {
    gt.activeTexture(gt.TEXTURE0 + i); gt.bindTexture(gt.TEXTURE_2D, gt.createTexture());
    gt.texImage2D(gt.TEXTURE_2D, 0, gt.RGBA, gt.RGBA, gt.UNSIGNED_BYTE, c); gt.generateMipmap(gt.TEXTURE_2D);
    gt.texParameteri(gt.TEXTURE_2D, gt.TEXTURE_MIN_FILTER, gt.LINEAR_MIPMAP_LINEAR);
    gt.texParameteri(gt.TEXTURE_2D, gt.TEXTURE_WRAP_S, gt.CLAMP_TO_EDGE); gt.texParameteri(gt.TEXTURE_2D, gt.TEXTURE_WRAP_T, gt.CLAMP_TO_EDGE);
  });
  gt.enable(gt.DEPTH_TEST);

  /* ---------- tamanho e medidas da página ---------- */
  var proj, projNova = false, escT = 1, qual = 1, lentos = 0, L = 1, A = 1, ALT = 2 * 10 * Math.tan(17.5 * Math.PI / 180), largM = 1, escF = 1;
  var faixa = document.getElementById('orla'), mataEl = document.getElementById('producoes'), rastros = document.getElementById('rastros');
  var costa = 0, mataY = 0, faixaAlt = 1;
  function medir() {
    var r = raiz.clientWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2) * (qual < 1 ? .7 : 1);
    if (r !== L || h !== A) {
      L = r; A = h; largM = ALT * L / A;
      escF = Math.min(1, dpr) * (L * A > 1.6e6 ? .75 : 1) * qual;
      cFundo.width = Math.round(L * escF); cFundo.height = Math.round(A * escF);
      cTart.width = Math.round(L * dpr); cTart.height = Math.round(A * dpr);
      var f = 1 / Math.tan(17.5 * Math.PI / 180), n = 1, d = 40;
      proj = [f * A / L, 0, 0, 0, 0, f, 0, 0, 0, 0, (d + n) / (n - d), -1, 0, 0, 2 * d * n / (n - d), 0]; escT = dpr;
      projNova = true;
    }
    var y = scrollY, q = faixa.getBoundingClientRect();
    costa = q.top + y + q.height * .30; faixaAlt = q.height;
    mataY = mataEl.getBoundingClientRect().top + y - (L < 800 ? 10 : 55);
    if (rastros.width !== Math.round(L) || rastros.height !== Math.round(q.height)) { rastros.width = Math.round(L); rastros.height = Math.round(q.height); if (calmo && filhotes) rastrosParados(); }
  }

  /* ---------- tartarugas do mar: cada uma nada até um alvo, com curva limitada ---------- */
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function rotacao(f, cima) { // x = frente, y = costas do casco, z = lado
    var z = norm(cruz(f, cima)), y = cruz(z, f);
    return [f[0], f[1], f[2], y[0], y[1], y[2], z[0], z[1], z[2]];
  }
  function Nadadora(o) {
    this.longe = o.longe; this.tam = o.tam; this.pos = o.pos; this.dir = norm(o.dir); this.fase = o.fase; this.curva = 0; this.alvo = null; this.vel = o.vel;
  }
  var estreita = function () { return L < 800; };
  Nadadora.prototype.novoAlvo = function () {
    var k = (10 - this.longe) / 10 || 1, m = largM / 2;
    var fz = this.longe ? -this.longe : entre(-1.4, .5), prof = (10 - fz) / 10;
    var lado = this.pos[0] > 0 ? -1 : 1;
    if (!this.longe && !estreita() && scrollY < A * .5) { // na abertura, passa entre a foto e o texto, sem cobrir os contatos
      var rota = [[.22, -.58], [.75, -.25], [.45, -.95], [-.55, -1.0], [-.05, -.88]], q = rota[this.volta = ((this.volta === undefined ? -1 : this.volta) + 1) % rota.length];
      this.alvo = [q[0] * m, q[1] * ALT / 2, entre(-.6, .3)]; return k;
    }
    if (!this.longe && estreita() && scrollY < A * .5) { // no celular, fica na altura do botão, sem passar atrás do resumo
      var r = [[.62, -.78], [-.66, -.92], [.1, -1.06], [-.72, -.72], [.74, -.98]], z = r[this.volta = ((this.volta === undefined ? -1 : this.volta) + 1) % r.length];
      this.alvo = [z[0] * m, z[1] * ALT / 2, entre(-.8, -.2)]; return k;
    }
    this.alvo = estreita() ? [lado * entre(.1, .75) * m * prof, entre(-.8, this.longe ? .5 : -.05) * ALT / 2 * prof, fz]
      : [lado * entre(.15, .8) * m * prof, entre(-.8, this.longe ? .6 : -.1) * ALT / 2 * prof, fz];
    return k;
  };
  Nadadora.prototype.passo = function (dt, dRol) {
    var fora = ALT * (this.longe ? 1.7 : .95); this.pos[1] = lim(this.pos[1] + dRol / A * ALT * (this.longe ? .55 : .8), -fora, fora); // não se perde numa rolagem longa
    if (!this.alvo) this.novoAlvo();
    var d = [this.alvo[0] - this.pos[0], (this.alvo[1] - this.pos[1]) * .8, (this.alvo[2] - this.pos[2]) * .7], dist = Math.hypot(d[0], d[1], d[2]);
    if (dist < 1.1) { this.novoAlvo(); }
    var des = norm(d), k = 1 - Math.exp(-dt * (Math.abs(this.pos[1]) > ALT * .7 ? 1.6 : .62)), ant = this.dir;
    var ponto = ant[0] * des[0] + ant[1] * des[1] + ant[2] * des[2];
    if (ponto < -.6) des = norm([des[0], des[1], des[2] + 1.6]); // dá a volta em direção a quem olha
    this.dir = norm([ant[0] + (des[0] - ant[0]) * k, ant[1] + (des[1] - ant[1]) * k, ant[2] + (des[2] - ant[2]) * k]);
    var giro = cruz(ant, this.dir)[1] / Math.max(dt, .001);
    this.curva += (lim(giro * 1.3, -1, 1) - this.curva) * (1 - Math.exp(-dt * 2.5));
    this.fase += dt * (this.longe ? 1.5 : 1.75);
    var v = this.vel * (1 + .32 * Math.cos(this.fase + .4)) * (1 + suave(ALT * .55, ALT * 1.3, Math.abs(this.pos[1])) * 3);
    for (var i = 0; i < 3; i++) this.pos[i] += this.dir[i] * v * dt;
  };
  Nadadora.prototype.pose = function (esc) {
    var c = Math.cos(this.fase), arfa = .07 * c, f = norm([this.dir[0], this.dir[1] + arfa, this.dir[2]]);
    var cima = norm([-this.curva * f[2] * .5, .62, .78]);
    var R = rotacao(f, cima), y = this.pos[1] - Math.sin(this.fase) * .05 * this.tam;
    var pr = 1 - this.pos[2] * .12; return { R: R, p: [this.pos[0] - camX * .5 / pr, y + camY * .35 / pr, this.pos[2]], tam: this.tam * esc, amp: 1, curva: this.curva };
  };
  Nadadora.prototype.desenhar = function (alfa, esc) { var o = this.pose(esc); pintar(o.R, o.p, o.tam, this.fase, 1, o.curva, 0, 0, lim(this.longe / 11, .3, .88), alfa); };
  function pintar(R, p, tam, fase, amp, curva, andar, filhote, nevoa, alfa, casco) {
    var u = tart.u, k = casco || LISO; gt.uniform1f(u.uAlga, k.alga); gt.uniform2fv(u.uRealce, k.realce); gt.uniform2fv(u.uSombra, k.sombra);
    gt.uniformMatrix3fv(u.uRot, false, R); gt.uniform3f(u.uPos, p[0], p[1], p[2]); gt.uniform1f(u.uTam, tam);
    gt.uniform1f(u.uFase, fase); gt.uniform1f(u.uAmp, amp); gt.uniform1f(u.uCurva, curva); gt.uniform1f(u.uAndar, andar); gt.uniform1f(u.uFilhote, filhote);
    gt.uniform1f(u.uNevoa, nevoa); gt.uniform1f(u.uAlfa, alfa);
    gt.drawElements(gt.TRIANGLES, I.length, gt.UNSIGNED_SHORT, 0);
  }
  var LISO = { alga: 0, realce: [0, 0], sombra: [2, -2] };
  medir();
  var principal = new Nadadora({ longe: 0, tam: 1, vel: .62, fase: 1, pos: [largM * -.24, -ALT * .47, 0], dir: [.95, .2, .2] });
  var distantes = [
    new Nadadora({ longe: 8, tam: 1, vel: .5, fase: 3, pos: [-largM * .5, ALT * .1, -8], dir: [1, .1, 0] }),
    new Nadadora({ longe: 11, tam: 1, vel: .45, fase: 5, pos: [largM * .5, -ALT * .5, -11], dir: [-1, .2, 0] })
  ];

  /* ---------- biometria: a tartaruga para na mesa e volta a nadar quando a cena passa ---------- */
  function quat(m) {
    var t = m[0] + m[4] + m[8], s;
    if (t > 0) { s = .5 / Math.sqrt(t + 1); return [(m[5] - m[7]) * s, (m[6] - m[2]) * s, (m[1] - m[3]) * s, .25 / s]; }
    if (m[0] > m[4] && m[0] > m[8]) { s = 2 * Math.sqrt(1 + m[0] - m[4] - m[8]); return [.25 * s, (m[3] + m[1]) / s, (m[6] + m[2]) / s, (m[5] - m[7]) / s]; }
    if (m[4] > m[8]) { s = 2 * Math.sqrt(1 + m[4] - m[0] - m[8]); return [(m[3] + m[1]) / s, .25 * s, (m[7] + m[5]) / s, (m[6] - m[2]) / s]; }
    s = 2 * Math.sqrt(1 + m[8] - m[0] - m[4]); return [(m[6] + m[2]) / s, (m[7] + m[5]) / s, .25 * s, (m[1] - m[3]) / s];
  }
  function matriz(q) { var x = q[0], y = q[1], z = q[2], w = q[3]; return [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)]; }
  function girar(a, b, k) { // interpolação esférica
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, i = 1 - k, j = k; d = Math.abs(d);
    if (d < .9995) { var an = Math.acos(d), sn = Math.sin(an); i = Math.sin(i * an) / sn; j = Math.sin(j * an) / sn; }
    var q = a.map(function (v, n) { return v * i + b[n] * j * s; }), l = Math.hypot(q[0], q[1], q[2], q[3]); return q.map(function (v) { return v / l; });
  }
  var bio = window.Biometria ? window.Biometria(gt, programa, RUIDO, {
    calmo: calmo, proj: function () { return proj; }, medidas: function () { return { L: L, A: A, ALT: ALT, largM: largM }; }, sopro: function (x, y, n, l) { if (vida) vida.sopro(x, y, n, l); }
  }) : null, doca = { presa: false, t: 9, de: null };
  function poseMesa(b) { // cabeça para cima, dorso para quem olha
    var cg = Math.cos(b.giro), sg = Math.sin(b.giro), ct = Math.cos(b.tomba), st = Math.sin(b.tomba);
    function g(v) { var x = v[0] * cg + v[2] * sg, z = -v[0] * sg + v[2] * cg; return [x, v[1] * ct - z * st, v[1] * st + z * ct]; }
    var f = g([0, 1, 0]), R = f.concat(g([0, 0, 1]), g([1, 0, 0])), d = .19 * b.tam;
    return { R: R, p: [b.centro[0] - f[0] * d, b.centro[1] - f[1] * d, -f[2] * d], tam: b.tam, amp: .34, curva: 0 };
  }
  function posePrincipal(dt, dRol, esc) {
    var b = bio && bio.estado(dt, tempo, camX, camY);
    if (calmo) { if (b && b.visivel) return poseMesa(b); var sob = estreita() && document.querySelector('.contatos'); principal.pos[1] = sob ? (1 - (sob.getBoundingClientRect().bottom + 112) / A * 2) * ALT / 2 : -ALT * .36 + scrollY / A * ALT; principal.pos[0] = sob ? 0 : largM * .06; return principal.pose(esc); }
    if (!b) { principal.passo(dt, dRol); return principal.pose(esc); }
    var solta, m;
    if (b.presa) { m = poseMesa(b); principal.fase += dt * 1.05; }
    else { principal.passo(dt, dRol); solta = principal.pose(esc); }
    if (b.presa !== doca.presa) { doca.presa = b.presa; doca.t = 0; var u = doca.ult; if (u) doca.de = b.presa ? { q: quat(u.R), d: [u.p[0] - m.p[0], u.p[1] - m.p[1], u.p[2] - m.p[2]], tam: u.tam, amp: u.amp } : { q: quat(u.R), tam: u.tam, amp: u.amp }; else doca.t = 9; if (!b.presa && u) { principal.pos = u.p.slice(); principal.dir = u.p[1] > ALT * .4 ? norm([u.p[0] > 0 ? -.5 : .5, -1, .25]) : norm([u.R[0], u.R[1], u.R[2]]); principal.curva = 0; principal.novoAlvo(); solta = principal.pose(esc); } }
    doca.t += dt; var o = m || solta, k = suave(0, b.presa ? 1.5 : 1.9, doca.t); bio.encaixe(b.presa ? suave(1.05, 1.9, doca.t) : 0);
    if (!b.presa && doca.de && doca.ult && doca.ult.p[1] > ALT * .45 && doca.t < .1) doca.de = null; // saiu por cima, fora da tela: já volta de cabeça para baixo
    if (k < 1 && doca.de) { // de onde estava até o novo lugar, sem salto
      var e = doca.de; o = { R: matriz(girar(e.q, quat(o.R), k)), p: b.presa ? [0, 1, 2].map(function (i) { return o.p[i] + e.d[i] * (1 - k); }) : o.p, tam: e.tam + (o.tam - e.tam) * k, amp: e.amp + (o.amp - e.amp) * k, curva: o.curva * k };
    }
    if (b.presa) { principal.pos = o.p.slice(); principal.dir = [o.R[0], o.R[1], o.R[2]]; }
    doca.ult = o; return o;
  }

  /* ---------- bichos, ondulações e reação ao ponteiro ---------- */
  var ondas = [], onda4 = new Float32Array(32), camX = 0, camY = 0, alvoX = 0, alvoY = 0, merg = 0, mergIni = 0, expira = 4;
  var fotoJab = document.querySelector('.jabuti [data-foto] img');
  var vida = !calmo && window.Vida ? window.Vida(gt, programa, {
    proj: function () { return proj; }, escala: function () { return escT; },
    medidas: function () { return { L: L, A: A, ALT: ALT, largM: largM, y: scrollY }; },
    zonas: function () { return { costa: costa, ini: costa + faixaAlt * .22, fim: mataY - 130, mata: mataY + (L < 800 ? 10 : 55), pag: raiz.scrollHeight }; },
    rosto: function () { var q = fotoJab && fotoJab.getBoundingClientRect(); return q && q.width ? [q.left + q.width * .47, q.top + scrollY + q.height * .30, q.width * .17 + (L < 800 ? 26 : 44)] : null; } // centro e raio, em px da página
  }) : null;
  var jab = null, querJab = !!window.Jabuti;
  function montarJabuti() { if (!querJab) return; querJab = false; jab = window.Jabuti(gt, programa, RUIDO, { calmo: calmo, rotacao: rotacao, proj: function () { return proj; }, medidas: function () { return { L: L, A: A, ALT: ALT, largM: largM }; } }); }
  if (!calmo) setTimeout(function () { (window.requestIdleCallback || setTimeout)(montarJabuti); }, 3200);
  var manejo = document.getElementById('manejo');
  function alimentar(x, y, n, larg) { if (!vida) return; vida.alimentar(x, y, n, larg); if (!doca.presa) principal.alvo = [(x / L * 2 - 1) * largM / 2, (1 - y / A * 2) * ALT / 2 - .5, -.3]; }
  window.Cena = { alimentar: alimentar };
  function ondular(x, y, forca) { ondas.unshift({ x: x, y: y + scrollY, t: 0, f: forca }); if (ondas.length > 8) ondas.pop(); }
  if (vida) {
    var ux = -999, uy = -999, ox = -999, oy = -999;
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      vida.ponteiro(e.clientX, e.clientY); alvoX = e.clientX / L - .5; alvoY = e.clientY / A - .5;
      if (Math.hypot(e.clientX - ox, e.clientY - oy) > 85) { ox = e.clientX; oy = e.clientY; ondular(ox, oy, .55); }
      if (Math.hypot(e.clientX - ux, e.clientY - uy) < 160) return;
      ux = e.clientX; uy = e.clientY; // a tartaruga vai na direção do ponteiro
      principal.alvo = [(ux / L * 2 - 1) * largM / 2, (1 - uy / A * 2) * ALT / 2, -.2];
    }, { passive: true });
    addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('dialog')) return;
      vida.ponteiro(e.clientX, e.clientY); ondular(e.clientX, e.clientY, 1.3);
      if (e.clientY + scrollY > costa - 60) return; var agua = manejo && manejo.contains(e.target) && !e.target.closest('[data-foto]');
      if (agua) alimentar(e.clientX, e.clientY, 9); vida.sopro(e.clientX, e.clientY, agua ? 4 : 16, 14); dispatchEvent(new Event('bolhas'));
    }, { passive: true });
    if (scrollY < 10 && !location.hash) { merg = 1; raiz.classList.add('mergulha'); vida.mergulho(); }
  }

  /* ---------- filhotes: saem do ninho e correm para a água ---------- */
  var cr = rastros.getContext('2d'), filhotes = [];
  function nascer(i, cedo) { // x em fração da largura, y em fração da faixa (1 = embaixo)
    var n = estreita() ? [.55, .92] : [.60, .93];
    return { x: n[0] + entre(-.02, .02), y: n[1] - (cedo ? i * .085 : 0), rumo: entre(-.45, .45), balanco: entre(0, 6), fase: entre(0, 6), espera: cedo ? 0 : entre(.3, 3), vel: entre(.85, 1.2), passo: 0, lado: 1 };
  }
  for (var i = 0; i < 6; i++) filhotes.push(nascer(i, true));
  if (calmo) rastrosParados();
  function pegada(x, y, ang, lado, esc) {
    cr.save(); cr.translate(x, y); cr.rotate(ang); cr.fillStyle = 'rgba(70,54,38,.34)';
    cr.beginPath(); cr.ellipse(-2 * esc, lado * 11 * esc, 6.5 * esc, 2 * esc, lado * -.7, 0, 7); cr.fill();
    cr.fillStyle = 'rgba(255,248,232,.20)'; cr.beginPath(); cr.ellipse(-4 * esc, lado * 12.5 * esc, 6 * esc, 1.3 * esc, lado * -.7, 0, 7); cr.fill(); cr.restore();
  }
  function tamFilhote() { return estreita() ? 21 : 27; } // meio casco, em px
  function rastrosParados() {
    filhotes.forEach(function (f, i) {
      var x0 = (estreita() ? .55 : .6) * L, y0 = .95 * faixaAlt, x1 = f.x * L + (i - 2.5) * L * .05, y1 = f.y * faixaAlt, d = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
      for (var s = 0, l = 1; s < d; s += 13, l = -l) pegada(x0 + Math.cos(a) * s, y0 + Math.sin(a) * s, a, l, 1);
    });
  }
  var apaga = 0;
  function andarFilhotes(dt, t, topo) {
    apaga += dt;
    if (apaga > .8) { apaga = 0; cr.globalCompositeOperation = 'destination-out'; cr.fillStyle = 'rgba(0,0,0,.035)'; cr.fillRect(0, 0, L, faixaAlt); cr.globalCompositeOperation = 'source-over'; }
    var esc = tamFilhote() / 27, agua = .30 + (Math.sin(t * .52) * .5 + .5) * 70 / faixaAlt;
    filhotes.forEach(function (f, i) {
      if (f.espera > 0) { f.espera -= dt; return; }
      f.fase += dt * 7.5 * f.vel; f.balanco += dt * .8;
      var ang = -Math.PI / 2 + f.rumo * .7 + Math.sin(f.balanco) * .22, v = 30 * f.vel * esc * (.65 + .5 * Math.abs(Math.sin(f.fase)));
      var ax = Math.cos(ang) * v * dt, ay = Math.sin(ang) * v * dt; f.x += ax / L; f.y += ay / faixaAlt; f.ang = ang; f.passo += v * dt;
      if (f.passo > 12 * esc && f.y > agua) { f.passo = 0; f.lado = -f.lado; pegada(f.x * L, f.y * faixaAlt, ang, f.lado, esc); }
      if (f.y < agua - .16 || f.x < 0 || f.x > 1) filhotes[i] = nascer(i);
    });
    desenharFilhotes(topo, agua);
  }
  function desenharFilhotes(topo, agua) {
    var s = tamFilhote() / A * ALT;
    filhotes.forEach(function (f, i) {
      if (f.espera > 0) return;
      var x = f.x * L + (calmo ? (i - 2.5) * L * .05 : 0), y = topo + f.y * faixaAlt; if (y < -60 || y > A + 60) return;
      var a = f.ang === undefined ? -Math.PI / 2 : f.ang, alfa = suave(agua - .15, agua - .02, f.y) * suave(.99, .93, f.y - .02);
      a += Math.sin(f.fase) * .10;
      var R = rotacao([Math.cos(a), -Math.sin(a), 0], [0, .16, 1]), wx = (x / L * 2 - 1) * largM / 2, wy = (1 - y / A * 2) * ALT / 2, sb = 5 / A * ALT;
      pintar(R, [wx + sb, wy - sb * 1.5, -.5], s * 1.03, f.fase, 1, 0, 1, 2, 0, alfa); // sombra
      pintar(R, [wx, wy, 0], s, f.fase, 1, 0, 1, 1, 0, alfa);
    });
  }

  /* ---------- laço ---------- */
  function corAgua(y) { // aproxima a cor do fundo no ponto, para a névoa
    var k = suave(A * .2, A * 1.9, y); return [.055 + (.03 - .055) * k, .36 + (.205 - .36) * k, .43 + (.29 - .43) * k];
  }
  var ult = 0, rolAnt = scrollY, tempo = 4, quadro = 0;
  function desenhar(dt) {
    var y = scrollY, topo = faixa.getBoundingClientRect().top, costaTela = costa - y, linha = 0;
    if (merg > 0) { mergIni = mergIni || performance.now(); merg = y > A * .35 ? 0 : Math.max(0, 1 - (performance.now() - mergIni) / 2100); linha = A * 1.05 * merg * merg * (3 - 2 * merg); cTart.style.transform = merg ? 'translateY(' + linha.toFixed(1) + 'px)' : ''; }
    onda4.fill(0); ondas.forEach(function (o, i) { o.t += dt; onda4.set([o.x, o.y, o.t, o.t < 2.4 ? o.f : 0], i * 4); });
    camX += (alvoX - camX) * Math.min(1, dt * 2); camY += (alvoY - camY) * Math.min(1, dt * 2);
    if (calmo || merg || quadro++ % 2 === 0) {
      gf.viewport(0, 0, cFundo.width, cFundo.height); gf.useProgram(fundo.p); var u = fundo.u;
      gf.uniform2f(u.uTela, L, A); gf.uniform1f(u.uEsc, escF); gf.uniform1f(u.uT, tempo); gf.uniform1f(u.uRolagem, y);
      gf.uniform1f(u.uCosta, costaTela); gf.uniform1f(u.uMata, mataY - y); gf.uniform1f(u.uMerg, linha); gf.uniform4fv(u['uOnda[0]'], onda4);
      gf.drawArrays(gf.TRIANGLES, 0, 3);
    }
    gt.viewport(0, 0, cTart.width, cTart.height); gt.clearColor(0, 0, 0, 0); gt.clear(gt.COLOR_BUFFER_BIT | gt.DEPTH_BUFFER_BIT);
    gt.useProgram(tart.p); gt.bindVertexArray(vao);
    if (projNova) { projNova = false; gt.uniformMatrix4fv(tart.u.uProj, false, proj); gt.uniform1i(tart.u.uCor, 0); gt.uniform1i(tart.u.uAlt, 1); }
    gt.uniform1f(tart.u.uT, tempo); gt.uniform3fv(tart.u.uAgua, corAgua(y + A * .6));
    var alfa = suave(.62, 1.15, costaTela / A), esc = estreita() ? .50 : lim(L / 1440, .72, 1.15) * .92;
    if (alfa > 0) {
      var dRol = y - rolAnt;
      if (!calmo) {
        distantes.forEach(function (d) { d.passo(dt, dRol); d.desenhar(alfa, esc); }); gt.clear(gt.DEPTH_BUFFER_BIT);
        if (vida) { vida.fundo(dt, tempo, dRol, alfa, corAgua(y + A * .6), principal.pos); gt.useProgram(tart.p); gt.bindVertexArray(vao); gt.clear(gt.DEPTH_BUFFER_BIT); }
        expira -= dt; if (vida && expira < 0) { // a tartaruga solta o ar
          expira = 5 + Math.random() * 5; var p = principal.pos, d = principal.dir, k = 10 / (10 - p[2]), cab = 1.5 * esc;
          vida.sopro(((p[0] + d[0] * cab) * k / largM + .5) * L, (.5 - (p[1] + d[1] * cab) * k / ALT) * A, 9, 5);
        }
      }
      var o = posePrincipal(dt, dRol, esc), ag = corAgua(y + A * .6);
      pintar(o.R, o.p, o.tam, principal.fase, o.amp, o.curva, 0, 0, .06, alfa, bio && bio.casco());
      if (bio) { bio.desenhar(o.R, o.p, o.tam, ag, alfa, tempo); gt.useProgram(tart.p); gt.bindVertexArray(vao); }
    }
    if (vida && alfa <= 0) vida.fundo(dt, tempo, 0, 0);
    rolAnt = y;
    if (topo < A && topo + faixaAlt > 0) { gt.clear(gt.DEPTH_BUFFER_BIT); if (calmo) desenharFilhotes(topo, .3); else andarFilhotes(dt, tempo, topo); }
    if (querJab && mataY < y + A * (calmo ? 1 : 2.2)) montarJabuti();
    if (jab && mataY < y + A) { gt.clear(gt.DEPTH_BUFFER_BIT); jab.desenhar(dt, tempo); }
    if (vida) vida.frente(dt, alfa);
  }
  function desenharSeguro(dt) { if (parado) return; try { desenhar(dt); } catch (e) { desligar(e); } }
  function laco(agora) {
    var bruto = agora - ult, dt = Math.min(bruto / 1000, .05); ult = agora; tempo += dt;
    if (qual === 1 && bruto < 200) { lentos = Math.max(0, lentos + (bruto > 30 ? 1 : -1)); if (lentos > 50) { qual = .55; L = 0; medir(); } } // aparelho lento: desenha com menos pontos
    desenharSeguro(dt); if (!parado) requestAnimationFrame(laco);
  }
  raiz.classList.add('com-gl');
  addEventListener('resize', function () { medir(); if (calmo) desenharSeguro(0); });
  addEventListener('load', function () { medir(); if (calmo) desenharSeguro(0); });
  if (window.ResizeObserver) new ResizeObserver(function () { medir(); if (calmo) desenharSeguro(0); }).observe(document.body);
  if (calmo) { desenharSeguro(0); addEventListener('scroll', function () { requestAnimationFrame(function () { desenharSeguro(0); }); }, { passive: true }); }
  else requestAnimationFrame(function (t) { ult = t; laco(t); });
}
})();
