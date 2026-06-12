import Post from '../models/Post.js';
import User from '../models/User.js';

export const mapPostResponse = (post) => {
  if (!post) return null;
  const user = post.userId;
  return {
    id: post._id,
    userId: user?._id || post.userId,
    username: user?.username || 'usuario_eliminado',
    userFullName: user?.fullName || 'Usuario Eliminado',
    userAvatarUrl: user?.avatarUrl || '',
    type: post.type,
    contentUrl: post.contentUrl,
    codeContent: post.codeContent,
    codeLanguage: post.codeLanguage,
    caption: post.caption,
    likes: post.likes ? post.likes.map(id => id.toString()) : [],
    reports: post.reports ? post.reports.map(r => r.reportedBy.toString()) : [],
    createdAt: post.createdAt,
    commentsCount: 0,
  };
};

export const postService = {
  async getAllPosts() {
    // Buscar todos los IDs de usuarios activos (no suspendidos)
    const activeUsers = await User.find({ isSuspended: false }).select('_id');
    const activeUserIds = activeUsers.map(u => u._id);

    // Filtrar posts que pertenecen a usuarios activos
    const posts = await Post.find({ userId: { $in: activeUserIds } })
      .populate('userId', 'username fullName avatarUrl')
      .sort({ createdAt: -1 });

    return posts.map(mapPostResponse);
  },

  async getUserPosts(userId) {
    const user = await User.findById(userId);
    if (!user || user.isSuspended) {
      throw new Error('Usuario no encontrado o suspendido');
    }

    const posts = await Post.find({ userId })
      .populate('userId', 'username fullName avatarUrl')
      .sort({ createdAt: -1 });

    return posts.map(mapPostResponse);
  },

  async getPostById(postId) {
    const post = await Post.findById(postId).populate('userId', 'username fullName avatarUrl');
    if (!post) {
      throw new Error('Publicación no encontrada');
    }
    return mapPostResponse(post);
  },

  async createPost(userId, postData) {
    const post = await Post.create({
      userId,
      ...postData,
    });

    const populatedPost = await Post.findById(post._id).populate('userId', 'username fullName avatarUrl');
    return mapPostResponse(populatedPost);
  },

  async updatePost(postId, userId, postData) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('Publicación no encontrada');
    }

    // Verificar propiedad
    if (post.userId.toString() !== userId.toString()) {
      throw new Error('No tienes permisos para modificar esta publicación');
    }

    post.caption = postData.caption || post.caption;
    if (post.type === 'code') {
      post.codeContent = postData.codeContent || post.codeContent;
      post.codeLanguage = postData.codeLanguage || post.codeLanguage;
    }

    await post.save();
    const populatedPost = await Post.findById(post._id).populate('userId', 'username fullName avatarUrl');
    return mapPostResponse(populatedPost);
  },

  async deletePost(postId, user) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('Publicación no encontrada');
    }

    // El dueño o un Administrador pueden eliminar el post
    const isOwner = post.userId.toString() === user.id.toString();
    const isAdmin = user.role === 'Administrador';

    if (!isOwner && !isAdmin) {
      throw new Error('No tienes permisos para eliminar esta publicación');
    }

    await Post.findByIdAndDelete(postId);
  },

  async toggleLike(postId, userId) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('Publicación no encontrada');
    }

    const likeIndex = post.likes.indexOf(userId);
    if (likeIndex > -1) {
      // Remover el like (unlike)
      post.likes.splice(likeIndex, 1);
    } else {
      // Agregar el like
      post.likes.push(userId);
    }

    await post.save();
    const populatedPost = await Post.findById(post._id).populate('userId', 'username fullName avatarUrl');
    return mapPostResponse(populatedPost);
  },

  async reportPost(postId, userId, reason) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('Publicación no encontrada');
    }

    // Evitar reportes duplicados de la misma persona
    const alreadyReported = post.reports.some(r => r.reportedBy.toString() === userId.toString());
    if (alreadyReported) {
      throw new Error('Ya has reportado esta publicación');
    }

    // El autor del post no puede reportarse a sí mismo
    if (post.userId.toString() === userId.toString()) {
      throw new Error('No puedes reportar tu propia publicación');
    }

    post.reports.push({
      reportedBy: userId,
      reason,
    });

    await post.save();
    const populatedPost = await Post.findById(post._id).populate('userId', 'username fullName avatarUrl');
    return mapPostResponse(populatedPost);
  }
};
