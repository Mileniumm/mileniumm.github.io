// Isla 3D con la casa que se abre. Sin WebGL quedan las dos imágenes y los botones siguen andando.
const $ = (i) => document.getElementById(i),
  hero = document.querySelector('.hero'),
  caja = $('isla'),
  calma = matchMedia('(prefers-reduced-motion:reduce)');
const D = Math.hypot(1, 1, 0.8),
  HZ = Math.SQRT2 / D,
  VT = 0.8 / D,
  TAU = Math.PI * 2;
const CERRADO = { esc: 12.4, c: [0, 0, 0.7] },
  ABIERTO = { esc: 6.9, c: [0.5, 0.95, 1.55] };
const mezcla = (a) => ({
  esc: CERRADO.esc * (ABIERTO.esc / CERRADO.esc) ** a,
  c: CERRADO.c.map((v, i) => v + (ABIERTO.c[i] - v) * a),
});
const girar = ([x, y, z], g) => {
  const c = Math.cos(g),
    s = Math.sin(g);
  return [x * c - y * s, x * s + y * c, z];
};
// Proyección isométrica propia: ubica los carteles con o sin 3D
const plano = ([x, y, z]) => [(x + y) / Math.SQRT2, ((y - x) / Math.SQRT2) * VT + z * HZ];
const CARTELES = [
  { id: 'l1', p: [0.5, 1, 4.5], ab: 0 },
  { id: 'l2', p: [-0.15, -2.95, 0.2], ab: 0 },
  { id: 'l3', p: [4, -0.55, 1.55], ab: 0 },
  { id: 'l4', p: [1.3, 2.4, 1.9], ab: 1 },
  { id: 'l5', p: [-0.3, 0.3, 1.45], ab: 1 },
];
let giro = 0,
  meta = 0,
  abierta = false,
  ap = 0,
  arr = null,
  ult = 0,
  cursor = 0,
  listo = false,
  lento = false,
  flote = 0;
