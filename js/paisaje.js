// Paisaje: cada función dibuja una sola cosa en su grupo
const NS = 'http://www.w3.org/2000/svg',
  $ = (i) => document.getElementById(i);
const el = (p, n, a) => {
  const e = document.createElementNS(NS, n);
  for (const k in a) e.setAttribute(k, a[k]);
  p.append(e);
  return e;
};
let sem = 11;
const az = (a = 1, b = 0) => b + (a - b) * ((sem = (sem * 16807) % 2147483647) / 2147483647),
  de = (l) => l[Math.floor(az(l.length))];
const nube = (x, y, k) => {
  const g = el($('nubes'), 'g', { transform: `translate(${x} ${y}) scale(${k})` });
  for (const [c, dy, o] of [
    ['#f28fa9', 10, 0.55],
    ['#ffe3cf', 0, 0.9],
  ])
    el(g, 'path', {
      fill: c,
      opacity: o,
      transform: `translate(0 ${dy})`,
      d: 'M0 40c20-16 50-8 60-22 14-24 56-24 70-4 20-20 60-14 66 8 26-8 44 4 74 18z',
    });
};
[
  [60, 130, 1.3],
  [420, 90, 0.8],
  [980, 60, 0.7],
  [1240, 300, 1.2],
  [560, 250, 0.9],
  [-40, 290, 1],
].forEach((a) => nube(...a));
const pino = (x, y, h, c) =>
  el($('pinos'), 'path', {
    fill: c,
    d: `M${x} ${y - h}l${h * 0.16} ${h * 0.36}h-${h * 0.06}l${h * 0.13} ${h * 0.3}h-${h * 0.07}l${h * 0.12} ${h * 0.34}h-${h * 0.56}l${h * 0.12}-${h * 0.34}h-${h * 0.07}l${h * 0.13}-${h * 0.3}h-${h * 0.06}z`,
  });
for (let x = -40; x < 1640; x += az(34, 15))
  pino(x, az(690, 668), az(90, 38), de(['#6b4899', '#5a3a8a', '#7c57a8']));
for (let i = 0; i < 46; i++) {
  const y = 690 + Math.pow(az(), 1.5) * 170,
    w = (az(130, 30) * (y - 640)) / 110;
  el($('ondas'), 'path', {
    class: i % 3 ? '' : 'brillo',
    fill: de(['#ffe3cf', '#f9c4cf', '#8f6cc4']),
    opacity: az(0.7, 0.25),
    d: `M${az(1600, 640)} ${y}q${w / 2}-5 ${w} 0q-${w / 2} 5-${w} 0z`,
  });
}
for (let x = -80; x < 1680; x += az(13, 5)) {
  const h = az(70, 18) * (x > 1150 ? 1.7 : 1),
    b = az(34, -34),
    y = x > 1150 ? 830 - (x - 1150) * 0.09 : 848;
  el($('pasto'), 'path', {
    fill: de(['#33206c', '#2a1a5c', '#1d1344', '#472c82']),
    d: `M${x} ${y + 30}q${b * 0.2}-${h * 0.7} ${b}-${h + 30}q${-b * 0.3} ${h * 0.5} ${7 - b} ${h + 30}z`,
  });
}
for (let i = 0; i < 26; i++) {
  const x = az(1600),
    y = az(850, 800);
  el($('pasto'), 'circle', { cx: x, cy: y - 20, r: az(6, 3), fill: de(['#f283a8', '#ffc0c4', '#ffd37d']) });
}
for (let i = 0; i < 22; i++) {
  const g = el($('flores'), 'g', { transform: `translate(${az(1500, -200)} 0)` });
  el(g, 'path', {
    class: 'flor',
    fill: de(['#ffd8cf', '#f283a8', '#d9568f']),
    d: 'M0 0c8-8 18-4 16 4s-12 8-16-4z',
    style: `animation-duration:${az(20, 11)}s;animation-delay:-${az(20)}s`,
  });
}
// Encuadre y profundidad
const hero = document.querySelector('.hero'),
  capas = [...document.querySelectorAll('[data-p]')],
  calma = matchMedia('(prefers-reduced-motion:reduce)');
