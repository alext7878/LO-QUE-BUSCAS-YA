
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const authRoutes = require('./routes/auth');
const crudRoutes = require('./routes/crud');
const { autenticar } = require('./middleware/auth');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Comprobar conexión con MySQL
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ estado: 'ok', base_datos: 'conectada' });
  } catch (error) {
    console.error('Error de conexión con MySQL:', error.message);
    res.status(500).json({
      estado: 'error',
      base_datos: 'sin conexión'
    });
  }
});

app.use('/api/auth', authRoutes);

// Los CRUD requieren una sesión válida.
app.use('/api', autenticar, crudRoutes);

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`LO QUE BUSCAS YA ejecutándose en http://localhost:${port}`);
});
