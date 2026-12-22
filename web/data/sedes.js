/* ============================================================
   SEDES DEL ESTUDIO  ·  ELAA – Estudio Lirión
   ------------------------------------------------------------
   Archivo de datos de las sedes. La web arma sola:
   la lista, los marcadores del mapa y la tarjeta con la información.

   Campos de cada sede:
   - nombre        : cómo se llama la sede
   - direccion     : calle y número
   - distrito      : distrito y ciudad
   - horarios      : lista de días y horas (dias: 0 = domingo ... 6 = sábado;
                     abre/cierra en formato de 24 horas)
   - refrigerio    : hora en que la sede cierra para el almuerzo (opcional)
   - telefono      : número que se muestra (y al que se llama)
   - imagen        : foto de la sede. Se guarda en la carpeta  web/sedes/
   - coordenadas   : latitud y longitud (clic derecho en Google Maps → copiar)

   Para agregar otra sede: copie un bloque completo { ... }, péguelo
   al final de la lista (con una coma antes) y cambie sus datos.
   ============================================================ */

window.SEDES = [
  {
    id: "principal",
    nombre: "Local Principal",
    direccion: "Pasaje San Martín 154, Of. 302",
    distrito: "Independencia, Lima",
    horarios: [
      { etiqueta: "Lunes a viernes", dias: [1, 2, 3, 4, 5], abre: "08:00", cierra: "18:00" },
      { etiqueta: "Sábados",         dias: [6],             abre: "09:00", cierra: "17:00" }
    ],
    refrigerio: { desde: "13:00", hasta: "14:00" },
    telefono: "991 181 765",
    imagen: "sedes/local-principal.jpg",
    coordenadas: { latitud: -11.988979102973715, longitud: -77.05875855801993 }
  }
];
