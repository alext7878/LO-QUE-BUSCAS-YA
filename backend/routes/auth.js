const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { autenticar, permitirRoles } = require('../middleware/auth');
const router = express.Router();

router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;
    if (!nombre || !correo || !password || password.length < 8) {
      return res.status(400).json({ mensaje: 'Nombre, correo y contraseña de mínimo 8 caracteres son obligatorios.' });
    }
    const [existentes] = await db.query('SELECT id FROM usuarios WHERE correo = ?', [correo]);
    if (existentes.length) return res.status(409).json({ mensaje: 'Ese correo ya está registrado.' });
    const hash = await bcrypt.hash(password, 12);
    const [r] = await db.query(
      'INSERT INTO usuarios (nombre, correo, password_hash, rol) VALUES (?, ?, ?, ?)',
      [nombre, correo, hash, 'usuario']
    );
    res.status(201).json({ mensaje: 'Usuario registrado correctamente.', id: r.insertId });
  } catch (e) {
    res.status(500).json({ mensaje: 'Error al registrar usuario.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { correo, password } = req.body;
    if (!correo || !password) return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios.' });
    const [rows] = await db.query(
      'SELECT id, nombre, correo, password_hash, rol, estado FROM usuarios WHERE correo = ?',
      [correo]
    );
    if (!rows.length || rows[0].estado !== 'activo' ||
        !(await bcrypt.compare(password, rows[0].password_hash))) {
      return res.status(401).json({ mensaje: 'Credenciales incorrectas.' });
    }
    const u = rows[0];
    const token = jwt.sign({ id: u.id, nombre: u.nombre, rol: u.rol }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ mensaje: 'Inicio de sesión correcto.', token, usuario: { id: u.id, nombre: u.nombre, rol: u.rol } });
  } catch {
    res.status(500).json({ mensaje: 'Error al iniciar sesión.' });
  }
});

// Solo un administrador autenticado puede cambiar roles.
router.patch('/usuarios/:id/rol', autenticar, permitirRoles('administrador'), async (req, res) => {
  const { rol } = req.body;
  if (!['administrador', 'usuario'].includes(rol)) return res.status(400).json({ mensaje: 'Rol no válido.' });
  const [r] = await db.query('UPDATE usuarios SET rol = ? WHERE id = ?', [rol, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });
  res.json({ mensaje: 'Rol actualizado.' });
});

module.exports = router;
