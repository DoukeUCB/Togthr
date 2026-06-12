import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Importación de Rutas
import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();

// Middlewares Globales
app.use(cors({
  origin: '*', // Permitir cualquier origen para facilitar el desarrollo y despliegue
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ruta de diagnóstico base
app.get('/api', (req, res) => {
  res.json({ message: 'Bienvenido a la API de Togthr - Red Social Profesional' });
});

// Registro de Rutas
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);

// Middleware para manejo de errores centralizado
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  console.error(`[Error] ${err.message}`);
  res.status(statusCode).json({
    message: err.message || 'Error interno del servidor',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

export default app;
