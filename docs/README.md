# Documentación de Tura Limpia

Este directorio reúne la documentación técnica, funcional y de evidencias del proyecto **Tura Limpia** (Universidad del Pacífico — Buenaventura).

## Despliegue en producción

- **Aplicación Web (Frontend):** [https://tura-limpia-unipacifico.vercel.app/](https://tura-limpia-unipacifico.vercel.app/)
- **API REST (Swagger UI):** [https://tura-limpia-unipacifico-production.up.railway.app/docs](https://tura-limpia-unipacifico-production.up.railway.app/docs)

## Entrega 1 — Autenticación y acceso administrativo

- [Verificación del acceso administrativo](verificacion-acceso-admin.md): configuración local, variables de entorno y comprobación de roles.
- [Video de demostración](https://github.com/Deymar0118/Tura-Limpia_G1/releases/download/semana-1/Evidencias.video.primera.entrega.mp4): evidencia funcional de la primera entrega.
- [Evidencias de la entrega 1](../frontend/docs/evidencias/entrega-1/README.md): capturas de FastAPI, PostgreSQL y control de acceso.

## Entrega 2 — Vehículos, conductores y dashboard

- [Manual funcional y operativo](manual-funcional.md): operación de Dashboard, Vehículos, Conductores, Barrios y Rutas.
- [Matriz de requisitos y evidencias (Entregas 1 y 2)](../frontend/docs/matriz-entregables-1-2.md).
- [Evidencias de la entrega 2](../frontend/docs/evidencias/entrega-2/README.md) y [Release Semana-2](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/Semana-2).

## Entrega 3 — Barrios, rutas en mapa e indicadores del dashboard

- [Manual funcional y operativo (Secciones 4, 5 y 6)](manual-funcional.md): gestión de barrios, rutas, puntos de recorrido en mapa y consulta por rol.
- [Registro de evidencias — Entregas 1, 2 y 3](evidencias-entregas.md): lista de chequeo y evidencias visuales de la entrega 3.
- [Release semana-3](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-3): video de demostración y artefactos publicados.

## Guías visuales del frontend

- [Guía visual del frontend](../frontend/docs/guia-visual-frontend.md)
- [Guía visual de Tura Limpia](../frontend/docs/guia-visual-turalimpia.md)

## Entrega 3 — Barrios, rutas en mapa e indicadores del dashboard

### Aplicación desplegada y entrega

- **Repositorio:** [Tura-Limpia_G1](https://github.com/Deymar0118/Tura-Limpia_G1)
- **Release:** [semana-3](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-3)
- **Frontend (Vercel):** [https://tura-limpia-unipacifico.vercel.app/](https://tura-limpia-unipacifico.vercel.app/)
- **API Backend / Swagger (Railway):** [https://tura-limpia-unipacifico-production.up.railway.app/docs](https://tura-limpia-unipacifico-production.up.railway.app/docs)

### Funcionalidades incluidas en esta entrega

- **Catálogo de barrios y sectores (`/admin/rutas/barrios`):** Creación, listado paginado, búsqueda, edición, activación/desactivación lógica (`is_active`) y selección opcional de coordenadas centrales en mapa interactivo (Leaflet + OpenStreetMap) centrado en Buenaventura (`3.8801, -77.0312`).
- **Gestión de rutas de recolección (`/admin/rutas`):** Registro, consulta detallada, edición, activación o suspensión (`activa` / `suspendida`), código consecutivo automático formateado a dos dígitos (`01`, `02`, ...) y asociación con barrios activos.
- **Trazado de recorridos en mapa:** Definición ordenada de puntos (`inicio`, `paso`, `parada`, `fin`) mediante clics en el mapa o selección de barrios, con trazado vial calculado mediante OSRM (`router.project-osrm.org`).
- **Visualización por rol (`/rutas`):** Gestión completa para `admin` y `gerente`; vista de solo lectura de rutas y recorridos para `planificador`, `trabajador` y `ciudadano`.
- **Dashboard operativo actualizado (`/dashboard`):** Incorporación de indicadores reales de **Rutas Totales**, **Rutas Activas** y **Rutas Suspendidas** junto con las métricas de usuarios, vehículos y conductores desde `GET /dashboard/resumen`.

### Aportes de integrantes (Entrega 3)

| Integrante                  | GitHub                                            | Aporte en la entrega 3                                                                                            | Referencia                                                                                                                                                                                                         |
| --------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Ivan Arlex Buenaventura     | [Ivan-Arlex](https://github.com/Ivan-Arlex)       | Backend de barrios, rutas y puntos de recorrido (`/barrios`, `/rutas`), migraciones y validaciones de integridad. | [PR #19](https://github.com/Deymar0118/Tura-Limpia_G1/pull/19), [`eecfb55`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/eecfb55), [`7790b0b`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/7790b0b) |
| Deymar Andres Ampudia Rivas | [Deymar0118](https://github.com/Deymar0118)       | Frontend de gestión de rutas y barrios con mapas interactivos Leaflet/OSRM e integración en `main`.               | [PR #19](https://github.com/Deymar0118/Tura-Limpia_G1/pull/19), [`f28c83e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/f28c83e), [`01fdc65`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/01fdc65) |
| Viviana Hurtado             | [vivihv013](https://github.com/vivihv013)         | Rediseño visual global y actualización de banners en los módulos operativos.                                      | [PR #20](https://github.com/Deymar0118/Tura-Limpia_G1/pull/20), [`9693c2e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/9693c2e)                                                                           |
| Luis David Cabezas          | [l-Zamas](https://github.com/l-Zamas)             | Publicación del release `semana-3` y material audiovisual de demostración.                                        | [Release semana-3](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-3)                                                                                                                             |
| Harold Stewar Viveros       | [hstewart11](https://github.com/hstewart11)       | Aporte específico de la entrega 3 pendiente de confirmar con el integrante.                                       | Pendiente de confirmar                                                                                                                                                                                             |
| Jesus Edwuardo Zapata       | [JesusZapata13](https://github.com/JesusZapata13) | Actualización del frontend del dashboard con las tarjetas de rutas totales, activas y suspendidas.                | [`7ea6219`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/7ea6219)                                                                                                                                           |
| Leonardo Javier Mercado     | [Javimercad](https://github.com/Javimercad)       | Actualización de matriz de requisitos, índice documental y evidencias de la entrega 3.                            | `docs/`                                                                                                                                                                                                            |
| Santiago Andres Guarnizo    | [sagp3](https://github.com/sagp3)                 | Aporte específico de la entrega 3 pendiente de confirmar con el integrante.                                       | Pendiente de confirmar                                                                                                                                                                                             |
| Ildemar Molano Castillo     | [ildemar218](https://github.com/ildemar218)       | Ampliación del endpoint `GET /dashboard/resumen` con el resumen de rutas totales, activas y suspendidas.          | [`822f49b`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/822f49b)                                                                                                                                           |
| Frank Viveros Barros        | [frankbarros29](https://github.com/frankbarros29) | Actualización del manual funcional y registro de evidencias de la entrega 3.                                      | `docs/manual-funcional.md`, `docs/evidencias-entregas.md`                                                                                                                                                          |
