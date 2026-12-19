const express = require('express');
const db = require('../config/db');
const router = express.Router();

const config = {
  productos: {
    fields: ['nombre', 'descripcion', 'categoria', 'precio'],
    required: ['nombre'],
    sql: 'productos'
  },
  clientes: {
    fields: ['nombre', 'telefono', 'correo', 'observaciones'],
    required: ['nombre'],
    sql: 'clientes'
  },
  servicios: {
    fields: ['nombre', 'descripcion', 'precio_referencia'],
    required: ['nombre'],
    sql: 'servicios'
  }
};

for (const [resource, cfg] of Object.entries(config)) {
  router.get(`/${resource}`, async (req, res) => {
    const [rows] = await db.query(`SELECT * FROM ${cfg.sql} WHERE estado = 'activo' ORDER BY id DESC`);
    res.json(rows);
  });

  router.post(`/${resource}`, async (req, res) => {
    const data = req.body;
    if (cfg.required.some(k => !data[k])) return res.status(400).json({ mensaje: 'Faltan campos obligatorios.' });
    const fields = cfg.fields.filter(k => data[k] !== undefined);
    if (!fields.length) return res.status(400).json({ mensaje: 'No hay datos para guardar.' });
    const values = fields.map(k => data[k]);
    const placeholders = fields.map(() => '?').join(', ');
    const [r] = await db.query(
      `INSERT INTO ${cfg.sql} (${fields.join(', ')}) VALUES (${placeholders})`, values
    );
    res.status(201).json({ mensaje: 'Registro creado.', id: r.insertId });
  });

  router.put(`/${resource}/:id`, async (req, res) => {
    const fields = cfg.fields.filter(k => req.body[k] !== undefined);
    if (!fields.length) return res.status(400).json({ mensaje: 'No hay campos para actualizar.' });
    const values = fields.map(k => req.body[k]);
    const sets = fields.map(k => `${k} = ?`).join(', ');
    const [r] = await db.query(`UPDATE ${cfg.sql} SET ${sets} WHERE id = ?`, [...values, req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ mensaje: 'Registro no encontrado o sin cambios.' });
    res.json({ mensaje: 'Registro actualizado.' });
  });

  router.delete(`/${resource}/:id`, async (req, res) => {
    const [r] = await db.query(`UPDATE ${cfg.sql} SET estado = 'inactivo' WHERE id = ?`, [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ mensaje: 'Registro no encontrado.' });
    res.json({ mensaje: 'Registro desactivado.' });
  });
}

// Flujo transaccional: registrar una solicitud vinculada a un cliente.
router.post('/solicitudes', async (req, res) => {
  const { cliente_id, tipo = 'general', producto_id = null, servicio_id = null, detalle } = req.body;
  if (!cliente_id || !detalle || !['producto', 'servicio', 'general'].includes(tipo)) {
    return res.status(400).json({ mensaje: 'Cliente, tipo válido y detalle son obligatorios.' });
  }
  if (tipo === 'producto' && !producto_id) return res.status(400).json({ mensaje: 'Selecciona un producto.' });
  if (tipo === 'servicio' && !servicio_id) return res.status(400).json({ mensaje: 'Selecciona un servicio.' });

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [cliente] = await conn.query("SELECT id FROM clientes WHERE id = ? AND estado = 'activo'", [cliente_id]);
    if (!cliente.length) {
      await conn.rollback();
      return res.status(400).json({ mensaje: 'El cliente no existe o está inactivo.' });
    }
    const [r] = await conn.query(
      'INSERT INTO solicitudes (cliente_id, tipo, producto_id, servicio_id, detalle) VALUES (?, ?, ?, ?, ?)',
      [cliente_id, tipo, producto_id, servicio_id, detalle]
    );
    await conn.commit();
    res.status(201).json({ mensaje: 'Solicitud registrada correctamente.', id: r.insertId });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ mensaje: 'No fue posible registrar la solicitud.' });
  } finally {
    conn.release();
  }
});

router.get('/solicitudes', async (req, res) => {
  const [rows] = await db.query(`
    SELECT s.*, c.nombre AS cliente
    FROM solicitudes s JOIN clientes c ON c.id = s.cliente_id
    ORDER BY s.id DESC
  `);
  res.json(rows);
});

router.patch('/solicitudes/:id/estado', async (req, res) => {
  const estados = ['pendiente', 'en_proceso', 'completada', 'cancelada'];
  if (!estados.includes(req.body.estado)) return res.status(400).json({ mensaje: 'Estado no válido.' });
  const [r] = await db.query('UPDATE solicitudes SET estado = ? WHERE id = ?', [req.body.estado, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ mensaje: 'Solicitud no encontrada.' });
  res.json({ mensaje: 'Estado de solicitud actualizado.' });
});

module.exports = router;