const encuadre = () => {
  const v = hero.clientWidth < hero.clientHeight * 0.95;
  $('esc').setAttribute('viewBox', v ? '180 0 600 900' : '0 0 1600 900');
};
let mx = 0,
  tx = 0,
  rq = 0;
const mover = () => {
    rq = 0;
    tx += (mx - tx) * 0.09;
    const s = Math.min(scrollY, 1000);
    capas.forEach((c) => {
      const p = +c.dataset.p;
      c.style.transform = `translate(${(-tx * p * 0.5).toFixed(2)}px,${(s * (1 - p / 58) * 0.32).toFixed(2)}px)`;
    });
    if (Math.abs(mx - tx) > 0.004) pedir();
  },
  pedir = () => {
    if (!rq && !calma.matches) rq = requestAnimationFrame(mover);
  };
hero.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') {
    mx = (e.clientX / innerWidth) * 2 - 1;
    pedir();
  }
});
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', encuadre);
encuadre();
// Recorrido: las líneas se dibujan al bajar
const ol = document.getElementById('ruta'),
  sv = ol.querySelector('svg');
let trazos = [];
const avance = () => {
  const b = ol.getBoundingClientRect(),
    y = Math.max(0, innerHeight * 0.72 - b.top);
  trazos.forEach((t) => {
    const p = Math.max(0, Math.min(1, (y - t.a) / (t.b - t.a)));
    t.e.style.strokeDashoffset = 1 - p;
  });
  sv.querySelectorAll('circle').forEach((c) =>
    c.setAttribute('fill', +c.getAttribute('cy') <= y ? c.dataset.c : '#ffeadd'),
  );
};
const armar = () => {
  sv.replaceChildren();
  trazos = [];
  const W = ol.clientWidth,
    H = ol.clientHeight,
    ch = innerWidth <= 640,
    m = ch ? 22 : W / 2,
    L = ch ? 8 : m - 70,
    R = ch ? 36 : m + 70,
    j = ol.querySelector('.j').offsetTop;
  const A = '#c93a76',
    C = '#7d57a8',
    B = '#241650',
    un = ch ? j + 20 : j - 14,
    linea = (d, c, a, b) => {
      el(sv, 'path', { d, fill: 'none', stroke: '#e6c3cb', 'stroke-width': 3 });
      const e = el(sv, 'path', {
        d,
        fill: 'none',
        stroke: c,
        'stroke-width': 5,
        pathLength: 1,
        'stroke-dasharray': 1,
        'stroke-dashoffset': 1,
      });
      trazos.push({ e, a, b });
    };
  const lado = (x) =>
    `M${m} 30C${m} 80 ${x} 60 ${x} 110V${un - 90}C${x} ${un - 40} ${m} ${un - 50} ${m} ${un}`;
  linea(`M${m} 0V30`, B, 0, 30);
  linea(lado(L), A, 30, un);
  linea(lado(R), C, 30, un);
  if (ch) linea(`M${m} ${un}V${H - 20}`, B, un, H - 20);
  ol.querySelectorAll('li').forEach((li) => {
    const f = li.classList.contains('f');
    if (f && !ch) return;
    const a = li.classList.contains('a');
    el(sv, 'circle', {
      cx: f ? m : a ? L : R,
      cy: li.offsetTop + (f ? 32 : 18),
      r: 9,
      stroke: f ? B : a ? A : C,
      'stroke-width': 4,
    }).dataset.c = f ? B : a ? A : C;
  });
  avance();
};
const ro = new ResizeObserver(armar);
ro.observe(ol);
addEventListener('scroll', avance, { passive: true });
