# Registro de Evidencias — Entregas 1, 2, 3 y 4

Este documento organiza las evidencias técnicas, capturas de pantalla (`docs/assets/evidencias/`) y enlaces de demostración en video del proyecto **Tura Limpia**, relacionando cada artefacto con los requisitos evaluados.

---

## 1. Entrega 1 — Autenticación, Migraciones y Seguridad

| Requisito Evaluado                                               | Evidencia Asociada                                               | Enlace / Archivo                                                                                                                     |
| :--------------------------------------------------------------- | :--------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------- |
| Migraciones funcionando en una base de datos limpia              | Ejecución limpia de `alembic upgrade head`                       | [Ver `docs/verificacion-acceso-admin.md`](./verificacion-acceso-admin.md)                                                            |
| Inicio de sesión operativo y protección de rutas administrativas | Flujo de login admin y bloqueo de rutas protegidas (`401`/`403`) | [Ver `docs/verificacion-acceso-admin.md`](./verificacion-acceso-admin.md)                                                            |
| Despliegue funcional de frontend y backend                       | Aplicación en Vercel y Swagger UI en Railway                     | [Frontend](https://tura-limpia-unipacifico.vercel.app/) · [API Docs](https://tura-limpia-unipacifico-production.up.railway.app/docs) |

---

## 2. Entrega 2 — Vehículos, Conductores y Dashboard

| Requisito de la Lista de Chequeo                                                                                   | Evidencia Visual / Enlace                                                    | Archivo / URL                                                                          |
| :----------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| CRUD de vehículos, unicidad de placa y estados (`disponible`, `en servicio`, `mantenimiento`, `fuera de servicio`) | Gestión completa en `/admin/vehiculos` y validaciones HTTP `400`/`409`/`422` | [Release Semana-2](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/Semana-2) |
| CRUD de conductores, unicidad de documento/licencia y vigencia                                                     | Gestión completa en `/admin/conductores`                                     | [Release Semana-2](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/Semana-2) |
| Dashboard con indicadores reales de vehículos y conductores                                                        | Vista de `AdminDashboardPage` conectada a `GET /dashboard/resumen`           | [Release Semana-2](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/Semana-2) |

---

## 3. Entrega 3 — Barrios, Rutas en Mapa e Indicadores del Dashboard

### 3.1. Gestión de Barrios y Sectores

| Requisito de la Lista de Chequeo                                                                        | Evidencia Visual / Funcional                                                         | Archivo / Enlace                                                   |
| :------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------- | :----------------------------------------------------------------- |
| Registrar, listar, buscar, editar y activar/desactivar barrios (`POST`, `GET`, `PUT`, `PATCH /barrios`) | Vista `/admin/rutas/barrios` con tabla, filtros y modal de registro                  | ![CRUD Barrios](./assets/evidencias/e3-barrios-crud.png)           |
| Validación de nombre único y coordenadas centrales en mapa                                              | Alerta HTTP `409` ante barrio duplicado y selección de punto en `BarrioMapaSelector` | ![Mapa Barrios](./assets/evidencias/e3-barrio-mapa-validacion.png) |

### 3.2. Gestión de Rutas y Trazado en Mapa

| Requisito de la Lista de Chequeo                                                                                           | Evidencia Visual / Funcional                                                        | Archivo / Enlace                                               |
| :------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- | :------------------------------------------------------------- |
| Registrar, listar, consultar detalle y editar rutas (`POST`, `GET`, `PUT /rutas`) con código consecutivo (`01`, `02`, ...) | Vista `/admin/rutas` con listado, filtros, detalle y formulario modal               | ![CRUD Rutas](./assets/evidencias/e3-rutas-crud.png)           |
| Trazar recorrido ordenado en mapa (`inicio`, `paso`, `fin`) y asociar barrios activos                                      | `RutaMapaSelector` con polilínea vial OSRM y asociación de barrios                  | ![Mapa Rutas](./assets/evidencias/e3-ruta-mapa-trazado.png)    |
| Cambiar estado de la ruta (`activa` / `suspendida`) y validar errores                                                      | Botón de activación/suspensión (`PATCH /rutas/{id}/estado`) y alertas de validación | ![Estados Rutas](./assets/evidencias/e3-ruta-estados.png)      |
| Consulta de rutas en modo solo lectura para roles no administrativos                                                       | Vista `/rutas` desde sesión con rol `ciudadano` sin acciones de edición             | ![Vista Ciudadano](./assets/evidencias/e3-rutas-ciudadano.png) |

### 3.3. Dashboard Actualizado, Despliegue y Calidad

| Requisito de la Lista de Chequeo                                                    | Evidencia Visual / Funcional                                                                                     | Archivo / Enlace                                                                                                                                                                                                            |
| :---------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard muestra Rutas Totales, Rutas Activas y Rutas Suspendidas con datos reales | Tarjetas en `AdminDashboardPage` actualizadas tras crear/suspender una ruta                                      | ![Dashboard Rutas](./assets/evidencias/e3-dashboard-rutas.png)                                                                                                                                                              |
| Migraciones Alembic hasta `9a4c7e2b1d80` y prueba de consecutivo                    | Ejecución de `alembic upgrade head` y `python backend/tests/test_ruta_sqlite_consecutivo.py`                     | ![Pruebas Rutas](./assets/evidencias/e3-pruebas-rutas.png)                                                                                                                                                                  |
| Demostración E2E en producción                                                      | Frontend y Swagger respondieron HTTP 200 en la última revisión; falta verificar funcionalmente el flujo completo | [Frontend](https://tura-limpia-unipacifico.vercel.app/), [Swagger](https://tura-limpia-unipacifico-production.up.railway.app/docs), [Release semana-3](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-3). |

---

## 4. Entrega 4 — Turnos Operativos, Programación de Rutas y Dashboard Final

| Requisito Evaluado                                                                       | Evidencia Técnica / Documental                                                          | Archivo / Enlace                                                                                                                                         |
| :--------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Migraciones de `turnos`, `dias_semana`, `programaciones` y `programacion_dias`           | Revisiones Alembic `c4e8a1f3b792` y `6b28158d0fb8` integradas en `main`                 | `backend/alembic/versions/`                                                                                                                              |
| CRUD de turnos operativos y validación de unicidad y rango horario (`/turnos`)           | Gestión en `/admin/turnos-programacion` y reglas HTTP `400` / `403` / `409` / `422`     | [Manual Funcional — Sección 7](./manual-funcional.md#7-módulo-de-gestión-de-turnos-operativos-entrega-4)                                                 |
| Programación de rutas, filtros combinados y validación de conflictos (`/programaciones`) | Validación de vehículo operativo, conductor activo, ruta trazada y solapamiento (`409`) | [Manual Funcional — Sección 8](./manual-funcional.md#8-módulo-de-programación-de-rutas-entrega-4)                                                        |
| Dashboard consolidado con indicadores reales y cierre técnico de Entrega 4               | Resumen operativo por bloques en `/dashboard` y matriz de pruebas `P01`–`P09`           | [Manual Funcional — Sección 9](./manual-funcional.md#9-persistencia-migraciones-y-dashboard-final-entrega-4) · [Cierre Entrega 4](./entrega-4-cierre.md) |
