# Manual Funcional y Operativo — Tura Limpia

Este documento describe la operación del sistema **Tura Limpia** desde la interfaz administrativa y ciudadana, detallando el uso del **Dashboard**, los flujos CRUD, estados operativos, validaciones y errores de los módulos de **Vehículos**, **Conductores**, **Barrios** y **Rutas**, así como el consumo real de la API REST.

---

## 1. Uso del Panel Principal (Dashboard)

1. Inicie sesión en `/login` con una cuenta con rol de **Administrador** (`admin`) o **Gerente** (`gerente`).
2. Complete la verificación del código OTP enviado al correo si el entorno lo solicita y acceda a `/dashboard`.
3. En la vista principal (`AdminDashboardPage`), consulte los 11 indicadores operativos en tiempo real obtenidos desde `GET /dashboard/resumen`:
   - **Usuarios:** Total Usuarios, Usuarios Activos y Suspendidos / Inactivos.
   - **Vehículos:** Vehículos Totales, Vehículos Disponibles (`disponible`) y Vehículos en Mantenimiento (`mantenimiento`).
   - **Conductores:** Conductores Totales y Conductores Activos (`activo`).
   - **Rutas:** Rutas Totales, Rutas Activas (`activa`) y Rutas Suspendidas (`suspendida`).
4. Utilice el botón **Actualizar** o navegue mediante la barra lateral (`AdminSidebar`) hacia **Gestión de Usuarios**, **Gestión de Conductores**, **Territorio y Rutas** o **Gestión de Vehículos**. Al crear, editar o cambiar el estado de cualquier registro y regresar al Dashboard, los contadores reflejan el estado actualizado en PostgreSQL.

---

## 2. Módulo de Gestión de Vehículos

### 2.1. Operaciones disponibles

Desde `/admin/vehiculos` (`VehiculosPage`), el usuario autorizado puede:

- **Listar y filtrar:** Visualizar la tabla de vehículos (`VehiculosTable`) y filtrar por placa o estado operativo (`VehiculosFilterBar`).
- **Registrar vehículo:** Abrir el formulario modal (`VehiculoFormModal`) mediante el botón **Nuevo Vehículo**.
- **Consultar detalle:** Ver la ficha completa del vehículo (`VehiculoDetalleModal`), incluyendo año, ciudad de matrícula y estado actual.
- **Editar vehículo:** Modificar datos técnicos o cambiar el estado operativo.
- **Desactivar vehículo:** Cambiar el estado del vehículo a `fuera de servicio` (desactivación lógica sin pérdida de historial).

### 2.2. Datos requeridos y validaciones

| Campo                   | Tipo / Formato               | Requerido | Reglas de Validación                                                                   |
| :---------------------- | :--------------------------- | :-------: | :------------------------------------------------------------------------------------- |
| **Placa**               | Texto (`ABC123` / `ABC-123`) |    Sí     | Se normaliza en mayúsculas. **Unicidad obligatoria:** no se permiten placas repetidas. |
| **Tipo de vehículo**    | Texto / Selección            |    Sí     | Clasificación operativa del vehículo (ej. compactador, volqueta).                      |
| **Marca y Modelo**      | Texto                        |    Sí     | Identificación técnica de la unidad.                                                   |
| **Año**                 | Entero (`YYYY`)              |    Sí     | Año de modelo válido.                                                                  |
| **Ciudad de matrícula** | Texto                        |    Sí     | Municipio o ciudad donde está matriculado el vehículo.                                 |
| **Estado operativo**    | Catálogo / Enum              |    Sí     | Solo admite los valores definidos en el catálogo operativo.                            |

### 2.3. Estados operativos permitidos

- **`disponible`**: Unidad operativa lista para ser asignada a rutas.
- **`en servicio`** (`en_servicio`): Unidad asignada y ejecutando recolección o barrido.
- **`mantenimiento`**: Unidad en revisión preventiva o reparación correctiva.
- **`fuera de servicio`** (`fuera_de_servicio`): Unidad inactiva o dada de baja operativa.

### 2.4. Errores presentados por la interfaz

- **Placa duplicada (HTTP 400 / 409):** Al intentar guardar una placa ya existente en PostgreSQL, el formulario muestra un mensaje comprensible indicando que la placa ya está registrada.
- **Campos obligatorios o formato inválido (HTTP 422):** El formulario señala los campos incompletos o con valores inválidos antes de permitir el registro.
- **Acceso no autorizado (HTTP 401 / 403):** Si la sesión expira o el rol no tiene permisos, la interfaz bloquea la acción y redirige al inicio de sesión.

