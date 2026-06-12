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

    const userResponse = user.toObject();
    userResponse.id = userResponse._id.toString();
    delete userResponse.password;

    return { token, user: userResponse };
  },

  async login(email, password) {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error('Credenciales inválidas. Por favor, verifica tu correo y contraseña.');
    }

    if (user.isSuspended) {
      throw new Error('Esta cuenta ha sido suspendida por violar las normas de la comunidad.');
    }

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

    await User.findByIdAndDelete(userId);
    await Post.deleteMany({ userId });
  }
};
