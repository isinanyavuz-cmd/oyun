/* Voksel motoru: palet, voksel ızgarası, yüzey üretici ve ortak gölgelendirici.
   Renkler videodaki pikselerden ölçüldü. Her renk iki tondur: [ışık alan, gölgede kalan]. */
(function () {
  'use strict';
  const T = window.THREE;
  T.ColorManagement.enabled = false;
  const K = (window.K = {});

  const PAL = {
    kar:     ['#ffffff', '#c3d9ee'],
    kar2:    ['#f3f8fd', '#bcd4ea'],
    buz:     ['#e3eefa', '#b3cde6'],
    buz2:    ['#cfe0f1', '#9dbcd9'],
    buz3:    ['#b4cce3', '#86a7c7'],
    komur:   ['#5e5e57', '#3a3a36'],
    komur2:  ['#77776f', '#54544e'],
    gri:     ['#b9b9b1', '#8f8f87'],
    acik:    ['#efefec', '#cfd6dc'],
    mercan:  ['#d97661', '#b05746'],
    mercan2: ['#bd6350', '#914639'],
    havuc:   ['#dd8a78', '#c06d5c'],
    ten:     ['#fde4d5', '#edc6b2'],
    isik:    ['#ffe3cf', '#ffd2b5', 1],
    kor:     ['#e8836c', '#d97661', 1],
    goz:     ['#2a2320', '#1d1816', 1],
    buzisi:  ['#8fd0ff', '#6fb8f2', 1],
    kahve:   ['#c39a80', '#94705c'],
    lacivert:['#52658f', '#36456a'],
    altin:   ['#ffd9a0', '#f2b877', 1],
    // sonraki bölümlerin renkleri: yıl dönerken görünen açık su, çimen, saman ve yapraklar
    su:      ['#a9cbe4', '#86adcd'],
    su2:     ['#c2dbee', '#9dc0dc'],
    cimen:   ['#dfe8d6', '#b9c8b4'],
    yosun:   ['#a9b99c', '#7f9379'],
    saman:   ['#f6e6c8', '#d9c09a'],
    yaprak:  ['#e79a7f', '#c17660'],
    kehribar:['#f2c48c', '#cf9a66'],
    pembe:   ['#f6d5cf', '#d9aaa6'],
    // yolculuk bölümleri: kum, çayır, kristal ve gece renkleri
    kum:     ['#fbeccb', '#e2c596'],
    cayir:   ['#d3e6bd', '#a9c493'],
    yesil:   ['#9ccb88', '#6f9f62'],
    turuncu: ['#f5a964', '#d58443', 1],
    mor:     ['#b79ce0', '#8d72bd', 1],
    camgobegi: ['#9fe0d8', '#6fbab2', 1],
    gece:    ['#46537f', '#2f3a62']
  };
  const NAMES = Object.keys(PAL);
  const IDX = {}; NAMES.forEach((n, i) => (IDX[n] = i + 1));
  const RGB = NAMES.map(n => PAL[n].slice(0, 2).map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16))));
  const GLOW = NAMES.map(n => (PAL[n][2] ? 255 : 0));
  K.PAL = PAL;

  /* ---- Voksel ızgarası ---- */
  const key = (x, y, z) => (x + 512) | ((y + 512) << 10) | ((z + 512) << 20);
  class Vox {
    constructor() { this.m = new Map(); }
    set(x, y, z, c) { const k = key(x, y, z); if (c) this.m.set(k, IDX[c]); else this.m.delete(k); return this; }
    has(x, y, z) { return this.m.has(key(x, y, z)); }
    box(x, y, z, w, h, d, c) {
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) this.set(x + i, y + j, z + k, c);
      return this;
    }
    ball(cx, cy, cz, r, c, f) {
      const [a, b, e] = Array.isArray(r) ? r : [r, r, r];
      for (let x = Math.floor(cx - a); x <= cx + a; x++) for (let y = Math.floor(cy - b); y <= cy + b; y++) for (let z = Math.floor(cz - e); z <= cz + e; z++) {
        const u = (x + .5 - cx) / a, v = (y + .5 - cy) / b, w = (z + .5 - cz) / e;
        if (u * u + v * v + w * w <= 1 && (!f || f(x, y, z))) this.set(x, y, z, c);
      }
      return this;
    }
    cyl(cx, y, cz, r, h, c) {
      for (let x = Math.floor(cx - r); x <= cx + r; x++) for (let z = Math.floor(cz - r); z <= cz + r; z++) {
        const u = x + .5 - cx, w = z + .5 - cz;
        if (u * u + w * w <= r * r) for (let j = 0; j < h; j++) this.set(x, y + j, z, c);
      }
      return this;
    }
    /* Üst yüzeylere kar serp: üstü açık vokselleri c rengine boya */
    snowTop(c, f) {
      for (const [k] of this.m) {
        const x = (k & 1023) - 512, y = ((k >> 10) & 1023) - 512, z = ((k >>> 20) & 1023) - 512;
        if (!this.has(x, y + 1, z) && (!f || f(x, y, z))) this.m.set(k, IDX[c]);
      }
      return this;
    }
  }
  K.Vox = Vox;

  /* ---- Yüzey üretici: yalnız görünen yüzler, köşe kapanması (AO) ve satır birleştirme ---- */
  const DIRS = [
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]]
  ];
  const AO = [125, 172, 214, 255];

  K.geo = function (vox, size, o) {
    o = o || {};
    const org = o.origin || [0, 0, 0], gnd = o.ground;
    const solid = (x, y, z) => (gnd !== undefined && y < gnd) || vox.m.has(key(x, y, z));
    const pos = [], nor = [], lit = [], shd = [], ind = [];
    let n = 0;
    for (let d = 0; d < 6; d++) {
      const [N, U, V] = DIRS[d];
      if (d === 3 && !o.bottom && gnd !== undefined) { /* alt yüz yine de saçak altlarında gerekli */ }
      const done = new Set();
      for (const [k, c] of vox.m) {
        const x = (k & 1023) - 512, y = ((k >> 10) & 1023) - 512, z = ((k >>> 20) & 1023) - 512;
        const nx = x + N[0], ny = y + N[1], nz = z + N[2];
        if (solid(nx, ny, nz) || done.has(k)) continue;
        const ao = (px, py, pz) => {
          const f = (a, b) => (solid(px + N[0] + a * U[0] + b * V[0], py + N[1] + a * U[1] + b * V[1], pz + N[2] + a * U[2] + b * V[2]) ? 1 : 0);
          const s = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          return s.map(([a, b]) => { const p = f(a, 0), q = f(0, b); return p && q ? 0 : 3 - (p + q + f(a, b)); });
        };
        const A = ao(x, y, z);
        const flat = A[0] === A[1] && A[1] === A[2] && A[2] === A[3];
        let len = 1;
        if (flat) {
          // hem geriye hem ileriye değil, yalnız ileriye birleştir; başlangıç en gerideki yüz olsun
          let bx = x, by = y, bz = z;
          const same = (qx, qy, qz) => {
            const kk = key(qx, qy, qz);
            if (vox.m.get(kk) !== c || done.has(kk) || solid(qx + N[0], qy + N[1], qz + N[2])) return false;
            const B = ao(qx, qy, qz);
            return B[0] === A[0] && B[1] === A[0] && B[2] === A[0] && B[3] === A[0];
          };
          while (same(bx - U[0], by - U[1], bz - U[2])) { bx -= U[0]; by -= U[1]; bz -= U[2]; }
          let ex = bx, ey = by, ez = bz; done.add(key(bx, by, bz));
          while (same(ex + U[0], ey + U[1], ez + U[2])) { ex += U[0]; ey += U[1]; ez += U[2]; done.add(key(ex, ey, ez)); len++; }
          quad(bx, by, bz, len, A, c, N, U, V);
        } else { done.add(k); quad(x, y, z, 1, A, c, N, U, V); }
      }
    }
    function quad(x, y, z, len, A, c, N, U, V) {
      const cx = x + .5 + N[0] * .5, cy = y + .5 + N[1] * .5, cz = z + .5 + N[2] * .5;
      const P = [[-.5, -.5], [len - .5, -.5], [len - .5, .5], [-.5, .5]];
      const [L, S] = RGB[c - 1], g = GLOW[c - 1];
      for (let i = 0; i < 4; i++) {
        const [a, b] = P[i];
        pos.push((cx + a * U[0] + b * V[0] - org[0]) * size, (cy + a * U[1] + b * V[1] - org[1]) * size, (cz + a * U[2] + b * V[2] - org[2]) * size);
        nor.push(N[0], N[1], N[2]);
        lit.push(L[0], L[1], L[2], AO[A[i]]);
        shd.push(S[0], S[1], S[2], g);
      }
      if (A[0] + A[2] >= A[1] + A[3]) ind.push(n, n + 1, n + 2, n, n + 2, n + 3);
      else ind.push(n + 1, n + 2, n + 3, n + 1, n + 3, n);
      n += 4;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('aLit', new T.Uint8BufferAttribute(lit, 4, true));
    g.setAttribute('aShd', new T.Uint8BufferAttribute(shd, 4, true));
    g.setIndex(ind);
    return g;
  };

  /* Hazır bir geometriye tek palet rengi ver (zemin, ışın vb. için) */
  K.paint = function (g, name) {
    const n = g.attributes.position.count, [L, S] = RGB[IDX[name] - 1], gl = GLOW[IDX[name] - 1];
    const a = new Uint8Array(n * 4), b = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { a.set([L[0], L[1], L[2], 255], i * 4); b.set([S[0], S[1], S[2], gl], i * 4); }
    g.setAttribute('aLit', new T.BufferAttribute(a, 4, true));
    g.setAttribute('aShd', new T.BufferAttribute(b, 4, true));
    return g;
  };

  /* ---- Ortak gölgelendirici ---- */
  const MAXL = 14;
  const U = (K.U = {
    uL: { value: new T.Vector3(.46, .78, .43).normalize() },
    uFogR: { value: new T.Vector2(30, 58) },
    uLamp: { value: Array.from({ length: MAXL }, () => new T.Vector4(0, -99, 0, 0)) },
    uDark: { value: 0 },
    uPl: { value: new T.Vector3() },
    uPlS: { value: new T.Vector4(0, 0, 1, 0) },
    uCell: { value: 4 },
    uTime: { value: 0 },
    uWarm: { value: 1 },
    uGok: { value: new T.Color(1, 1, 1) }, // gökyüzü ve uzaklık rengi: gündüz beyaz, gece lacivert
    uGece: { value: 0 },
    uMevsim: { value: new T.Vector4(1, 1, 1, 0) } // zeminin mevsim rengi ve karın ne kadar çekildiği
  });
  K.MAXL = MAXL;

  const VERT = `
  attribute vec4 aLit; attribute vec4 aShd;
  varying vec4 vLit; varying vec4 vShd; varying vec3 vN; varying vec3 vW;
  #ifdef DECAL
    attribute float aBorn; uniform float uTime; uniform float uLife; varying float vAge;
  #endif
  #include <common>
  #include <shadowmap_pars_vertex>
  void main(){
    vLit=aLit; vShd=aShd;
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    vN=inverseTransformDirection(transformedNormal,viewMatrix);
    #include <begin_vertex>
    #ifdef DECAL
      vAge=clamp((uTime-aBorn)/uLife,0.,1.);
    #endif
    #include <project_vertex>
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      wp=instanceMatrix*wp;
    #endif
    wp=modelMatrix*wp; vW=wp.xyz;
    #include <worldpos_vertex>
    #include <shadowmap_vertex>
  }`;
  const FRAG = `
  uniform vec3 uL; uniform vec2 uFogR; uniform vec4 uLamp[${MAXL}]; uniform float uDark; uniform float uWarm; uniform vec3 uGok; uniform float uGece; uniform float uTime; uniform vec4 uMevsim;
  uniform float uFade; uniform vec4 uPlS; uniform vec3 uPl; uniform float uCell; uniform float uGlow;
  varying vec4 vLit; varying vec4 vShd; varying vec3 vN; varying vec3 vW;
  #ifdef DECAL
    varying float vAge;
  #endif
  #include <common>
  #include <packing>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  #include <shadowmask_pars_fragment>
  float b2(vec2 a){ a=floor(a); return fract(a.x/2.+a.y*a.y*.75); }
  float bayer(vec2 p){ p=mod(floor(p),4.); return b2(.5*p)*.25+b2(p)+.03; }
  void main(){
    #ifdef CUT
      // Oyuncuyu örten duvar ve ağaçlar piksel piksel açılır
      if(uPlS.w>.5){
        float dc=distance(vW,cameraPosition), dp=distance(uPl,cameraPosition);
        if(dc<dp-1.1 && vW.y>uPl.y+.35){
          float r=length((floor(gl_FragCoord.xy/uCell)+.5)*uCell-uPlS.xy)/uPlS.z;
          if(r<1. && bayer(gl_FragCoord.xy/uCell)>r*r*1.15-.05) discard;
        }
      }
    #endif
    vec3 N=normalize(vN);
    float d=dot(N,uL);
    #ifdef GROUND
      float k=smoothstep(.30,.775,d);
    #else
      float k=smoothstep(-.14,.52,d);
    #endif
    k*=mix(.42,1.,getShadowMask());
    k*=vLit.a;
    vec3 c=mix(vShd.rgb,vLit.rgb,k);
    #ifdef GROUND
      if(uMevsim.w>0.){ // kar benek benek çekilir
        float m=sin(vW.x*.37+sin(vW.z*.23)*1.9)*sin(vW.z*.31+sin(vW.x*.19)*1.7)*.5+.5;
        if(m*.7+bayer(gl_FragCoord.xy/uCell)*.3<uMevsim.w) c*=uMevsim.rgb;
      }
    #endif
    float g=0.;
    for(int i=0;i<${MAXL};i++){
      if(uLamp[i].w>0.){ float q=clamp(1.-distance(vW,uLamp[i].xyz)/uLamp[i].w,0.,1.); g+=q*(1.3-.3*q); }
    }
    g=mix(min(floor(g*7.+.35)/7.,1.),min(g,1.)*min(g,1.),uGece)*uWarm; // gece ışık halkaları yumuşar
    vec3 dk=mix(c,c*vec3(.70,.79,.90),uDark);
    if(uGece>0.){ // gece: her şey laciverte iner, kuzey ışıkları karın üstünde gezinir
      dk*=mix(vec3(1.),vec3(.27,.35,.56),uGece);
      float a=sin(vW.x*.09+sin(vW.z*.05+uTime*.21)*2.2+uTime*.17), b=sin(vW.x*.055-vW.z*.04-uTime*.13+1.7);
      dk+=uGece*k*(max(a,0.)*max(a,0.)*vec3(.05,.27,.20)+max(b,0.)*max(b,0.)*vec3(.20,.07,.20));
    }
    // sıcak ışıkta beyaz ve buz tonları şeftaliye döner, gölgesi de sıcak kalır; renkli yüzey yalnız ısınır
    vec3 beyaz=mix(vec3(.945,.825,.755),vec3(1.,.925,.865),k)*mix(1.,vLit.r,.6);
    vec3 wc=mix(mix(c,vLit.rgb,.25)*vec3(1.,.93,.87),beyaz,smoothstep(.68,.88,min(vLit.r,vLit.b)));
    c=mix(dk,wc,g);
    c=mix(c,vLit.rgb,vShd.a);
    c=mix(c,vec3(1.,.93,.86),uGlow);
    #ifdef DECAL
      float al=(1.-vAge); if(bayer(gl_FragCoord.xy/uCell)>al*1.4) discard;
      c=mix(mix(vec3(1.),vec3(.27,.35,.56),uGece),c,.35+.65*al);
    #endif
    float f=smoothstep(uFogR.x,uFogR.y,distance(vW,cameraPosition));
    c=mix(c,uGok,f);
    if(uFade>0. && bayer(gl_FragCoord.xy/uCell)<uFade) discard;
    gl_FragColor=vec4(c,1.);
  }`;

  K.mat = function (o) {
    o = o || {};
    const defines = {};
    if (o.cut) defines.CUT = 1;
    if (o.ground) defines.GROUND = 1;
    if (o.decal) defines.DECAL = 1;
    const m = new T.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG, defines, lights: true,
      uniforms: T.UniformsUtils.merge([T.UniformsLib.lights, { uFade: { value: 0 }, uGlow: { value: 0 }, uLife: { value: o.life || 40 } }])
    });
    for (const k in U) m.uniforms[k] = U[k];   // ortak uniform'lar başvuru ile paylaşılır
    if (o.offset) { m.polygonOffset = true; m.polygonOffsetFactor = -o.offset; m.polygonOffsetUnits = -o.offset; }
    return m;
  };
  K.M = { std: K.mat(), cut: K.mat({ cut: 1 }), ground: K.mat({ ground: 1 }) };

  K.mesh = function (vox, size, o) {
    o = o || {};
    const m = new T.Mesh(K.geo(vox, size, o), o.mat || K.M.std);
    m.castShadow = o.cast !== false; m.receiveShadow = o.recv !== false;
    return m;
  };

  /* ---- Kar: videodaki gibi 8,5 px'lik ızgaraya oturan, iki boy kare nokta.
     Taneler dünyada 3B düşer; ekranda ızgaraya yuvarlanır. ---- */
  K.CELL = 8.5;
  K.makeSnow = function (n) {
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), s = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      p.set([Math.random(), Math.random(), Math.random()], i * 3);
      s.set([Math.random(), i % 10 < 3 ? 1 : 0], i * 2);
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('aS', new T.BufferAttribute(s, 2));
    const m = new T.ShaderMaterial({
      transparent: false, depthWrite: false,
      uniforms: {
        uT: { value: 0 }, uC: { value: new T.Vector3() }, uB: { value: new T.Vector3(34, 17, 34) },
        uWind: { value: new T.Vector2() }, uRes: { value: new T.Vector2(1, 1) }, uDpr: { value: 1 }, uFall: { value: 0 },
        uIn0: { value: new T.Vector3(0, 0, 0) }, uIn1: { value: new T.Vector3(0, 0, 0) }, uCol: { value: new T.Vector3(.60, .60, .565) }, uRise: { value: 0 }
      },
      vertexShader: `
      attribute vec2 aS; uniform float uT,uDpr,uFall,uRise; uniform vec3 uC,uB,uIn0,uIn1; uniform vec2 uWind,uRes; varying float vA;
      void main(){
        float big=aS.y;
        float sp=mix(.62,1.18,big)*(.85+.3*aS.x);
        vec3 q=position*uB;
        q.y-=uFall*sp; q.x+=uWind.x*(.7+.6*aS.x); q.z+=uWind.y*(.7+.6*aS.x);
        // videodaki gibi arada bir bir hücre sağa-sola kayma
        float st=floor(uT*(.6+aS.x)+aS.x*40.); q.x+=(fract(sin(st*12.98+aS.x*78.2)*43758.5)-.5)*.34;
        vec3 lo=uC-vec3(uB.x*.5,0.,uB.z*.5);
        q=mod(q-lo,uB)+lo;
        vA=1.;
        if(q.x>uIn0.x&&q.x<uIn1.x&&q.y>uIn0.y-3.&&q.y<uIn1.y&&q.z>uIn0.z&&q.z<uIn1.z) vA=0.;
        vec4 c=projectionMatrix*viewMatrix*vec4(q,1.);
        float cell=${K.CELL.toFixed(1)}*uDpr;
        vec2 px=(c.xy/c.w*.5+.5)*uRes;
        px=(floor(px/cell)+.5)*cell;
        c.xy=(px/uRes*2.-1.)*c.w;
        gl_Position=c;
        gl_PointSize=(big>.5?3.:2.)*uDpr;
      }`,
      fragmentShader: `uniform vec3 uCol; varying float vA; void main(){ if(vA<.5) discard; gl_FragColor=vec4(uCol,1.); }`
    });
    const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; o.userData.n = n;
    return o;
  };
})();
