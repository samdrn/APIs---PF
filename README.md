<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

Indicaciones de como utilizar en carpeta Postman y archivo Readme

## Documentacion del proyecto

- Matriz formal de permisos: [docs/permissions-matrix.md](docs/permissions-matrix.md)
- Coleccion Postman con flujos por rol: [postman/clinica-expedientes.postman_collection.json](postman/clinica-expedientes.postman_collection.json)
- Swagger local: `http://localhost:3000/docs`

## Project setup

```bash
$ pnpm install
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).

## Modulo de autenticacion y usuarios

### Auth

POST: /auth/login
Iniciar sesion.
Body: email, password

### Usuarios (recopilatorio)

Todos los endpoints de usuarios requieren autenticacion JWT y rol ADMIN.

POST: /users
Crear un usuario indicando el rol manualmente.
Body: fullName, email, password, role, isActive

GET: /users
Listar todos los usuarios.
Sin body

GET: /users/id
Obtener usuario por ID.
Sin body

PATCH: /users/id
Actualizar usuario general. Permite modificar role, password, fullName, email e isActive.

DELETE: /users/id
Eliminar usuario.
Sin body

### Administradores

POST: /users/admins
Crear administrador. El rol se asigna automaticamente como ADMIN.
Body: fullName, email, password, isActive

GET: /users/admins
Listar administradores.
Sin body

GET: /users/admins/id
Obtener administrador por ID.
Sin body

PATCH: /users/admins/id
Actualizar administrador sin cambiar rol.
Body opcional: fullName, email, password, isActive

DELETE: /users/admins/id
Eliminar administrador.
Sin body

### Doctores

POST: /users/doctors
Crear doctor. El rol se asigna automaticamente como DOCTOR.
Body: fullName, email, password, isActive

GET: /users/doctors
Listar doctores.
Sin body

GET: /users/doctors/id
Obtener doctor por ID.
Sin body

PATCH: /users/doctors/id
Actualizar doctor sin cambiar rol.
Body opcional: fullName, email, password, isActive

DELETE: /users/doctors/id
Eliminar doctor.
Sin body

### Enfermeros

POST: /users/nurses
Crear enfermero. El rol se asigna automaticamente como NURSE.
Body: fullName, email, password, isActive

GET: /users/nurses
Listar enfermeros.
Sin body

GET: /users/nurses/id
Obtener enfermero por ID.
Sin body

PATCH: /users/nurses/id
Actualizar enfermero sin cambiar rol.
Body opcional: fullName, email, password, isActive

DELETE: /users/nurses/id
Eliminar enfermero.
Sin body

### Recepcionistas

POST: /users/receptionists
Crear recepcionista. El rol se asigna automaticamente como RECEPTIONIST.
Body: fullName, email, password, isActive

GET: /users/receptionists
Listar recepcionistas.
Sin body

GET: /users/receptionists/id
Obtener recepcionista por ID.
Sin body

PATCH: /users/receptionists/id
Actualizar recepcionista sin cambiar rol.
Body opcional: fullName, email, password, isActive

DELETE: /users/receptionists/id
Eliminar recepcionista.
Sin body

## Módulo de pacientes

### Endpoints (Requieren autenticación JWT)

Post: /patients - Requiere el rol ADMIN o RECEPTIONIST
Registrar un nuevo paciente
En el body se ingresa: fullName, birthDate, email, phone, address, chronicDiseases, allergies, bloodType

GET: /patients - Requiere el rol ADMIN, RECEPTIONIST, DOCTOR o NURSE
Listar pacientes
Sin body

GET: /patients/id - Requiere el rol ADMIN, DOCTOR o NURSE
Obtener un paciente por su ID
Sin body

PUT: /patients/id - Requiere el rol ADMIN o DOCTOR
Modificar un paciente
En el body se ingresa el valor que se quiera modificar de los siguientes: fullName, birthDate, email, phone, address, chronicDiseases, allergies, bloodType.

DELETE: /patients/id - Requiere el rol ADMIN
Eliminar o desactivar un paciente
Sin body

Email duplicado (Prueba de error)

Id inválido (Prueba de error)

## Módulo de citas (Appointments)

Gestión del agendamiento de citas médicas: creación, confirmación, cancelación, completado y validación de disponibilidad del médico.

### Estados de la cita

PENDING (pendiente) -> CONFIRMED (confirmada) -> COMPLETED (completada)
Una cita PENDING o CONFIRMED también puede pasar a CANCELLED (cancelada).
Una cita CANCELLED o COMPLETED ya no se puede modificar.

### Endpoints (Requieren autenticación JWT)

POST: /appointments - Requiere el rol ADMIN o RECEPTIONIST
Agendar una nueva cita. Se crea con estado PENDING.
En el body se ingresa: description, scheduledAt (fecha ISO futura), doctorId, patientId
Valida que el médico exista y tenga rol DOCTOR, que el paciente exista y que el médico no tenga otra cita en el mismo horario.

GET: /appointments - Requiere el rol ADMIN, RECEPTIONIST, DOCTOR o NURSE
Listar el calendario de citas ordenado por fecha.
Sin body

GET: /appointments/id - Requiere el rol ADMIN, RECEPTIONIST, DOCTOR o NURSE
Obtener una cita por su ID
Sin body

PUT: /appointments/id - Requiere el rol ADMIN o RECEPTIONIST
Reprogramar o actualizar una cita (revalida la disponibilidad del médico).
En el body se ingresa el valor que se quiera modificar de los siguientes: description, scheduledAt, doctorId

PATCH: /appointments/id/confirm - Requiere el rol ADMIN, RECEPTIONIST o DOCTOR
Confirmar una cita pendiente (PENDING -> CONFIRMED)
Sin body

PATCH: /appointments/id/cancel - Requiere el rol ADMIN, RECEPTIONIST o DOCTOR
Cancelar una cita (PENDING o CONFIRMED -> CANCELLED)
Sin body

PATCH: /appointments/id/complete - Requiere el rol ADMIN o DOCTOR
Marcar una cita confirmada como completada (CONFIRMED -> COMPLETED)
Sin body

Médico no disponible en ese horario (Prueba de error - 409)

Transición de estado inválida (Prueba de error - 400)

Id inválido o cita no encontrada (Prueba de error)

## Módulo de consultas (Consultations)

### Endpoints (Requieren autenticación JWT)

POST: /consultations - Requiere el rol ADMIN o DOCTOR
Registrar una nueva consulta
en el body se ingresa: diagnostic, comments, suggestedNext, patientId, doctorId y appointmentId

GET: /consultations - Requiere el rol ADMIN
Listar todas las consultas
Sin body

GET: /consultations/id - Requiere el rol ADMIN o DOCTOR
Obtiene una consulta por ID
Sin Body

GET: /consultations/patient/id - Requiere el rol ADMIN o DOCTOR
Obtiene todas las consultas (historial médico) de un paciente
Sin Body

## Módulo de facturas (Billing)

### Endpoints (Requieren autenticación JWT)

POST: /Billing - Requiere el rol ADMIN o RECEPTIONIST
Registrar una nueva factura.
En el body se ingresa: consultationId, amount, paymentType, notes

GET: /Billing - Requiere el rol ADMIN o RECEPTIONIST
Listar todas las facturas.
Sin body

GET: /Billing/:id - Requiere el rol ADMIN o RECEPTIONIST
Obtener una factura por su ID.
Sin body

GET: /Billing/consultation/:consultationId - Requiere el rol ADMIN o RECEPTIONIST
Obtener una factura por la consulta asociada.
Sin body

PATCH: /Billing/:id - Requiere el rol ADMIN o RECEPTIONIST
Actualizar una factura.
En el body se ingresa el valor que se quiera modificar, por ejemplo: paymentType o status

DELETE: /Billing/:id - Requiere el rol ADMIN o RECEPTIONIST
Cancelar una factura.
Sin body
