// Galería: los datos, el dibujo de las piezas, la física y el visor están separados
const $ = (i) => document.getElementById(i),
  mesa = $('mesa'),
  calma = matchMedia('(prefers-reduced-motion:reduce)');
const COSAS = [
  ['gato', 398, 276, 1, 'r'],
  ['lata1', 270, 390, 0.66],
  ['lata2', 270, 390, 0.66],
  ['maceta', 189, 395, 0.62],
  ['pinceles', 150, 395, 0.6],
  ['flor', 400, 353, 0.55, 'c'],
  ['polilla', 398, 298, 0.68, 'r'],
  ['flor', 400, 353, 0.42, 'c'],
].map(([f, w, h, k, forma], i) => ({ id: 'c' + i, src: 'img/' + f + '.webp', w, h, k, forma, cosa: true }));
let dibujos = [],
  piezas = [],
  modo = calma.matches || !self.Matter ? 'ordena' : 'juega',
  actual = 0;
// ---------- piezas ----------
const crear = (d) => {
  const e = document.createElement(d.cosa ? 'div' : 'button');
  e.className = 'pieza ' + (d.cosa ? 'cosa' : d.alfa ? 'recorte' : 'papel');
  const im = new Image();
  im.src = d.src;
  im.alt = d.cosa ? '' : d.titulo || 'Dibujo';
  im.draggable = false;
  e.append(im);
  if (!d.cosa) {
    const c = document.createElement('span');
    c.className = 'cap';
    c.textContent = d.titulo || '';
    e.append(c);
  } else e.setAttribute('aria-hidden', 'true');
  mesa.append(e);
  return { d, e, cuerpo: null, w: 0, h: 0 };
};
const medida = (d, b) => {
  const a = d.w / d.h,
    q = b * (d.cosa ? d.k : 1),
    m = d.cosa || d.alfa ? 0 : 14;
  return [q * Math.sqrt(a) + m, q / Math.sqrt(a) + m];
};
const armar = () => {
  const antes = new Map(piezas.map((p) => [p.d.id, p])),
    lista = [...dibujos.map((d, i) => [i, d]), ...COSAS.map((d, i) => [i + 0.5, d])]
      .sort((a, b) => a[0] - b[0])
      .map((x) => x[1]);
  piezas = lista.map((d) => {
    const p = antes.get(d.id);
    if (!p) return crear(d);
    antes.delete(d.id);
    p.d = d;
    const c = p.e.querySelector('.cap');
    if (c) {
      c.textContent = d.titulo || '';
      p.e.firstChild.alt = d.titulo || 'Dibujo';
    }
    return p;
  });
  antes.forEach((p) => {
    Fisica.sacar(p);
    p.e.remove();
  });
  acomodar();
};
const acomodar = () => {
  mesa.className = modo;
  for (const [b, m] of [
    ['bjugar', 'juega'],
    ['bordenar', 'ordena'],
  ])
    $(b).setAttribute('aria-pressed', modo === m);
  $('bsacudir').hidden = modo !== 'juega';
  modo === 'juega' ? Fisica.arrancar() : (Fisica.frenar(), grilla());
};
// ---------- vista ordenada ----------
const grilla = () => {
  const W = mesa.clientWidth,
    g = W < 560 ? 14 : 24,
    an = Math.min(1240, W - 2 * Math.max(W * 0.05, 16)),
    n = W < 560 ? 2 : W < 1000 ? 3 : 4,
    cw = (an - g * (n - 1)) / n,
    x0 = (W - an) / 2,
    alto = Array(n).fill(24);
  piezas
    .filter((p) => !p.d.cosa)
    .forEach((p) => {
      const c = alto.indexOf(Math.min(...alto)),
        h = (cw * p.d.h) / p.d.w;
      poner(p, cw, h);
      p.e.style.transform = `translate(${x0 + c * (cw + g)}px,${alto[c]}px)`;
      alto[c] += h + g + 26;
    });
  mesa.style.height = Math.max(...alto) + 40 + 'px';
};
const poner = (p, w, h) => {
  p.w = w;
  p.h = h;
  p.e.style.width = w + 'px';
  p.e.style.height = h + 'px';
};
// ---------- física ----------
const Fisica = (() => {
  const M = self.Matter;
  if (!M) return { arrancar() {}, frenar() {}, sacar() {}, sacudir() {} };
  const { Engine, Bodies, Body, Composite, Constraint, Sleeping } = M,
    motor = Engine.create({ enableSleeping: true });
  motor.gravity.y = 1.15;
  let paredes = [],
    cae = false,
    visto = false,
    rq = 0,
    t0 = 0,
    resto = 0,
    mano = null;
  const dibujar = () =>
    piezas.forEach((p) => {
      const b = p.cuerpo;
      if (b)
        p.e.style.transform = `translate(${(b.position.x - p.w / 2).toFixed(1)}px,${(b.position.y - p.h / 2).toFixed(1)}px) rotate(${b.angle.toFixed(4)}rad)`;
    });
  const paso = (t) => {
      rq = 0;
      if (!cae || !visto || document.hidden) {
        t0 = 0;
        return;
      }
      resto += Math.min(50, t0 ? t - t0 : 16);
      t0 = t;
      while (resto >= 16.67) {
        Engine.update(motor, 16.67);
        resto -= 16.67;
      }
      const W = mesa.clientWidth,
        H = mesa.clientHeight;
      piezas.forEach((p) => {
        const b = p.cuerpo;
        if (b && (b.position.y > H + 300 || b.position.x < -300 || b.position.x > W + 300)) {
          Body.setPosition(b, { x: W / 2, y: -150 });
          Body.setVelocity(b, { x: 0, y: 0 });
        }
      });
      dibujar();
      if (mano || piezas.some((p) => p.cuerpo && !p.cuerpo.isSleeping)) rq = requestAnimationFrame(paso);
      else t0 = 0;
    },
    seguir = () => {
      rq || (rq = requestAnimationFrame(paso));
    };
  const cuerpo = (p, i, W) => {
    const o = { restitution: 0.32, friction: 0.45, frictionAir: 0.012, density: 0.001 },
      x = 60 + ((i * 0.618) % 1) * (W - 120),
      y = -120 - i * 95;
    return p.d.forma === 'c'
      ? Bodies.circle(x, y, Math.min(p.w, p.h) * 0.47, o)
      : Bodies.rectangle(x, y, p.w * (p.d.forma === 'r' ? 0.92 : 1), p.h * (p.d.forma === 'r' ? 0.88 : 1), {
          ...o,
          chamfer: { radius: p.d.forma === 'r' ? Math.min(p.w, p.h) * 0.38 : p.d.cosa ? p.w * 0.12 : 8 },
        });
  };
  const arrancar = () => {
    const W = mesa.clientWidth,
      H = Math.max(400, Math.min(720, innerHeight - (mesa.offsetTop - $('ilustraciones').offsetTop) - 8));
    mesa.style.height = H + 'px';
    Composite.clear(motor.world, false);
    paredes = [
      Bodies.rectangle(W / 2, H + 100, W + 800, 200, { isStatic: true, friction: 0.7 }),
      Bodies.rectangle(-100, H / 2 - 1500, 200, H + 4000, { isStatic: true }),
      Bodies.rectangle(W + 100, H / 2 - 1500, 200, H + 4000, { isStatic: true }),
    ];
    Composite.add(motor.world, paredes);
    const n = dibujos.length,
      b =
        Math.max(96, Math.min(215, W * 0.17)) *
        (W < 560 ? 1.12 : 1) *
        Math.min(1, Math.sqrt((W < 560 ? 6 : 9) / Math.max(n, 1)) * 1.05);
    let i = 0;
    piezas.forEach((p) => {
      const saca = W < 560 && p.d.cosa && ['c2', 'c4', 'c7'].includes(p.d.id);
      p.e.hidden = saca;
      p.cuerpo = null;
      if (saca) return;
      poner(p, ...medida(p.d, b));
      p.cuerpo = cuerpo(p, i++, W);
      Body.setAngle(p.cuerpo, Math.sin(i * 2.3) * 0.5);
      Composite.add(motor.world, p.cuerpo);
    });
    cae = true;
    dibujar();
    seguir();
  };
  const frenar = () => {
    cae = false;
    soltar();
    piezas.forEach((p) => {
      p.cuerpo = null;
      p.e.hidden = false;
    });
  };
  const lugar = (e) => {
    const r = mesa.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const soltar = () => {
    if (mano) {
      Composite.remove(motor.world, mano.hilo);
      mano = null;
    }
  };
  mesa.addEventListener('pointerdown', (e) => {
    if (!cae || e.button) return;
    const q = e.target.closest('.pieza'),
      p = piezas.find((p) => p.e === q);
    if (!p?.cuerpo) return;
    const a = lugar(e),
      b = p.cuerpo;
    piezas.forEach((o) => o.cuerpo && Sleeping.set(o.cuerpo, false));
    mano = {
      id: e.pointerId,
      p,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      movio: false,
      hilo: Constraint.create({
        pointA: a,
        bodyB: b,
        pointB: { x: a.x - b.position.x, y: a.y - b.position.y },
        stiffness: 0.09,
        damping: 0.09,
        length: 0,
      }),
    };
    Composite.add(motor.world, mano.hilo);
    mesa.append(p.e);
    seguir();
  });
  addEventListener('pointermove', (e) => {
    if (!mano || e.pointerId !== mano.id) return;
    mano.hilo.pointA = lugar(e);
    if (Math.hypot(e.clientX - mano.x, e.clientY - mano.y) > 7) mano.movio = true;
  });
  for (const n of ['pointerup', 'pointercancel'])
    addEventListener(n, (e) => {
      if (!mano || e.pointerId !== mano.id) return;
      const { p, movio } = mano,
        toque = n === 'pointerup' && !movio;
      soltar();
      const v = p.cuerpo.velocity,
        k = Math.hypot(v.x, v.y);
      if (k > 38) Body.setVelocity(p.cuerpo, { x: (v.x * 38) / k, y: (v.y * 38) / k });
      if (toque) {
        if (p.d.cosa) Body.setVelocity(p.cuerpo, { x: (Math.random() - 0.5) * 8, y: -13 });
        else abrir(p.d.id);
      }
    });
  const ojo = new IntersectionObserver(
    (e) => {
      visto = e[0].isIntersecting;
      if (visto && cae) seguir();
    },
    { threshold: 0.12 },
  );
  ojo.observe(mesa);
  return {
    arrancar,
    frenar,
    sacar(p) {
      if (p.cuerpo) Composite.remove(motor.world, p.cuerpo);
    },
    sacudir() {
      piezas.forEach((p) => {
        if (p.cuerpo) {
          Sleeping.set(p.cuerpo, false);
          Body.setVelocity(p.cuerpo, { x: (Math.random() - 0.5) * 22, y: -10 - Math.random() * 13 });
          Body.setAngularVelocity(p.cuerpo, (Math.random() - 0.5) * 0.3);
        }
      });
      seguir();
    },
  };
})();
// ---------- visor ----------
const visor = $('visor'),
  mostrar = () => {
    const d = dibujos[actual];
    if (!d) return visor.close();
    $('vfoto').src = d.src;
    $('vfoto').alt = d.titulo || 'Dibujo';
    $('vtit').textContent = d.titulo || 'Sin título';
    $('vdat').textContent = [d.tecnica, d.anio].filter(Boolean).join(', ');
    $('vant').hidden = $('vsig').hidden = dibujos.length < 2;
  };
const abrir = (id) => {
    actual = Math.max(
      0,
      dibujos.findIndex((d) => d.id === id),
    );
    mostrar();
    if (!visor.open) visor.showModal();
  },
  mover = (n) => {
    actual = (actual + n + dibujos.length) % dibujos.length;
    mostrar();
  };
mesa.addEventListener('click', (e) => {
  if (modo === 'juega' && e.detail) return;
  const p = piezas.find((p) => p.e === e.target.closest('.pieza'));
  if (p && !p.d.cosa) abrir(p.d.id);
});
$('vant').onclick = () => mover(-1);
$('vsig').onclick = () => mover(1);
$('vcer').onclick = () => visor.close();
visor.addEventListener('click', (e) => {
  if (e.target === visor) visor.close();
});
visor.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowLeft') mover(-1);
  if (e.key === 'ArrowRight') mover(1);
});
$('bjugar').onclick = () => {
  modo = 'juega';
  acomodar();
};
$('bordenar').onclick = () => {
  modo = 'ordena';
  acomodar();
};
$('bsacudir').onclick = () => Fisica.sacudir();
if (!self.Matter) $('bjugar').hidden = true;
let an = 0;
new ResizeObserver(() => {
  const w = mesa.clientWidth;
  if (w && Math.abs(w - an) > 2) {
    const primera = !an;
    an = w;
    if (!primera) acomodar();
  }
}).observe(mesa);
// ---------- lista de dibujos ----------
// Para sumar uno: guardalo en dibujos/ y agregalo en dibujos/dibujos.json
const medidas = (src) =>
  new Promise((bien, mal) => {
    const im = new Image();
    im.onload = () => bien({ w: im.naturalWidth, h: im.naturalHeight });
    im.onerror = mal;
    im.src = src;
  });
