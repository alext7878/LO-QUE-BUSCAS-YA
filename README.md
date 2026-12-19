# LO QUE BUSCAS YA — PMV

Aplicación web inicial para gestionar productos, clientes, servicios y solicitudes de pequeños negocios.

## Tecnologías
- Frontend: HTML, CSS y JavaScript.
- Backend: Node.js y Express.
- Base de datos: MySQL.
- Seguridad: bcryptjs para hash de contraseñas y JWT para autenticación.

## Requisitos
Node.js instalado y MySQL Server en ejecución.

## Instalación local
1. Crear la base de datos ejecutando `database/esquema.sql` en MySQL Workbench.
2. Ejecutar `database/datos_prueba.sql` para insertar datos de demostración.
3. Copiar `.env.example` y renombrar la copia a `.env`.
4. Configurar en `.env` los datos de conexión de MySQL y un JWT_SECRET privado.
5. En la terminal, desde la carpeta raíz, ejecutar:

```bash
npm install
npm run dev
```

6. Abrir `http://localhost:3000`.

## Primer administrador
El registro público crea usuarios con rol `usuario`. Para asignar el primer administrador, registrar una cuenta y ejecutar una sola vez en MySQL:

```sql
UPDATE usuarios SET rol = 'administrador' WHERE correo = 'TU_CORREO';
```

Luego iniciar sesión nuevamente. El endpoint de cambio de rol está protegido para administradores.

## API principal
- `POST /api/auth/registro`
- `POST /api/auth/login`
- `GET|POST|PUT|DELETE /api/productos`
- `GET|POST|PUT|DELETE /api/clientes`
- `GET|POST|PUT|DELETE /api/servicios`
- `GET|POST /api/solicitudes`
- `PATCH /api/solicitudes/:id/estado`
- `GET /api/health`

Los endpoints de gestión requieren `Authorization: Bearer TOKEN`.

## Seguridad
No subir `.env`, contraseñas reales ni claves privadas al repositorio. `.env.example` contiene únicamente valores de ejemplo. Cambiar `JWT_SECRET` antes de ejecutar.

## Estado del proyecto

El proyecto cuenta con una versión funcional del Producto Mínimo Viable (PMV), ejecutada en entorno local.

Se realizaron pruebas de conexión con la base de datos MySQL, registro e inicio de sesión de usuarios, validación de datos, protección de rutas mediante autenticación JWT y consulta de productos, clientes, servicios y solicitudes.

También se verificó el registro de clientes, servicios y solicitudes, así como la actualización del estado de las solicitudes.

Las pruebas se realizaron utilizando Thunder Client y la interfaz web del proyecto.

El PMV continúa en desarrollo y puede ampliarse con nuevas funcionalidades y mejoras.
