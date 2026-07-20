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

4. Ejecuta la coleccion completa en orden con Collection Runner, o entra a
   `10 Flujos por rol` para probar cada perfil por separado.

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
Despues, cada login guarda su token (`adminToken`, `doctorToken`,
`receptionistToken`, `nurseToken`) y los requests siguientes capturan los IDs
necesarios para probar pacientes, citas, consultas, expediente clinico,
inventario, recetas y facturacion con permisos por rol.
