# Manual Funcional y Operativo — Tura Limpia

Este documento describe la operación del sistema desde la interfaz de **Administrador**, detallando el uso del **Dashboard**, los flujos CRUD, estados operativos, validaciones y errores de los módulos de **Vehículos** y **Conductores**, así como el consumo real de la API y la verificación de pruebas.

---

## 1. Uso del Panel Principal (Dashboard)

1. Inicie sesión en `/login` con una cuenta con rol de **Administrador**.
2. Complete la verificación del código OTP enviado al correo si el entorno lo solicita y acceda a `/dashboard`.
3. En la vista principal (`AdminDashboardPage`), consulte los indicadores operativos en tiempo real:
   * **Total de vehículos:** Cantidad total de unidades registradas en el sistema.
   * **Vehículos disponibles:** Unidades con estado `disponible` listas para asignación.
   * **Vehículos en mantenimiento:** Unidades con estado `mantenimiento`.
   * **Total de conductores:** Cantidad total de conductores registrados.
   * **Conductores activos:** Conductores habilitados en estado `activo`.
4. Utilice el menú lateral (`AdminSidebar`) para navegar entre **Dashboard**, **Vehículos** y **Conductores**. Al crear, editar o desactivar un vehículo o conductor y regresar al Dashboard, los indicadores se recalculan automáticamente consultando al backend.

---

## 2. Módulo de Gestión de Vehículos

### 2.1. Operaciones disponibles
Desde `/vehiculos` (`VehiculosPage`), el administrador puede:
* **Listar y filtrar:** Visualizar la tabla de vehículos (`VehiculosTable`) y filtrar por placa o estado operativo (`VehiculosFilterBar`).
* **Registrar vehículo:** Abrir el formulario modal (`VehiculoFormModal`) mediante el botón **Nuevo Vehículo**.
* **Consultar detalle:** Ver la ficha completa del vehículo (`VehiculoDetalleModal`), incluyendo año, ciudad de matrícula y estado actual.
* **Editar vehículo:** Modificar datos técnicos o cambiar el estado operativo.
* **Desactivar vehículo:** Cambiar el estado del vehículo a `fuera de servicio` (desactivación lógica sin pérdida de historial).

### 2.2. Datos requeridos y validaciones
| Campo | Tipo / Formato | Requerido | Reglas de Validación |
| :--- | :--- | :---: | :--- |
| **Placa** | Texto (`ABC123` / `ABC-123`) | Sí | Se normaliza en mayúsculas. **Unicidad obligatoria:** no se permiten placas repetidas. |
| **Tipo de vehículo** | Texto / Selección | Sí | Clasificación operativa del vehículo (ej. compactador, volqueta). |
| **Marca y Modelo** | Texto | Sí | Identificación técnica de la unidad. |
| **Año** | Entero (`YYYY`) | Sí | Año de modelo válido. |
| **Ciudad de matrícula** | Texto | Sí | Municipio o ciudad donde está matriculado el vehículo. |
| **Estado operativo** | Catálogo / Enum | Sí | Solo admite los valores definidos en el catálogo operativo. |

### 2.3. Estados operativos permitidos
* **`disponible`**: Unidad operativa lista para ser asignada a rutas.
* **`en servicio`** (`en_servicio`): Unidad asignada y ejecutando recolección o barrido.
* **`mantenimiento`**: Unidad en revisión preventiva o reparación correctiva.
* **`fuera de servicio`** (`fuera_de_servicio`): Unidad inactiva o dado de baja operativa.

### 2.4. Errores presentados por la interfaz
* **Placa duplicada (HTTP 400 / 409):** Al intentar guardar una placa ya existente en PostgreSQL, el formulario muestra un mensaje comprensible indicando que la placa ya está registrada.
* **Campos obligatorios o formato inválido (HTTP 422):** El formulario señala los campos incompletos o con valores inválidos antes de permitir el registro.
* **Acceso no autorizado (HTTP 401 / 403):** Si la sesión expira o el usuario no es administrador, la interfaz bloquea la acción y redirige al inicio de sesión.

