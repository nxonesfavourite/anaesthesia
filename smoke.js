/* =========================================================
   ANSTH Music — smoke veils + cursor wind

   Look (matches the brand demo): a few long, silky smoke veils on black.
   Each veil is a smooth curve with a thin luminous edge, a soft glow that
   falls off to one side, fine fibres inside and frayed ends.

   Interaction: the cursor paints into a small "wind" texture
   (rg = velocity, b = thinning). The veils are bent along the wind and
   dimmed where it blew; the wind decays so everything settles back.
   ========================================================= */
(function () {
  const canvas = document.getElementById("smoke");
  const params = new URLSearchParams(location.search);

  // Tweak here ----------------------------------------------------------
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CFG = {
    SPEED: calm ? 0.16 : 0.2,   // drift speed of the veils (1 = brisk)
    BRIGHTNESS: 1.0,            // overall smoke brightness
    POINTER_FORCE: 0.9,         // how far the cursor bends the veils
    POINTER_THIN: 0.07,         // how fast the cursor dims the smoke in its wake
    POINTER_RADIUS: 0.0035,     // size of the cursor's influence
    WIND_DECAY: 0.975,          // per frame; closer to 1 = the wake lingers longer
  };
  // --------------------------------------------------------------------
  const still = params.get("still") === "1";

  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) { canvas.style.background = "radial-gradient(ellipse at 60% 30%, #1a1a1a, #000 60%)"; return; }
  const hasDerivatives = !!gl.getExtension("OES_standard_derivatives");

  /* ---------------- shaders ---------------- */
  const VS = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

  const NOISE = `
  vec3 permute(vec3 x){return mod(((x*34.)+1.)*x,289.);}
  float snoise(vec2 v){
    const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
    vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
    vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.);
    vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
    vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
    vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-.5; vec3 ox=floor(x+.5); vec3 a0=x-ox;
    m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
    vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.*dot(m,g);
  }
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  `;

  // wind: advect, decay, add the cursor splat
  const WIND_FS = `
  precision highp float;
  uniform sampler2D prev; uniform vec2 res; uniform vec2 mouse; uniform vec2 vel;
  uniform float aspect; uniform float radius; uniform float active; uniform float decay; uniform float thinGain; uniform float f60;
  void main(){
    vec2 uv=gl_FragCoord.xy/res;
    vec2 v0=(texture2D(prev,uv).rg-.5)*2.;
    vec4 a=texture2D(prev,uv-v0*.01);                    // the wake drifts on a little
    vec2 px=1./res;                                       // light diffusion keeps the field soft
    vec4 nb=.25*(texture2D(prev,uv+vec2(px.x,0.))+texture2D(prev,uv-vec2(px.x,0.))
                +texture2D(prev,uv+vec2(0.,px.y))+texture2D(prev,uv-vec2(0.,px.y)));
    a=mix(a,nb,.2);
    vec2 v=(a.rg-.5)*2.;
    float th=a.b;
    // decay is time-based (f60 = frames-at-60Hz this frame), so 144 Hz screens behave like 60 Hz
    v=sign(v)*max(abs(v)*pow(decay,f60)-.004*f60,0.);    // linear term beats 8-bit rounding
    th=max(th*pow(decay+.008,f60)-.003*f60,0.);
    vec2 d=uv-mouse; d.x*=aspect;
    float g=exp(-dot(d,d)/radius)*active;
    v=clamp(v+vel*g,-1.,1.);
    th+=g*clamp(length(vel)*2.,0.,1.)*thinGain*min(f60,2.);
    gl_FragColor=vec4(v*.5+.5,clamp(th,0.,1.),1.);
  }`;

  const SMOKE_FS = `${hasDerivatives ? "#extension GL_OES_standard_derivatives : enable\n#define HAS_DERIV 1\n" : ""}
  precision highp float;
  uniform vec2 r; uniform float t; uniform float s; uniform sampler2D wind; uniform vec2 wr; uniform float force; uniform float bright;
  ${NOISE}

  // one veil: a curve across the screen, rotated by ang, shifted by off.
  // shape = (wave frequency, wave amplitude, sheet width, irregular warp)
  // look  = (glow side ±1, local twist strength, twist centre x, twist centre y)
  float veil(vec2 p, float ang, float off, float seed, float T, vec4 shape, vec4 look, out float dust){
    // local twist around a slowly wandering centre → hooks, folds and curls
    vec2 tc=look.zw+.18*vec2(sin(T*.11+seed),cos(T*.09+seed*1.3));
    vec2 q=p-tc;
    float tw=look.y*exp(-dot(q,q)/.09)*(.75+.25*sin(T*.13+seed));
    float cs=cos(tw), sn=sin(tw);
    p=tc+vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);
    // irregular warp so no two veils bend alike
    p+=shape.w*vec2(snoise(p*.9+seed+T*.05),snoise(p*.9-seed+5.-T*.05));

    ang+=.14*sin(T*.07+seed);                       // the whole veil slowly changes its lean
    vec2 dir=vec2(cos(ang),sin(ang)), nrm=vec2(-dir.y,dir.x);
    float u=dot(p,dir), w=dot(p,nrm)-off;
    // centre line: its own wave frequency/amplitude + a finer secondary wave
    float c=snoise(vec2(u*shape.x+seed,T*.5+seed))*shape.y
           +snoise(vec2(u*shape.x*2.6-seed*1.3,T*.35))*shape.y*.25;
    float d=(w-c)*look.x;                           // look.x flips which side the glow falls to
  #ifdef HAS_DERIV
    // twists and warps stretch space; dividing by the field's on-screen gradient turns d
    // back into a true screen distance, so a veil never smears into a wide band
    float gd=length(vec2(dFdx(d),dFdy(d)))*r.y;
    d/=clamp(gd,.6,6.);
  #endif
    // the sheet's width breathes along its length, but stays a strip
    float wid=min((.03+.06*(.5+.5*snoise(vec2(u*.6+seed*2.,T*.3))))*shape.z,.075);
    // fade in/out along the length so veils start and end softly
    float along=smoothstep(-.25,.55,snoise(vec2(u*.55+seed*3.1,T*.22+seed)));
    // fine silky fibres running parallel to the curve, slightly tangled
    float fib=.55+.45*pow(1.-abs(sin(d/wid*7.+snoise(vec2(u*3.,seed))*1.2)),3.);
    // frayed texture
    float fray=.55+.45*snoise(vec2(u*5.+seed,d*28.+T*.6));
    // rim brightness wanders along the length so it reads as smoke, not a light trail
    float rimMod=.35+.65*smoothstep(-.4,.6,snoise(vec2(u*2.2+seed*5.,T*.4)));
    float edge=(exp(-abs(d)/.003)*.5+exp(-abs(d)/.014)*.26)*rimMod;   // thin luminous rim + its bloom
    // a few fainter strands inside the sheet, each drifting on its own
    float s1=d-wid*(.35+.12*snoise(vec2(u*1.7+seed,T*.45)));
    float s2=d-wid*(.75+.2*snoise(vec2(u*1.3-seed,T*.38+3.)));
    float strands=exp(-abs(s1)/.0028)*.38*smoothstep(-.3,.5,snoise(vec2(u*1.9+seed*2.3,T*.3)))
                 +exp(-abs(s2)/.0025)*.26*smoothstep(-.2,.6,snoise(vec2(u*1.6+seed*4.1,T*.33)));
    float sheet=d>0.?exp(-d/wid):exp(d/(wid*.18));             // glow falls off to one side
    dust=exp(-abs(d)/(wid*1.6))*along;
    return (edge+strands*.8+sheet*.6*fib*fray)*along;
  }

  void main(){
    vec2 vu=gl_FragCoord.xy/r;
    vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;
    // smooth (C1) read of the low-res wind: plain bilinear has creases at every texel edge,
    // and the veils' thin rims turned those creases into a visible blocky grid
    vec2 o=.5/wr;
    vec4 W=.25*(texture2D(wind,vu+vec2(-o.x,-o.y))+texture2D(wind,vu+vec2(o.x,-o.y))
               +texture2D(wind,vu+vec2(-o.x,o.y))+texture2D(wind,vu+vec2(o.x,o.y)));
    vec2 v=(W.rg-.5)*2.;
    float th=W.b;
    float T=t;
    vec2 p=uv; p.y+=s;
    p-=v*force*.16;                                 // the cursor's wind bends the veils

    float dsum=0., dd;
    float c=0.;
    //                                     freq amp  width warp      side twist  twist centre
    // big lazy S-curve
    c+=veil(p,-.62, .42, 1.7,T,vec4(.48,.32,1.0,.12),vec4( 1., .0,  0., 0.),dd)*1.0;  dsum+=dd;
    // tighter, nervous ripple, thin
    c+=veil(p,-.40,-.08, 7.3,T,vec4(1.25,.11,.55,.08),vec4(-1., .0, 0., 0.),dd)*.65; dsum+=dd;
    // veil that curls into a hook on the left
    c+=veil(p,-.75,-.50,13.1,T,vec4(.7,.24,1.0,.14),vec4( 1.,1.9,-.55,-.15),dd)*.9;  dsum+=dd;
    // long, almost straight sweep with a wide soft glow
    c+=veil(p,-.22, .92,21.9,T,vec4(.22,.45,1.8,.05),vec4(-1., .0, 0., 0.),dd)*.5;   dsum+=dd;
    // wide hazy sheet that folds over itself on the right
    c+=veil(p,-.95,-1.0,29.4,T,vec4(.4,.2,2.3,.18),vec4( 1.,-2.1, .6,-.35),dd)*.45;  dsum+=dd;
    // steep thin strand rising through the upper right
    c+=veil(p,-1.25,-.2,37.6,T,vec4(.95,.16,.6,.1),vec4(-1.,1.4, .45,.3),dd)*.45;    dsum+=dd;

    // faint large haze so the black isn't flat
    c+=smoothstep(.2,1.,snoise(p*.6+vec2(T*.05,0.)))*.035;

    c*=1.-th*.6;                                    // thinned where the cursor passed (never fully gone)
    vec2 q=vu-.5; q.x*=r.x/r.y;
    c*=smoothstep(1.3,.3,length(q*vec2(.8,1.15))*1.2);
    c=1.-exp(-c*bright*1.15);                       // soft highlight roll-off
    float grain=(hash(gl_FragCoord.xy+fract(t*7.)*61.)-.5)*.02;
    gl_FragColor=vec4(vec3(c*.95+grain,c*.95+grain,c+grain),1.);
  }`;

  /* ---------------- GL helpers ---------------- */
  function program(fsSrc) {
    const mk = (type, src) => {
      const sh = gl.createShader(type); gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fsSrc));
    gl.bindAttribLocation(pr, 0, "p");
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    const u = {};
    const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(pr, i).name; u[name] = gl.getUniformLocation(pr, name); }
    return { p: pr, u };
  }
  // The wind field is stored in half-float when the GPU allows it: 8-bit storage quantises
  // the velocity into visible steps, which showed up as blocky "pixels" in the bent veils.
  const halfExt = gl.getExtension("OES_texture_half_float");
  const halfLinear = !!gl.getExtension("OES_texture_half_float_linear");
  let windType = halfExt && halfLinear ? halfExt.HALF_FLOAT_OES : gl.UNSIGNED_BYTE;
  function target(w, h) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, windType, null);
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    if (windType !== gl.UNSIGNED_BYTE && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.deleteFramebuffer(fb); gl.deleteTexture(tex);
      windType = gl.UNSIGNED_BYTE;                      // float targets not renderable → 8-bit fallback
      return target(w, h);
    }
    gl.clearColor(0.5, 0.5, 0, 1);                      // rg = 0.5 → zero velocity, b = 0 → no thinning
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fb, w, h };
  }

  let smoke, windP;
  try { smoke = program(SMOKE_FS); windP = program(WIND_FS); }
  catch (e) { console.error(e); canvas.style.background = "#000"; return; }

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  /* ---------------- sizing (adaptive quality) ---------------- */
  const maxQ = Math.min(devicePixelRatio || 1, 1.5);
  let quality = maxQ;
  let A, B;
  function resize() {
    canvas.width = Math.max(1, Math.round(innerWidth * quality));
    canvas.height = Math.max(1, Math.round(innerHeight * quality));
    const dw = Math.max(32, Math.round(innerWidth / 8)), dh = Math.max(32, Math.round(innerHeight / 8));
    if (!A || A.w !== dw || A.h !== dh) { A = target(dw, dh); B = target(dw, dh); }
  }
  addEventListener("resize", resize);
  resize();

  /* ---------------- pointer ---------------- */
  const ptr = { x: 0.5, y: 0.5, dx: 0, dy: 0, has: false };
  function onMove(cx, cy) {
    const x = cx / innerWidth, y = 1 - cy / innerHeight;
    if (ptr.has) { ptr.dx += x - ptr.x; ptr.dy += y - ptr.y; }
    ptr.x = x; ptr.y = y; ptr.has = true;
  }
  addEventListener("pointermove", (e) => onMove(e.clientX, e.clientY), { passive: true });
  addEventListener("pointerdown", (e) => { ptr.has = false; onMove(e.clientX, e.clientY); }, { passive: true });
  document.addEventListener("pointerleave", () => { ptr.has = false; });

  /* ---------------- passes ---------------- */
  function windPass(dt) {
    const a = innerWidth / innerHeight;
    const k = 1 / Math.max(dt, 0.008) * 0.2;         // screen-fraction per frame → wind velocity
    const vx = Math.max(-1, Math.min(1, ptr.dx * a * k));
    const vy = Math.max(-1, Math.min(1, ptr.dy * k));
    ptr.dx = ptr.dy = 0;
    const u = windP.u;
    gl.useProgram(windP.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.fb);
    gl.viewport(0, 0, B.w, B.h);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.uniform1i(u.prev, 0);
    gl.uniform2f(u.res, B.w, B.h);
    gl.uniform2f(u.mouse, ptr.x, ptr.y);
    gl.uniform2f(u.vel, vx, vy);
    gl.uniform1f(u.aspect, a);
    gl.uniform1f(u.radius, CFG.POINTER_RADIUS);
    gl.uniform1f(u.active, ptr.has ? 1 : 0);
    gl.uniform1f(u.decay, CFG.WIND_DECAY);
    gl.uniform1f(u.thinGain, CFG.POINTER_THIN);
    gl.uniform1f(u.f60, Math.min(dt * 60, 3));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    [A, B] = [B, A];
  }
  let scrollEase = 0;
  function smokePass(t) {
    const u = smoke.u;
    gl.useProgram(smoke.p);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.uniform1i(u.wind, 0);
    gl.uniform2f(u.wr, A.w, A.h);
    gl.uniform2f(u.r, canvas.width, canvas.height);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.s, scrollEase);
    gl.uniform1f(u.force, CFG.POINTER_FORCE);
    gl.uniform1f(u.bright, CFG.BRIGHTNESS);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ---------------- loop ---------------- */
  let simT = 20, last = performance.now(), slow = 0, fast = 0;
  let paused = false;
  function frame(now) {
    const realDt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (paused) { requestAnimationFrame(frame); return; }
    if (realDt > 0.028) slow++; else slow = Math.max(0, slow - 1);
    if (realDt < 0.018) fast++; else fast = 0;
    if (slow > 40 && quality > 0.6) { quality = Math.max(0.6, quality - 0.2); slow = 0; resize(); }
    if (fast > 300 && quality < maxQ) { quality = Math.min(maxQ, quality + 0.1); fast = 0; resize(); }

    simT += realDt * CFG.SPEED;
    scrollEase += (scrollY / innerHeight * 0.18 - scrollEase) * 0.05;
    windPass(Math.max(realDt, 0.001));
    smokePass(simT);
    requestAnimationFrame(frame);
  }
  if (still) { smokePass(simT); addEventListener("resize", () => requestAnimationFrame(() => smokePass(simT))); }
  else requestAnimationFrame(frame);

  // behind content the smoke steps back
  const dim = () => { canvas.style.opacity = String(1 - 0.55 * Math.min(scrollY / innerHeight, 1)); };
  addEventListener("scroll", dim, { passive: true });
  dim();

  if (params.has("debug")) {
    window.__smoke = {
      CFG,
      at(t) { paused = true; simT = t; smokePass(simT); return simT; },
      resume() { paused = false; },
      sweep(n) { for (let i = 0; i < n; i++) { const k = i / n; onMove(innerWidth * (0.15 + 0.7 * k), innerHeight * (0.45 + 0.12 * Math.sin(k * 6))); windPass(1 / 60); } smokePass(simT); },
    };
  }
})();
