/* Home hero: a laptop in 3D that tilts with the cursor and the scroll. Its screen shows real client sites and
   repaints from one to the next with a liquid seam (one small WebGL shader, no libraries).
   Without WebGL or with reduced motion it stays a still picture. */
(function () {
  var dev = document.querySelector('.dev'); if (!dev) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rig = dev.querySelector('.dev-rig'), cv = dev.querySelector('.dev-gl'), still = dev.querySelector('.dev-still');
  var urlEl = dev.querySelector('.dev-url'), names = (dev.getAttribute('data-urls') || '').split('|');
  var srcs = (dev.getAttribute('data-shots') || '').split('|');
  /* tilt: cursor on desktop, scroll everywhere */
  var tx = 0, ty = 0, cx = 0, cy = 0, sy = 0, raf = 0;
  function apply() {
    raf = 0; cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
    var s = Math.min(1, sy / 520);
    rig.style.transform = 'rotateX(' + (10 - s * 10 + cy * -6).toFixed(2) + 'deg) rotateY(' + (-22 + s * 22 + cx * 10).toFixed(2) + 'deg) translateZ(0)';
    if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) raf = requestAnimationFrame(apply);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(apply); }
  if (!RM) {
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) window.addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; kick(); }, { passive: true });
    window.addEventListener('scroll', function () { sy = window.scrollY; kick(); }, { passive: true });
    kick();
  }
  if (RM || !cv || srcs.length < 2) return;
  var gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform float k,t;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){float w=n(v*4.+t*.6)*.55+n(v*9.-t*.9)*.25;float d=(v.y*.7+v.x*.3+w*.35)-(k*1.6-.3);' +
    'float m=smoothstep(.0,.012,d);vec4 A=texture2D(a,v),B=texture2D(b,v);' +
    'float g=exp(-abs(d)*55.)*step(.001,k)*step(k,.999);vec3 c=mix(B.rgb,A.rgb,m)+vec3(1.,.84,0.)*g*.9;gl_FragColor=vec4(c,1.);}';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  var uA = gl.getUniformLocation(pr, 'a'), uB = gl.getUniformLocation(pr, 'b'), uK = gl.getUniformLocation(pr, 'k'), uT = gl.getUniformLocation(pr, 't');
  gl.uniform1i(uA, 0); gl.uniform1i(uB, 1);
  var tex = [], ready = 0, cur = 0, k = 0, t0 = 0, animating = false, visible = true;
  function size() { var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.max(2, Math.round(r.width * d)); cv.height = Math.max(2, Math.round(r.height * d)); gl.viewport(0, 0, cv.width, cv.height); draw(); }
  function load(i) {
    var im = new Image(); im.onload = function () {
      var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); tex[i] = tx; ready++;
      if (ready === srcs.length) start();
    }; im.src = srcs[i];
  }
  function bind(i, unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[i]); }
  function draw(time) {
    if (ready < srcs.length) return;
    bind(cur, 0); bind((cur + 1) % srcs.length, 1); gl.uniform1f(uK, k); gl.uniform1f(uT, (time || 0) / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function frame(time) {
    if (!t0) t0 = time; var q = Math.min(1, (time - t0) / 1600); k = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
    draw(time);
    if (q < 1) requestAnimationFrame(frame);
    else { cur = (cur + 1) % srcs.length; k = 0; draw(time); animating = false; if (urlEl) urlEl.textContent = names[cur] || ''; }
    if (q > .55 && urlEl && names[(cur + 1) % srcs.length]) urlEl.textContent = names[(cur + 1) % srcs.length];
  }
  function next() { if (animating || !visible || document.hidden || ready < srcs.length) return; animating = true; t0 = 0; requestAnimationFrame(frame); }
  function start() { size(); cv.classList.add('on'); if (still) still.style.visibility = 'hidden'; setInterval(next, 4200); setTimeout(next, 1800); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(dev);
  window.addEventListener('resize', size);
  // load after the page has painted, so the first view stays fast
  var go = function () { for (var i = 0; i < srcs.length; i++) load(i); };
  if (document.readyState === 'complete') setTimeout(go, 300); else window.addEventListener('load', function () { setTimeout(go, 300); });
})();
