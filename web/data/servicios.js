/* ============================================================
   SERVICIOS DEL ESTUDIO  ·  ELAA – Estudio Lirión
   ------------------------------------------------------------
   Archivo de datos de los servicios. La web lee este archivo y arma sola
   las casillas, el carrusel de la portada, la ventana con el detalle y
   los botones de WhatsApp.

   Campos de cada servicio:
   - nombre   : título (aparece en la casilla)
   - icono    : dibujo de la casilla (i-scale, i-doc, i-users, i-briefcase,
                i-hourglass, i-landmark)
   - resumen  : una frase corta
   - temas    : casos que se atienden (se ven en la ventana de detalle)
   - imagen   : base = ruta de la foto sin el ancho ni ".jpg"
                anchos = tamaños disponibles en la carpeta img/
                alt = descripción de la foto (accesibilidad)
   - mensaje  : texto que llegará escrito en WhatsApp

   Para agregar un servicio, copie un bloque completo { ... } al final.
   Los temas salen del volante del estudio.
   ============================================================ */

window.SERVICIOS = [
  {
    id: "familia",
    nombre: "Derecho de familia",
    icono: "i-users",
    resumen: "Divorcio, alimentos, tenencia y todo lo que afecta a su familia.",
    temas: [
      "Divorcio",
      "Alimentos",
      "Tenencia y régimen de visitas",
      "Patria potestad",
      "Filiación",
      "Violencia familiar",
      "Autorización de viaje de menores"
    ],
    imagen: {
      base: "img/familia",
      anchos: [800, 1600],
      alt: "Un abogado y una clienta revisan documentos en una mesa del estudio."
    },
    mensaje: "Hola, quisiera consultar sobre un caso de Derecho de familia."
  },
  {
    id: "civil",
    nombre: "Derecho civil",
    icono: "i-doc",
    resumen: "Herencias, terrenos, contratos y deudas, con respaldo legal.",
    temas: [
      "Herencias",
      "Títulos y terrenos",
      "Contratos y nulidad de contratos",
      "Desalojos",
      "División de bienes",
      "Cobro de deudas",
      "Rectificación de partidas"
    ],
    imagen: {
      base: "img/civil",
      anchos: [800, 1600],
      alt: "Escritorio con el Código Civil, una estatua de la justicia y una carpeta del estudio."
    },
    mensaje: "Hola, quisiera consultar sobre un caso de Derecho civil."
  },
  {
    id: "penal",
    nombre: "Derecho penal",
    icono: "i-scale",
    resumen: "Asesoría y defensa en procesos penales.",
    temas: [
      "Delitos contra el patrimonio",
      "Delitos contra la vida, el cuerpo y la salud",
      "Delitos sexuales",
      "Delitos contra el honor (querellas y difamación)",
      "Delitos contra la administración pública",
      "Conducción en estado de ebriedad"
    ],
    imagen: {
      base: "img/penal",
      anchos: [800, 1600],
      alt: "Un abogado con un mazo de juez y documentos sobre el escritorio."
    },
    mensaje: "Hola, quisiera consultar sobre un caso de Derecho penal."
  },
  {
    id: "laboral",
    nombre: "Derecho laboral",
    icono: "i-briefcase",
    resumen: "Despidos, beneficios sociales e indemnizaciones.",
    temas: [
      "Despidos",
      "Beneficios sociales",
      "Indemnizaciones"
    ],
    imagen: {
      base: "img/laboral",
      anchos: [800, 1600],
      alt: "Un abogado y una clienta revisan un expediente junto a una estantería de libros."
    },
    mensaje: "Hola, quisiera consultar sobre un caso de Derecho laboral."
  },
  {
    id: "previsional",
    nombre: "Derecho previsional",
    icono: "i-hourglass",
    resumen: "Asesoría en pensiones ONP y AFP.",
    temas: [
      "Pensiones ONP",
      "Pensiones AFP"
    ],
    imagen: {
      base: "img/previsional",
      anchos: [800, 1600],
      alt: "Dos personas firman un documento sobre una carpeta azul del estudio."
    },
    mensaje: "Hola, quisiera consultar sobre un tema de Derecho previsional (pensiones)."
  },
  {
    id: "administrativo",
    nombre: "Derecho administrativo",
    icono: "i-landmark",
    resumen: "Asesoría para empresas y trámites con el Estado.",
    temas: [
      "Derecho administrativo",
      "Asesoría corporativa"
    ],
    imagen: {
      base: "img/administrativo",
      anchos: [800, 1600],
      alt: "Un abogado y una clienta trabajan en una mesa frente a una ventana con vista al Palacio de Justicia."
    },
    mensaje: "Hola, quisiera consultar sobre un tema de Derecho administrativo."
  }
];
