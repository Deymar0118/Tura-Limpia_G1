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
- [Release semana-3](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-3): publicación y notas de la entrega 3.

## Entrega 4 — Turnos y programación de rutas

- [Manual funcional y operativo (Secciones 7, 8 y 9)](manual-funcional.md#7-módulo-de-gestión-de-turnos-operativos-entrega-4): operación de turnos, programación de rutas, validaciones de conflictos horarios y dashboard final.
- [Registro de evidencias — Entregas 1, 2, 3 y 4](evidencias-entregas.md#4-entrega-4--turnos-operativos-programación-de-rutas-y-dashboard-final): trazabilidad técnica y documental de los módulos de Entrega 4.
- [Documentación de cierre de la entrega 4](entrega-4-cierre.md): arquitectura, variables de entorno, endpoints, plan de pruebas `P01`–`P09`, limitaciones y aportes verificables.
- El release `semana-4` se publicará desde `main` una vez completada la verificación final en producción y enlazado el video de demostración.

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

- **Despliegue y persistencia en producción:** Frontend y backend accesibles públicamente, base de datos PostgreSQL conectada con persistencia tras recargas y variables secretas gestionadas fuera del repositorio.
- **Catálogo de barrios y sectores (`/admin/rutas/barrios`):** Creación, listado paginado, búsqueda, edición, activación/desactivación lógica (`is_active`) y selección opcional de coordenadas centrales en mapa interactivo centrado en Buenaventura (`3.8801, -77.0312`).
- **Gestión de rutas de recolección (`/admin/rutas`):** Creación, listado, consulta de detalle, edición, activación o suspensión (`activa` / `suspendida`), código consecutivo automático (`01`, `02`, ...) y asociación con barrios activos.
- **Trazado de recorridos en mapa:** Selección ordenada de puntos desde el inicio hasta el final mediante clics en el mapa o asociación de barrios, dibujando, guardando y reconstruyendo el recorrido desde la base de datos.
- **Dashboard operativo actualizado (`/dashboard`):** Indicadores calculados con datos reales para **Rutas Totales**, **Rutas Activas** y **Rutas Suspendidas**, junto con acceso directo al módulo de rutas.

### Verificación de la Entrega 3

Las credenciales de demostración se deben solicitar al líder por Teams. No deben guardarse en este repositorio.

1. **Acceso y despliegue:** Ingresar a [https://tura-limpia-unipacifico.vercel.app/login](https://tura-limpia-unipacifico.vercel.app/login) con las credenciales de administrador y confirmar el acceso al panel en `/dashboard`.
2. **Gestión de barrios y sectores:** Entrar en **Territorio y Rutas → Gestionar barrios** (`/admin/rutas/barrios`), registrar o editar un barrio con ubicación en el mapa y comprobar que persiste al recargar la página.
3. **Creación y trazado de rutas en mapa:** Volver a **Territorio y Rutas** (`/admin/rutas`), pulsar **+ Registrar ruta**, completar nombre, descripción y tipo de servicio, marcar al menos dos puntos en el mapa de Buenaventura (inicio a fin) y guardar.
4. **Consulta, edición y estados de ruta:** Abrir el detalle de la ruta creada para verificar la reconstrucción del trazado guardado, probar su edición y alternar su estado entre `activa` y `suspendida`.
5. **Indicadores reales en el dashboard:** Regresar a `/dashboard` y verificar que las tarjetas de **Rutas Totales**, **Rutas Activas** y **Rutas Suspendidas** reflejen los cambios realizados, además de probar el botón de acceso directo **Ir a Rutas**.
6. **Consulta en Swagger API:** Verificar los endpoints `/barrios`, `/rutas` y `/dashboard/resumen` en [https://tura-limpia-unipacifico-production.up.railway.app/docs](https://tura-limpia-unipacifico-production.up.railway.app/docs).

### Aportes de integrantes (Entrega 3)

### Aportes de integrantes (Entrega 3)

| Integrante                  | GitHub                                            | Aporte en la entrega 3                                                                                                                                                                                         | Referencia                                                                                                                                                                                                         |
| --------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Santiago Andres Guarnizo    | [sagp3](https://github.com/sagp3)                 | Mantenimiento operativo del despliegue para que la aplicación se mantuviera funcionando correctamente, según informó en el chat del equipo el 7 de diciembre. No corresponde a un cambio de código con commit. | Aporte operativo reportado en el chat del equipo; despliegue en Vercel y Railway                                                                                                                                   |
| Luis David Cabezas          | [l-Zamas](https://github.com/l-Zamas)             | Implementación en el frontend de la gestión de barrios/sectores y operaciones de creación, listado, consulta, edición, activación y suspensión de rutas (Ítems 7–9).                                           | Frontend de barrios y rutas                                                                                                                                                                                        |
| Harold Stewar Viveros       | [hstewart11](https://github.com/hstewart11)       | Implementación en el backend de la gestión de barrios/sectores y endpoints de creación, listado, consulta, edición, activación y suspensión de rutas (Ítems 7–9).                                              | Backend de barrios y rutas                                                                                                                                                                                         |
| Deymar Andres Ampudia Rivas | [Deymar0118](https://github.com/Deymar0118)       | Implementación del mapa centrado en Buenaventura, selección de puntos de inicio a fin y reconstrucción visual del recorrido (Ítems 10–13).                                                                     | [PR #19](https://github.com/Deymar0118/Tura-Limpia_G1/pull/19), [`f28c83e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/f28c83e), [`01fdc65`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/01fdc65) |
| Ivan Arlex Buenaventura     | [Ivan-Arlex](https://github.com/Ivan-Arlex)       | Implementación backend del mapa, validación de puntos ordenados de inicio a fin y almacenamiento del trazado en la base de datos (Ítems 10–13).                                                                | [PR #19](https://github.com/Deymar0118/Tura-Limpia_G1/pull/19), [`eecfb55`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/eecfb55), [`7790b0b`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/7790b0b) |
| Viviana Hurtado             | [vivihv013](https://github.com/vivihv013)         | Apoyo en la interfaz del módulo de mapa y rediseño visual global de las vistas operativas (Ítems 10–13).                                                                                                       | [PR #20](https://github.com/Deymar0118/Tura-Limpia_G1/pull/20), [`9693c2e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/9693c2e)                                                                           |
| Jesus Edwuardo Zapata       | [JesusZapata13](https://github.com/JesusZapata13) | Implementación en el frontend del dashboard de las tarjetas de rutas totales, activas y suspendidas con datos reales y acceso directo al módulo de rutas (Ítems 14–16).                                        | [`7ea6219`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/7ea6219)                                                                                                                                           |
| Ildemar Molano Castillo     | [ildemar218](https://github.com/ildemar218)       | Implementación en el backend (`GET /dashboard/resumen`) del cálculo real de rutas totales, activas y suspendidas (Ítems 14–16).                                                                                | [`822f49b`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/822f49b)                                                                                                                                           |
| Leonardo Javier Mercado     | [Javimercad](https://github.com/Javimercad)       | Apoyo en gestión de barrios y rutas (Ítems 7–9), actualización del README con URLs e instrucciones de verificación, revisión de aportes en PRs y cierre del release `semana-3` (Ítems 17–19).                  | `README.md`, `docs/`                                                                                                                                                                                               |
| Frank Viveros Barros        | [frankbarros29](https://github.com/frankbarros29) | Apoyo en gestión de barrios y rutas (Ítems 7–9), actualización del README con URLs e instrucciones de verificación, manual funcional, evidencias y cierre del release `semana-3` (Ítems 17–19).                | `README.md`, `docs/manual-funcional.md`, `docs/evidencias-entregas.md`                                                                                                                                             |