---

## 3. Módulo de Gestión de Conductores

### 3.1. Operaciones disponibles

Desde `/admin/conductores`, el administrador dispone de:

- **Listar y buscar:** Consulta tabular de conductores con búsqueda por nombre o documento y filtro por estado.
- **Registrar conductor:** Creación de un nuevo conductor mediante formulario modal o vista dedicada (`/admin/conductores/registrar`).
- **Consultar detalle:** Inspección de datos personales, categoría de licencia, fecha de vencimiento y estado.
- **Editar conductor:** Actualización de información de contacto, datos de licencia o estado (`/admin/conductores/editar/:id`).
- **Desactivar conductor:** Cambio de estado a inactivo para suspender su disponibilidad operativa sin eliminar registros históricos.

### 3.2. Datos requeridos y validaciones

| Campo                      | Tipo / Formato                    | Requerido | Reglas de Validación                                                            |
| :------------------------- | :-------------------------------- | :-------: | :------------------------------------------------------------------------------ |
| **Nombres y Apellidos**    | Texto                             |    Sí     | Nombre completo del conductor.                                                  |
| **Documento de identidad** | Texto / Numérico                  |    Sí     | **Unicidad obligatoria:** el sistema rechaza documentos repetidos.              |
| **Número de licencia**     | Texto / Numérico                  |    Sí     | **Unicidad obligatoria:** no se permiten dos conductores con la misma licencia. |
| **Categoría de licencia**  | Catálogo (`B1`, `C1`, `C2`, `C3`) |    Sí     | Categoría válida conforme a la normativa de tránsito.                           |
| **Fecha de vencimiento**   | Fecha (`YYYY-MM-DD`)              |    Sí     | Fecha de vigencia de la licencia de conducción.                                 |
| **Estado del conductor**   | Catálogo / Enum                   |    Sí     | Estado operativo del conductor (`activo`, `inactivo`, etc.).                    |

### 3.3. Errores presentados por la interfaz

- **Documento repetido (HTTP 400 / 409):** Alerta clara en el formulario indicando que ya existe un conductor con ese número de documento.
- **Número de licencia repetido (HTTP 400 / 409):** Alerta indicando que el número de licencia ya se encuentra asociado a otro registro.
- **Validación de campos y fechas (HTTP 422):** Mensajes descriptivos junto a los campos obligatorios faltantes o fechas con formato incorrecto.

---

## 4. Módulo de Gestión de Barrios y Sectores

### 4.1. Operaciones disponibles

Desde **Territorio y Rutas → Gestionar barrios** (`/admin/rutas/barrios`, componente `BarriosRutaPage`), los roles `admin` y `gerente` pueden:

- **Listar y filtrar (`GET /barrios`):** Consultar los barrios registrados con paginación, búsqueda por nombre/comuna/descripción y filtro por estado (`todos`, `activos`, `inactivos`).
- **Registrar barrio (`POST /barrios`):** Crear un barrio mediante `BarrioFormModal` e indicar su ubicación central haciendo clic en el mapa interactivo (`BarrioMapaSelector`, centrado en Buenaventura `3.8801, -77.0312`).
- **Editar barrio (`PUT /barrios/{barrio_id}`):** Actualizar nombre, comuna, descripción o coordenadas centrales.
- **Activar o desactivar barrio (`PATCH /barrios/{barrio_id}/estado`):** Alternar el campo `is_active`. Los barrios desactivados dejan de aparecer como disponibles al crear o editar nuevas rutas.

### 4.2. Datos requeridos y validaciones

| Campo                         | Tipo / Formato                   | Requerido | Reglas de Validación                                                                                                   |
| :---------------------------- | :------------------------------- | :-------: | :--------------------------------------------------------------------------------------------------------------------- |
| **Nombre del barrio**         | Texto (1–100 caracteres)         |    Sí     | Se eliminan espacios extremos. **Unicidad obligatoria:** el backend rechaza nombres duplicados con HTTP `409`.         |
| **Comuna o sector**           | Texto (máx. 50 caracteres)       |    No     | Identificación territorial opcional (ej. `Comuna 3`).                                                                  |
| **Descripción**               | Texto (máx. 300 caracteres)      |    No     | Referencia geográfica o de cobertura.                                                                                  |
| **Latitud y Longitud centro** | Decimal (`-90..90`, `-180..180`) |    No     | Opcional, pero **deben enviarse ambas coordenadas juntas**; enviar solo una produce error de validación (`400`/`422`). |

