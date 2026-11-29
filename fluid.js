/* =========================================================
   ANSTH Music — smoke ribbons on a WebGL fluid

   Two layers:
   1. A real-time Navier–Stokes fluid (stable-fluids method, after Pavel
      Dobryakov's "WebGL Fluid Simulation", MIT). It carries no smoke itself:
      it only moves air — slow invisible gusts plus the cursor.
   2. Thin smoke ribbons drawn directly at full screen resolution, so their
      lines stay razor-thin. The fluid bends them: a "warp" texture is carried
      along by the air and tells the ribbons how far each spot has been pushed.
      It slowly relaxes, so the ribbons drift back into shape.

   Each ribbon is a twisted veil: a faint translucent sheet whose two edges are
   thin bright lines; where the sheet twists the edges cross and brighten.

   Previous versions: smoke.js and the _backup_* folder.
   ========================================================= */
(function () {
  const canvas = document.getElementById("smoke");
  const params = new URLSearchParams(location.search);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tweak here ----------------------------------------------------------
  const CFG = {
    TIME_SCALE: 0.1,              // overall speed (1 = original fluid speed)
    SIM_RESOLUTION: 128,          // air grid (only moves things, so low is fine)
    WARP_RESOLUTION: 256,         // how finely the air can bend the ribbons
    WARP_RELAX: 0.985,           // per 1/60 s of sim time; lower = ribbons spring back faster
    VELOCITY_DISSIPATION: 0.99,   // per 1/60 s of sim time; how long the air keeps moving
    PRESSURE: 0.3,
    PRESSURE_ITERATIONS: 20,
    CURL: 2,                      // swirl; low keeps the bends long and smooth
    SPLAT_RADIUS: 0.25,           // size of the cursor's influence
    SPLAT_FORCE: calm ? 1500 : 4000,
    // ribbons
    RIBBONS: 3,                   // ribbons on screen at once (max 4)
    RIBBON_ANGLE: 0.5,            // average lean in radians (+ = rising to the right)
    LINE_PX: 0.9,                 // thickness of the bright edge lines, in screen pixels
    SHEET: 1.0,                   // strength of the translucent veil between the edges
    RIBBON_LIFE: [3.5, 5.5],      // sim-seconds a ribbon lives (×10 real seconds at TIME_SCALE 0.1)
    RIBBON_MORPH: 0.12,           // how fast a ribbon's shape slowly changes
    // slow, wide gusts that bend the ribbons
    WIND: 3,
    WIND_FORCE: 90,             // per sim-second
    WIND_RADIUS: 5,               // same units as SPLAT_RADIUS
    WARMUP: 120,                  // sim steps run before the first frame
    BRIGHTNESS: 1.6,
    BACK_COLOR: [5 / 255, 5 / 255, 5 / 255],
  };
  // --------------------------------------------------------------------
  const MAX_RIBBONS = 4;

  /* ---------------- context + formats ---------------- */
  const ctxOpts = { alpha: false, depth: false, stencil: false, antialias: false, preserveDrawingBuffer: false };
  let gl = canvas.getContext("webgl2", ctxOpts);
  const isWebGL2 = !!gl;
  if (!gl) gl = canvas.getContext("webgl", ctxOpts) || canvas.getContext("experimental-webgl", ctxOpts);
  const fail = () => { canvas.style.background = "radial-gradient(ellipse at 60% 30%, #1a1a1a, #000 60%)"; goLite(); };

  /* ---------------- lite mode ----------------
     Without hardware acceleration the browser draws WebGL and CSS effects on the CPU,
     which steals the frames page scrolling needs. Lite mode (html.lite) renders the smoke
     at lower resolution, caps it at 60 fps and drops costly CSS effects.
     Turned on by a software renderer, a slow first few seconds, or ?lite in the URL. */
  let lite = false;
  function goLite() {
    if (lite) return;
    lite = true;
    document.documentElement.classList.add("lite");
  }
  if (params.has("lite")) goLite();
  if (!gl) return fail();
  try {
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) goLite();
  } catch (e) {}

  let halfFloatType, linear;
  if (isWebGL2) {
    gl.getExtension("EXT_color_buffer_float");
    linear = !!gl.getExtension("OES_texture_float_linear");
    halfFloatType = gl.HALF_FLOAT;
  } else {
    const hf = gl.getExtension("OES_texture_half_float");
    linear = !!gl.getExtension("OES_texture_half_float_linear");
    halfFloatType = hf && hf.HALF_FLOAT_OES;
  }
  if (!halfFloatType) return fail();

  function canRender(internalFormat, format, type) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteFramebuffer(fb); gl.deleteTexture(tex);
    return ok;
  }
  function format(internalFormat, fmt) {
    if (canRender(internalFormat, fmt, halfFloatType)) return { internalFormat, format: fmt };
    if (!isWebGL2) return null;
    if (internalFormat === gl.R16F) return format(gl.RG16F, gl.RG);
    if (internalFormat === gl.RG16F) return format(gl.RGBA16F, gl.RGBA);
    return null;
  }
  const RGBA = isWebGL2 ? format(gl.RGBA16F, gl.RGBA) : format(gl.RGBA, gl.RGBA);
  const RG = isWebGL2 ? format(gl.RG16F, gl.RG) : RGBA;
  const R = isWebGL2 ? format(gl.R16F, gl.RED) : RGBA;
  if (!RGBA || !RG || !R) return fail();

  /* ---------------- shaders ---------------- */
  const VS = `
    precision highp float;
    attribute vec2 aPosition;
    varying vec2 vUv, vL, vR, vT, vB;
    uniform vec2 texelSize;
    void main(){
      vUv = aPosition * .5 + .5;
      vL = vUv - vec2(texelSize.x, 0.); vR = vUv + vec2(texelSize.x, 0.);
      vT = vUv + vec2(0., texelSize.y); vB = vUv - vec2(0., texelSize.y);
      gl_Position = vec4(aPosition, 0., 1.);
    }`;
  const HEAD = `precision highp float; precision highp sampler2D;
    varying vec2 vUv, vL, vR, vT, vB;\n`;

  const FS = {
    copy: HEAD + `uniform sampler2D uTexture;
      void main(){ gl_FragColor = texture2D(uTexture, vUv); }`,

    clear: HEAD + `uniform sampler2D uTexture; uniform float value;
      void main(){ gl_FragColor = value * texture2D(uTexture, vUv); }`,

    splat: HEAD + `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 point; uniform float radius;
      void main(){
        vec2 p = vUv - point; p.x *= aspectRatio;
        vec3 s = exp(-dot(p, p) / radius) * color;
        gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + s, 1.);
      }`,

    advection: HEAD + `uniform sampler2D uVelocity, uSource; uniform vec2 texelSize; uniform float dt, dissipation;
      vec4 bilerp(sampler2D sam, vec2 uv, vec2 ts){
        vec2 st = uv / ts - .5; vec2 i = floor(st); vec2 f = fract(st);
        vec4 a = texture2D(sam, (i + vec2(.5, .5)) * ts), b = texture2D(sam, (i + vec2(1.5, .5)) * ts);
        vec4 c = texture2D(sam, (i + vec2(.5, 1.5)) * ts), d = texture2D(sam, (i + vec2(1.5, 1.5)) * ts);
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      void main(){
      #ifdef MANUAL_FILTERING
        vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
        gl_FragColor = dissipation * bilerp(uSource, coord, texelSize);
      #else
        vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
        gl_FragColor = dissipation * texture2D(uSource, coord);
      #endif
      }`,

    // the warp field stores, per spot, how far the air has pushed it (uv offset).
    // It is carried along by the air and slowly relaxes back to zero.
    warp: HEAD + `uniform sampler2D uVelocity, uWarp; uniform vec2 velTexel; uniform float dt, relax;
      void main(){
        vec2 back = vUv - dt * texture2D(uVelocity, vUv).xy * velTexel;
        // light diffusion: the pressure solve leaves fine noise in the air, and without this
        // the warp would collect it and make the thin lines tremble
        vec2 avg = .25 * (texture2D(uWarp, vL).xy + texture2D(uWarp, vR).xy + texture2D(uWarp, vT).xy + texture2D(uWarp, vB).xy);
        vec2 off = mix(texture2D(uWarp, clamp(back, 0., 1.)).xy, avg, .4) + (back - vUv);
        gl_FragColor = vec4(off * relax, 0., 1.);
      }`,

    divergence: HEAD + `uniform sampler2D uVelocity;
      void main(){
        float L = texture2D(uVelocity, vL).x, R = texture2D(uVelocity, vR).x;
        float T = texture2D(uVelocity, vT).y, B = texture2D(uVelocity, vB).y;
        vec2 C = texture2D(uVelocity, vUv).xy;
        if (vL.x < 0.) L = -C.x; if (vR.x > 1.) R = -C.x;
        if (vT.y > 1.) T = -C.y; if (vB.y < 0.) B = -C.y;
        gl_FragColor = vec4(.5 * (R - L + T - B), 0., 0., 1.);
      }`,

    curl: HEAD + `uniform sampler2D uVelocity;
      void main(){
        float L = texture2D(uVelocity, vL).y, R = texture2D(uVelocity, vR).y;
        float T = texture2D(uVelocity, vT).x, B = texture2D(uVelocity, vB).x;
        gl_FragColor = vec4(.5 * (R - L - T + B), 0., 0., 1.);
      }`,

    vorticity: HEAD + `uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
      void main(){
        float L = texture2D(uCurl, vL).x, R = texture2D(uCurl, vR).x;
        float T = texture2D(uCurl, vT).x, B = texture2D(uCurl, vB).x;
        float C = texture2D(uCurl, vUv).x;
        vec2 force = .5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
        force /= length(force) + .0001;
        force *= curl * C; force.y *= -1.;
        vec2 vel = texture2D(uVelocity, vUv).xy + force * dt;
        gl_FragColor = vec4(clamp(vel, -1000., 1000.), 0., 1.);
      }`,

    pressure: HEAD + `uniform sampler2D uPressure, uDivergence;
      void main(){
        float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
        float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
        float d = texture2D(uDivergence, vUv).x;
        gl_FragColor = vec4((L + R + B + T - d) * .25, 0., 0., 1.);
      }`,

    gradientSubtract: HEAD + `uniform sampler2D uPressure, uVelocity;
      void main(){
        float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x;
        float T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
        vec2 vel = texture2D(uVelocity, vUv).xy - vec2(R - L, T - B);
        gl_FragColor = vec4(vel, 0., 1.);
      }`,

    // draws the ribbons at full resolution, at positions bent by the warp field
    display: HEAD + `
      #define N ${MAX_RIBBONS}
      uniform sampler2D uWarp; uniform vec2 res, warpRes; uniform vec3 back; uniform float bright, t, core, sheetK;
      uniform vec4 rA[N], rB[N], rC[N], rD[N];
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

      // A = (dir.x, dir.y, offset, amp)   B = (freq, phase, amp2, freq2)
      // C = (phase2, halfWidth, twistFreq, twistPhase)   D = (alpha, seed, -, -)
      float ribbon(vec2 p, vec4 A, vec4 B, vec4 C, vec4 D){
        vec2 dir = A.xy, nrm = vec2(-dir.y, dir.x);
        float u = dot(p, dir), w = dot(p, nrm) - A.z;
        float c  = A.w * sin(B.x * u + B.y) + B.z * sin(B.w * u + C.x);
        float dc = A.w * B.x * cos(B.x * u + B.y) + B.z * B.w * cos(B.w * u + C.x);
        float h  = C.y * sin(C.z * u + C.w) + .25 * C.y * sin(C.z * 2.7 * u - C.w);   // signed: 0 = twist
        float dh = C.y * C.z * cos(C.z * u + C.w) + .25 * C.y * C.z * 2.7 * cos(C.z * 2.7 * u - C.w);
        float e1 = (w - c - h) / sqrt(1. + (dc + dh) * (dc + dh));                   // true distance to each edge
        float e2 = (w - c + h) / sqrt(1. + (dc - dh) * (dc - dh));
        float ah = abs(h);
        float k = core * core;
        float lines = (exp(-e1 * e1 / k) + exp(-e2 * e2 / k)) * (.45 + .9 * exp(-ah / .012));
        float soft  = (exp(-abs(e1) / (core * 5.)) + exp(-abs(e2) / (core * 5.))) * .06;  // tiny falloff, no glow
        float tt = (w - c) / max(ah, 1e-4);                                           // -1..1 across the sheet
        float inside = 1. - smoothstep(.55, 1., abs(tt));
        float fib = .75 + .25 * sin(tt * 8. + u * 5. + D.y);                          // faint fibres
        float sheet = inside * fib * sheetK * .006 / (ah + .02);
        float var = smoothstep(-.25, .8, sin(u * 1.9 + D.y) * .6 + sin(u * 4.3 - D.y * 1.7) * .4 + .4);
        return (lines + soft + sheet) * var * D.x;
      }
      void main(){
        // smooth (C1) read of the low-res warp: plain bilinear has creases at texel edges
        // that show up as tiny kinks in the thin lines
        vec2 o = .5 / warpRes;
        vec2 wv = .25 * (texture2D(uWarp, vUv + vec2(-o.x, -o.y)).xy + texture2D(uWarp, vUv + vec2(o.x, -o.y)).xy
                       + texture2D(uWarp, vUv + vec2(-o.x, o.y)).xy + texture2D(uWarp, vUv + vec2(o.x, o.y)).xy);
        vec2 q = vUv + wv;                                   // where this pixel's air came from
        vec2 p = vec2((q.x - .5) * res.x / res.y, q.y - .5);
        float c = 0.;
        for (int i = 0; i < N; i++) c += ribbon(p, rA[i], rB[i], rC[i], rD[i]);
        c = 1. - exp(-c * bright);
        float grain = (hash(gl_FragCoord.xy + fract(t * 7.) * 61.) - .5) * .02;
        gl_FragColor = vec4(back + (vec3(.95, .95, 1.) - back) * c + grain, 1.);
      }`,
  };

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  let vs;
  try { vs = compile(gl.VERTEX_SHADER, VS); } catch (e) { console.error(e); return fail(); }
  function program(src, defines) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, (defines || []).map((d) => `#define ${d}\n`).join("") + src));
    gl.bindAttribLocation(p, 0, "aPosition");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, "");   // arrays: "rA[0]" → "rA"
      u[name] = gl.getUniformLocation(p, name);
    }
    return { u, bind() { gl.useProgram(p); } };
  }
  let P;
  try {
    P = {};
    for (const k in FS) P[k] = program(FS[k], k === "advection" && !linear ? ["MANUAL_FILTERING"] : []);
  } catch (e) { console.error(e); return fail(); }

  /* ---------------- geometry ---------------- */
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);
  function blit(target) {
    if (target) { gl.viewport(0, 0, target.width, target.height); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo); }
    else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  /* ---------------- framebuffers ---------------- */
  function fbo(w, h, f, filter) {
    gl.activeTexture(gl.TEXTURE0);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, f.internalFormat, w, h, 0, f.format, halfFloatType, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return {
      texture, fbo: fb, width: w, height: h, tx: 1 / w, ty: 1 / h,
      attach(id) { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, texture); return id; },
      free() { gl.deleteFramebuffer(fb); gl.deleteTexture(texture); },
    };
  }
  function doubleFbo(w, h, f, filter) {
    return {
      read: fbo(w, h, f, filter), write: fbo(w, h, f, filter), width: w, height: h, tx: 1 / w, ty: 1 / h, f, filter,
      swap() { const t = this.read; this.read = this.write; this.write = t; },
    };
  }
  function resizeDouble(d, w, h) {
    if (d.width === w && d.height === h) return d;
    const n = fbo(w, h, d.f, d.filter);
    P.copy.bind();
    gl.uniform1i(P.copy.u.uTexture, d.read.attach(0));
    blit(n);
    d.read.free(); d.write.free();
    d.read = n; d.write = fbo(w, h, d.f, d.filter);
    d.width = w; d.height = h; d.tx = 1 / w; d.ty = 1 / h;
    return d;
  }
  function resolution(res) {
    let a = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if (a < 1) a = 1 / a;
    const lo = Math.round(res), hi = Math.round(res * a);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? { w: hi, h: lo } : { w: lo, h: hi };
  }

  let warp, velocity, divergence, curl, pressure;
  function initFramebuffers() {
    const sim = resolution(CFG.SIM_RESOLUTION), wr = resolution(CFG.WARP_RESOLUTION);
    const filter = linear ? gl.LINEAR : gl.NEAREST;
    gl.disable(gl.BLEND);
    warp = warp ? resizeDouble(warp, wr.w, wr.h) : doubleFbo(wr.w, wr.h, RG, filter);
    velocity = velocity ? resizeDouble(velocity, sim.w, sim.h) : doubleFbo(sim.w, sim.h, RG, filter);
    if (divergence) { divergence.free(); curl.free(); pressure.read.free(); pressure.write.free(); }
    divergence = fbo(sim.w, sim.h, R, gl.NEAREST);
    curl = fbo(sim.w, sim.h, R, gl.NEAREST);
    pressure = doubleFbo(sim.w, sim.h, R, gl.NEAREST);
  }

  const LITE_SCALE = 0.75;   // canvas px per CSS px in lite mode (normal: devicePixelRatio, up to 2)
  const LITE_FPS = 60;       // smoke redraws per second in lite mode, also while scrolling
  const pxRatio = () => (lite ? LITE_SCALE : Math.min(devicePixelRatio || 1, 2));
  function resizeCanvas() {
    const w = Math.max(1, Math.floor(innerWidth * pxRatio())), h = Math.max(1, Math.floor(innerHeight * pxRatio()));
    if (canvas.width === w && canvas.height === h) return false;
    canvas.width = w; canvas.height = h;
    return true;
  }
  resizeCanvas();
  initFramebuffers();

  /* ---------------- air simulation ---------------- */
  function step(dt) {
    gl.disable(gl.BLEND);
    const vt = [velocity.tx, velocity.ty];

    P.curl.bind();
    gl.uniform2f(P.curl.u.texelSize, ...vt);
    gl.uniform1i(P.curl.u.uVelocity, velocity.read.attach(0));
    blit(curl);

    P.vorticity.bind();
    gl.uniform2f(P.vorticity.u.texelSize, ...vt);
    gl.uniform1i(P.vorticity.u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(P.vorticity.u.uCurl, curl.attach(1));
    gl.uniform1f(P.vorticity.u.curl, CFG.CURL);
    gl.uniform1f(P.vorticity.u.dt, dt);
    blit(velocity.write); velocity.swap();

    P.divergence.bind();
    gl.uniform2f(P.divergence.u.texelSize, ...vt);
    gl.uniform1i(P.divergence.u.uVelocity, velocity.read.attach(0));
    blit(divergence);

    P.clear.bind();
    gl.uniform1i(P.clear.u.uTexture, pressure.read.attach(0));
    gl.uniform1f(P.clear.u.value, CFG.PRESSURE);
    blit(pressure.write); pressure.swap();

    P.pressure.bind();
    gl.uniform2f(P.pressure.u.texelSize, ...vt);
    gl.uniform1i(P.pressure.u.uDivergence, divergence.attach(0));
    for (let i = 0; i < CFG.PRESSURE_ITERATIONS; i++) {
      gl.uniform1i(P.pressure.u.uPressure, pressure.read.attach(1));
      blit(pressure.write); pressure.swap();
    }

    P.gradientSubtract.bind();
    gl.uniform2f(P.gradientSubtract.u.texelSize, ...vt);
    gl.uniform1i(P.gradientSubtract.u.uPressure, pressure.read.attach(0));
    gl.uniform1i(P.gradientSubtract.u.uVelocity, velocity.read.attach(1));
    blit(velocity.write); velocity.swap();

    const A = P.advection;
    A.bind();
    gl.uniform2f(A.u.texelSize, ...vt);
    const vId = velocity.read.attach(0);
    gl.uniform1i(A.u.uVelocity, vId);
    gl.uniform1i(A.u.uSource, vId);
    gl.uniform1f(A.u.dt, dt);
    gl.uniform1f(A.u.dissipation, Math.pow(CFG.VELOCITY_DISSIPATION, dt * 60));
    blit(velocity.write); velocity.swap();

    const W = P.warp;
    W.bind();
    gl.uniform2f(W.u.texelSize, warp.tx, warp.ty);
    gl.uniform2f(W.u.velTexel, ...vt);
    gl.uniform1i(W.u.uVelocity, velocity.read.attach(0));
    gl.uniform1i(W.u.uWarp, warp.read.attach(1));
    gl.uniform1f(W.u.dt, dt);
    gl.uniform1f(W.u.relax, Math.pow(CFG.WARP_RELAX, dt * 60));
    blit(warp.write); warp.swap();
  }

  function correctRadius(r) { const a = canvas.width / canvas.height; return a > 1 ? r * a : r; }
  function push(x, y, dx, dy, radius) {
    const S = P.splat;
    S.bind();
    gl.uniform1f(S.u.aspectRatio, canvas.width / canvas.height);
    gl.uniform2f(S.u.point, x, y);
    gl.uniform1f(S.u.radius, correctRadius((radius || CFG.SPLAT_RADIUS) / 100));
    gl.uniform1i(S.u.uTarget, velocity.read.attach(0));
    gl.uniform3f(S.u.color, dx, dy, 0);
    blit(velocity.write); velocity.swap();
  }

  /* ---------------- ribbons ---------------- */
  const rnd = (a, b) => a + Math.random() * (b - a);
  const count = Math.max(0, Math.min(MAX_RIBBONS, CFG.RIBBONS));
  function newRibbon(slot) {
    const ang = CFG.RIBBON_ANGLE + rnd(-0.35, 0.35);
    // spread ribbons across the screen: each slot prefers its own band
    const band = count > 1 ? -0.38 + (0.76 * slot) / (count - 1) : 0;
    return {
      dir: [Math.cos(ang), Math.sin(ang)],
      offset: band + rnd(-0.12, 0.12),
      amp: rnd(0.06, 0.16), freq: rnd(1.4, 3.0), phase: rnd(0, 6.28),
      amp2: rnd(0.01, 0.035), freq2: rnd(4.5, 7.5), phase2: rnd(0, 6.28),
      hw: rnd(0.025, 0.07), wf: rnd(1.4, 2.8), wp: rnd(0, 6.28),
      morph: rnd(0.5, 1) * (Math.random() < 0.5 ? -1 : 1),
      life: rnd(CFG.RIBBON_LIFE[0], CFG.RIBBON_LIFE[1]), age: 0, seed: rnd(0, 50),
    };
  }
  const ribbons = Array.from({ length: count }, (_, i) => {
    const r = newRibbon(i); r.age = r.life * (0.25 + 0.5 * i / Math.max(1, count)); return r;
  });
  const uA = new Float32Array(MAX_RIBBONS * 4), uB = new Float32Array(MAX_RIBBONS * 4);
  const uC = new Float32Array(MAX_RIBBONS * 4), uD = new Float32Array(MAX_RIBBONS * 4);
  function updateRibbons(dt) {
    for (let i = 0; i < ribbons.length; i++) {
      let r = ribbons[i];
      r.age += dt;
      if (r.age >= r.life) r = ribbons[i] = newRibbon(i);
      const m = CFG.RIBBON_MORPH * r.morph * dt;
      r.phase += m; r.phase2 -= m * 1.3; r.wp += m * 0.8;
    }
  }
  function packRibbons() {
    uD.fill(0);
    ribbons.forEach((r, i) => {
      const o = i * 4;
      const x = r.age / r.life;
      const alpha = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, x))), 1.5);   // fade in, then out
      uA.set([r.dir[0], r.dir[1], r.offset, r.amp], o);
      uB.set([r.freq, r.phase, r.amp2, r.freq2], o);
      uC.set([r.phase2, r.hw, r.wf, r.wp], o);
      uD.set([alpha, r.seed, 0, 0], o);
    });
  }

  /* ---------------- wind ---------------- */
  const gusts = Array.from({ length: CFG.WIND }, (_, i) => ({ seed: i * 2.13 + 0.4 }));
  function applyWind(dt) {
    for (const g of gusts) {
      const k = simT * 0.25 + g.seed;
      const x = 0.5 + 0.45 * Math.sin(k * 0.83 + g.seed);
      const y = 0.5 + 0.4 * Math.sin(k * 0.61 + g.seed * 1.7);
      const a = k * 0.9 + g.seed * 3.0;
      const f = CFG.WIND_FORCE * dt;
      push(x, y, Math.cos(a) * f, Math.sin(a) * f, CFG.WIND_RADIUS);
    }
  }

  /* ---------------- input: hover, no click needed ---------------- */
  const ptr = { x: 0, y: 0, dx: 0, dy: 0, has: false, moved: false };
  function onMove(cx, cy) {
    const x = cx / innerWidth, y = 1 - cy / innerHeight;
    if (ptr.has) { ptr.dx += x - ptr.x; ptr.dy += y - ptr.y; ptr.moved = true; }
    ptr.x = x; ptr.y = y; ptr.has = true;
  }
  addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerdown", (e) => { ptr.has = false; onMove(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener("pointerleave", () => { ptr.has = false; });
  function applyPointer() {
    if (!ptr.moved) return;
    const a = canvas.width / canvas.height;
    let dx = ptr.dx, dy = ptr.dy;
    if (a < 1) dx *= a; else dy /= a;
    push(ptr.x, ptr.y, dx * CFG.SPLAT_FORCE, dy * CFG.SPLAT_FORCE);
    ptr.dx = ptr.dy = 0; ptr.moved = false;
  }

  /* ---------------- render ---------------- */
  let simT = 0;
  function render() {
    packRibbons();
    const D = P.display;
    D.bind();
    gl.uniform1i(D.u.uWarp, warp.read.attach(0));
    gl.uniform2f(D.u.res, canvas.width, canvas.height);
    gl.uniform2f(D.u.warpRes, warp.width, warp.height);
    gl.uniform3f(D.u.back, ...CFG.BACK_COLOR);
    gl.uniform1f(D.u.bright, CFG.BRIGHTNESS);
    gl.uniform1f(D.u.t, simT);
    gl.uniform1f(D.u.core, CFG.LINE_PX / canvas.height);
    gl.uniform1f(D.u.sheetK, CFG.SHEET);
    gl.uniform4fv(D.u.rA, uA); gl.uniform4fv(D.u.rB, uB);
    gl.uniform4fv(D.u.rC, uC); gl.uniform4fv(D.u.rD, uD);
    blit(null);
  }

  function tick(dt) {
    simT += dt;
    applyWind(dt);
    applyPointer();
    updateRibbons(dt);
    step(dt);
  }
  for (let i = 0; i < CFG.WARMUP; i++) tick(1 / 60);

  /* ---------------- loop ---------------- */
  let last = performance.now(), paused = false;
  // frame-time probe: if the first ~1.5 s average under ~30 fps, switch to lite
  let probeFrames = 0, probeStart = 0;
  // in lite mode the smoke is capped at LITE_FPS; scrollingUntil feeds the scroll probe below
  let scrollingUntil = 0, lastDraw = 0;
  const markScroll = () => { scrollingUntil = performance.now() + 300; };
  addEventListener("scroll", markScroll, { passive: true });
  addEventListener("wheel", markScroll, { passive: true });
  // scroll probe: some browsers (e.g. Firefox with hardware acceleration off) report a real GPU
  // and run fine at rest, but composite the full-res canvas on the CPU, so frames slow down only
  // while the page scrolls. Compare frame intervals during scrolling with those at rest.
  const idleGaps = [], scrollGaps = [];
  let prevFrame = 0;
  const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  function update(now) {
    requestAnimationFrame(update);
    if (!lite) {
      // skip the first 30 frames (page load jank), then time the next 90
      if (++probeFrames === 30) probeStart = now;
      if (probeFrames === 120 && (now - probeStart) / 90 > 33) goLite();
      const gap = now - prevFrame;
      if (prevFrame && probeFrames > 30 && gap < 200) {
        const bucket = now < scrollingUntil ? scrollGaps : idleGaps;
        bucket.push(gap);
        if (bucket.length > 120) bucket.shift();
        if (scrollGaps.length >= 30 && idleGaps.length >= 30) {
          const idle = median(idleGaps), moving = median(scrollGaps);
          if (moving > Math.max(idle * 1.35, idle + 4)) goLite();
          scrollGaps.length = 0;
        }
      }
      prevFrame = now;
    }
    if (lite && now - lastDraw < 1000 / LITE_FPS - 2) return;
    const dt = Math.min((now - last) / 1000, 1 / 60) * CFG.TIME_SCALE;
    last = now; lastDraw = now;
    if (resizeCanvas()) initFramebuffers();
    if (!paused) tick(dt);
    render();
  }
  requestAnimationFrame(update);

  // behind content the smoke steps back
  const dim = () => { canvas.style.opacity = String(1 - 0.55 * Math.min(scrollY / innerHeight, 1)); };
  addEventListener("scroll", dim, { passive: true });
  dim();

  if (params.has("debug")) {
    window.__fluid = {
      CFG,
      pause(v = true) { paused = v; },
      // fast-forward n frames of normal playback
      run(n = 600) { const dt = CFG.TIME_SCALE / 60; for (let i = 0; i < n; i++) tick(dt); render(); },
      sweep(n = 60) {
        for (let i = 0; i < n; i++) {
          const k = i / n;
          onMove(innerWidth * (0.15 + 0.7 * k), innerHeight * (0.45 + 0.12 * Math.sin(k * 6)));
          tick(CFG.TIME_SCALE / 60);
        }
        render();
      },
    };
  }
})();