const leerDibujos = async () => {
  const lista = await (await fetch('dibujos/dibujos.json')).json();
  const leidos = await Promise.allSettled(
    lista.map(async (d) => {
      const src = 'dibujos/' + d.archivo;
      return { ...d, ...(await medidas(src)), id: d.archivo, src, alfa: !!d.recorte };
    }),
  );
  return leidos.filter((x) => x.status === 'fulfilled').map((x) => x.value);
};
const alAtril = () => {
  const d = dibujos.find((x) => x.atril) || dibujos[0];
  if (d) self.ponerEnAtril?.(d.src);
};
addEventListener('tallerlisto', alAtril);
// Sin dibujos todavía, la sección muestra solo las cosas del taller
const sinDibujos = () => {
  $('ilustraciones').querySelector('h2').textContent = 'Las cosas de mi taller';
  $('gtexto').textContent = 'Agarralas y tiralas, o sacudilas a todas juntas.';
  $('bjugar').hidden = $('bordenar').hidden = true;
  document.querySelector('nav a[href="#ilustraciones"]').hidden = true;
  $('l5').href = '#recorrido';
};
const iniciar = (l) => {
  dibujos = l;
  if (!l.length) sinDibujos();
  armar();
  alAtril();
};
leerDibujos().then(iniciar, () => iniciar([]));
