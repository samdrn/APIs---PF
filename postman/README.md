# Pruebas Postman

1. Levanta PostgreSQL:

   ```bash
   docker compose up -d
   ```

2. Levanta la API:

   ```bash
   pnpm run start:dev
   ```

3. Importa `clinica-expedientes.postman_collection.json` en Postman.

4. Ejecuta primero la carpeta `00 Flujos completos por rol` con Collection
   Runner. Esa carpeta contiene autenticacion, casos permitidos y casos
   prohibidos por permisos para administrador, doctor, recepcion y enfermeria.

5. Usa `90 Referencia tecnica por modulos` solo para pruebas CRUD puntuales por
   modulo.

La coleccion usa estas variables por defecto:

- `baseUrl`: `http://localhost:3000`
- `seedSecret`: `dev-seed-secret`
- `adminEmail`: `admin@clinica.com`
- `adminPassword`: `Admin123*`
- `doctorEmail`: `doctor@clinica.com`
- `doctorPassword`: `Doctor123*`
- `receptionistEmail`: `recepcion@clinica.com`
- `receptionistPassword`: `Recepcion123*`
- `nurseEmail`: `enfermeria@clinica.com`
- `nursePassword`: `Enfermeria123*`

El primer request ejecuta `POST /seed` con el header `x-seed-secret`.
Despues, cada flujo guarda su token (`adminToken`, `doctorToken`,
`receptionistToken`, `nurseToken`) y captura los IDs necesarios para probar:

- Administrador: seed, usuarios, paciente, cita y expediente consolidado.
- Doctor: citas/pacientes propios, validacion CIE-10, consulta, receta y
  bloqueo de administracion de usuarios.
- Recepcion: paciente, agenda, facturacion y bloqueo de expediente/recetas.
- Enfermeria: citas, inventario y bloqueo de pacientes/recetas/expediente.
