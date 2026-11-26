/* Карус · первый экран · общий каркас концептов */
(function () {
  const P = new URLSearchParams(location.search);
  const html = document.documentElement;
  const still = P.has('still');
  const VARS = [['1', 'Город'], ['2', 'Минимал'], ['3', 'Призма'], ['4', 'Экран'], ['5', 'Сутки'], ['6', 'Небо'], ['7', 'Своя конструкция'], ['8', 'Примерка'], ['9', 'Карта'], ['10', 'Форматы'], ['11', 'Небо и щит'], ['12', 'Сумерки и щит'], ['13', 'Облака и волны'], ['14', 'Облака и щит Карус'], ['15', 'Перистые облака и щит'], ['16', 'Ночь → день'], ['17', 'Живые облака'], ['18', 'Облака лентой'], ['19', 'Прелоадеры'], ['20', 'Кнопки akaru'], ['21', 'Плавная загрузка'], ['22', 'Ламели и волны'], ['23', 'Две ссылки']];
  const curN = (location.pathname.match(/v(\d+)\.html/) || [])[1];
  const p = { x: 0, y: 0, tx: 0, ty: 0, px: innerWidth / 2, py: innerHeight / 2, moved: false };
  const K = window.Kit = { still, P, pointer: p, frames: [], scroll: 0, intro: null };
  K.rem = () => innerWidth / 192;
  K.hex = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  K.ease = (t) => 1 - Math.pow(1 - t, 3);
  K.ARR = '<svg viewBox="0 0 13 13" fill="none"><path d="M2 11 11 2M4 2h7v7" stroke="currentColor" stroke-width="1.6"/></svg>';

  /* ---- время суток ---- */
  const autoTime = () => { const h = new Date().getHours(); return h >= 7 && h < 19 ? 'day' : 'night'; };
  K.setTime = (t) => {
    html.dataset.time = t;
    document.querySelectorAll('[data-settime]').forEach((b) => b.classList.toggle('on', b.dataset.settime === t));
    document.dispatchEvent(new CustomEvent('kit:time', { detail: t }));
  };
  html.dataset.time = P.get('t') || autoTime();

  /* ---- шапка, кнопки, пульт ---- */
  function build() {
    const hdr = document.querySelector('[data-kit-header]');
    if (hdr) {
      hdr.innerHTML =
        '<a class="hdr__logo" href="#" style="--i:0" aria-label="Карус"><img class="b" src="logo_brand.png" alt=""><img class="w" src="logo_white.png" alt=""></a>' +
        '<nav class="hdr__nav" style="--i:1"><a class="pill" href="#"><i></i>Адресная программа</a><a href="#">Конструкции</a><a href="#">Услуги</a><a href="#">Акции</a><a href="#">О компании</a><a href="#">Блог</a><a href="#">Контакты</a></nav>' +
        '<div class="hdr__right" style="--i:2"><a class="hdr__city" href="#">Челябинск<svg viewBox="0 0 10 10" fill="none"><path d="m1.5 3.5 3.5 3.5 3.5-3.5" stroke="currentColor" stroke-width="1.4"/></svg></a>' +
        '<a class="hdr__tel" href="tel:+73517318888">+7 (351) 731-88-88</a><a class="hdr__call" href="#">Заказать звонок</a></div>';
    }
    document.querySelectorAll('.btn[data-arr]').forEach((b) => b.insertAdjacentHTML('beforeend', '<span class="btn__arr">' + K.ARR + K.ARR + '</span>'));
    if (!document.querySelector('.cur')) document.body.insertAdjacentHTML('beforeend', '<div class="cur"><span></span></div>');
    const next = document.querySelector('[data-kit-next]');
    if (next) next.innerHTML = '<div class="next__row"><b>Блок 2</b><span>Здесь начинается строка подбора мест. В концепте стоит заглушка, чтобы было видно, как первый экран уходит при прокрутке и как прячется шапка.</span></div>';
    if (!still) {
      const noTime = document.body.hasAttribute('data-notime');
      const links = VARS.map(([n, t]) => '<a href="v' + n + '.html' + location.search + '" class="' + (n === curN ? 'on' : '') + '">' + n + ' · ' + t + '</a>').join('');
      document.body.insertAdjacentHTML('beforeend', '<div class="demo"><a href="index.html">Все</a>' + links + '<em>|</em>' +
        (noTime ? '' : '<button data-settime="day">День</button><button data-settime="night">Ночь</button>') +
        '<span data-demo-extra></span><button data-replay>Повторить загрузку</button></div>');
      document.querySelectorAll('[data-settime]').forEach((b) => b.addEventListener('click', () => K.setTime(b.dataset.settime)));
      document.querySelector('[data-replay]').addEventListener('click', () => K.replay());
    }
    K.setTime(html.dataset.time);
  }

  /* ---- запуск и повтор загрузки ---- */
  K.ready = () => { html.classList.add('is-ready'); document.dispatchEvent(new Event('kit:ready')); };
  K.start = () => { if (K.intro && !still) K.intro(K.ready); else K.ready(); };
  K.replay = () => {
    scrollTo(0, 0); html.classList.remove('is-ready'); document.dispatchEvent(new Event('kit:reset'));
    void html.offsetWidth; setTimeout(K.start, 120);
  };
  K.count = (el, from, to, dur, done) => {
    const t0 = performance.now();
    (function tick(now) {
      const k = K.clamp((now - t0) / dur, 0, 1);
      el.textContent = Math.round(K.lerp(from, to, K.ease(k)));
      if (k < 1) requestAnimationFrame(tick); else if (done) done();
    })(t0);
  };

  /* ---- курсор, магнит, шапка при прокрутке ---- */
  function wire() {
    const cur = document.querySelector('.cur');
    addEventListener('pointermove', (e) => {
      p.px = e.clientX; p.py = e.clientY; p.tx = (e.clientX / innerWidth - 0.5) * 2; p.ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!p.moved) { p.moved = true; cur.classList.add('is-on'); }
      cur.style.transform = 'translate3d(' + e.clientX + 'px,' + e.clientY + 'px,0)';
    }, { passive: true });
    document.querySelectorAll('[data-cur]').forEach((el) => {
      el.addEventListener('pointerenter', () => { cur.firstChild.textContent = el.dataset.cur; cur.classList.add('is-big'); });
      el.addEventListener('pointerleave', () => cur.classList.remove('is-big'));
    });
    document.querySelectorAll('.btn,.pill,.hdr__call').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = 'translate(' + ((e.clientX - r.left) / r.width - 0.5) * 0.9 + 'rem,' + ((e.clientY - r.top) / r.height - 0.5) * 0.7 + 'rem)';
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
    const hdr = document.querySelector('.hdr'); let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY, heroH = innerWidth * 0.5625;
      K.scroll = K.clamp(y / heroH, 0, 1);
      if (hdr) {
        hdr.classList.toggle('is-hidden', y > last && y > 90);
        hdr.classList.toggle('is-solid', y > heroH * (hdr.dataset.solidAt ? parseFloat(hdr.dataset.solidAt) : 0.82));
      }
      last = y;
      if (still) tick(0);
    }, { passive: true });
    const lastV = ['', '', ''];
    function tick(t) {
      p.x += (p.tx - p.x) * (still ? 1 : 0.07); p.y += (p.ty - p.y) * (still ? 1 : 0.07);
      const mx = p.x.toFixed(3), my = p.y.toFixed(3), sp = K.scroll.toFixed(4);
      if (mx !== lastV[0]) { html.style.setProperty('--mx', mx); lastV[0] = mx; }
      if (my !== lastV[1]) { html.style.setProperty('--my', my); lastV[1] = my; }
      if (sp !== lastV[2]) { html.style.setProperty('--sp', sp); lastV[2] = sp; }
      for (const fn of K.frames) fn(t, p);
    }
    K.tick = tick;
    (function loop(t) { tick(t); if (!still) requestAnimationFrame(loop); })(0);
    if (still) { addEventListener('pointermove', () => tick(0)); document.addEventListener('kit:ready', () => tick(0)); }
  }

  /* ---- живые фирменные волны (WebGL): полосы по линиям уровня шума, как в брендбуке ---- */
  K.waves = (canvas, o) => {
    o = Object.assign({ a: '#281966', b: '#35237F', scale: 0.9, bands: 2.6, gain: 0.34, speed: 1, mouse: 0.16, t0: 9 }, o);
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    const api = { ok: !!gl, set(a, b) { tgt = [K.hex(a), K.hex(b)]; if (still) { col = tgt.map((c) => c.slice()); draw(o.t0 * 1000); } } };
    let col = [K.hex(o.a), K.hex(o.b)], tgt = col.map((c) => c.slice());
    if (!gl) { canvas.style.background = o.a; return api; }
    const ext = gl.getExtension('OES_standard_derivatives');
    const fs = (ext ? '#extension GL_OES_standard_derivatives : enable\n' : '') + 'precision highp float;uniform vec2 uR;uniform float uT;uniform vec2 uM;uniform vec3 uA;uniform vec3 uB;uniform float uS;uniform float uN;uniform float uK;uniform float uF;' +
      'vec2 h(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return -1.0+2.0*fract(sin(p)*43758.5453123);}' +
      'float n(vec2 p){const float K1=0.366025404;const float K2=0.211324865;vec2 i=floor(p+(p.x+p.y)*K1);vec2 a=p-i+(i.x+i.y)*K2;vec2 o=(a.x>a.y)?vec2(1.0,0.0):vec2(0.0,1.0);vec2 b=a-o+K2;vec2 c=a-1.0+2.0*K2;' +
      'vec3 w=max(0.5-vec3(dot(a,a),dot(b,b),dot(c,c)),0.0);vec3 v=w*w*w*w*vec3(dot(a,h(i)),dot(b,h(i+o)),dot(c,h(i+1.0)));return dot(v,vec3(70.0));}' +
      'void main(){vec2 uv=(gl_FragCoord.xy-0.5*uR)/uR.y;vec2 m=(uM-0.5*uR)/uR.y;vec2 d=uv-m;float g=exp(-dot(d,d)*7.0);vec2 q=uv*uS+uK*g*d*4.0;' +
      'float f=n(q+vec2(uT*0.021,uT*0.013))+' + o.gain.toFixed(2) + '*n(q*2.0-vec2(uT*0.017,-uT*0.009));float v=f*uN;float tr=abs(fract(v)-0.5)*2.0;' +
      (ext ? 'float aa=fwidth(v)*1.6+uF;' : 'float aa=0.03+uF;') + 'float s=smoothstep(0.5-aa,0.5+aa,tr);gl_FragColor=vec4(mix(uA,uB,s),1.0);}';
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr); gl.useProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { api.ok = false; canvas.style.background = o.a; return api; }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uR', 'uT', 'uM', 'uA', 'uB', 'uS', 'uN', 'uK', 'uF'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
    const m = { x: 0.5, y: 0.5 };
    function size() {
      const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, o.dpr || 1.5);
      const w = Math.max(2, Math.round(r.width * dpr)), hh = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== hh) { canvas.width = w; canvas.height = hh; gl.viewport(0, 0, w, hh); }
      return r;
    }
    function draw(t) {
      const r = size();
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) col[i][j] += (tgt[i][j] - col[i][j]) * (still ? 1 : 0.06);
      const tx = (p.px - r.left) / r.width, ty = 1 - (p.py - r.top) / r.height;
      m.x += (tx - m.x) * 0.06; m.y += (ty - m.y) * 0.06;
      gl.uniform2f(U.uR, canvas.width, canvas.height); gl.uniform1f(U.uT, (t / 1000) * o.speed + o.t0);
      gl.uniform2f(U.uM, m.x * canvas.width, m.y * canvas.height);
      gl.uniform3fv(U.uA, col[0]); gl.uniform3fv(U.uB, col[1]); gl.uniform1f(U.uS, o.scale); gl.uniform1f(U.uN, o.bands);
      gl.uniform1f(U.uK, p.moved ? o.mouse : 0); gl.uniform1f(U.uF, api.softV || 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    if (still) draw(0); else K.frames.push(draw);
    api.draw = draw;
    return api;
  };

  function boot() {
    build(); wire();
    const go = () => { if (still) { html.classList.add('is-still'); K.ready(); } else setTimeout(K.start, 160); };
    const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.all([fonts, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r)))]).then(go, go);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
