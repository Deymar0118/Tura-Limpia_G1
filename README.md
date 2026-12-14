# 🚛 Tura Limpia

### Sistema de Gestión y Optimización para la Recolección y Transporte de Residuos Sólidos

- **Universidad del Pacífico Omar Barona Murillo (Sede Campus Universitario)**  
- **Programa:** Ingeniería de Sistemas (8.º Semestre)  
- **Asignatura:** Seminario de Actualización  
- **Periodo Academico:** 2026-2
- **Distrito:** Buenaventura, Valle del Cauca, Colombia

--- 

# Descripción del Proyecto

En el Distrito de Buenaventura se han presentado problemáticas recurrentes asociadas a la acumulación de residuos sólidos en las calles y a periodos prolongados sin el paso de los vehículos recolectores. La operación del servicio a cargo de la empresa Pazífico Limpio S.A.S. E.S.P. se enfrenta a diversos retos operacionales, tales como el estado deficiente de las vías, calles estrechas, congestión vehicular, obras civiles, bloqueos y situaciones de orden público.

Este proyecto busca analizar la gestión actual del proceso de recolección y transporte de residuos sólidos para identificar los principales factores críticos que afectan la continuidad y eficiencia del servicio. Asimismo, plantea el desarrollo de una herramienta de software centralizada que permita optimizar el control operativo y el registro de incidencias.

---

# Requisitos funcionales

### Usuarios y autenticación

| ID | Descripción |
| --- | --- |
| RF-01 | Gestionar los roles: Cliente/Ciudadano, Trabajador, Gerente y Administrador. |
| RF-02 | El sistema debe permitir al ciudadano registrar una cuenta opcional (Rol: Cliente/Ciudadano) para acceder a funciones de valor agregado. |
| RF-03 | El sistema debe garantizar la visualización abierta del dashboard de rutas, frecuencias y horarios de recolección para usuarios invitados (no autenticados). |
| RF-04 | Permitir que el Administrador registre usuarios con rol de Gerente. |
| RF-05 | Permitir que un Gerente registre usuarios con rol de Trabajador. |
| RF-06 | Inicio de sesión seguro con credenciales (correo/usuario y contraseña), asignando permisos según el rol. |

### Rutas y seguimiento de camiones

| ID | Descripción |
| --- | --- |
| RF-07 | Consultar en tiempo real la ubicación geográfica exacta de un camión recolector específico (Clientes, Trabajadores y Administradores). |
| RF-08 | Mostrar una tabla ordenada con las rutas asignadas a cada vehículo compactador: sectores/barrios, días de operación y horario estimado de llegada. |
| RF-09 | Permitir al Administrador y al Gerente crear, modificar o suspender rutas, definir el trazado de los recorridos y actualizar horarios. |

### Cuadrillas de barrido

| ID | Descripción |
| --- | --- |
| RF-10 | Permitir al Administrador y al Gerente gestionar trabajadores de barrido: **asignar** a un grupo o sector, **cambiar** de grupo o sector, y **eliminar** (remover o dar de baja en la programación). |
| RF-11 | Consultar la composición de cada grupo de barrido y la lista de trabajadores por barrio. |

### Flota e incidencias

| ID | Descripción |
| --- | --- |
| RF-12 | Registrar y consultar el estado operativo de la flota: disponible, en servicio, en mantenimiento o fuera de servicio. |
| RF-13 | Permitir a trabajadores, gerentes y administradores registrar novedades o imprevistos en ruta (bloqueos de vías, fallas mecánicas, inundaciones, congestión o calles estrechas). |

---

# Arquitectura

El sistema se implementará bajo una Arquitectura RESTful, dividiendo la solución en dos entidades completamente independientes: Cliente (Frontend) y Servidor (Backend). Esta separación garantiza que cada módulo pueda evolucionar, mantenerse y escalar de forma autónoma según las exigencias del entorno.

### Principios Clave de la Arquitectura:
- Especialización del Cliente (Frontend): Permite construir interfaces de usuario avanzadas, reactivas y amigables, enfocadas en ofrecer la mejor experiencia posible para todos los usuarios.

