USE lo_que_buscas_ya;
INSERT INTO clientes (nombre, telefono, correo, observaciones)
VALUES
('Cliente de prueba', '3001234567', 'cliente@ejemplo.com', 'Registro para verificar el PMV'),
('Comercial Demo', '3107654321', 'comercial@ejemplo.com', 'Segundo registro de demostracion');

INSERT INTO productos (nombre, descripcion, categoria, precio)
VALUES
('Producto demostracion', 'Producto inicial para probar el CRUD', 'General', 25000.00);

INSERT INTO servicios (nombre, descripcion, precio_referencia)
VALUES
('Servicio demostracion', 'Servicio inicial para probar el CRUD', 40000.00);
