# Matriz de requisitos y evidencias

Esta matriz relaciona los requisitos de las entregas 1 y 2 con el código y las evidencias que permiten comprobarlos. Los estados se actualizarán después de revisar el repositorio y probar la aplicación.

## Estados

- **Por verificar:** todavía no se ha comprobado su funcionamiento.
- **Integrado y comprobado:** está en `main` y se verificó su funcionamiento.
- **Integrado sin evidencia:** está en `main` y se verificó, pero falta guardar una prueba en GitHub.
- **Solo en una rama:** existe en una rama y todavía no está integrado en `main`.
- **Pendiente:** se revisó y no se encontró implementado.

## Revisión de backend, autenticación y base de datos

| Entrega | Requisito | Estado | Dónde se comprueba | Evidencia | Responsable |
|---|---|---|---|---|---|
| 1 | El backend inicia y responde | Integrado y comprobado | `backend/src/main.py` — aplicación FastAPI y configuración de `/docs` | [Captura de FastAPI](evidencias/entrega-1/backend-fastapi-app.png); [Swagger de Tura Limpia](https://tura-limpia-unipacifico-production.up.railway.app/docs) | Leonardo |
| 1 | El backend se conecta a PostgreSQL | Por verificar | `backend/src/core/config.py` y `backend/src/core/database.py` | [Captura de configuración con valor oculto](evidencias/entrega-1/database-config-redacted.png); conexión activa pendiente de comprobar | Leonardo |
| 1 | Las migraciones crean la base de datos desde cero | Por verificar | `backend/alembic/versions/` y configuración de Alembic | Se encontraron archivos de migración; falta probarlos en una base de datos vacía | Leonardo |
| 1 | Hay instrucciones para verificar el acceso administrativo sin publicar credenciales | Integrado sin evidencia | `docs/verificacion-acceso-admin.md` | [Instrucciones de verificación](../../docs/verificacion-acceso-admin.md) | Leonardo |
| 1 | El inicio y cierre de sesión funcionan | Integrado sin evidencia | Frontend de Tura Limpia | Se verificó el flujo; falta guardar una captura o video en GitHub | Leonardo |
| 1 | El endpoint GET del Dashboard bloquea solicitudes sin iniciar sesión | Integrado sin evidencia | Endpoint GET del Dashboard en Swagger | [Captura GET /dashboard/resumen (401)](evidencias/entrega-1/dashboard-401.png) | Leonardo |
| 1 | Las funciones administrativas están restringidas según el rol del usuario | Por verificar | Reglas de autorización del backend | No se probó con una cuenta que no fuera administradora; el 401 observado solo confirma que se requiere iniciar sesión | Leonardo |
| 2 | Las migraciones funcionan sobre una base de datos limpia | Por verificar | `backend/alembic/versions/` y procedimiento de instalación | Se encontraron archivos de migración; falta probarlos en una base de datos vacía | Leonardo |
| 2 | Las rutas administrativas de la entrega 2 están protegidas | Por verificar | Rutas y reglas de autorización del backend | Pendiente de comprobar | Leonardo |
| 2 | Los errores del backend son claros para el frontend | Por verificar | Validaciones y respuestas de las rutas | Pendiente de comprobar | Leonardo |

## Evidencias publicadas

- **Entrega 1:** [evidencias de la entrega 1](evidencias/entrega-1/README.md).
- **Entrega 2:** [evidencias de la entrega 2](evidencias/entrega-2/README.md).
