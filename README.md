# Módulo de Inspecciones de Seguridad — Gestión de Seguridad

Aplicación web full-stack para gestionar inspecciones de seguridad, hallazgos
y generación de informes PDF en una tienda. Construida como prototipo
funcional, pensada para ampliarse con los demás módulos del sistema completo
de prevención de riesgos.

## Stack

- **Frontend:** React + Vite + Tailwind CSS + React Router + Recharts + jsPDF
- **Backend:** Node.js + Express
- **Base de datos:** SQLite (better-sqlite3)
- **Subida de fotos:** Multer
- **Generación de PDF:** jsPDF + jspdf-autotable (en el navegador)

## Estructura de carpetas

```
/cliente              Frontend (React + Tailwind)
  /src
    /components       Componentes reutilizables (layout, dashboard, inspecciones, hallazgos, comunes)
    /pages            Las 5 pantallas del módulo
    /hooks            Hooks de datos (dashboard, inspecciones, hallazgos, constantes, tema, inspector)
    /utils            Cliente HTTP, fechas, semáforo, riesgo, generación de PDF
/servidor             Backend (Express)
  /rutas              Definición de endpoints
  /controladores      Lógica de cada endpoint
  /modelos            Acceso a datos (SQL sobre SQLite)
  /middleware         Subida de fotos (Multer) y manejo de errores
  /config             Conexión a BD, inicialización y constantes del dominio
  /uploads            Fotos subidas (hallazgos y evidencias de cierre)
/base_datos
  schema.sql          Definición de tablas
  datos_prueba.sql    Datos de prueba cargados automáticamente
```

## Instalación

Requiere **Node.js 18+** (probado con Node 22) y npm.

```bash
# 1) Backend
cd servidor
npm install

# 2) Frontend (en otra terminal)
cd cliente
npm install
```

## Ejecución (modo desarrollo)

Se necesitan **dos terminales** abiertas simultáneamente:

```bash
# Terminal 1 — Backend (puerto 4000)
cd servidor
npm run dev
```

```bash
# Terminal 2 — Frontend (puerto 5173)
cd cliente
npm run dev
```

Luego abre **http://localhost:5173** en el navegador (funciona también desde
el celular conectado a la misma red, usando la IP que muestra Vite).

> El frontend usa un proxy configurado en `vite.config.js` para reenviar
> `/api` y `/uploads` hacia `http://localhost:4000`, por lo que no hay
> problemas de CORS en desarrollo.

### Primer uso

Al ingresar por primera vez, la barra superior pedirá un nombre: este queda
guardado en el navegador y se usa como "Inspector" (usuario logueado
simulado) en el encabezado de cada nueva inspección. Puede cambiarse en
cualquier momento desde el mismo botón en la barra de navegación.

## Base de datos y datos de prueba

Al iniciar el backend (`servidor/server.js`), se ejecuta automáticamente
`base_datos/schema.sql` (crea las tablas si no existen) y, si la tabla
`inspecciones` está vacía, se carga `base_datos/datos_prueba.sql` con:

- 3 inspecciones finalizadas del mes actual en distintos sectores
- 1 inspección en borrador (para probar la edición de borradores)
- 3 inspecciones programadas para los próximos días (próxima semana)
- 8 hallazgos en distintos niveles de riesgo y estados, incluyendo:
  - 1 hallazgo **crítico abierto**
  - 2 hallazgos **vencidos sin cerrar**
  - 3 hallazgos ya **cerrados** (con evidencia de cierre)

La base de datos vive en `servidor/inspecciones.db` (SQLite, se crea sola).
Para reiniciar los datos de prueba desde cero, basta con borrar ese archivo
(y los `.db-wal`/`.db-shm` si existen) y volver a iniciar el backend:

```bash
cd servidor
rm -f inspecciones.db inspecciones.db-wal inspecciones.db-shm
npm run dev
```

## Las 5 pantallas

1. **Dashboard** (`/`): contadores del mes, hallazgos activos por riesgo,
   gráfico de barras por sector, los 5 hallazgos más antiguos sin cerrar y
   las próximas inspecciones programadas.
2. **Nueva inspección** (`/inspecciones/nueva`): encabezado + registro de N
   hallazgos (con foto desde cámara/galería) + cierre con firma del
   inspector. Permite guardar como borrador o finalizar. La edición de un
   borrador existente usa la misma pantalla en `/inspecciones/:id/editar`.
3. **Listado de inspecciones** (`/inspecciones`): tabla con filtros por
   fecha, sector, inspector y estado; acciones de ver detalle, generar PDF y
   editar (si está en borrador).
4. **Gestión de hallazgos** (`/hallazgos`): listado con semáforo de plazos
   (verde/amarillo/rojo), filtros y cierre de hallazgo con acción correctiva
   + foto de evidencia. Los críticos siempre se muestran al tope.
5. **Informes PDF** (`/informes`): genera un informe consolidado en PDF con
   resumen ejecutivo, tabla de hallazgos con foto, firma del prevencionista y
   pie de página con la normativa aplicable.

## Notas de diseño y decisiones tomadas

- **Estado "programada":** se agregó como tercer valor de `estado` en
  `inspecciones` (además de `borrador`/`finalizada` pedidos originalmente),
  necesario para soportar el contador "realizadas vs. programadas" y el
  listado de "próximas inspecciones" del dashboard.
- **Usuario logueado:** este prototipo no implementa autenticación real; el
  nombre del inspector se guarda en `localStorage` (`hooks/useInspectorActual.js`).
  Queda listo para conectarse a un login real cuando exista ese módulo.
- **Constantes del dominio** (sectores, tipos de inspección, niveles de
  riesgo, normativas) se definen una sola vez en `servidor/config/constantes.js`
  y el frontend las consume vía `GET /api/constantes`, evitando duplicar listas.
- Todo el código (modelos, controladores, rutas, componentes) está comentado
  en español y usa nombres de variables/funciones en español para facilitar
  la mantención por el equipo de prevención de riesgos.

## Limitaciones conocidas (prototipo)

- `npm audit` reporta vulnerabilidades en sub-dependencias de `jspdf`
  (`dompurify`, usado solo por la función `doc.html()` de jsPDF, que esta app
  no utiliza) y de `vite` (`esbuild`, afecta solo al servidor de desarrollo).
  No se forzaron actualizaciones mayores para no introducir cambios disruptivos
  en un prototipo; se recomienda revisarlas antes de un despliegue productivo.
- No hay autenticación real ni control de roles.
- Las fotos se guardan en disco local (`servidor/uploads`); para producción
  conviene migrar a un storage externo (S3, GCS, etc.).