- Especialización del Servidor (Backend): Concentra la lógica de negocio orientada a la gestión de flotas y rutas, la validación de esquemas operativos y la persistencia de datos, exponiendo sus capacidades mediante una API REST para ser consumida por el cliente (frontend)

- Escalabilidad Independiente: Al estar desacoplados, es posible escalar el servidor sin afectar el cliente o viceversa.

---

# Backend

### Estructura de Carpetas

```text
backend/
├── .env.example                      # Plantilla de variables de entorno
├── requirements.txt                  # Dependencias del proyecto
├── Procfile                          # Configuración de despliegue
├── seed_admin.py                     # Script para inicializar usuario administrador
└── src/
    ├── main.py                       # Punto de entrada de FastAPI y middlewares
    ├── assets/                       # Diagramas y recursos estáticos propios del backend
    ├── core/                         # Configuración central, BD, excepciones y prompts
    ├── models/                       # Modelos ORM
    ├── repository/                   # Acceso a datos (Patrón Repository)
    ├── routers/                      # Endpoints REST (FastAPI Routers)
    ├── schemas/                      # DTOs y validaciones con Pydantic
    ├── security/                     # Seguridad, JWT, hashing y control de acceso
    └── services/                     # Lógica de negocio

```

--- 

# Frontend

### Estructura de Carpetas

```text
frontend/
├── index.html
├── package.json
├── vite.config.js
├── .oxlintrc.json
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── App.css
    ├── index.css
    ├── app/                          # Capa transversal (guards, layouts, navegación, sesión)
    │   ├── icons.jsx
    │   ├── navigation.jsx
    │   ├── session.js
    │   ├── guards/
    │   └── layouts/
    ├── modules/                      # Módulos por dominio (Screaming Architecture)
    │   ├── <modulo>/                 # Estructura interna: components/, pages/, services/, types/
    └── shared/                       # Recursos compartidos reutilizables (ui, api, assets)
        ├── api/
        ├── assets/
        └── ui/
```
## Documentación del proyecto

```text
Tura-Limpia_G1/
├── README.md
├── docs/
│   ├── verificacion-acceso-admin.md
│   └── evidencias/
│       └── entrega-1/
│           ├── login-admin.png
│           ├── dashboard-admin.png
│           └── demo-entrega-1.mp4
└── frontend/
    └── docs/
        ├── guia-visual-frontend.md
        └── guia-visual-turalimpia.md
```

## Entrega 1 — Acceso administrativo

### Información del proyecto

