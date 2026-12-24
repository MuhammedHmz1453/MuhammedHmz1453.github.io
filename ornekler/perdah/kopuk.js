// Perdah: tıraş köpüğü. Köpüğün yüksekliği küçük bir ızgarada tutulur (h); ustura geçtiği yeri siler, önüne yığar.
// Izgaradan çıkan eğim ve yükseklik ekran kartına verilir; ışık, gölge ve kabarcıklar orada hesaplanır.
window.Kopuk = function (tuval, satirlar) {
  const gl = tuval.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float H,em;
  float r(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float g(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec4 a=texture2D(t,u);vec2 q=u*px;
    vec3 L=normalize(vec3(-.52,-.66,.62));
    vec2 e=vec2(g(q*.55+7.)-g(q*.55+vec2(9.,3.)),g(q*.55+vec2(31.,5.))-g(q*.55+vec2(2.,41.)));
    vec2 e2=vec2(g(q*.17+7.)-.5,g(q*.17+vec2(31.,5.))-.5);
    vec2 n2=a.xy*2.-1.+e*.055+e2*.09;float zz=max(.05,1.-dot(n2,n2));vec3 n=normalize(vec3(n2,sqrt(zz)));
    float h=a.z*H,golge=0.,yer=0.;
    for(int i=1;i<=12;i++){float d=float(i)*em*.0125;float o=texture2D(t,u+L.xy*d/px).z*H;golge=max(golge,(o-h-d*.72)/(em*.03));yer=max(yer,(o-d*.62)/(em*.035));}
    golge=clamp(golge,0.,1.);yer=clamp(yer,0.,1.);
    float d=clamp((dot(n,L)+.32)/1.32,0.,1.);d*=1.-.50*golge;
    float dip=smoothstep(0.,em*.035,h);
    vec3 c=mix(vec3(.60,.50,.56),vec3(1.),smoothstep(.10,.92,d));
    c=mix(c*vec3(1.,.80,.78),c,.35+.65*dip);
    c+=pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),24.)*.10;c-=smoothstep(.80,1.,g(q*.8))*.035;
    float A=a.w,s=yer*.46;
    gl_FragColor=vec4(min(c,1.)*A+vec3(.16,.01,.01)*s*(1.-A),A+s*(1.-A));
  }`;
  const kur = (tip, k) => { const s = gl.createShader(tip); gl.shaderSource(s, k); gl.compileShader(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, kur(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, kur(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const yp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(yp); gl.vertexAttribPointer(yp, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const U = (a) => gl.getUniformLocation(pr, a), sikistir = (x, a, b) => Math.min(b, Math.max(a, x));

  let W = 0, Y = 0, G = 0, K = 0, o = 1, em = 100, HM = 10, h, tam, maske, maskeSay = 1, veri, kirli = null, yuk = null, satir = [];
  let tohum = 7; const rast = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;
  const bul = (a, r) => { // hızlı bulanıklaştırma (üç kutu geçişi)
    const b = new Float32Array(a.length);
    for (let t = 0; t < 3; t++) {
      for (let y = 0; y < K; y++) { let s = 0; const i = y * G; for (let x = -r; x <= r; x++) s += a[i + sikistir(x, 0, G - 1)]; for (let x = 0; x < G; x++) { b[i + x] = s / (2 * r + 1); s += a[i + Math.min(G - 1, x + r + 1)] - a[i + Math.max(0, x - r)]; } }
      for (let x = 0; x < G; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[sikistir(y, 0, K - 1) * G + x]; for (let y = 0; y < K; y++) { a[y * G + x] = s / (2 * r + 1); s += b[Math.min(K - 1, y + r + 1) * G + x] - b[Math.max(0, y - r) * G + x]; } }
    }
    return a;
  };
  const kirlet = (x0, y0, x1, y1) => { x0 = Math.max(0, Math.floor(x0) - 2); y0 = Math.max(0, Math.floor(y0) - 2); x1 = Math.min(G - 1, Math.ceil(x1) + 2); y1 = Math.min(K - 1, Math.ceil(y1) + 2); if (x1 < x0 || y1 < y0) return; kirli = kirli ? [Math.min(kirli[0], x0), Math.min(kirli[1], y0), Math.max(kirli[2], x1), Math.max(kirli[3], y1)] : [x0, y0, x1, y1]; };
  function puf(cx, cy, r, yuks, dizi = h, kay = 0) { // tek köpük topağı; kay: komşusuyla ne kadar kaynaşır
    const x0 = Math.max(0, Math.ceil(cx - r)), x1 = Math.min(G - 1, Math.floor(cx + r)), y0 = Math.max(0, Math.ceil(cy - r)), y1 = Math.min(K - 1, Math.floor(cy + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (d < 1) { const v = yuks * Math.sqrt(1 - d), i = y * G + x, e = dizi[i], f = Math.max(0, kay - Math.abs(v - e)); dizi[i] = Math.min(Math.max(e, HM * .62), Math.max(v, e) + (kay && e ? f * f / kay * .25 : 0)); } }
  }

  function olc() {
    const k = tuval.getBoundingClientRect(); if (!k.width || !k.height) return false;
    W = k.width; Y = k.height; o = Math.min(1.35, 1080 / W); G = Math.round(W * o); K = Math.round(Y * o);
    const dpr = Math.min(2, devicePixelRatio || 1); tuval.width = Math.round(W * dpr); tuval.height = Math.round(Y * dpr);
    const c = document.createElement('canvas'); c.width = G; c.height = K; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(G / W, K / Y); x.fillStyle = '#000';
    satir = satirlar.map((s) => {
      const b = getComputedStyle(s), r = s.getBoundingClientRect(); em = parseFloat(b.fontSize); x.font = `400 ${em}px ${b.fontFamily}`; x.textBaseline = 'alphabetic';
      const m = x.measureText(s.textContent), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent, tb = r.top - k.top + (r.height - a - d) / 2 + a, sol = r.left - k.left;
      x.fillText(s.textContent, sol, tb); return { x0: sol, x1: sol + r.width, y0: tb - m.actualBoundingBoxAscent, y1: tb + 2 };
    });
    // aynı satırda duran parçaları birleştir
    satir = satir.reduce((l, s) => { const p = l[l.length - 1]; if (p && Math.abs(p.y1 - s.y1) < 4) { p.x1 = s.x1; p.y0 = Math.min(p.y0, s.y0); } else l.push(s); return l; }, []);
    const g = x.getImageData(0, 0, G, K).data, e = em * o; maske = new Float32Array(G * K); for (let i = 0; i < maske.length; i++) maske[i] = g[i * 4 + 3] / 255;
    maskeSay = maske.reduce((a, b) => a + (b > .5), 0) || 1;
    // köpük: harfin kabarık hâli + topaklar + yumuşak dalga
    HM = em * .17; tohum = 7; const kb = bul(maske.slice(), Math.max(1, Math.round(e * .013))), gen = bul(maske.slice(), Math.max(1, Math.round(e * .030))), top_ = new Float32Array(G * K), ad = e * .046;
    for (let y = ad / 2; y < K; y += ad) for (let q = ad / 2; q < G; q += ad) { const a = q + (rast() - .5) * ad * 1.2, b = y + (rast() - .5) * ad * 1.2, m = kb[(Math.round(sikistir(b, 0, K - 1))) * G + Math.round(sikistir(a, 0, G - 1))], bu = rast(); if (m > .60) puf(a, b, e * (.036 + .044 * bu), em * (.038 + .036 * bu), top_, em * .05); }
    for (let i = 0; i < top_.length; i += 2) if (maske[i] > .3 && top_[i] < em * .012) puf(i % G, Math.floor(i / G), e * .024, em * .034, top_, em * .02); // açıkta kalan köşeler
    bul(top_, Math.max(1, Math.round(e * .0045)));
    tam = new Float32Array(G * K);
    for (let i = 0; i < tam.length; i++) { const a = sikistir((gen[i] - .22) / .70, 0, 1); tam[i] = Math.max(0, top_[i] * .86 - em * .010) + a * a * (3 - 2 * a) * em * .040; if (tam[i] < em * .004) tam[i] = 0; }
    h = tam.slice(); veri = new Uint8Array(G * K * 4); yuk = null;
    gl.viewport(0, 0, tuval.width, tuval.height); gl.uniform2f(U('px'), W, Y); gl.uniform1f(U('H'), HM); gl.uniform1f(U('em'), em);
    kirli = null; kirlet(0, 0, G, K); isle(true); return true;
  }
  function isle(ilk) { // değişen dikdörtgeni ekran kartına yolla ve çiz
    if (kirli) {
      const [x0, y0, x1, y1] = kirli, w = x1 - x0 + 1, b = y1 - y0 + 1, d = ilk ? veri : new Uint8Array(w * b * 4); let j = 0; const eg = o * .5;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * G + x, v = h[i], dx = (h[x ? i - 1 : i] - h[x < G - 1 ? i + 1 : i]) * eg, dy = (h[y ? i - G : i] - h[y < K - 1 ? i + G : i]) * eg, u = 127 / Math.sqrt(1 + dx * dx + dy * dy);
        d[j++] = 128 + dx * u; d[j++] = 128 + dy * u; d[j++] = Math.min(255, v / HM * 255); const a = sikistir((v - em * .0035) / (em * .009), 0, 1); d[j++] = 255 * a;
      }
      if (ilk) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, G, K, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); else gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, w, b, gl.RGBA, gl.UNSIGNED_BYTE, d);
      kirli = null;
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // Ustura: ağız dik durur (üst ucu y, boyu b). Önceki yerden yenisine kadar olan köpüğü alır.
  function kes(ax, ay, bx, by, b) {
    ax *= o; ay *= o; bx *= o; by *= o; const n = Math.round(b * o); if (!yuk || yuk.length !== n) yuk = new Float32Array(n);
    const yon = bx >= ax ? 1 : -1, adim = Math.max(1, Math.round(Math.abs(bx - ax))), kal = Math.max(2, Math.round(em * o * .012)); let alinan = 0;
    for (let s = 0; s <= adim; s++) {
      const t = s / adim, cx = Math.round(ax + (bx - ax) * t), cy = Math.round(ay + (by - ay) * t);
      for (let j = 0; j < n; j++) {
        const y = cy + j; if (y < 0 || y >= K) continue;
        for (let k = 0; k < kal; k++) { const x = cx - k * yon; if (x < 0 || x >= G) continue; const i = y * G + x; if (h[i]) { alinan += h[i]; yuk[j] = Math.min(em * .55, yuk[j] + h[i] * .06); h[i] = 0; } }
        yuk[j] *= .9985;
      }
      // kesiğin kenarı hafif yuvarlanır
      for (const y of [cy - 1, cy - 2, cy + n, cy + n + 1]) { const i = y * G + cx; if (y >= 0 && y < K && cx >= 0 && cx < G) h[i] = Math.min(h[i], tam[i] * (y === cy - 1 || y === cy + n ? .62 : .88)); }
    }
    // öne yığılan köpük
    const cx = Math.round(bx), cy = Math.round(by); let gx = 0;
    for (let j = 0; j < n; j++) {
      const y = cy + j; if (y < 0 || y >= K) continue; let or = 0, c = 0; for (let q = -5; q <= 5; q++) if (yuk[j + q] !== undefined) { or += yuk[j + q]; c++; } or /= c;
      const gen = Math.min(em * o * .095, or * o * .42) * (.85 + .25 * Math.sin(j * .13) * Math.sin(j * .05 + 1)) * Math.sqrt(Math.sin(Math.PI * (j + .5) / n)); gx = Math.max(gx, gen); if (gen < 1.5) continue;
      for (let k = 1; k < gen; k++) { const x = cx + k * yon; if (x < 0 || x >= G) break; const q = k / gen * 2 - 1, v = Math.sqrt(Math.max(0, 1 - q * q)) * gen / o * .62, i = y * G + x; h[i] = Math.max(h[i], v + Math.min(h[i], tam[i]) * .6); }
    }
    kirlet(Math.min(ax, bx) - kal - 2 - gx, Math.min(ay, by) - 3, Math.max(ax, bx) + kal + 2 + gx, Math.max(ay, by) + n + 3); return alinan > 4;
  }
  function sur(x, y, r) { // fırça: birkaç topak bırakır
    x *= o; y *= o; r *= o; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r * .8, b = Math.random(); puf(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (.42 + .30 * b), em * (.045 + .035 * b), h, em * .05); }
    kirlet(x - r * 1.4, y - r * 1.4, x + r * 1.4, y + r * 1.4);
  }
  return {
    olc, ciz: isle, kes, sur, birak() { yuk = null; }, get satir() { return satir; }, get em() { return em; }, get W() { return W; }, get Y() { return Y; },
    oran() { let s = 0; const e = em * .006; for (let i = 0; i < h.length; i++) if (maske[i] > .5 && h[i] < e) s++; return s / maskeSay; },
    erit(t) { for (let i = 0; i < h.length; i++) h[i] *= t; kirlet(0, 0, G, K); },
    temizle() { h.fill(0); kirlet(0, 0, G, K); },
    kopur(on, k) { // köpüğü soldan sağa geri getirir; on: 0..1
      const s = on * (G + 160 * o); for (let y = 0; y < K; y++) for (let x = 0; x < G; x++) { const i = y * G + x, a = sikistir((s - x) / (160 * o), 0, 1), v = tam[i] * a * (2 - a); if (v > h[i] || k) h[i] = Math.max(v, k ? 0 : h[i]); } kirlet(0, 0, G, K);
    },
  };
};