const suave = (a) => (a < 0.5 ? 4 * a * a * a : 1 - (-2 * a + 2) ** 3 / 2);
const carteles = () => {
  const v = mezcla(suave(ap)),
    t = caja.clientWidth,
    k = t / v.esc,
    o = plano(girar(v.c, giro));
  for (const { id, p, ab } of CARTELES) {
    const e = $(id),
      q = plano(girar(p, giro)),
      x = t / 2 + (q[0] - o[0]) * k,
      y = t / 2 - (q[1] - o[1]) * k - flote;
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) translateY(-8px)`;
    e.classList.toggle('ve', abierta === !!ab && Math.abs(ap - (abierta ? 1 : 0)) < 0.35);
  }
};
const abrir = (si) => {
  abierta = si;
  if (si) meta = Math.max(-0.4, Math.min(0.4, ((((meta + Math.PI) % TAU) + TAU) % TAU) - Math.PI));
  hero.classList.toggle('abierta', si);
  $('l1').setAttribute('aria-expanded', si);
  if (calma.matches || !listo) {
    ap = si ? 1 : 0;
    if (!listo) giro = meta = 0;
    carteles();
    pintar();
  }
};
$('l1').onclick = () => {
  abrir(true);
  $('cerrar').focus({ preventScroll: true });
};
$('cerrar').onclick = () => {
  abrir(false);
  $('l1').focus({ preventScroll: true });
};
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && abierta) $('cerrar').click();
});
let medir = () => {},
  pintar = () => {};
carteles();
addEventListener('resize', () => {
  medir();
  carteles();
});
const cargar = async () => {
  if (!self.THREE) return;
  const T = THREE;
  let G;
  try {
    G = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return;
  }
  const b = Uint8Array.from(atob((await (await fetch('modelos/taller.json')).json()).taller), (x) =>
      x.charCodeAt(0),
    ).buffer,
    v = new DataView(b),
    N = v.getUint32(0, true),
    K = v.getUint32(4, true);
  let o = 8 + N * 8;
  const S = new T.Scene(),
    mundo = new T.Group();
  S.add(mundo);
  const [jardin, casa, interior] = Array.from({ length: N }, (_, i) => {
    const n = v.getUint32(8 + i * 8, true),
      m = v.getUint32(12 + i * 8, true),
      p = new Int16Array(b, o, n * 3);
    o += n * 6;
    o += (4 - (o % 4)) % 4;
    const c = new Uint8Array(b, o, n * 4);
    o += n * 4;
    const l = v.getUint32(o, true),
      z = new Uint8Array(b, o + 4, l),
      ix = new Uint32Array(m * 3);
    o += 4 + l;
    for (let j = 0, q = 0, a = 0; j < m * 3; j++) {
      let x = 0,
        s = 0,
        y;
      do {
        y = z[q++];
        x |= (y & 127) << s;
        s += 7;
      } while (y > 127);
      a += x & 1 ? -((x + 1) >> 1) : x >> 1;
      ix[j] = a;
    }
    const g = new T.BufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(
        new Float32Array(p).map((x) => x / K),
        3,
      ),
    );
    g.setAttribute('color', new T.BufferAttribute(c, 4, true));
    g.setIndex(new T.BufferAttribute(ix, 1));
    const q = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true }));
    mundo.add(q);
    return q;
  });
  // el lienzo del atril puede mostrar un dibujo real
  const tela = new T.Mesh(new T.PlaneGeometry(0.88, 0.7), new T.MeshBasicMaterial({ color: '#ffffff' })),
    base = new T.Matrix4()
      .makeTranslation(-0.3, 0.3, 0.17)
      .multiply(new T.Matrix4().makeRotationZ(0.72))
      .multiply(new T.Matrix4().makeScale(0.92, 0.92, 0.92));
  tela.matrixAutoUpdate = false;
  tela.matrix.copy(
    base
      .multiply(new T.Matrix4().makeTranslation(0, -0.165, 1.1))
      .multiply(new T.Matrix4().makeRotationX(Math.PI / 2 - 0.12)),
  );
  tela.visible = false;
  interior.add(tela);
  self.ponerEnAtril = (url) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas');
      c.width = 704;
      c.height = 560;
      const x = c.getContext('2d'),
        k = Math.max(704 / im.width, 560 / im.height);
      x.fillStyle = '#fff';
      x.fillRect(0, 0, 704, 560);
      x.drawImage(im, (704 - im.width * k) / 2, (560 - im.height * k) / 2, im.width * k, im.height * k);
      tela.material.map?.dispose();
      tela.material.map = new T.CanvasTexture(c);
      tela.material.needsUpdate = true;
      tela.visible = true;
      pintar();
    };
    im.src = url;
  };
  // la casa sube girando sobre su propio centro
  const tapa = new T.Group();
  tapa.position.set(0.5, 1, 0);
  casa.position.set(-0.5, -1, 0);
  tapa.add(casa);
  mundo.add(tapa);
  const C = new T.OrthographicCamera(-1, 1, 1, -1, 1, 90);
  C.up.set(0, 0, 1);
  const liso = (c) => new T.MeshBasicMaterial({ color: c }),
    bolita = new T.IcosahedronGeometry(1, 3);
  const humo = [0, 0.33, 0.66].map((f) => {
    const s = new T.Mesh(bolita, new T.MeshBasicMaterial({ color: '#fff1ee', transparent: true }));
    s.userData.f = f;
    mundo.add(s);
    return s;
  });
  // hilos de agua que bajan por la cascada
  const an = -0.8,
    rr = 4.75 + 0.28 * Math.sin(2 * an + 0.6) + 0.2 * Math.sin(3 * an + 2.1) + 0.08 * Math.sin(5 * an),
    hilos = Array.from({ length: 9 }, (_, i) => {
      const u = (i / 8 - 0.5) * 0.68,
        m = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.3), liso('#eefaff')),
        q = rr + 0.245;
      m.position.set(Math.cos(an) * q - Math.sin(an) * u, Math.sin(an) * q + Math.cos(an) * u, 0);
      m.userData.f = (i * 0.377) % 1;
      mundo.add(m);
      return m;
    });
  const ala = (r, e) => {
    const s = new T.Shape();
    s.absellipse(r * 0.95, 0, r, r * e, 0, TAU);
    return new T.ShapeGeometry(s, 20);
  };
  const polis = [
    [3.7, 3.1, 0.28, 0],
    [4.5, 2.1, -0.2, 2.4],
  ].map(([r, z, w, f]) => {
    const g = new T.Group(),
      alas = [1, -1].map((l) => {
        const a = new T.Group();
        for (const [t, e, c, y] of [
          [0.34, 0.75, '#fff7ea', 0.1],
          [0.2, 0.85, '#ffc857', -0.24],
        ]) {
          const q = new T.Mesh(ala(t, e), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
          q.position.y = y;
          a.add(q);
        }
        a.scale.x = l;
        g.add(a);
        return a;
      }),
      cu = new T.Mesh(bolita, liso('#6a4478'));
    cu.scale.set(0.064, 0.27, 0.064);
    g.add(cu);
    mundo.add(g);
    return { g, alas, r, z, w, f };
  });
  const animar = (s) => {
    const a = suave(ap);
    humo.forEach((q) => {
      const u = (s * 0.12 + q.userData.f) % 1;
      q.position.set(1.45 + Math.sin(u * 5) * 0.18 + u * 0.5, 1.9 + u * 0.2, 4.75 + u * 1.7);
      q.scale.setScalar(0.16 + u * 0.26);
      q.material.opacity = Math.min(1, (1 - u) * 1.6) * (1 - Math.min(1, ap * 4));
      q.visible = ap < 0.25;
    });
    hilos.forEach((m) => {
      const u = (s * 0.55 + m.userData.f) % 1;
      m.position.z = -0.15 - u * 1.8;
      m.scale.z = 0.6 + Math.sin(u * Math.PI) * 1.1;
    });
    polis.forEach(({ g, alas, r, z, w, f }) => {
      const q = s * w + f;
      g.position.set(
        Math.cos(q) * r * (1 + a * 0.25),
        Math.sin(q) * r * (1 + a * 0.25),
        z + Math.sin(s * 1.3 + f) * 0.35,
      );
      g.scale.setScalar(1 - a * 0.55);
      g.rotation.set(0.35, 0, w > 0 ? q : q + Math.PI);
      alas.forEach((e, i) => (e.rotation.y = (i ? 1 : -1) * (0.35 + Math.sin(s * 9 + f) * 0.75)));
    });
    interior.visible = ap > 0;
    tapa.visible = ap < 0.98;
    tapa.position.z = 4.2 * a;
    tapa.rotation.z = a * 0.9;
    tapa.scale.setScalar(Math.max(0.001, 1 - a ** 2.2));
  };
  medir = () => {
    G.setPixelRatio(lento ? 0.8 : Math.min(devicePixelRatio, 2));
    G.setSize(hero.clientWidth, hero.clientHeight, false);
    pintar();
  };
  pintar = () => {
    const v = mezcla(suave(ap)),
      t = caja.clientWidth,
      k = t / v.esc,
      cx = caja.offsetLeft + t / 2,
      cy = caja.offsetTop + t / 2 - flote,
      W = hero.clientWidth,
      H = hero.clientHeight;
    mundo.rotation.z = giro;
    animar(performance.now() / 1000);
    C.left = -cx / k;
    C.right = (W - cx) / k;
    C.top = cy / k;
    C.bottom = -(H - cy) / k;
    C.updateProjectionMatrix();
    const c = girar(v.c, giro);
    C.position.set(c[0] + 40 / D, c[1] - 40 / D, c[2] + 32 / D);
    C.lookAt(...c);
    G.render(S, C);
  };
  G.domElement.id = 'lienzo';
  caja.before(G.domElement);
  listo = true;
  medir();
  hero.classList.add('con3d');
  $('pista').hidden = false;
  dispatchEvent(new Event('tallerlisto'));
};
// Un solo bucle: suaviza todo y dibuja solo si hace falta
let visible = true,
  t0 = 0,
  lentos = 0,
  cuadros = 0;
const ojo = new IntersectionObserver((e) => {
  visible = e[0].isIntersecting;
});
ojo.observe(caja);
const bucle = (t) => {
  requestAnimationFrame(bucle);
  if (!visible || document.hidden || !listo) {
    t0 = 0;
    return;
  }
  const dt = t0 ? t - t0 : 16;
  t0 = t;
  if (cuadros++ < 120 && cuadros > 8 && dt > 75 && ++lentos === 25 && !lento) {
    lento = true;
    medir();
  }
  const quieto = calma.matches || lento,
    va = quieto || arr || abierta ? 0 : Math.sin(t / 3800) * 0.1,
    f = meta + cursor * (abierta ? 0.14 : 0.38) + va,
    d = f - giro,
    da = (abierta ? 1 : 0) - ap;
  if (quieto && Math.abs(d) < 0.0008 && !da) return;
  giro += calma.matches ? d : d * (1 - Math.exp(-dt / 140));
  ap += Math.sign(da) * Math.min(Math.abs(da), Math.min(dt, 80) / 1150);
  flote = quieto ? 0 : (1 - ap) * (Math.sin(t / 1700) * 7 + 7);
  pintar();
  carteles();
};
requestAnimationFrame(bucle);
let movio = 0;
caja.addEventListener('pointerdown', (e) => {
  movio = 0;
  if (e.button || !listo) return;
  arr = e.pointerId;
  ult = e.clientX;
});
addEventListener('pointermove', (e) => {
  if (arr === e.pointerId) {
    const d = e.clientX - ult;
    ult = e.clientX;
    movio += Math.abs(d);
    if (movio > 5) {
      caja.classList.add('gira');
      meta += (d / caja.clientWidth) * (abierta ? 1.6 : 4);
      if (abierta) meta = Math.max(-0.45, Math.min(0.45, meta));
    }
  } else if (e.pointerType === 'mouse' && arr === null) cursor = (e.clientX / innerWidth) * 2 - 1;
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, (e) => {
    if (e.pointerId === arr) {
      arr = null;
      caja.classList.remove('gira');
    }
  });
caja.addEventListener(
  'click',
  (e) => {
    if (movio > 5) {
      e.preventDefault();
      e.stopPropagation();
      movio = 0;
    }
  },
  true,
);
$('toque').onclick = () => {
  if (!abierta) abrir(true);
};
caja.addEventListener('dragstart', (e) => e.preventDefault());
$('copiar').onclick = async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText('mileprevig@gmail.com');
    b.textContent = '¡Copiado!';
  } catch {
    b.textContent = 'Copialo a mano';
  }
  setTimeout(() => (b.textContent = 'Copiar mail'), 2200);
};
cargar().catch(() => {});
