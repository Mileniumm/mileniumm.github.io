// Sección de diseño del caso ISCGB: versiones de una pantalla y prototipo de un formulario
const $ = (i) => document.getElementById(i);

// Crea un grupo de botones y devuelve la función que marca el activo
const grupo = (caja, nombres, alElegir) => {
  const botones = nombres.map((n, i) => {
    const b = document.createElement('button');
    b.textContent = n;
    b.onclick = () => alElegir(i);
    caja.append(b);
    return b;
  });
  return (i) => botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
};

const VERSIONES = [
  {
    nombre: 'Wireframe',
    img: 'iscgb-wireframe-docente',
    alt: 'Wireframe en grises del panel del docente, con siete zonas numeradas',
    txt: 'Sin color, para mirar solo el orden: qué se ve primero y qué puede hacer la persona. Los números remiten a las notas del diseño.',
  },
  {
    nombre: 'Figma',
    img: 'iscgb-figma-docente',
    alt: 'Diseño en Figma del panel del docente con los colores del instituto',
    txt: 'Con los colores, la tipografía y los componentes del sistema de diseño.',
  },
  {
    nombre: 'Angular',
    img: 'iscgb-panel-docente',
    alt: 'Panel del docente funcionando en Angular, con un aviso de documento rechazado',
    txt: 'La pantalla funcionando. Al programarla sumé arriba el aviso de documentación rechazada, con el botón para volver a subirla.',
  },
];
const marcarVersion = grupo(
  $('fver'),
  VERSIONES.map((v) => v.nombre),
  (i) => verVersion(i),
);
const verVersion = (i) => {
  const v = VERSIONES[i];
  $('fimg').src = `img/${v.img}.webp`;
  $('fimg').alt = v.alt;
  $('ftxt').textContent = v.txt;
  marcarVersion(i);
};
verVersion(1);

// zonas: [texto, estado al que lleva, x, y, ancho, alto] en px sobre la lámina de 390 de ancho
const ESTADOS = [
  {
    nombre: 'Vacío',
    img: 'vacio',
    alto: 1512,
    alt: 'Formulario vacío: materia, comentario y dos archivos PDF por adjuntar',
    txt: 'La barra de arriba avisa cuántos documentos hacen falta antes de empezar.',
    zonas: [
      ['Adjuntar programa', 2, 101, 932, 188, 42],
      ['Adjuntar analítico', 2, 101, 1232, 188, 42],
      ['Enviar solicitud', 1, 37, 1355, 316, 42],
    ],
  },
  {
    nombre: 'Con errores',
    img: 'errores',
    alto: 1604,
    alt: 'Formulario con errores: falta la materia, un archivo no es PDF y falta el analítico',
    txt: 'Cada error aparece debajo de su campo y dice cómo resolverlo.',
    zonas: [
      ['Adjuntar programa', 2, 101, 954, 188, 42],
      ['Adjuntar analítico', 2, 101, 1298, 188, 42],
      ['Enviar solicitud', 1, 37, 1447, 316, 42],
    ],
  },
  {
    nombre: 'Completo',
    img: 'archivos',
    alto: 1156,
    alt: 'Formulario completo, con la materia escrita y los dos archivos cargados',
    txt: 'Los archivos cargados muestran su nombre y su peso, y se pueden quitar.',
    zonas: [
      ['Quitar programa', 0, 262, 778, 74, 42],
      ['Quitar analítico', 0, 262, 900, 74, 42],
      ['Enviar solicitud', 3, 37, 999, 316, 42],
    ],
  },
  {
    nombre: 'Enviada',
    img: 'enviada',
    alto: 844,
    alt: 'Confirmación de solicitud enviada',
    txt: 'Confirma que llegó y cuenta qué pasa después.',
    zonas: [['Volver a empezar', 0, 37, 428, 316, 42]],
  },
];
const marcarEstado = grupo(
  $('pest'),
  ESTADOS.map((e) => e.nombre),
  (i) => verEstado(i),
);
const verEstado = (i, desdeLamina) => {
  const e = ESTADOS[i],
    im = $('pimg'),
    pct = (n, t) => (n / t) * 100 + '%';
  im.src = `img/iscgb-figma-saberes-${e.img}.webp`;
  im.height = e.alto;
  im.alt = e.alt;
  $('ptxt').textContent = e.txt;
  $('plam').querySelectorAll('button').forEach((b) => b.remove());
  e.zonas.forEach(([texto, destino, x, y, w, h]) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', texto);
    Object.assign(b.style, { left: pct(x, 390), top: pct(y, e.alto), width: pct(w, 390), height: pct(h, e.alto) });
    b.onclick = () => verEstado(destino, true);
    $('plam').append(b);
  });
  $('pscr').scrollTop = 0;
  if (desdeLamina) $('pscr').focus({ preventScroll: true });
  marcarEstado(i);
};
verEstado(0);