---

## 3. Módulo de Gestión de Conductores

### 3.1. Operaciones disponibles
Desde `/conductores`, el administrador dispone de:
* **Listar y buscar:** Consulta tabular de conductores con búsqueda por nombre o documento y filtro por estado.
* **Registrar conductor:** Creación de un nuevo conductor mediante formulario modal.
* **Consultar detalle:** Inspección de datos personales, categoría de licencia, fecha de vencimiento y estado.
* **Editar conductor:** Actualización de información de contacto, datos de licencia o estado.
* **Desactivar conductor:** Cambio de estado a inactivo para suspender su disponibilidad operativa sin eliminar registros históricos.

### 3.2. Datos requeridos y validaciones
| Campo | Tipo / Formato | Requerido | Reglas de Validación |
| :--- | :--- | :---: | :--- |
| **Nombres y Apellidos** | Texto | Sí | Nombre completo del conductor. |
| **Documento de identidad** | Texto / Numérico | Sí | **Unicidad obligatoria:** el sistema rechaza documentos repetidos. |
| **Número de licencia** | Texto / Numérico | Sí | **Unicidad obligatoria:** no se permiten dos conductores con la misma licencia. |
| **Categoría de licencia** | Catálogo (`B1`, `C1`, `C2`, `C3`) | Sí | Categoría válida conforme a la normativa de tránsito. |
| **Fecha de vencimiento** | Fecha (`YYYY-MM-DD`) | Sí | Fecha de vigencia de la licencia de conducción. |
| **Estado del conductor** | Catálogo / Enum | Sí | Estado operativo del conductor (`activo`, `inactivo`, etc.). |

### 3.3. Errores presentados por la interfaz
* **Documento repetido (HTTP 400 / 409):** Alerta clara en el formulario indicando que ya existe un conductor con ese número de documento.
* **Número de licencia repetido (HTTP 400 / 409):** Alerta indicando que el número de licencia ya se encuentra asociado a otro registro.
* **Validación de campos y fechas (HTTP 422):** Mensajes descriptivos junto a los campos obligatorios faltantes o fechas con formato incorrecto.

---

## 4. Consumo Real de la API y Manejo de Errores

1. **Sin datos estáticos (*hardcoded*):** El frontend (`AdminDashboardPage.jsx`, `VehiculosPage.jsx` y el módulo de conductores) obtiene toda la información desde el backend mediante `apiClient.js` y los servicios `dashboardService.js`, `vehiculosService.js` y `conductoresService.js`.
2. **Autenticación en solicitudes:** `apiClient.js` inyecta el encabezado `Authorization: Bearer <token>` en cada solicitud protegida.
3. **Gestión centralizada de respuestas HTTP:**
   * Los códigos `400` y `409` extraen el mensaje `detail` enviado por FastAPI para mostrar alertas legibles al usuario.
   * Los códigos `422` traducen los errores de validación de Pydantic a mensajes comprensibles en cada campo.
   * Los códigos `401` y `403` gestionan el cierre de sesión o bloqueo de vistas restringidas.

---

## 5. Pruebas de los Endpoints Principales

El backend cuenta con pruebas automatizadas para validar los flujos críticos de la Entrega 2:
* **Autenticación:** Login válido y rechazo de peticiones sin token o sin rol administrativo (`401`/`403`).
* **Vehículos (`/api/vehiculos`):** Creación, rechazo de placa duplicada, listado, consulta por ID, edición, cambio entre los 4 estados operativos y desactivación.
* **Conductores (`/api/conductores`):** Creación, rechazo de documento y licencia duplicados, registro de categoría y vencimiento, edición y desactivación.
* **Dashboard (`/api/dashboard`):** Verificación de que los contadores de vehículos (totales, disponibles, en mantenimiento) y conductores (totales, activos) reflejan el estado real de la base de datos.

### Ejecución de pruebas
Desde la carpeta `backend/` con el entorno virtual activo:

```bash
pytest -v

```
