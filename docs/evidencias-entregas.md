# Registro de Evidencias — Entregas 1 y 2

Este documento organiza las capturas de pantalla almacenadas en el repositorio (`docs/assets/evidencias/`) y los enlaces de demostración en video, relacionando cada evidencia con el requisito correspondiente de la lista de chequeo.

---

## 1. Entrega 1 — Autenticación, Migraciones y Seguridad

| Requisito Evaluado                                               | Evidencia Asociada                                 | Enlace / Archivo                                                          |
| :--------------------------------------------------------------- | :------------------------------------------------- | :------------------------------------------------------------------------ |
| Migraciones funcionando en una base de datos limpia              | Ejecución limpia de `alembic upgrade head`         | [Ver `docs/verificacion-acceso-admin.md`](./verificacion-acceso-admin.md) |
| Inicio de sesión operativo y protección de rutas administrativas | Flujo de login admin y bloqueo de rutas protegidas | [Ver `docs/verificacion-acceso-admin.md`](./verificacion-acceso-admin.md) |

---

## 2. Entrega 2 — Vehículos, Conductores, Dashboard y Calidad

### 2.1. Módulo de Vehículos

| Requisito de la Lista de Chequeo                                                               | Evidencia Visual                                               | Archivo en GitHub                                                                |
| :--------------------------------------------------------------------------------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------- |
| Registrar, listar, consultar, editar y desactivar vehículos                                    | Listado, creación, consulta de detalle y edición en interfaz   | ![CRUD Vehículos](./assets/evidencias/e2-vehiculos-crud.png)                     |
| Validar que la placa no esté repetida                                                          | Mensaje de error en formulario al ingresar placa duplicada     | ![Placa Duplicada](./assets/evidencias/e2-vehiculo-placa-duplicada.png)          |
| Registrar estado operativo (`disponible`, `en servicio`, `mantenimiento`, `fuera de servicio`) | Selector con los 4 estados operativos y visualización en tabla | ![Estados Vehículos](./assets/evidencias/e2-vehiculo-estados.png)                |
| Formularios muestran errores de validación comprensibles                                       | Alertas de validación por campos obligatorios o inválidos      | ![Errores Formulario Vehículo](./assets/evidencias/e2-vehiculo-validaciones.png) |

### 2.2. Módulo de Conductores

| Requisito de la Lista de Chequeo                               | Evidencia Visual                                             | Archivo en GitHub                                                       |
| :------------------------------------------------------------- | :----------------------------------------------------------- | :---------------------------------------------------------------------- |
| Registrar, listar, consultar, editar y desactivar conductores  | Vista administrativa de conductores y operaciones CRUD       | ![CRUD Conductores](./assets/evidencias/e2-conductores-crud.png)        |
| Validar que documento y número de licencia no estén repetidos  | Alerta de validación por documento o licencia duplicados     | ![Duplicados Conductor](./assets/evidencias/e2-conductor-duplicado.png) |
| Registrar categoría, fecha de vencimiento de licencia y estado | Formulario con categoría, vencimiento y estado del conductor | ![Licencia Conductor](./assets/evidencias/e2-conductor-licencia.png)    |

### 2.3. Dashboard y Calidad

| Requisito de la Lista de Chequeo                                                          | Evidencia Visual / Enlace                                                                | Archivo / URL                                                        |
| :---------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| Mostrar total de vehículos, disponibles, en mantenimiento, total de conductores y activos | Vista del `AdminDashboardPage` con tarjetas de indicadores                               | ![Dashboard Métricas](./assets/evidencias/e2-dashboard-metricas.png) |
| Indicadores consumen información real y cambian al actualizar datos                       | Demostración en video creando/editando registros y verificando el cambio en el Dashboard | [Ver video de demostración E2E](PEGA_AQUI_LA_URL_DEL_VIDEO)          |
| Existen pruebas para los endpoints principales                                            | Ejecución de `pytest -v` en consola con pruebas aprobadas                                | ![Pruebas Pytest](./assets/evidencias/e2-pruebas-pytest.png)         |
