# SegurosApp - Backend

API REST para un sistema de gestión de seguros, desarrollada como proyecto final de la materia Plataformas de Desarrollo.

## Tecnologías utilizadas

- Node.js
- Express
- MySQL
- JSON Web Token (JWT)
- bcrypt
- dotenv
- CORS

## Funcionalidades

- Autenticación de usuarios mediante JWT.
- Autorización según roles de administrador y productor.
- Generación automática de contraseñas temporales.
- Cambio obligatorio de contraseña en el primer ingreso.
- Gestión de usuarios y asegurados.
- Consulta de coberturas.
- Emisión y anulación de pólizas.
- Cálculo de primas y comisiones.
- Indicadores de gestión.

## Instalación

1. Clonar el repositorio.
2. Ejecutar `npm install`.
3. Importar el archivo `database/seguros.sql` en una instalación nueva de MySQL.
4. Crear un archivo `.env` utilizando `.env.example` como referencia.
5. Configurar las credenciales de MySQL.
6. Generar un secreto JWT mediante el siguiente comando:

   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

7. Guardar el secreto generado en la variable `JWT_SECRET`.
8. Configurar una contraseña temporal en `ADMIN_PASSWORD`.
9. Crear el administrador inicial ejecutando:

   `node src/scripts/crearAdmin.js`

10. Eliminar la variable `ADMIN_PASSWORD` del archivo `.env` una vez creado el administrador.
11. Iniciar el servidor mediante `npm run dev` o `npm start`.

## Acceso inicial

Correo electrónico: admin@seguros.com

Contraseña: la configurada en ADMIN_PASSWORD durante la creación del administrador.

El sistema solicitará el cambio obligatorio de contraseña en el primer ingreso.

## API REST

URL base: http://localhost:3000/api

| Método | Endpoint | Operación |
|---|---|---|
| POST | /usuarios/login | Iniciar sesión |
| GET | /usuarios/perfil | Consultar perfil |
| PATCH | /usuarios/cambiar-password | Cambiar contraseña |
| GET | /usuarios | Listar usuarios |
| POST | /usuarios | Crear usuario |
| DELETE | /usuarios/:id | Desactivar usuario |
| GET | /asegurados | Listar asegurados |
| POST | /asegurados | Registrar asegurado |
| DELETE | /asegurados/:id | Desactivar asegurado |
| GET | /coberturas | Listar coberturas |
| GET | /polizas | Listar pólizas |
| POST | /polizas | Emitir póliza |
| PATCH | /polizas/:id/anular | Anular póliza |
| GET | /dashboard | Consultar indicadores |

## Arquitectura

El backend separa las responsabilidades mediante rutas, middlewares, controladores y modelos.

Las operaciones protegidas requieren un token JWT válido. Las contraseñas se almacenan mediante hashing con bcrypt.

La gestión de usuarios está reservada al administrador. Los productores únicamente pueden consultar y anular sus propias pólizas.

## Proyecto académico

Materia: Plataformas de Desarrollo

Institución: Escuela Da Vinci

Año: 2026