/* ============================================================
   DATOS DEL SITIO  ·  ELAA – Estudio Lirión
   ------------------------------------------------------------
   Lo que cambia con el tiempo: teléfono, correo, redes, equipo y reseñas.
   (Las sedes y sus horarios están en  data/sedes.js ;
    los servicios en  data/servicios.js .)
   ============================================================ */

window.SITIO = {
  nombre: "Estudio Lirión",
  siglas: "ELAA",
  firma: "Abogados Asociados",
  zonaHoraria: "America/Lima",

  /* WhatsApp: TODOS los botones de la web usan este número.
     "numero" va con el código de país de Perú (51), sin espacios ni signos. */
  whatsapp: {
    numero: "51991181765",
    mostrar: "991 181 765",
    mensajeBase: "Hola, quisiera una primera consulta."
  },

  correo: "estudiolirion@gmail.com",

  /* Mapa de las sedes. "esri" (por defecto) funciona desde cualquier lugar.
     "osm" usa OpenStreetMap: conviene cuando la web ya esté publicada en su propio dominio.
     (Si el elegido no carga, la página prueba el otro sola.) */
  mapa: { proveedor: "esri" },

  /* Redes: según el volante, el usuario es @estudiolirion en Facebook e Instagram.
     Confirmar que estos enlaces abren los perfiles correctos. */
  redes: [
    { nombre: "Facebook",  usuario: "@estudiolirion", url: "https://www.facebook.com/estudiolirion" },
    { nombre: "Instagram", usuario: "@estudiolirion", url: "https://www.instagram.com/estudiolirion" }
  ],

  /* Equipo. "foto": null mientras no haya foto (se muestra un monograma).
     Cuando la tenga, guárdela en web/img/ y escriba, por ejemplo: foto: "img/equipo-anel.jpg"

     VENTANA DE PERFIL (se abre al tocar o hacer clic en la carta del abogado):
     - "perfil": resumen breve. Por ahora dice solo lo que consta (colegiatura y labor en el estudio).
     - "experiencia", "formacion" y "especialidades" están en null A PROPÓSITO: no se inventan años de
       experiencia, títulos ni especialidades de una persona real (sería publicidad engañosa y la
       abogacía la restringe). Cuando tenga los datos REALES y verificables, escríbalos y aparecerán
       solos en la ventana. Ejemplos del formato:
         experiencia: "12 años en derecho de familia",
         formacion: "Abogada por la Universidad …; Maestría en …",
         especialidades: ["Familia", "Civil"]   */
  equipo: [
    {
      tratamiento: "Dra.",
      nombre: "Anel Janet Lirión González",
      iniciales: "AL",
      cargo: "Abogada",
      cal: "82121",
      foto: null,
      perfil: "Abogada del Estudio Lirión, colegiada en el Colegio de Abogados de Lima. Forma parte del equipo que atiende a familias y empresas con total confidencialidad.",
      experiencia: null,
      formacion: null,
      especialidades: null
    },
    {
      tratamiento: "Dr.",
      nombre: "David Ángel Espinal Castro",
      iniciales: "DE",
      cargo: "Abogado",
      cal: "75931",
      foto: null,
      perfil: "Abogado del Estudio Lirión, colegiado en el Colegio de Abogados de Lima. Forma parte del equipo que atiende a familias y empresas con total confidencialidad.",
      experiencia: null,
      formacion: null,
      especialidades: null
    }
  ],

  /* Datos del ESTUDIO que se muestran en la ventana de perfil de cada abogado
     (vienen del volante del estudio; quite o cambie los que ya no apliquen). */
  datosEstudio: [
    ["Estudio", "Más de 10 años ayudando a familias y empresas"],
    ["Atención", "Presencial y virtual, de lunes a sábado"],
    ["Primera consulta", "Sin costo"],
    ["Sede", "Independencia, Lima"]
  ],

  /* Reseñas. Estas 20 son TEXTOS DE EJEMPLO escritos para mostrar cómo se verá la sección:
     la web les pone la etiqueta pequeña «Reseña de ejemplo» mientras tengan  ejemplo: true .
     Para publicar una reseña REAL: cambie "texto", "autor" y "detalle" y BORRE  , ejemplo: true
     (así desaparece la etiqueta). No publique reseñas inventadas como si fueran reales. */
  resenas: [
    { texto: "Me atendí con ellos por un caso de alimentos. Me explicaron todo con calma y siempre supe en qué etapa estaba mi proceso. Muy buen trato.", autor: "María P.", detalle: "Cliente · Derecho de familia", ejemplo: true },
    { texto: "Teníamos un problema de herencia que parecía no tener salida. Nos orientaron paso a paso y con mucha claridad. Los recomiendo.", autor: "Carlos R.", detalle: "Cliente · Derecho civil", ejemplo: true },
    { texto: "Llegué muy preocupado y me atendieron con respeto desde la primera consulta. Me explicaron mis opciones sin presionarme en nada.", autor: "Jorge T.", detalle: "Cliente · Derecho penal", ejemplo: true },
    { texto: "Consulté por un despido. En la primera consulta me aclararon mis derechos y qué documentos reunir. Me respondieron rápido por WhatsApp.", autor: "Rosa M.", detalle: "Cliente · Derecho laboral", ejemplo: true },
    { texto: "Necesitaba orientación sobre mi pensión de la ONP. Me explicaron el trámite en palabras sencillas. Muy amables y profesionales.", autor: "Luis H.", detalle: "Cliente · Derecho previsional", ejemplo: true },
    { texto: "Mi empresa tenía un trámite pendiente con una entidad del Estado. Nos asesoraron con seriedad y cumplieron lo que acordamos.", autor: "Ana C.", detalle: "Cliente · Derecho administrativo", ejemplo: true },
    { texto: "Fue un momento difícil y encontré en el estudio un trato humano y discreto. Me sentí acompañado en todo momento.", autor: "Pedro S.", detalle: "Cliente · Derecho de familia", ejemplo: true },
    { texto: "Me ayudaron a revisar un contrato antes de firmarlo. Atención clara y sin vueltas. Sin duda volvería a consultarles.", autor: "Lucía V.", detalle: "Cliente · Derecho civil", ejemplo: true },
    { texto: "La atención virtual fue muy cómoda: consulté desde mi casa sin perder tiempo de trabajo y me resolvieron todas mis dudas.", autor: "Miguel A.", detalle: "Cliente · Derecho laboral", ejemplo: true },
    { texto: "Me atendí con ellos por un tema de tenencia y régimen de visitas. Siempre me informaron cómo avanzaba mi caso.", autor: "Carmen L.", detalle: "Cliente · Derecho de familia", ejemplo: true },
    { texto: "Muy profesionales y confidenciales. Siempre contestaron mis mensajes y me mantuvieron informado de cada paso.", autor: "José F.", detalle: "Cliente · Derecho penal", ejemplo: true },
    { texto: "Tenía dudas sobre los títulos de un terreno. Me orientaron con paciencia y me explicaron cada documento con detalle.", autor: "Patricia G.", detalle: "Cliente · Derecho civil", ejemplo: true },
    { texto: "Gracias a su orientación entendí mi situación con la AFP y qué pasos seguir. Excelente atención de principio a fin.", autor: "Rafael D.", detalle: "Cliente · Derecho previsional", ejemplo: true },
    { texto: "Buscábamos un estudio serio para asesoría a nuestra empresa. La primera consulta fue sin costo y nos dio mucha confianza.", autor: "Elena Q.", detalle: "Cliente · Derecho administrativo", ejemplo: true },
    { texto: "Me explicaron cómo calcular mis beneficios sociales y qué podía reclamar. Claros, amables y directos.", autor: "Víctor N.", detalle: "Cliente · Derecho laboral", ejemplo: true },
    { texto: "Necesitaba una autorización de viaje para mi hijo y lo resolvieron con rapidez y mucha amabilidad. Gracias.", autor: "Sandra B.", detalle: "Cliente · Derecho de familia", ejemplo: true },
    { texto: "Consulté por una deuda pendiente. Me explicaron mis opciones con honestidad, sin prometer cosas imposibles. Eso se agradece.", autor: "Diego M.", detalle: "Cliente · Derecho civil", ejemplo: true },
    { texto: "Me atendió una abogada muy atenta, que me explicó el proceso con calma. Me quitó mucha angustia desde el primer día.", autor: "Gloria R.", detalle: "Cliente · Derecho penal", ejemplo: true },
    { texto: "Atención cercana y respetuosa. Se nota que se preocupan por las familias. Los recomiendo totalmente.", autor: "Andrés Z.", detalle: "Cliente · Derecho de familia", ejemplo: true },
    { texto: "Trato profesional, respuestas claras y siempre disponibles por WhatsApp. Me sentí en buenas manos.", autor: "Teresa O.", detalle: "Cliente · Derecho laboral", ejemplo: true }
  ]
};
