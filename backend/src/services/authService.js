import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Post from '../models/Post.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const authService = {
  async register(data) {
    const { username, email, fullName, password, role, avatarUrl } = data;

    // Verificar si ya existe usuario con ese username o email
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      const field = userExists.email === email ? 'correo electrónico' : 'nombre de usuario';
      throw new Error(`El ${field} ya se encuentra registrado.`);
    }

    const user = await User.create({
      username,
      email,
      fullName,
      password,
      role: 'Usuario',
      avatarUrl: avatarUrl || '',
    });

    const token = generateToken(user._id);

    // Retornar información sin contraseña
    const userResponse = user.toObject();
    userResponse.id = userResponse._id.toString();
    delete userResponse.password;

    return { token, user: userResponse };
  },

  async login(email, password) {
    // Buscar usuario
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Credenciales inválidas. Por favor, verifica tu correo y contraseña.');
    }

    // Verificar si está suspendido (borrado lógico)
    if (user.isSuspended) {
      throw new Error('Esta cuenta ha sido suspendida por violar las normas de la comunidad.');
    }

    // Validar contraseña
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Credenciales inválidas. Por favor, verifica tu correo y contraseña.');
    }

    const token = generateToken(user._id);

    const userResponse = user.toObject();
    userResponse.id = userResponse._id.toString();
    delete userResponse.password;

    return { token, user: userResponse };
  },

  async getProfile(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('Usuario no encontrado.');
    }
    const userResponse = user.toObject();
    userResponse.id = userResponse._id.toString();
    return userResponse;
  },

  async updateProfile(userId, updateData) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado.');
    }

    // Validar unicidad si cambia el nombre de usuario
    if (updateData.username && updateData.username !== user.username) {
      const usernameExists = await User.findOne({ username: updateData.username.toLowerCase() });
      if (usernameExists) {
        throw new Error('El nombre de usuario ya está tomado.');
      }
      user.username = updateData.username;
    }

    if (updateData.fullName) user.fullName = updateData.fullName;
    if (updateData.bio !== undefined) user.bio = updateData.bio;
    if (updateData.avatarUrl !== undefined) user.avatarUrl = updateData.avatarUrl;
    
    // Si se proporciona contraseña, se cambia y se gatillará el hash en el save()
    if (updateData.password) {
      user.password = updateData.password;
    }

    await user.save();

    const updatedUser = user.toObject();
    updatedUser.id = updatedUser._id.toString();
    delete updatedUser.password;
    return updatedUser;
  },

  async deleteAccount(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado.');
    }

    // Eliminación física del usuario (CRUD Cuenta)
    await User.findByIdAndDelete(userId);

    // Eliminación en cascada de sus posts
    await Post.deleteMany({ userId });
  }
};
