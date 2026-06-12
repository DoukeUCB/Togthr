import User from '../models/User.js';
import Post from '../models/Post.js';
import { mapPostResponse } from './postService.js';

export const adminService = {
  async getAllUsers() {
    const users = await User.find({}).select('-password');
    return users.map(u => {
      const obj = u.toObject();
      obj.id = obj._id.toString();
      return obj;
    });
  },

  async suspendUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (user.role === 'Administrador') {
      throw new Error('No se puede suspender a una cuenta de Administrador');
    }

    if (user.isSuspended) {
      throw new Error('El usuario ya está suspendido');
    }

    const userPosts = await Post.find({ userId });
    const reportedPostsCount = userPosts.filter(post => post.reports && post.reports.length > 0).length;
    const totalReports = userPosts.reduce((sum, post) => sum + (post.reports?.length || 0), 0);

    const isEligible = totalReports >= 10 && reportedPostsCount > 2;

    if (!isEligible) {
      throw new Error(
        `Infracciones insuficientes. El usuario acumuló ${totalReports} reportes en ${reportedPostsCount} publicaciones. Se requiere un mínimo de 10 reportes distribuidos en más de 2 publicaciones.`
      );
    }

    user.isSuspended = true;
    await user.save();

    const suspendedUser = user.toObject();
    suspendedUser.id = suspendedUser._id.toString();
    delete suspendedUser.password;
    return suspendedUser;
  },

  async unsuspendUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (!user.isSuspended) {
      throw new Error('El usuario no está suspendido');
    }

    user.isSuspended = false;
    await user.save();

    const unsuspendedUser = user.toObject();
    unsuspendedUser.id = unsuspendedUser._id.toString();
    delete unsuspendedUser.password;
    return unsuspendedUser;
  },

  async getReportedPosts() {
    const posts = await Post.find({ 'reports.0': { $exists: true } })
      .populate('userId', 'username fullName avatarUrl')
      .sort({ createdAt: -1 });

    return posts.map(mapPostResponse);
  },

  async deleteReportedPost(postId) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('Publicación no encontrada');
    }

    await Post.findByIdAndDelete(postId);
  }
};
