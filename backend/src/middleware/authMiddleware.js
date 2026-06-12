import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Obtener el token de la cabecera (Bearer <token>)
      token = req.headers.authorization.split(' ')[1];

      // Verificar el token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Obtener el usuario del token (excluyendo la contraseña)
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'No autorizado, usuario no encontrado' });
      }

      // Validar si el usuario está suspendido
      if (req.user.isSuspended) {
        return res.status(403).json({ message: 'Esta cuenta ha sido suspendida.' });
      }

      next();
    } catch (error) {
      console.error('Error de autenticación JWT:', error.message);
      return res.status(401).json({ message: 'No autorizado, token inválido' });
    }
  } else {
    return res.status(401).json({ message: 'No autorizado, no se proporcionó ningún token' });
  }
};

export default protect;
