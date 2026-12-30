// Vista del caso de estudio: se abre con #caso-iscgb y se cierra con cualquier otra sección
const $ = (i) => document.getElementById(i),
  caso = $('caso'),
  resto = [...document.body.children].filter((e) => e !== caso && !/^(SCRIPT|STYLE)$/.test(e.tagName)),
  tituloWeb = document.title;
let vuelta = 0;
const ver = () => {
  const si = location.hash === '#caso-iscgb';
  if (si === !caso.hidden) return;
  if (si) vuelta = scrollY;
  caso.hidden = !si;
  resto.forEach((e) => (e.hidden = si));
  document.documentElement.style.scrollBehavior = 'auto';
  if (si) {
    scrollTo(0, 0);
    $('ctit').focus({ preventScroll: true });
  } else {
    const d = location.hash.length > 1 && $(location.hash.slice(1));
    d ? d.scrollIntoView() : scrollTo(0, vuelta);
    dispatchEvent(new Event('resize'));
  }
  requestAnimationFrame(() => (document.documentElement.style.scrollBehavior = ''));
};
const ir = (h) => {
  if (location.hash !== h) location.hash = h;
  ver();
};
addEventListener('hashchange', ver);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"],[data-caso]');
  if (!a) return;
  const h = a.dataset.caso !== undefined ? '#caso-iscgb' : a.getAttribute('href');
  if (h === '#caso-iscgb' || !caso.hidden) {
    e.preventDefault();
    ir(h);
  }
});
const ROLES = [
  [
    'Docente',
    'Lo urgente, primero',
    'Si rechazaron un documento, lo ve apenas entra, con el motivo y el botón para volver a subirlo. También completa su legajo, justifica inasistencias, entrega programas y responde a las mesas de examen.',
    'panel-docente',
    'Panel del docente con un documento rechazado',
  ],
  [
    'Alumno',
    'Pensado para el celular',
    'Sube documentos, pide certificados y consulta el calendario de parciales. Una barra le muestra en qué paso está su trámite.',
    'panel-alumno-celular',
    'Panel del alumno en un celular',
    1,
  ],
  [
    'Secretaría',
    'Saber por dónde empezar',
    'Cada tarjeta muestra cuántos documentos hay pendientes, rechazados o aprobados. Desde ahí también se cargan materias, se arman mesas y se limita cuántos parciales hay por día.',
    'control-legajos',
    'Legajos por persona con la cantidad de documentos en cada estado',
  ],
  [
    'Dirección',
    'Decisiones antes que datos',
    'Arriba está lo que necesita una respuesta, después los totales y al final la lista de personas del instituto.',
    'panel-director',
    'Panel de Dirección con justificativos pendientes',
  ],
  [
    'Calendario',
    'Evitar parciales superpuestos',
    'Todos ven qué días están libres, con un parcial o completos. Al llegar al límite que define Secretaría, el día se bloquea.',
    'calendario-parciales',
    'Calendario mensual con días libres, con un parcial y completos',
  ],
];
const elegir = (i) => {
  const [, t, d, f, alt, alto] = ROLES[i];
  $('crt').textContent = t;
  $('crd').textContent = d;
  const im = $('cri');
  im.src = `img/iscgb-${f}.webp`;
  im.alt = alt;
  im.className = alto ? 'alto' : '';
  [...$('ctabs').children].forEach((b, j) => {
    b.setAttribute('aria-selected', i === j);
    b.tabIndex = i === j ? 0 : -1;
  });
};
ROLES.forEach(([n], i) => {
  const b = document.createElement('button');
  b.id = 'crb' + i;
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-controls', 'crol');
  b.textContent = n;
  b.onclick = () => elegir(i);
  $('ctabs').append(b);
});
$('ctabs').onkeydown = (e) => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  const h = [...$('ctabs').children],
    i = (h.indexOf(document.activeElement) + d + h.length) % h.length;
  h[i].focus();
  elegir(i);
};
elegir(0);
$('cmr').oninput = (e) => $('cmodo').style.setProperty('--m', e.target.value + '%');
const fuente = (api) => {
  $('csim').setAttribute('aria-pressed', !api);
  $('capi').setAttribute('aria-pressed', api);
  $('nsim').className = 'nodo ' + (api ? 'off' : 'on');
  $('napi').className = 'nodo ' + (api ? 'on' : 'off');
};
$('csim').onclick = () => fuente(false);
$('capi').onclick = () => fuente(true);
fuente(false);
ver();
