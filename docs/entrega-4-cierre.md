# Entrega 4 — Documentación, pruebas y cierre

Este documento registra los requisitos de cierre de la entrega 4 (actividades 19–24 asignadas a Leonardo Javier Mercado y Frank Viveros Barros). Separa lo que se encontró en GitHub de lo que todavía debe probarse. No se considera completa una funcionalidad solo porque exista código en una rama.

## Estado al 14 de diciembre de 2026

La rama [`feat/turnos-programacion`](https://github.com/Deymar0118/Tura-Limpia_G1/tree/feat/turnos-programacion) contiene trabajo de turnos y programación, pero no está integrada en `main`. La API pública de Railway y el frontend de Vercel siguen disponibles, pero los endpoints de turnos/programaciones no aparecen en el OpenAPI público revisado. El release `semana-4` aún no existe en los tags locales revisados.

| Actividad                                                             | Estado                                                           | Para cerrar                                                                                                             |
| --------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 19. Release final `semana-4`                                          | Pendiente                                                        | Integrar y desplegar; ejecutar la revisión de esta guía; crear el release desde el commit aprobado de `main`.           |
| 20. README con URLs, instrucciones, arquitectura, endpoints y entorno | Documentación preparada; falta verificar el despliegue final     | Confirmar que las URLs finales corresponden a la versión evaluada y actualizar el estado después del despliegue.        |
| 21. Limitaciones y trabajo pendiente                                  | Documentado en esta página; falta revisión del equipo            | Confirmar o corregir la lista de limitaciones antes del release.                                                        |
| 22. Video corto de demostración                                       | Pendiente de grabar y enlazar                                    | Grabar el flujo desplegado, subirlo al release o a una ubicación aceptada por el curso y añadir aquí el enlace directo. |
| 23. Datos de prueba y pruebas de flujos principales                   | Casos de prueba preparados abajo; ejecución/evidencia pendientes | Ejecutar los casos después del despliegue y guardar resultados; no usar datos personales reales.                        |
| 24. Aportes verificables de cada integrante                           | Parcial; hay commits de la rama enlazados abajo                  | Añadir enlaces a PR/commits de cada aporte integrado y evidencia de tareas operativas cuando no generen código.         |

## URLs e instrucciones de verificación

- **Repositorio:** [Tura-Limpia_G1](https://github.com/Deymar0118/Tura-Limpia_G1)
- **Frontend:** [https://tura-limpia-unipacifico.vercel.app/](https://tura-limpia-unipacifico.vercel.app/)
- **Backend / Swagger:** [https://tura-limpia-unipacifico-production.up.railway.app/docs](https://tura-limpia-unipacifico-production.up.railway.app/docs)
- **Release semana-4:** pendiente.
- **Credenciales:** pedir las credenciales de demostración al líder por Teams. No publicarlas en este repositorio ni en capturas.

Pasos previstos para verificar la versión final:

1. Abrir el frontend público e iniciar sesión con la cuenta de demostración.
2. Abrir el dashboard y revisar los indicadores con datos de prueba.
3. Crear o seleccionar un turno activo y una ruta con trazado, un vehículo operativo y un conductor activo.
4. Crear una programación con fecha/días y horario válidos; recargar la página para comprobar persistencia.
5. Consultar, editar, cancelar/desactivar y filtrar la programación.
6. Abrir el mapa desde la programación y confirmar que muestra el recorrido guardado.
7. Intentar programar con vehículo en mantenimiento/inactivo, conductor inactivo o ruta suspendida/sin trazado; confirmar que el sistema lo rechaza.
8. Probar un conflicto de horario para el mismo vehículo o conductor y registrar el resultado.
9. Repetir las operaciones desde la documentación pública de Swagger cuando aplique.

Guardar capturas o un video sin credenciales visibles en `docs/assets/evidencias/entrega-4/` y enlazarlos aquí al ejecutarlos. Las evidencias visuales complementan, pero no reemplazan, la comprobación desde la aplicación pública.

## Arquitectura y configuración

La aplicación separa el cliente web del API REST. El frontend React/Vite consume el backend FastAPI por HTTP; el backend usa SQLAlchemy y Alembic para persistencia y migraciones. En producción, el frontend se publica en Vercel, el backend en Railway y la base de datos debe ser PostgreSQL alojada y configurada en Railway. Las rutas de programación y sus días se modelan en el backend y deben persistir en la base de datos.

El frontend usa `VITE_API_URL` para la dirección base del API. El backend lee configuración desde variables de entorno (nombres; **nunca copiar sus valores secretos a este documento**):

`APP_NAME`, `APP_VERSION`, `API_V1_STR`, `DEBUG`, `ENTORNO`, `DATABASE_URL`, `JWT_SECRET_KEY`, `JWT_ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `EMAIL_TOKEN_EXPIRE_MINUTES`, `REFRESH_TOKEN_EXPIRE_DAYS`, `ALLOWED_ORIGINS`, `ADMIN_NOMBRE`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RESEND_API_KEY`, `EMAIL_SENDER`.

La configuración observada en código usa SQLite como valor por defecto local. El despliegue debe proporcionar su `DATABASE_URL` de PostgreSQL y secretos seguros mediante el panel del proveedor. Confirmar esos valores en Vercel/Railway; no documentar su contenido.

## Endpoints de turnos y programación previstos

Los siguientes endpoints están definidos en la rama `feat/turnos-programacion`; deben contrastarse con Swagger después de desplegar la rama integrada. No afirmar que están publicados mientras no aparezcan en la API pública.

| Método  | Ruta                                       | Uso                                                             |
| ------- | ------------------------------------------ | --------------------------------------------------------------- |
| `POST`  | `/turnos`                                  | Crear turno.                                                    |
| `GET`   | `/turnos`                                  | Listar turnos con filtros/paginación.                           |
| `GET`   | `/turnos/estado`                           | Filtrar turnos por estado activo.                               |
| `GET`   | `/turnos/buscar/nombre`                    | Buscar turno por nombre.                                        |
| `GET`   | `/turnos/{turno_id}`                       | Consultar turno.                                                |
| `PUT`   | `/turnos/{turno_id}`                       | Editar turno.                                                   |
| `PATCH` | `/turnos/{turno_id}/estado`                | Activar o desactivar turno.                                     |
| `POST`  | `/programaciones`                          | Crear programación de ruta.                                     |
| `GET`   | `/programaciones`                          | Listar y filtrar por fecha, estado, ruta, conductor y vehículo. |
| `GET`   | `/programaciones/{programacion_id}`        | Consultar detalle.                                              |
| `PUT`   | `/programaciones/{programacion_id}`        | Editar programación.                                            |
| `PATCH` | `/programaciones/{programacion_id}/estado` | Cambiar estado (activar, cancelar o desactivar).                |

En la implementación revisada, la gestión de turnos requiere rol ADMIN, GERENTE o PLANIFICADOR; la creación/edición de programaciones requiere ADMIN o GERENTE. Confirmar en Swagger y con cuentas de prueba después del despliegue.

## Datos sintéticos y plan de pruebas

Usar únicamente registros ficticios identificables como `DEMO E4`; conservar una nota para borrarlos después. Seleccionar una ruta trazada, un conductor activo y un vehículo disponible creados para pruebas. No reutilizar datos personales o identificadores reales en evidencias públicas.

| Caso | Acción                                                                                     | Resultado esperado                                      | Estado                |
| ---- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------- | --------------------- |
| P01  | Crear programación con ruta trazada, conductor/vehículo válidos, turno activo y fecha/días | Se guarda y aparece al volver a consultar               | Pendiente de ejecutar |
| P02  | Recargar la aplicación y abrir la programación creada                                      | Los datos permanecen y el mapa reconstruye el trazado   | Pendiente de ejecutar |
| P03  | Editar y después cancelar/desactivar una programación                                      | Los cambios y el nuevo estado se reflejan en el listado | Pendiente de ejecutar |
| P04  | Filtrar por fecha, ruta, conductor y vehículo                                              | Cada filtro devuelve los registros correspondientes     | Pendiente de ejecutar |
| P05  | Intentar usar vehículo inactivo o en mantenimiento                                         | La operación se rechaza con mensaje entendible          | Pendiente de ejecutar |
| P06  | Intentar usar conductor inactivo                                                           | La operación se rechaza con mensaje entendible          | Pendiente de ejecutar |
| P07  | Intentar una ruta suspendida o sin trazado                                                 | La operación se rechaza con mensaje entendible          | Pendiente de ejecutar |
| P08  | Crear solapamiento de horario para vehículo o conductor                                    | El sistema detecta e informa el conflicto               | Pendiente de ejecutar |
| P09  | Acceder sin sesión y con rol no autorizado                                                 | Se deniega el acceso según las reglas de autorización   | Pendiente de ejecutar |

En la rama `main` revisada hay una prueba automatizada de consecutivo de rutas; no se encontró una suite automatizada para los flujos de entrega 4. Este plan manual no cuenta como una prueba ejecutada ni como cobertura automatizada.

## Guion del video (90–120 segundos)

1. Mostrar la URL pública y entrar con la cuenta de demostración (sin revelar la contraseña).
2. Mostrar dashboard e indicadores.
3. Crear una programación de prueba con turno, ruta, conductor, vehículo, fecha y días.
4. Mostrar el listado y aplicar al menos un filtro.
5. Abrir la programación en el mapa y mostrar el recorrido persistido.
6. Mostrar una validación de dato inválido o conflicto y el mensaje resultante.
7. Cerrar mostrando enlaces a repositorio, API y release.

El video debe grabarse después de que las funciones estén disponibles en producción. Añadir el enlace final aquí y en las notas del release `semana-4`.

## Limitaciones y trabajo pendiente

- Integrar `feat/turnos-programacion` en `main` y resolver cualquier conflicto mediante el PR del equipo.
- Aplicar y verificar las migraciones de turnos, días y programaciones en la base de datos de producción.
- Desplegar frontend y backend; confirmar que el frontend consume el API público y que la API expone los endpoints nuevos.
- Probar persistencia tras recarga y ejecutar todos los casos P01–P09 con datos sintéticos.
- Añadir pruebas automatizadas para creación, validaciones y filtros de programación.
- Confirmar comportamiento de permisos y mensajes de error con cuentas de distintos roles.
- Revisar el dashboard final, las limitaciones funcionales y los datos de demostración con el equipo.
- Grabar/subir el video, agregar evidencias y enlazar el release `semana-4` una vez aprobado el despliegue.
- Confirmar con el equipo qué observaciones de las entregas 1–3 fueron comunicadas por el profesor y documentar cómo se atendieron.

## Aportes verificables en GitHub

Los commits siguientes pertenecen a `feat/turnos-programacion`. Son referencias de trabajo en una rama; no demuestran por sí solos que el cambio esté integrado, desplegado o probado.

| Integrante                  | Aporte visible en la rama                                                                                                                                           | Evidencia                                                                                                                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ivan Arlex Buenaventura     | Modelos y backend de turnos y programación                                                                                                                          | [commit `30697a2`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/30697a2)                                                                                                                                                                     |
| Harold Stewar Viveros       | Backend, validaciones y endpoints de turnos/programación                                                                                                            | [commit `c2e8f22`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/c2e8f22)                                                                                                                                                                     |
| Luis David Cabezas          | Interfaz frontend de programación de rutas                                                                                                                          | [commit `cf5796c`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/cf5796c)                                                                                                                                                                     |
| Deymar Andres Ampudia Rivas | Gestión e integración frontend de turnos y programación                                                                                                             | [commit `89eaa5c`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/89eaa5c), [ajustes `595db2f`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/595db2f), [ajustes `bf55365`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/bf55365) |
| Viviana Hurtado             | Filtros y reorganización del resumen del dashboard                                                                                                                  | [commit `b11c237`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/b11c237), [commit `f087762`](https://github.com/Deymar0118/Tura-Limpia_G1/commit/f087762)                                                                                    |
| Leonardo Javier Mercado     | Documentación de cierre de entrega 4                                                                                                                                | Este cambio deberá enlazarse al PR/commit de documentación una vez publicado.                                                                                                                                                                       |
| Frank Viveros Barros        | Documentación funcional de Entrega 4 (Secciones 7–9 de turnos, programación de rutas y dashboard), actualización del registro de evidencias y del índice documental | `docs/manual-funcional.md`, `docs/evidencias-entregas.md`, `docs/README.md`, `docs/entrega-4-cierre.md`                                                                                                                                             |

| Santiago Andres Guarnizo | Acceso y despliegue, según distribución del equipo | Falta registrar el enlace a PR/commit o evidencia de la verificación operativa de entrega 4. |
| Ildemar Molano Castillo | Dashboard final, según distribución del equipo | Falta confirmar y enlazar su PR/commit integrado. |
| Jesus Edwuardo Zapata | Dashboard final, según distribución del equipo | Falta confirmar y enlazar su PR/commit integrado. |

Actualizar esta tabla cuando existan PR/commits integrados y verificables. Para tareas de despliegue o pruebas que no generen commits, registrar una evidencia revisable y quién la realizó.
