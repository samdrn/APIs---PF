# Matriz de permisos por rol

Esta matriz documenta el control de acceso esperado para la API de expedientes clinicos. Todas las rutas privadas requieren JWT. Las respuestas esperadas para accesos no permitidos son `401` cuando no hay token valido y `403` cuando el rol no tiene permiso.

## Reglas generales

| Rol           | Alcance principal               | Restricciones de contexto                                                                                   |
| ------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Administrador | Gestion completa del sistema    | Puede crear usuarios de cualquier rol y consultar todos los modulos.                                        |
| Doctor        | Atencion clinica                | Solo lee pacientes, citas, consultas, recetas y expedientes relacionados con sus citas.                     |
| Recepcion     | Agenda, pacientes y facturacion | Puede gestionar pacientes, citas y facturacion, pero no accede al expediente clinico ni a recetas clinicas. |
| Enfermeria    | Citas e inventario              | Puede leer citas y gestionar inventario. No accede a pacientes, expediente clinico, consultas ni recetas.   |

## Matriz por modulo

| Modulo / endpoint                                 | Admin | Doctor | Recepcion | Enfermeria | Contexto aplicado                                                                                              |
| ------------------------------------------------- | ----- | ------ | --------- | ---------- | -------------------------------------------------------------------------------------------------------------- |
| `POST /auth/login`                                | Si    | Si     | Si        | Si         | Publico con credenciales.                                                                                      |
| `POST /seed`                                      | Si    | No     | No        | No         | Protegido por `x-seed-secret`.                                                                                 |
| `GET /users`                                      | Si    | No     | No        | No         | Solo administracion.                                                                                           |
| `GET /users/admins`                               | Si    | No     | No        | No         | Solo administracion.                                                                                           |
| `GET /users/doctors`                              | Si    | No     | No        | No         | Solo administracion.                                                                                           |
| `GET /users/nurses`                               | Si    | No     | No        | No         | Solo administracion.                                                                                           |
| `GET /users/receptionists`                        | Si    | No     | No        | No         | Solo administracion.                                                                                           |
| `POST /users/*`                                   | Si    | No     | No        | No         | Solo admin crea usuarios.                                                                                      |
| `PATCH/DELETE /users/*`                           | Si    | No     | No        | No         | Solo admin modifica usuarios.                                                                                  |
| `POST /patients`                                  | Si    | No     | Si        | No         | Registro operativo de pacientes.                                                                               |
| `GET /patients`                                   | Si    | Si     | Si        | No         | Doctor recibe solo pacientes ligados a sus citas.                                                              |
| `GET /patients/:id`                               | Si    | Si     | No        | No         | Doctor solo si el paciente esta ligado a sus citas.                                                            |
| `PUT /patients/:id`                               | Si    | No     | Si        | No         | Recepcion actualiza datos administrativos, doctor no modifica ficha base.                                      |
| `DELETE /patients/:id`                            | Si    | No     | No        | No         | Baja logica solo admin.                                                                                        |
| `GET /patients/:id/clinical-record`               | Si    | Si     | No        | No         | Doctor solo expediente de paciente asignado. Incluye citas, consultas, recetas, facturacion y linea de tiempo. |
| `POST /appointments`                              | Si    | No     | Si        | No         | Agenda por administracion/recepcion. Valida horario, duracion y solapes.                                       |
| `GET /appointments`                               | Si    | Si     | Si        | Si         | Doctor solo sus citas; otros roles permitidos ven agenda operativa.                                            |
| `GET /appointments/:id`                           | Si    | Si     | Si        | Si         | Doctor solo sus citas.                                                                                         |
| `PUT /appointments/:id`                           | Si    | No     | Si        | No         | Reprogramacion administrativa. Valida horario, duracion y solapes.                                             |
| `PATCH /appointments/:id/confirm`                 | Si    | Si     | Si        | No         | Doctor solo sus citas.                                                                                         |
| `PATCH /appointments/:id/cancel`                  | Si    | Si     | Si        | No         | Doctor solo sus citas.                                                                                         |
| `PATCH /appointments/:id/complete`                | Si    | Si     | No        | No         | Doctor solo sus citas.                                                                                         |
| `POST /consultations`                             | Si    | Si     | No        | No         | Doctor solo crea consulta de su cita confirmada. Diagnostico CIE-10 obligatorio.                               |
| `GET /consultations`                              | Si    | Si     | No        | No         | Doctor solo sus consultas.                                                                                     |
| `GET /consultations/:id`                          | Si    | Si     | No        | No         | Doctor solo sus consultas.                                                                                     |
| `GET /consultations/patient/:id`                  | Si    | Si     | No        | No         | Doctor solo historial de pacientes ligados a sus citas.                                                        |
| `POST /prescriptions`                             | Si    | Si     | No        | No         | Doctor solo recetas de sus consultas; descuenta inventario.                                                    |
| `GET /prescriptions`                              | Si    | Si     | No        | No         | Doctor solo sus recetas.                                                                                       |
| `GET /prescriptions/:id`                          | Si    | Si     | No        | No         | Doctor solo sus recetas.                                                                                       |
| `GET /prescriptions/patient/:patientId`           | Si    | Si     | No        | No         | Doctor solo recetas de pacientes bajo su atencion.                                                             |
| `GET /prescriptions/consultation/:consultationId` | Si    | Si     | No        | No         | Doctor solo recetas de sus consultas.                                                                          |
| `PATCH/DELETE /prescriptions/:id`                 | Si    | Si     | No        | No         | Doctor solo sus recetas.                                                                                       |
| `POST /inventory/medications`                     | Si    | No     | Si        | Si         | Gestion operativa de medicamentos.                                                                             |
| `GET /inventory/medications`                      | Si    | Si     | Si        | Si         | Lectura de disponibilidad.                                                                                     |
| `PATCH/DELETE /inventory/medications/:id`         | Si    | No     | Si        | Si         | Gestion operativa.                                                                                             |
| `POST /inventory/movements`                       | Si    | No     | Si        | Si         | Entrada/salida de stock.                                                                                       |
| `GET /inventory/movements`                        | Si    | Si     | Si        | Si         | Auditoria de inventario visible.                                                                               |
| `POST /Billing`                                   | Si    | No     | Si        | No         | Facturacion administrativa.                                                                                    |
| `GET /Billing`                                    | Si    | No     | Si        | No         | Recepcion ve facturacion, no expediente clinico.                                                               |
| `GET /Billing/:id`                                | Si    | No     | Si        | No         | Facturacion administrativa.                                                                                    |
| `GET /Billing/consultation/:consultationId`       | Si    | No     | Si        | No         | Facturacion por consulta.                                                                                      |
| `PATCH/DELETE /Billing/:id`                       | Si    | No     | Si        | No         | Actualizacion/cancelacion administrativa.                                                                      |

## Validaciones de negocio cubiertas

| Regla                  | Implementacion                                                                                                              |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| CIE-10 en consultas    | `diagnostic` acepta codigos como `A00` o `A00.0`; rechaza formatos como `AA00`.                                             |
| Horarios de citas      | Solo lunes a viernes, inicio en intervalos de 15 minutos, dentro de 07:00 a 18:00, con duracion de 15 a 180 minutos.        |
| Solape de citas        | Se compara el rango `scheduledAt` + `durationMinutes` contra citas pendientes/confirmadas del mismo doctor.                 |
| Expediente consolidado | `GET /patients/:id/clinical-record` devuelve paciente, citas, consultas, recetas, facturas y `timeline` cronologico.        |
| Filtros por contexto   | Doctors solo ven registros relacionados con sus citas/consultas. Recepcion y enfermeria quedan fuera de expediente/recetas. |