---

## 5. Módulo de Gestión de Rutas y Trazado en Mapa

### 5.1. Operaciones disponibles y control por rol

- **Gestión administrativa (`/admin/rutas`):** Disponible para usuarios con rol **`admin`** o **`gerente`**. Permite registrar rutas (`POST /rutas`), listar y filtrar por texto o estado (`GET /rutas`), consultar detalle (`GET /rutas/{ruta_id}`), editar recorrido y metadatos (`PUT /rutas/{ruta_id}`), reemplazar puntos (`PUT /rutas/{ruta_id}/puntos`) y activar o suspender la ruta (`PATCH /rutas/{ruta_id}/estado`).
- **Consulta operativa y ciudadana (`/rutas`):** Disponible en modo **solo lectura** para los roles **`planificador`**, **`trabajador`** y **`ciudadano`** (con acceso directo desde `CiudadanoDashboardPage`), permitiendo consultar las rutas y visualizar su trazado en el mapa sin botones de creación, edición o suspensión.
- _Nota sobre la página de inicio (`/`):_ El buscador público en la landing (`PublicRouteSearch.jsx`) opera actualmente como vista preliminar de interfaz; la consulta conectada a base de datos se realiza en `/rutas` tras iniciar sesión.

### 5.2. Datos requeridos, código automático y trazado en mapa

| Campo                                | Tipo / Formato                      |     Requerido      | Reglas de Validación                                                                                                                                 |
| :----------------------------------- | :---------------------------------- | :----------------: | :--------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Código / Número**                  | Entero autoincremental (`Identity`) |     Automático     | Generado por la base de datos (`numero`) y formateado a 2 dígitos en la respuesta (`codigo`: `01`, `02`, ...).                                       |
| **Nombre de la ruta**                | Texto (1–100 caracteres)            |         Sí         | Obligatorio, sin espacios vacíos.                                                                                                                    |
| **Tipo de servicio**                 | Texto (1–50 caracteres)             |         Sí         | Clasificación del servicio (ej. `Ordinario`, `Reciclable`, `Barrido`).                                                                               |
| **Descripción**                      | Texto (máx. 500 caracteres)         |         No         | Detalles de horarios, frecuencia u observaciones operativas.                                                                                         |
| **Barrios asociados (`barrio_ids`)** | Lista de UUIDs                      |         No         | Solo se aceptan barrios existentes y activos (`is_active = true`).                                                                                   |
| **Puntos de recorrido (`puntos`)**   | Lista ordenada (mínimo 2 puntos)    |     Sí (en UI)     | Cada punto tiene `orden` único (`>= 1`), `latitud`, `longitud`, `tipo_punto` (`inicio`, `paso`, `parada`, `fin`), `barrio_id` opcional y `etiqueta`. |
| **Estado de la ruta**                | Enum (`activa`, `suspendida`)       | Automático / Patch | Toda ruta inicia en estado `activa` y puede alternarse a `suspendida` sin borrar su historial.                                                       |

### 5.3. Funcionamiento del trazado en mapa (`RutaMapaSelector`)

1. Al seleccionar un barrio en el desplegable de `RutaFormModal`, el sistema lo agrega como chip y añade automáticamente su coordenada central como punto de paso (evitando duplicados dentro de un radio mínimo).
2. Al hacer clic directamente sobre el mapa de Buenaventura, se agregan puntos secuenciales (`inicio`, `paso`, `fin`) y se asocia automáticamente el barrio activo más cercano si está dentro del radio configurado.
3. El componente consulta el servicio de enrutamiento **OSRM** (`router.project-osrm.org`) para dibujar la polilínea sobre la malla vial real (con respaldo en línea recta si el servicio externo no responde) y ofrece botones para **Deshacer** el último punto o **Limpiar** el trazado.

### 5.4. Errores presentados por la interfaz

