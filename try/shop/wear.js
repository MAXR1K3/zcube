// 第二版的贴图。两条路算同一个式子：有图形加速用 WebGL；没有，或者中途被系统收走，就用普通计算，不翻格子，直接换。
window.WEAR = (() => {
  const img = (s) => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });
  // 先取成本页自己的 blob，免得沙盒里被当成别的网站的图
  const load = (s) => fetch(s).then((r) => { if (!r.ok) throw r.status; return r.blob(); }).then((b) => img(URL.createObjectURL(b)), () => img(s));
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const pack = (I) => { const c = canvas(2048, 1024), g = c.getContext('2d'); [['M', 0, 0, 1024], ['F', 1024, 0], ['R', 1536, 0], ['U', 0, 512], ['L', 512, 512], ['B', 1024, 512], ['D', 1536, 512]].forEach(([f, x, y, w = 512]) => g.drawImage(I[f], x, y, w, 512)); return c; };

  const hard = () => {
    const S = 840, cv = canvas(S, S), gl = cv.getContext('webgl', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false }); if (!gl) return null;
    const V = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}';
    const F = `precision highp float;varying vec2 v;uniform sampler2D W,K,U,A,B;uniform float t;uniform vec2 at;
    vec3 L(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 G(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
    void main(){vec4 w=texture2D(W,v);vec3 k=L(texture2D(K,v).rgb);vec3 u=floor(texture2D(U,v).rgb*255.+.5);vec3 o;
    if(u.x+u.y+u.z<.5){o=L(w.rgb);}else{float l=floor(u.z/16.);vec2 a=vec2(u.x*16.+l,u.y*16.+u.z-l*16.)/4095.;vec3 c;
    if(t>=1.)c=texture2D(B,a).rgb;else if(t<=0.)c=texture2D(A,a).rgb;else{
    vec2 g=a*vec2(12.,6.);vec2 q=fract(g)-.5;float d=clamp(t*1.75-distance(v,at)*.95-fract(sin(dot(floor(g),vec2(12.9,78.2)))*437.5)*.12,0.,1.);
    float s=abs(cos(d*3.14159));float x=q.x/max(s,.02);vec2 b=(floor(g)+vec2(clamp(x,-.5,.5)+.5,q.y+.5))/vec2(12.,6.);c=d<.5?texture2D(A,b).rgb:texture2D(B,b).rgb;c*=mix(1.,.45+.55*s,step(.001,d)*step(d,.999));if(abs(x)>.5)c=vec3(.05,.055,.08);}
    o=k+(L(w.rgb)-k)*L(c);}gl_FragColor=vec4(G(o),w.a);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, V)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0);
    'WKUAB'.split('').forEach((n, i) => gl.uniform1i(gl.getUniformLocation(P, n), i)); const ut = gl.getUniformLocation(P, 't'), ua = gl.getUniformLocation(P, 'at');
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    return {
      kind: 'gl', cv, gl, side: S,
      tex(im, near) { const t = gl.createTexture(), f = near ? gl.NEAREST : gl.LINEAR; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; },
      free(t) { gl.deleteTexture(t); },
      draw(out, p, A, B, t = 1, at = [.5, .5]) { const Q = this.side; if (cv.width !== Q) cv.width = cv.height = Q; [...p, A, B].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); gl.uniform1f(ut, t); gl.uniform2f(ua, at[0], at[1]); gl.viewport(0, 0, Q, Q); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); const g = out.getContext('2d'); g.clearRect(0, 0, out.width, out.height); g.drawImage(cv, 0, 0, out.width, out.height); }
    };
  };
  const soft = () => {
    const S = 560, cv = canvas(S, S), L = Float32Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }), G = Uint8ClampedArray.from({ length: 4097 }, (_, i) => { const c = i / 4096; return 255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055) + .5; });
    const read = (im, w, h, near) => { const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = !near; g.drawImage(im, 0, 0, w, h); return { d: g.getImageData(0, 0, w, h).data, w, h }; };
    return {
      kind: 'soft', cv, side: S, free() {}, tex: (im, near) => { const s = (im.width || im.naturalWidth) === 2048; return read(im, s ? 2048 : S, s ? 1024 : S, near); },
      draw(out, [w, k, u], A, B, t = 1) { const o = new ImageData(S, S), d = o.data, W = w.d, K = k.d, U = u.d, R = (t < 1 ? A : B), a = R.d;
        for (let i = 0; i < d.length; i += 4) { d[i + 3] = W[i + 3]; if (!d[i + 3]) continue; const x = U[i], y = U[i + 1], z = U[i + 2]; if (!(x + y + z)) { d[i] = W[i]; d[i + 1] = W[i + 1]; d[i + 2] = W[i + 2]; continue; } const l = z >> 4, q = (((y * 16 + (z & 15)) / 4095 * (R.h - 1) | 0) * R.w + ((x * 16 + l) / 4095 * (R.w - 1) | 0)) * 4; for (let c = 0; c < 3; c++) { const n = L[K[i + c]]; d[i + c] = G[(n + (L[W[i + c]] - n) * L[a[q + c]]) * 4096 | 0]; } }
        cv.getContext('2d').putImageData(o, 0, 0); const g = out.getContext('2d'); g.clearRect(0, 0, out.width, out.height); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, out.width, out.height); }
    };
  };
  const api = { load, canvas, pack, parts: {}, lost: [], use(k) { api.e = (k === 'soft' ? null : hard()) || soft(); api.parts = {}; api.e.gl?.canvas.addEventListener('webglcontextlost', (x) => { x.preventDefault(); api.use('soft'); api.lost.forEach((f) => f()); }); return api.e; },
    part: (n) => api.parts[n] ||= Promise.all([load(`fit/${n}-w.webp`), load(`fit/${n}-k.webp`), load(`fit/${n}-u.png`)]).then(([w, k, u]) => [api.e.tex(w), api.e.tex(k), api.e.tex(u, 1)]).catch((e) => { delete api.parts[n]; throw e; }) };
  api.use(/[?&]soft/.test(location.search) ? 'soft' : ''); return api;
})();

// —— 颜色：按人眼看到的明暗和鲜艳程度算
window.TONE = (() => {
  const lin = (v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = (c) => 255 * (c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const lab = (c) => { const [r, g, b] = (typeof c === 'string' ? rgb(c) : c).map(lin), f = (t) => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, x = f((.4124 * r + .3576 * g + .1805 * b) / .9505), y = f(.2126 * r + .7152 * g + .0722 * b), z = f((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  const lch = (L, C, H) => { for (;; C -= 2) { const y = (L + 16) / 116, x = y + C * Math.cos(H) / 500, z = y - C * Math.sin(H) / 200, f = (t) => t ** 3 > .008856 ? t ** 3 : (t - 16 / 116) / 7.787, X = f(x) * .9505, Y = f(y), Z = f(z) * 1.089, c = [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z]; if (C <= 0 || c.every((v) => v > -.004 && v < 1.004)) return hex(c.map((v) => gam(Math.max(0, Math.min(1, v))))); } };
  const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return .2126 * r + .7152 * g + .0722 * b; }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  return { rgb, hex, lab, lch, ratio, near: (a, b) => Math.hypot((a[0] - b[0]) * .62, a[1] - b[1], a[2] - b[2]) };
})();

// —— 客人自己的图：量明暗、量清晰度、找裁切的位置、挑底色。全在这台设备上算
window.PHOTO = (() => {
  const HOLES = [[1 / 3, 1 / 3], [2 / 3, 1 / 3], [1 / 3, 2 / 3], [2 / 3, 2 / 3]], NEED = 1313 / 2; // 有孔三阶一面 1313 像素；不到一半就提醒，和定制台同一条线
  const read = async (file) => {
    const im = await createImageBitmap(file), k = Math.min(1, 2400 / Math.max(im.width, im.height)), c = WEAR.canvas(Math.max(1, im.width * k | 0), Math.max(1, im.height * k | 0)), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
    const t = WEAR.canvas(72, 72), q = t.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0, 72, 72); const d = q.getImageData(0, 0, 72, 72).data, l = []; let clear = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 128) { clear++; continue; } l.push((d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255); } l.sort((a, b) => a - b); const at = (p) => l[Math.min(l.length - 1, l.length * p | 0)] ?? .5;
    const P = { src: c, w: im.width, h: im.height, logo: clear > 72 * 72 * .04, lo: at(.02), mid: at(.5), hi: at(.985), zoom: 1, x: .5, y: .5, lift: true, cap: 'mosaic' };
    P.need = !P.logo && (P.mid < .27 || P.hi < .6 || P.hi - P.lo < .52); if (!P.need) P.lift = false; if (!P.logo) aim(P); return P;
  };
  // 裁切的方块：zoom 是放大几倍，x、y 是在能挪的范围里挪到哪
  const box = (P, ar = 1) => { const { width: W, height: H } = P.src, s = Math.min(W / ar, H) / P.zoom, w = s * ar; return [(W - w) * P.x, (H - s) * P.y, w, s]; };
  // 四个洞和两道缝不要压在细节最多的地方（眼睛、字）；离中间越远越扣分
  const aim = (P) => {
    const N = 96, k = N / Math.min(P.src.width, P.src.height), W = Math.max(N, Math.round(P.src.width * k)), H = Math.max(N, Math.round(P.src.height * k)), c = WEAR.canvas(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(P.src, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, E = new Float32Array(W * H), Y = (x, y) => { const i = (y * W + x) * 4; return d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 + (d[i] - d[i + 2]) * .3; };
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) E[y * W + x] = Math.hypot(Y(x + 1, y) - Y(x - 1, y), Y(x, y + 1) - Y(x, y - 1)); let mean = 0; for (const e of E) mean += e; mean = mean / E.length || 1;
    const patch = (cx, cy, r) => { let s = 0, n = 0; for (let y = Math.max(0, cy - r | 0); y <= Math.min(H - 1, cy + r); y++) for (let x = Math.max(0, cx - r | 0); x <= Math.min(W - 1, cx + r); x++) { s += E[y * W + x]; n++; } return n ? s / n / mean : 0; };
    let best = [1e9]; const rim = (X, V, s) => { let t = 0; for (let q = .1; q < 1; q += .2) t += patch(X + s * .03, V + q * s, s * .05) + patch(X + s * .97, V + q * s, s * .05); return t / 10; };
    for (const z of [1, 1.12, 1.25]) for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) { const s = N / z, X = (W - s) * i / 8, V = (H - s) * j / 8, hole = HOLES.reduce((a, [u, v]) => a + patch(X + u * s, V + v * s, s * .055), 0) / 4, keep = patch(X + s / 2, V + s / 2, s * .32), v = hole * .8 - keep * .6 + rim(X, V, s) * .5 + (z - 1) * 1.4 + Math.hypot(X + s / 2 - W / 2, V + s / 2 - H * .46) / N * 1.7; if (v < best[0]) best = [v, z, i / 8, j / 8]; } [, P.zoom, P.x, P.y] = best;
  };
  const light = (P) => { if (!P.lift) return null; const flat = P.mid > .5, a = P.lo * (flat ? .6 : .85), s = 1 / Math.max(flat ? .62 : .3, P.hi - a), m = Math.max(.04, Math.min(.96, (P.mid - a) * s)), g = Math.max(.52, Math.min(1.35, Math.log(flat ? .56 : .46) / Math.log(m))); return Uint8ClampedArray.from({ length: 256 }, (_, i) => 255 * Math.max(0, Math.min(1, (i / 255 - a) * s)) ** g); };
  const cut = (P, w, h, ar) => { const c = WEAR.canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), [x, y, sw, sh] = box(P, ar); g.imageSmoothingQuality = 'high'; g.drawImage(P.src, x, y, sw, sh, 0, 0, w, h); const T = light(P); if (T) { const d = g.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { a[i] = T[a[i]]; a[i + 1] = T[a[i + 1]]; a[i + 2] = T[a[i + 2]]; } g.putImageData(d, 0, 0); } return c; };
  const make = (P) => {
    let F, M; const solid = (c) => { const k = WEAR.canvas(512, 512), g = k.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 512, 512); return k; };
    if (P.logo) { // 透明底的标志：铺一层衬得出它的底色，四周留白
      const a = WEAR.canvas(48, 48), g = a.getContext('2d', { willReadFrequently: true }); g.drawImage(P.src, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { s += TONE.lab([d[i], d[i + 1], d[i + 2]])[0]; n++; } const back = s / Math.max(1, n) > 80 ? '#1b2030' : '#ffffff';
      const put = (w, h, q) => { const c = WEAR.canvas(w, h), g = c.getContext('2d'), s = Math.min(w / P.src.width, h / P.src.height) * q * P.zoom; g.fillStyle = back; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(P.src, (w - P.src.width * s) / 2 + (P.x - .5) * w * .5, (h - P.src.height * s) / 2 + (P.y - .5) * h * .5, P.src.width * s, P.src.height * s); return c; }; F = put(512, 512, .8); M = put(1024, 512, .8);
    } else { F = cut(P, 512, 512, 1); M = cut({ ...P, zoom: 1 }, 1024, 512, 2); }
    const s = WEAR.canvas(36, 36), sg = s.getContext('2d', { willReadFrequently: true }); sg.drawImage(F, 0, 0, 36, 36); const a = sg.getImageData(0, 0, 36, 36).data, bins = {}; let mean = 0;
    for (let i = 0; i < a.length; i += 4) { const [L, A, B] = TONE.lab([a[i], a[i + 1], a[i + 2]]), C = Math.hypot(A, B), k = [L / 18 | 0, C < 9 ? 'n' : Math.floor((Math.atan2(B, A) + Math.PI) / .7), C / 30 | 0].join(); mean += L / 1296; const b = bins[k] ||= [0, 0, 0, 0, 0]; b[0] += a[i]; b[1] += a[i + 1]; b[2] += a[i + 2]; b[3]++; b[4] += .4 + C / 32; }
    const top = Object.values(bins).filter((b) => b[3] > 12).sort((x, y) => y[4] - x[4]).slice(0, 4).map((b) => TONE.hex([b[0] / b[3], b[1] / b[3], b[2] / b[3]])), v = top.map(TONE.lab).map(([L, A, B]) => [L, Math.hypot(A, B), Math.atan2(B, A)]).sort((x, y) => y[1] - x[1])[0] || [50, 0, 0];
    // 整屏底色：取图里最鲜的那个色相，明暗反着来。图暗就用亮底，图很亮就用沉一点的底，商品才站得出来
    const [, C, H] = v, gray = C < 9, deep = mean > 71, t = gray ? (deep ? '#8f96a6' : '#d9dce3') : TONE.lch(deep ? (Math.abs(H - 1.05) < .7 ? 70 : 60) : 81, Math.max(26, Math.min(48, C * 1.15)), H), on = gray ? '#14181f' : TONE.lch(deep ? 11 : 17, 18, H), pale = gray ? '#f0f1f4' : TONE.lch(95, 7, H);
    // 顶面和底面：这张图缩成九格，每格一种颜色，正好是一面魔方
    let U = F; if (P.cap === 'mosaic') { if (P.logo) U = solid(top[0] && TONE.lab(top[0])[0] < 92 ? top[0] : v[0] < 92 ? TONE.lch(...v) : '#e8eaef'); else { const m = WEAR.canvas(3, 3), g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; const h = WEAR.canvas(12, 12); h.getContext('2d').drawImage(s, 0, 0, 12, 12); g.drawImage(h, 0, 0, 3, 3); U = WEAR.canvas(512, 512); const q = U.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(m, 0, 0, 512, 512); } }
    const face = P.logo ? 1e9 : box(P)[3] * P.h / P.src.height;
    return { pics: { M, F, R: F, L: F, B: F, U, D: U }, t, on, pale, c: top.length ? top : ['#888888'], blur: face < NEED, thumb: F.toDataURL('image/jpeg', .86) };
  };
  return { read, make, box, HOLES };
})();