- **Equipo:** Tura Limpia G1
- **Institución:** Universidad del Pacífico Omar Barona Murillo, Campus Universitario
- **Programa:** Ingeniería de Sistemas
- **Asignatura:** Seminario de Actualización I
- **Periodo:** 2026-2
- **Repositorio:** [Tura-Limpia_G1](https://github.com/Deymar0118/Tura-Limpia_G1)
- **Release:** [semana-1](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-1)

### Aplicación desplegada

- **Frontend:** [Tura Limpia](https://tura-limpia-unipacifico.vercel.app/)
- **API backend:** [Documentación interactiva](https://tura-limpia-unipacifico-production.up.railway.app/docs)

### Funcionalidades incluidas

Esta versión incluye autenticación y verificación de usuarios por correo, conexión con PostgreSQL, migraciones con Alembic, registro de auditoría y módulos de interfaz administrativa.

### Tecnologías

- **Frontend:** React y Vite.
- **Backend:** Python y FastAPI.
- **Base de datos:** PostgreSQL y SQLAlchemy.
- **Migraciones:** Alembic.
- **Envío de correo:** Resend.

### Integrantes y aportes

| Integrante | GitHub | Aporte |
|---|---|---|
| Ivan Arlex Buenaventura | [Ivan-Arlex](https://github.com/Ivan-Arlex) | Autenticación, seguridad, verificación de correo y validación de roles. |
| Deymar Andres Ampudia Rivas | [Deymar0118](https://github.com/Deymar0118) | Estructura frontend, flujo de autenticación y diseño del dashboard de administrador. |
| Viviana Hurtado | [vivihv013](https://github.com/vivihv013) | Interfaz de verificación de código y mejoras visuales del login y la página principal. |
| Luis David Cabezas | [l-Zamas](https://github.com/l-Zamas) | Sección de impacto y metas de la página principal; apoyo en la realización del video de evidencia. |
| Harold Stewar Viveros | [hstewart11](https://github.com/hstewart11) | Configuración inicial del backend con FastAPI y conexión a PostgreSQL; apoyo en la realización del video de evidencia. |
| Jesus Edwuardo Zapata | [JesusZapata13](https://github.com/JesusZapata13) | Pantallas de recuperación y restablecimiento de contraseña, y estilos de autenticación. |
| Leonardo Javier Mercado | [Javimercad](https://github.com/Javimercad) | Documentación del proyecto. |
| Santiago Andres Guarnizo | [sagp3](https://github.com/sagp3) | Métricas del dashboard, cierre de sesión e integración del correo con Resend. |
| Ildemar Molano Castillo | [ildemar218](https://github.com/ildemar218) | Documentación de los pasos para verificar el acceso administrativo. |
| Frank Viveros Barros | [frankbarros29](https://github.com/frankbarros29) | Documentación del proyecto. |

### Verificación del acceso administrativo

1. Abrir el [frontend de Tura Limpia](https://tura-limpia-unipacifico.vercel.app/).
2. Iniciar sesión con las credenciales de demostración proporcionadas por el líder mediante Teams.
3. Verificar el acceso al dashboard administrativo.
4. Consultar los endpoints disponibles en la [documentación interactiva de la API](https://tura-limpia-unipacifico-production.up.railway.app/docs).

### Evidencias

- **Video de demostración**, realizado por Harold Stewar Viveros y Luis David Cabezas: [Ver video de la primera entrega](https://github.com/Deymar0118/Tura-Limpia_G1/releases/download/semana-1/Evidencias.video.primera.entrega.mp4)

## Entrega 2 — Vehículos, conductores y dashboard

### Aportes de integrantes

Los aportes se describen a partir de cambios identificables en commits y Pull Requests. Cuando la información revisada no permite atribuir una tarea completada con certeza, se indica como pendiente de confirmar.

| Integrante | GitHub | Aporte en la entrega 2 | Referencia |
|---|---|---|---|
| Ivan Arlex Buenaventura | [Ivan-Arlex](https://github.com/Ivan-Arlex) | Implementación de gestión de usuarios y conductores, con listados, edición, cambio de estado y ajustes de autenticación para la integración con el frontend. | [PR #8](https://github.com/Deymar0118/Tura-Limpia_G1/pull/8), [gestión de usuarios](https://github.com/Deymar0118/Tura-Limpia_G1/commit/e850118), [estados y paginación](https://github.com/Deymar0118/Tura-Limpia_G1/commit/c11c2ad) |
| Deymar Andres Ampudia Rivas | [Deymar0118](https://github.com/Deymar0118) | Implementación del frontend de gestión de vehículos, con vistas de consulta y edición, filtros y ajustes para mostrar información de matrícula. | [módulo frontend](https://github.com/Deymar0118/Tura-Limpia_G1/commit/a77a2aa), [ajustes de consultas](https://github.com/Deymar0118/Tura-Limpia_G1/commit/9d81e0c), [ajustes de matrícula](https://github.com/Deymar0118/Tura-Limpia_G1/commit/bf9a24e) |
| Viviana Hurtado | [vivihv013](https://github.com/vivihv013) | Implementación de la interfaz de gestión de conductores. | [PR #8](https://github.com/Deymar0118/Tura-Limpia_G1/pull/8), [interfaz de conductores](https://github.com/Deymar0118/Tura-Limpia_G1/commit/e2c927c) |
| Luis David Cabezas | [l-Zamas](https://github.com/l-Zamas) | Publicación del release de la entrega 2 con los archivos de evidencia. | [Release Semana-2](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/Semana-2) |
| Harold Stewar Viveros | [hstewart11](https://github.com/hstewart11) | Aporte específico de la entrega 2 pendiente de confirmar con el integrante. | Pendiente de confirmar |
| Jesus Edwuardo Zapata | [JesusZapata13](https://github.com/JesusZapata13) | Implementación del frontend del dashboard con indicadores de vehículos y conductores conectados a datos reales. | [indicadores del dashboard](https://github.com/Deymar0118/Tura-Limpia_G1/commit/3e5b44c) |
| Leonardo Javier Mercado | [Javimercad](https://github.com/Javimercad) | Documentación de requisitos y evidencias de las entregas 1 y 2, actualización del índice y organización de evidencias en el repositorio. | [PR #16](https://github.com/Deymar0118/Tura-Limpia_G1/pull/16), [PR #17](https://github.com/Deymar0118/Tura-Limpia_G1/pull/17) |
| Santiago Andres Guarnizo | [sagp3](https://github.com/sagp3) | Implementación del backend del módulo de vehículos y sus validaciones, incluida la información de año y ciudad de matrícula. | [gestión de vehículos](https://github.com/Deymar0118/Tura-Limpia_G1/commit/fcce70f), [validaciones de matrícula](https://github.com/Deymar0118/Tura-Limpia_G1/commit/f2b5610) |
| Ildemar Molano Castillo | [ildemar218](https://github.com/ildemar218) | Implementación del resumen del dashboard en el backend con métricas de vehículos y conductores. | [resumen del dashboard](https://github.com/Deymar0118/Tura-Limpia_G1/commit/9f7b5c1) |
| Frank Viveros Barros | [frankbarros29](https://github.com/frankbarros29) | Estructura inicial del manual funcional y la matriz de evidencias. | [documentación funcional](https://github.com/Deymar0118/Tura-Limpia_G1/commit/9ac328c) |

## Entrega 3 — Barrios, rutas y mapa

### Enlaces de la aplicación

- **Repositorio:** [Tura-Limpia_G1](https://github.com/Deymar0118/Tura-Limpia_G1)
- **Frontend:** [Tura Limpia](https://tura-limpia-unipacifico.vercel.app/)
- **Backend y documentación de la API:** [Swagger UI](https://tura-limpia-unipacifico-production.up.railway.app/docs)
- **Release:** [Semana-3 — Barrios, rutas y mapa](https://github.com/Deymar0118/Tura-Limpia_G1/releases/tag/semana-3).
- **Credenciales de demostración:** el líder las comparte por Teams. No se publican en este repositorio.

### Funcionalidades documentadas

- Gestión de barrios y sectores, con ubicación central en el mapa.
- Creación, consulta, edición y activación o suspensión de rutas.
- Selección ordenada de puntos en el mapa, almacenamiento y reconstrucción del recorrido.
- Indicadores de rutas totales, activas y suspendidas en el dashboard.

### Aportes de integrantes (entrega 3)

La tabla se preparó contrastando los mensajes del chat del equipo con los commits y Pull Requests visibles en GitHub. Los enlaces permiten revisar el trabajo registrado para cada aporte.

| Integrante | GitHub | Aporte en la entrega 3 | Evidencia en GitHub |
|---|---|---|---|
| Ivan Arlex Buenaventura | [Ivan-Arlex](https://github.com/Ivan-Arlex) | Backend de barrios y rutas; modelo de puntos del recorrido y persistencia asociada. | [PR #19](https://github.com/Deymar0118/Tura-Limpia_G1/pull/19), [commit `eecfb55`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/eecfb55) |
| Deymar Andres Ampudia Rivas | [Deymar0118](https://github.com/Deymar0118) | Mapa interactivo para seleccionar y editar puntos de ruta, reconstruir el recorrido y validar el mínimo de puntos. | [PR #19](https://github.com/Deymar0118/Tura-Limpia_G1/pull/19), [commit `f28c83e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/f28c83e), [commit `01fdc65`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/01fdc65) |
| Viviana Hurtado | [vivihv013](https://github.com/vivihv013) | Rediseño visual del dashboard y apoyo visual a los módulos operativos y de rutas. | [PR #20](https://github.com/Deymar0118/Tura-Limpia_G1/pull/20), [commit `9693c2e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/9693c2e) |
| Luis David Cabezas | [l-Zamas](https://github.com/l-Zamas) | Interfaz frontend para consultar y administrar rutas; ajuste del consecutivo de rutas en SQLite. | [commit `86d5e79`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/86d5e79), [commit `6b71473`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/6b71473), [commit `7790b0b`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/7790b0b) |
| Harold Stewar Viveros | [hstewart11](https://github.com/hstewart11) | Backend del módulo de rutas, esquemas y migración inicial de la tabla de rutas. | [commit `21248bc`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/21248bc) |
| Jesus Edwuardo Zapata | [JesusZapata13](https://github.com/JesusZapata13) | Indicadores de rutas en el dashboard y acceso directo al módulo de rutas desde el frontend. | [commit `7ea6219`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/7ea6219) |
| Leonardo Javier Mercado | [Javimercad](https://github.com/Javimercad) | Documentación de la entrega 3 en el README, organización del índice y corrección de referencias de evidencias. | [PR #25](https://github.com/Deymar0118/Tura-Limpia_G1/pull/25), [commit `e4f3818`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/e4f3818) |
| Santiago Andres Guarnizo | [sagp3](https://github.com/sagp3) | Mantenimiento del despliegue para que la aplicación se mantuviera funcionando correctamente, como informó en el chat del equipo el 7 de diciembre. | Aporte operativo reportado en el chat del equipo; no corresponde a un cambio de código con commit. |
| Ildemar Molano Castillo | [ildemar218](https://github.com/ildemar218) | Lógica backend para calcular los indicadores de rutas totales, activas y suspendidas. | [commit `822f49b`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/822f49b) |
| Frank Viveros Barros | [frankbarros29](https://github.com/frankbarros29) | Actualización del manual funcional y organización del registro de evidencias de la entrega 3. | [commit `8336032`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/8336032) |

**Nota:** el aporte de Santiago fue de mantenimiento operativo del despliegue. Por tratarse de una tarea de operación y no de un cambio de código, se documenta según su mensaje en el chat del equipo y no se enlaza a un commit.

### Cambios y correcciones posteriores a la entrega 2

- Se ajustó el modelo y el acceso por roles para la consulta de rutas, y se limitó la paginación a 50 registros ([`1dac0b8`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/1dac0b8)).
- Se corrigieron el trazado en bucle, la edición de puntos y la validación de un mínimo de dos puntos ([`f28c83e`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/f28c83e)).
- Se permitió asociar varios puntos a un barrio y se validaron coordenadas vacías o nulas ([`01fdc65`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/01fdc65)).

### Pasos de verificación

1. Abrir el [frontend](https://tura-limpia-unipacifico.vercel.app/login) e iniciar sesión con las credenciales compartidas por Teams.
2. En **Territorio y Rutas**, registrar o consultar un barrio y revisar su ubicación.
3. Crear una ruta con al menos dos puntos; abrir su detalle y comprobar que el recorrido se reconstruye.
4. Cambiar el estado de la ruta y revisar los indicadores del dashboard.
5. Consultar los endpoints de barrios, rutas y dashboard en la [documentación de la API](https://tura-limpia-unipacifico-production.up.railway.app/docs).

El [manual funcional](docs/manual-funcional.md), el [registro de evidencias](docs/evidencias-entregas.md) y los [aportes individuales de la entrega 3](docs/README.md#aportes-de-integrantes-entrega-3) contienen el detalle de operación, evidencias y referencias a los Pull Requests.

## Entrega 4 — Turnos y programación de rutas (en preparación)

> **Estado de publicación:** la documentación de cierre está en preparación. En la revisión del 14 de diciembre de 2026, el trabajo de turnos y programación está en la rama [`feat/turnos-programacion`](https://github.com/Deymar0118/Tura-Limpia_G1/tree/feat/turnos-programacion), no integrado en `main`; los endpoints nuevos todavía no aparecen en la API pública. Por eso esta sección no declara cumplida la entrega ni enlaza un release final.

- **Repositorio:** [Tura-Limpia_G1](https://github.com/Deymar0118/Tura-Limpia_G1)
- **Frontend público:** [Tura Limpia en Vercel](https://tura-limpia-unipacifico.vercel.app/)
- **Backend público:** [Swagger UI en Railway](https://tura-limpia-unipacifico-production.up.railway.app/docs)
- **Release semana-4:** pendiente de publicar después de integrar, desplegar y verificar los requisitos de la entrega.
- **Credenciales de demostración:** las comparte el líder por Teams; no se guardan en GitHub.

El detalle de arquitectura, variables de entorno, endpoints, verificación, pruebas, limitaciones y cierre se encuentra en [Documentación de la entrega 4](docs/entrega-4-cierre.md).