- **Menos de 2 puntos en mapa (Validación frontend):** Impide guardar la ruta y solicita seleccionar al menos punto de inicio y fin.
- **Barrio inexistente o inactivo (HTTP 400):** El backend rechaza la asociación con el mensaje _"Uno o más barrios asociados no existen o están inactivos"_.
- **Orden de puntos duplicado (HTTP 400):** Rechaza puntos con el mismo número de secuencia dentro de la misma ruta.
- **Límite de tasa (`Rate Limit`, HTTP 429):** Las operaciones de escritura están limitadas a `10/minute` y las de lectura a `30/minute` por cliente.

---

## 6. Consumo Real de la API y Pruebas

1. **Integración sin datos estáticos en módulos operativos:** `AdminDashboardPage.jsx`, `VehiculosPage.jsx`, `ConductoresPage.jsx`, `RutasPage.jsx` y `BarriosRutaPage.jsx` consumen la API desplegada mediante `apiClient.js` con renovación automática de `access_token` vía `/auth/refresh`.
2. **Migraciones de base de datos:** El esquema en PostgreSQL se gestiona con Alembic hasta la revisión `9a4c7e2b1d80` (`crear_tablas_barrios_y_ruta_puntos`), pasando por `13d9a0e7864a` (`crear_tabla_rutas`).
3. **Pruebas automatizadas:** En `backend/tests/test_ruta_sqlite_consecutivo.py` se verifica la asignación consecutiva de `numero`, la generación de UUIDs únicos y la restricción `UNIQUE(numero)` en la tabla `rutas`.

---

## 7. Módulo de Gestión de Turnos Operativos (Entrega 4)

### 7.1. Operaciones disponibles y control de acceso

Desde la ruta `/admin/turnos-programacion` (`TurnosProgramacionPage.jsx` -> `TurnosSection.jsx`), los roles **Administrador** (`admin`), **Gerente** (`gerente`) y **Planificador** (`planificador`) administran las franjas horarias de operación; los demás roles autenticados (`trabajador`, `ciudadano`) tienen acceso únicamente de lectura:

- **Listar y filtrar turnos (`GET /turnos` y `GET /turnos/estado`):** Consulta paginada de turnos registrados con filtro por estado (`activo` / `inactivo`).
- **Buscar turno por nombre o ID (`GET /turnos/buscar/nombre` y `GET /turnos/{turno_id}`):** Consulta puntual para validación y selección operativa.
- **Crear turno (`POST /turnos`):** Abre el modal `TurnoFormModal` para registrar una jornada laboral indicando nombre, hora de inicio, hora de fin y descripción opcional.
- **Editar turno (`PUT /turnos/{turno_id}`):** Permite modificar el nombre, rango horario o descripción de un turno existente.
- **Activar o desactivar turno (`PATCH /turnos/{turno_id}/estado`):** Cambia el estado lógico (`is_active`) sin eliminar el registro ni afectar el historial de programaciones previas.

### 7.2. Reglas de validación y errores en turnos

| Campo / Regla                           | Tipo / Formato                         | Requerido  | Validación y Código HTTP                                                                                                   |
| :-------------------------------------- | :------------------------------------- | :--------: | :------------------------------------------------------------------------------------------------------------------------- |
| **Nombre (`nombre`)**                   | Texto (`2–60` caracteres)              |     Sí     | Se eliminan espacios extremos; si ya existe otro turno con el mismo nombre, el backend responde **HTTP `409 Conflict`**.   |
| **Horario (`hora_inicio`, `hora_fin`)** | `HH:MM` (`time`)                       |     Sí     | `hora_fin` debe ser estrictamente mayor que `hora_inicio`; en caso contrario responde **HTTP `422 Unprocessable Entity`**. |
| **Descripción (`descripcion`)**         | Texto (máx. `200` caracteres)          |     No     | Detalle operativo opcional de la jornada.                                                                                  |
| **Estado (`is_active` / `estado`)**     | Booleano / Enum (`activo`, `inactivo`) | Automático | Todo turno inicia `activo` (`true`); intentar aplicar el mismo estado ya vigente devuelve **HTTP `409 Conflict`**.         |
| **Límite de tasa (`Rate Limit`)**       | Por usuario / IP                       | Automático | Escritura (`POST`, `PUT`, `PATCH`) limitada a `10/minute` y lectura (`GET`) a `30/minute` (**HTTP `429`**).                |

---

## 8. Módulo de Programación de Rutas (Entrega 4)

### 8.1. Operaciones disponibles y control de acceso

