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

4. Ejecuta la coleccion completa en orden con Collection Runner.

La coleccion usa estas variables por defecto:

- `baseUrl`: `http://localhost:3000`
- `seedSecret`: `dev-seed-secret`
- `adminEmail`: `admin@clinica.com`
- `adminPassword`: `Admin123*`

El primer request ejecuta `POST /seed` con el header `x-seed-secret`.
Despues, el login guarda automaticamente `token` y los requests siguientes
capturan los IDs necesarios para probar pacientes, citas, consultas,
inventario, recetas y facturacion.
