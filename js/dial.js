// The live star dial. It reads the projects from the page, so there is nothing to change here when you add one.
(() => {
  // Where each star sits on the net, worked out from its real place in the sky.
  const STAR = {"sirius": [-34.56, -173.09], "alphard": [-120.23, -94.27], "spica": [-148.79, 58.01], "rasalhague": [-11.49, 104.62], "denebalgedi": [146.05, 95.72], "diphda": [177.39, -34.16], "aldebaran": [35.16, -91.49], "altair": [52.24, 99.5], "denebola": [-101.4, -4.85], "hamal": [73.21, -45.38], "alphecca": [-47.93, 65.18], "vega": [10.09, 62.11]};

  const box = document.getElementById('dial'), first = document.querySelector('.first');
  const P = [...document.querySelectorAll('.project')].filter(e => STAR[e.dataset.star]).map(e => ({
    el: e, name: e.querySelector('h3').textContent, what: e.querySelector('.what').textContent,
    stage: e.querySelector('.stage').firstChild.textContent.trim(), done: 'done' in e.dataset, xy: STAR[e.dataset.star]
  }));
  if (!box || !P.length) return;
  const RAD = Math.PI / 180, still = matchMedia('(prefers-reduced-motion: reduce)');
  // The turn that brings each star to the top.
  P.forEach(p => { p.a = -Math.atan2(p.xy[0], -p.xy[1]); });
  const base = -Math.atan2(STAR.sirius[0], -STAR.sirius[1]);   // the pictures were made with Sirius at the top

  // Stars on the dial, and the list of names.
  const more = document.querySelector('.more'), now = document.querySelector('.now-text'), all = document.querySelector('.all');
  const glyph = 'M' + [...Array(16)].map((_, k) => { const r = k % 4 == 0 ? 8.6 : k % 4 == 2 ? 5.6 : 3.4; return (9 + r * Math.sin(k * Math.PI / 8)).toFixed(1) + ' ' + (9 - r * Math.cos(k * Math.PI / 8)).toFixed(1); }).join('L') + 'Z';
  P.forEach((p, i) => {
    p.s = document.createElement('span'); p.s.className = 'star' + (p.done ? ' done' : ''); p.s.dataset.i = i; p.s.title = p.name; box.append(p.s);
    const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.className = p.done ? 'done' : '';
    b.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${glyph}"/></svg>`; b.append(p.name); b.onclick = () => go(i); li.append(b); all.append(li); p.b = b;
  });

  let sel = 0, rot = P[0].a, vel = 0, goal = P[0].a, drag = null, unit = 1, gl = null, shine = 1, wake = 1, opening = false; const root = document.documentElement.classList;
  const rest = [-.62, .70], light = { x: rest[0], y: rest[1], tx: rest[0], ty: rest[1] };
  const near = a => goal = rot + ((a - rot) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  const say = (quick) => {
    const p = P[sel]; P.forEach((q, i) => { q.b.setAttribute('aria-current', i === sel); q.s.classList.toggle('on', i === sel); });
    const put = () => { now.children[0].textContent = p.name; now.children[1].textContent = p.what; now.children[2].textContent = p.stage; more.textContent = 'More about ' + p.name; more.href = p.done ? '#projects' : '#' + p.el.id; now.classList.remove('out'); };
    if (quick || still.matches) put(); else { now.classList.add('out'); clearTimeout(say.t); say.t = setTimeout(put, 170); }
  };
  const go = i => { sel = (i + P.length) % P.length; near(P[sel].a); say(); if (still.matches) { rot = goal; vel = 0; } run(); };
  document.querySelector('.prev').onclick = () => go(sel - 1);
  document.querySelector('.next').onclick = () => go(sel + 1);

  const place = () => {
    const c = Math.cos(rot), s = Math.sin(rot);
    P.forEach(p => { const [x, y] = p.xy; p.s.style.transform = `translate(${((x * c - y * s) * unit / 100).toFixed(2)}px,${((x * s + y * c) * unit / 100).toFixed(2)}px) translate(-50%,-50%)`; });
    if (!gl) box.style.setProperty('--turn', (rot - base) + 'rad');
  };

  // Draw only while something moves. Time comes from the clock, so a slow phone sees the same turn.
  let last = 0, on = false;
  const frame = t => {
    const real = Math.max(0, t - last) / 1000 || .016, dt = Math.min(.05, real); last = t; let busy = false;
    if (!drag) {
      const far = Math.min(1, Math.abs(goal - rot) / 1.57), w = 7, z = .72 + .13 * far;
      for (let k = 0; k < 4; k++) { const h = dt / 4; vel += (w * w * (goal - rot) - 2 * z * w * vel) * h; rot += vel * h; }
      if (Math.abs(goal - rot) < .0004 && Math.abs(vel) < .002) { rot = goal; vel = 0; } else busy = true;
    } else busy = true;
    // On a phone there is no pointer, so turning the dial and scrolling move the light.
    const e = 1 - Math.exp(-dt / .15), lx = light.tx + Math.max(-.5, Math.min(.5, vel * .10)), ly = light.ty;
    light.x += (lx - light.x) * e; light.y += (ly - light.y) * e; if (Math.hypot(lx - light.x, ly - light.y) > .002) busy = true;
    if (wake < 1) { wake = Math.min(1, wake + real / 1.6); busy = true; }
    shine = 1 - Math.pow(1 - wake, 4);
    place(); if (gl) gl(); if (wake < 1 || opening) { box.style.setProperty('--shine', shine.toFixed(3)); if (wake === 1) { opening = false; root.remove('opening'); } }
    if (busy) requestAnimationFrame(frame); else on = false;
  };
  const run = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(frame); } };

  // Turn by dragging or tap a star. The page still scrolls up and down on a phone.
  const ang = e => { const b = box.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height * .5982, e.clientX - b.left - b.width / 2); };
  box.addEventListener('pointerdown', e => { if (e.button) return; drag = { a: ang(e), x: e.clientX, y: e.clientY, star: e.target.closest('.star'), moved: false, t: performance.now() }; });
  addEventListener('pointermove', e => {
    if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.moved) { drag.moved = true; box.setPointerCapture(e.pointerId); box.classList.add('drag'); run(); }
    const a = ang(e), n = performance.now(); let d = a - drag.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    drag.a = a; rot += d; vel = vel * .6 + .4 * d / Math.max(.008, (n - drag.t) / 1000); drag.t = n;
    const k = closest(rot); if (k !== sel) { sel = k; say(); }
  });
  const closest = r => { let b = 0, m = 9; P.forEach((p, i) => { const d = Math.abs(((r - p.a) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); if (d < m) { m = d; b = i; } }); return b; };
  const end = e => {
    if (!drag) return; const g = drag; drag = null; box.classList.remove('drag');
    if (g.moved) { vel = Math.max(-9, Math.min(9, vel)); go(closest(rot + vel * .16)); } else if (e.type === 'pointerup' && g.star) go(+g.star.dataset.i);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);

  // The light follows the mouse.
  if (matchMedia('(hover: hover)').matches) first.addEventListener('pointermove', e => {
    if (still.matches || drag) return; const b = box.getBoundingClientRect();
    let x = (e.clientX - b.left - b.width / 2) / innerWidth * 2.1, y = -(e.clientY - b.top - b.height * .6) / innerHeight * 2; const m = Math.hypot(x, y);
    if (m < .45) { x *= .45 / (m || 1); y *= .45 / (m || 1); } else if (m > 1.1) { x *= 1.1 / m; y *= 1.1 / m; }
    light.tx = x; light.ty = y; run();
  });
  first.addEventListener('pointerleave', () => { [light.tx, light.ty] = rest; run(); });
  addEventListener('dial-scroll', e => { if (still.matches) return; const p = e.detail; light.tx = rest[0] + p * 1.5; light.ty = rest[1] - p * .5; run(); });

  const fit = () => { unit = box.clientWidth / 5.24; if (gl) gl.size(); place(); if (gl) gl(); };
  new ResizeObserver(fit).observe(box);

  // A small shader turns the net and moves the light over the metal. Without it, the two pictures still turn.
  const V = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
  const F = `precision highp float;varying vec2 v;uniform sampler2D B,N,M;uniform float R,I;uniform vec2 L;
float h(float n){return fract(sin(n)*43758.5453);}
float n1(float x){float i=floor(x);return mix(h(i),h(i+1.),smoothstep(0.,1.,x-i));}
mat2 rt(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float cover(vec2 p,float b){vec2 u=p/4.08+.5;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;return texture2D(N,u,b).a;}
void main(){
  vec2 p=vec2((v.x-.5)*5.24,v.y*6.52-2.62);float r=length(p);vec2 D=normalize(L);mat2 Q=rt(-R);
  vec4 b=texture2D(B,v);vec3 c=b.rgb;
  float limb=smoothstep(2.03,2.06,r)*(1.-smoothstep(2.43,2.46,r)),glass=1.-smoothstep(2.,2.02,r);
  float k=dot(p/max(r,.001),D),w=pow(abs(k),5.)*(k>0.?1.:.6);w*=.8+.45*n1(r*240.);
  c*=mix(vec3(1.),mix(vec3(.84,.79,.70),vec3(1.34,1.33,1.27),w),limb);
  c*=mix(.9+.42*clamp(dot(p,D)*.36,-1.,1.),1.,max(limb,glass));
  float g=exp(-dot(p-L*1.35,p-L*1.35)*.5);
  c=mix(c,c*(.80+.42*g)+vec3(.008,.002,.020)*g*b.a,glass);
  float s=0.;vec2 o=L*.075;s+=cover(Q*(p+o),2.5)*.4;s+=cover(Q*(p+o*1.35+vec2(.02,-.01)),3.)*.2;s+=cover(Q*(p+o*.7),2.)*.2;s+=cover(Q*(p+o*1.1+vec2(-.02,.02)),3.)*.2;
  c*=1.-.72*s*(1.-smoothstep(2.0,2.03,r));
  vec2 q=Q*p;float a=cover(q,0.);
  if(a>.003){
    vec3 m=texture2D(M,q/4.08+.5).xyz;vec2 n=rt(R)*(m.xy*2.-1.);float z=sqrt(max(0.,1.-dot(n,n)));
    vec2 f=2.*n*z+p*.42;vec2 d=f-L*.92,e=f-L*1.45;
    float l=.16+.92*exp(-dot(d,d)*1.35)+1.5*exp(-dot(e,e)*8.)+.62*exp(-dot(f+L*.62,f+L*.62)*9.)*smoothstep(.35,.7,length(n))+.30*smoothstep(.55,.95,f.x)*(1.-smoothstep(1.2,1.6,f.x));
    vec3 t=l*mix(vec3(1.10,.70,.34),vec3(1.,.71,.37),smoothstep(.2,.7,l));t=1.-exp(-t*1.62);t=mix(t,vec3(1.,.95,.82),smoothstep(1.05,1.9,l)*.55);
    t*=mix(vec3(.13,.08,.045),vec3(1.),smoothstep(.3,.95,m.z));t=mix(t,texture2D(N,p/4.08+.5).rgb,1.-smoothstep(.155,.175,r));c=c*(1.-a)+t*a;}
  float A=max(b.a,a);c*=mix(.04,1.,I);c+=(h(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))-.5)/255.*A;
  gl_FragColor=vec4(c,A);}`;
  const start = async () => {
    const cv = box.querySelector('canvas'), g = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' }); if (!g) throw Error('no WebGL');
    const im = [...box.querySelectorAll('img')], M = new Image(); M.src = innerWidth < 820 ? 'images/dial-shape-700.webp' : 'images/dial-shape.webp'; im.push(M);
    await Promise.all(im.map(i => i.decode()));
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); return o; };
    const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, V)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, F)); g.linkProgram(pr); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
    const U = n => g.getUniformLocation(pr, n), pow = i => { const n = 1024 * (M.naturalWidth > 1100 ? 2 : 1), c = document.createElement('canvas'); c.width = c.height = n; c.getContext('2d').drawImage(i, 0, 0, n, n); return c; };
    im.forEach((i, k) => {
      g.activeTexture(g.TEXTURE0 + k); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, k < 2);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, k ? pow(i) : i);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      if (k) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, k ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.uniform1i(U('BNM'[k]), k);
    });
    const uR = U('R'), uL = U('L'), uI = U('I');
    const draw = () => { g.uniform1f(uR, base - rot); g.uniform2f(uL, light.x, light.y); g.uniform1f(uI, shine); g.drawArrays(g.TRIANGLES, 0, 3); };
    draw.size = () => { const r = Math.min(devicePixelRatio || 1, 2), w = Math.min(1700, Math.round(box.clientWidth * r)); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 6.52 / 5.24); g.viewport(0, 0, cv.width, cv.height); } };
    cv.addEventListener('webglcontextlost', () => { gl = null; box.classList.remove('live'); place(); });
    gl = draw; draw.size(); if (root.contains('opening')) shine = 0; draw(); box.classList.add('live');
    // The opening, on the first visit only: the light comes up and the net settles.
    try { sessionStorage.dial = 1; } catch (e) { }
    if (root.contains('opening')) { opening = true; rot = goal - 38 * RAD; vel = 0; wake = shine = 0; light.x = .3; light.y = .3; draw(); run(); }
  };
  say(true); fit(); box.classList.add('ready');
  start().catch(e => { root.remove('opening'); console.info('The dial stays in its simple form:', e.message); });
})();