Desde la sección **Programaciones** en `/admin/turnos-programacion` (`ProgramacionesSection.jsx`), los roles **Administrador** (`admin`) y **Gerente** (`gerente`) gestionan la asignación de recursos; los roles `planificador`, `trabajador` y `ciudadano` solo pueden consultar programaciones:

- **Crear programación (`POST /programaciones`):** Mediante `ProgramacionFormModal`, asocia una ruta activa con trazado, un vehículo operativo, un conductor activo, un turno activo, una fecha de inicio (`YYYY-MM-DD`), los días de operación (`lunes` a `domingo`) y observaciones opcionales.
- **Listar y filtrar (`GET /programaciones`):** Consulta paginada con filtros combinables por `fecha`, `estado` (`activa`, `cancelada`, `desactivada`), `ruta_id`, `conductor_id` y `vehiculo_id`.
- **Consultar detalle y mapa (`GET /programaciones/{programacion_id}`):** Permite ver los datos completos de la asignación y abrir `RutaDetalleModal` para visualizar el recorrido trazado de la ruta asociada.
- **Editar programación (`PUT /programaciones/{programacion_id}`):** Actualiza recursos asignados, fecha, días u observaciones revalidando disponibilidad y cruces horarios.
- **Cambiar estado (`PATCH /programaciones/{programacion_id}/estado`):** Alterna el estado operativo entre `activa`, `cancelada` y `desactivada`.

### 8.2. Validaciones de negocio y manejo de conflictos

| Escenario Evaluado                                                              | Respuesta del Sistema                                                                                                                                                                                             |
| :------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Recurso inexistente (`ruta_id`, `vehiculo_id`, `conductor_id` o `turno_id`)** | **HTTP `404 Not Found`:** Indica qué entidad asociada no fue encontrada.                                                                                                                                          |
| **Vehículo no disponible**                                                      | **HTTP `400 Bad Request`:** Rechaza vehículos inactivos (`is_active = false`) o con `estado_operativo` distinto de `operativo` (por ejemplo, `mantenimiento`).                                                    |
| **Conductor o usuario inactivo**                                                | **HTTP `400 Bad Request`:** Rechaza conductores con `is_active = false` o cuya cuenta de usuario asociada esté desactivada.                                                                                       |
| **Ruta suspendida o sin trazado**                                               | **HTTP `400 Bad Request`:** Exige que la ruta esté en estado `activa` y tenga puntos de recorrido registrados en el mapa.                                                                                         |
| **Turno inactivo o lista de días vacía**                                        | **HTTP `400` / `422`:** Exige un turno con `is_active = true` y al menos un día válido (`lunes` a `domingo`, normalizados sin tildes y ordenados cronológicamente).                                               |
| **Solapamiento horario de vehículo o conductor**                                | **HTTP `409 Conflict`:** Bloquea el registro si el mismo vehículo o conductor ya tiene otra programación `activa` en la misma fecha o día de la semana con cruce en el rango `[hora_inicio, hora_fin)` del turno. |
| **Rol sin permisos de escritura**                                               | **HTTP `403 Forbidden`:** Bloquea `POST`, `PUT` y `PATCH` para usuarios que no posean rol `admin` o `gerente`.                                                                                                    |

---

## 9. Persistencia, Migraciones y Dashboard Final (Entrega 4)

1. **Esquema relacional y migraciones Alembic:** Las tablas `turnos`, `dias_semana`, `programaciones` y `programacion_dias` se gestionan mediante las revisiones de Alembic `c4e8a1f3b792` (`crear_tablas_turnos_dias_y_programaciones`) y `6b28158d0fb8` (`actualizar_programaciones_nombre_...`), con precarga automática de los siete días de la semana al iniciar la aplicación (`src/main.py`).
2. **Resumen ejecutivo en Dashboard (`/dashboard`):** `AdminDashboardPage.jsx` consume `GET /dashboard/resumen` para presentar en tiempo real cuatro bloques operativos (**Usuarios**, **Vehículos**, **Conductores** y **Rutas**) con recarga manual y acceso directo a los módulos de gestión.
3. **Verificación funcional:** Los escenarios de prueba `P01` a `P09` (creación, persistencia, edición, cancelación, filtros combinados, rechazo de recursos no disponibles, conflictos horarios `409` y permisos por rol `403`) están documentados en `docs/entrega-4-cierre.md`.
