import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';
import { postService } from '../services/postService';
import { userService } from '../services/userService';
import type { User } from '../types/auth';
import type { Post } from '../types/post';
import { PostCard } from '../components/PostCard';
import { Settings, Grid, Heart, AlertCircle, Code } from 'lucide-react';
import './ProfilePage.css';

export const ProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: currentUser, updateProfile, deleteAccount } = useAuth();

  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modals & Forms
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  
  // Profile Edit Form State
  const [editForm, setEditForm] = useState({
    username: '',
    fullName: '',
    bio: '',
    avatarUrl: '',
    password: '',
    confirmPassword: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const isOwnProfile = !userId || userId === currentUser?.id;

  useSEO({
    title: isOwnProfile ? 'Mi Perfil' : profileUser ? `@${profileUser.username}` : 'Perfil de Usuario',
    description: profileUser ? `Mira las fotos, videos y código publicados por @${profileUser.username} en Togthr.` : 'Perfil del usuario en Togthr.',
  });

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      let targetUser: User;
      let targetUserId: string;

      if (isOwnProfile) {
        if (!currentUser) return;
        targetUser = currentUser;
        targetUserId = currentUser.id;
      } else {
        targetUserId = userId!;
        targetUser = await userService.getUserProfile(targetUserId);
      }

      setProfileUser(targetUser);

      // Initialize form fields for editing
      setEditForm({
        username: targetUser.username || '',
        fullName: targetUser.fullName || '',
        bio: targetUser.bio || '',
        avatarUrl: targetUser.avatarUrl || '',
        password: '',
        confirmPassword: '',
      });

      // Fetch user's posts
      const posts = await postService.getUserPosts(targetUserId);
      setUserPosts(posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (err: any) {
      console.error(err);
      setError('No se pudo cargar el perfil del usuario. Verifica la conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [userId, currentUser]);

  const handleEditProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    
    // Validations
    const errors: Record<string, string> = {};
    if (!editForm.username.trim()) errors.username = 'El nombre de usuario es obligatorio.';
    if (!editForm.fullName.trim()) errors.fullName = 'El nombre completo es obligatorio.';
    if (editForm.password && editForm.password.length < 6) {
      errors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (editForm.password !== editForm.confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormSubmitting(true);
    try {
      const updateData: Partial<User> & { password?: string } = {
        username: editForm.username,
        fullName: editForm.fullName,
        bio: editForm.bio,
        avatarUrl: editForm.avatarUrl,
      };
      
      if (editForm.password) {
        updateData.password = editForm.password;
      }

      await updateProfile(updateData);
      setShowEditModal(false);
      // Reload profile
      await loadProfile();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al actualizar el perfil.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('¿ESTÁS ABSOLUTAMENTE SEGURO? Esta acción es irreversible y eliminará tu cuenta y todas tus publicaciones permanentemente.')) {
      try {
        await deleteAccount();
        navigate('/');
      } catch (err) {
        console.error(err);
        alert('Error al eliminar la cuenta.');
      }
    }
  };

  // Card interaction helpers inside the Modal
  const handleLike = async (postId: string) => {
    try {
      const updatedPost = await postService.toggleLike(postId);
      setUserPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      if (selectedPost?.id === postId) {
        setSelectedPost(updatedPost);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReport = async (postId: string, reason: string) => {
    try {
      await postService.reportPost(postId, reason);
      setUserPosts(prev => prev.filter(p => p.id !== postId));
      setSelectedPost(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta publicación?')) {
      try {
        await postService.deletePost(postId);
        setUserPosts(prev => prev.filter(p => p.id !== postId));
        setSelectedPost(null);
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
        <p>Cargando perfil...</p>
      </div>
    );
  }

  if (error || !profileUser) {
    return (
      <div className="profile-error-card glass-card">
        <AlertCircle size={40} className="error-icon" />
        <h3>Perfil no encontrado</h3>
        <p>{error || 'El usuario especificado no existe o la cuenta ha sido suspendida.'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/feed')}>
          Volver al feed
        </button>
      </div>
    );
  }

  return (
    <div className="profile-container page-fade">
      {/* Header Perfil */}
      <div className="profile-header glass-card">
        <div className="profile-avatar-container">
          <img 
            src={profileUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'} 
            alt={profileUser.fullName} 
            className="profile-avatar-large"
          />
        </div>
        <div className="profile-details">
          <div className="profile-top-row">
            <h2 className="profile-username">@{profileUser.username}</h2>
            <div className="profile-action-buttons">
              {isOwnProfile ? (
                <>
                  <button className="btn btn-secondary btn-sm" onClick={() => setShowEditModal(true)}>
                    <Settings size={16} /> Editar Perfil
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={handleDeleteAccount}>
                    Eliminar Cuenta
                  </button>
                </>
              ) : (
                profileUser.role === 'Administrador' && (
                  <span className="user-role-tag role-administrador">Administrador</span>
                )
              )}
            </div>
          </div>
          
          <div className="profile-stats">
            <span><strong>{userPosts.length}</strong> publicaciones</span>
          </div>

          <div className="profile-bio-box">
            <h3 className="profile-fullname">{profileUser.fullName}</h3>
            {profileUser.bio ? (
              <p className="profile-bio">{profileUser.bio}</p>
            ) : (
              <p className="profile-bio-empty">Sin biografía disponible.</p>
            )}
          </div>
        </div>
      </div>

      {/* Grid de Publicaciones */}
      <div className="profile-posts-section">
        <div className="posts-tab-header">
          <Grid size={18} />
          <span>PUBLICACIONES</span>
        </div>

        {userPosts.length === 0 ? (
          <div className="profile-posts-empty glass-card">
            <p>No hay publicaciones aún.</p>
          </div>
        ) : (
          <div className="profile-posts-grid">
            {userPosts.map(post => (
              <div 
                key={post.id} 
                className="grid-post-item"
                onClick={() => setSelectedPost(post)}
              >
                {post.type === 'photo' && (
                  <img src={post.contentUrl} alt={post.caption} className="grid-media" />
                )}
                {post.type === 'video' && (
                  <div className="video-thumbnail-container">
                    <video src={post.contentUrl} className="grid-media" />
                    <span className="video-badge">▶</span>
                  </div>
                )}
                {post.type === 'code' && (
                  <div className="code-thumbnail-container">
                    <Code size={40} className="code-thumb-icon" />
                    <span className="code-lang-badge">{post.codeLanguage}</span>
                  </div>
                )}
                <div className="grid-item-overlay">
                  <span className="overlay-stat"><Heart size={18} fill="white" /> {post.likes.length}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card scrollable-form">
            <h3>Editar Cuenta</h3>
            <p className="modal-subtitle">Actualiza la información de tu cuenta</p>
            {formError && (
              <div className="api-error-banner">
                <AlertCircle size={18} />
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleEditProfileSubmit} noValidate>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-username">Nombre de usuario</label>
                <input
                  id="edit-username"
                  type="text"
                  className={`form-input ${formErrors.username ? 'input-error' : ''}`}
                  value={editForm.username}
                  onChange={(e) => {
                    setEditForm(prev => ({ ...prev, username: e.target.value }));
                    if (formErrors.username) setFormErrors(prev => ({ ...prev, username: '' }));
                  }}
                  required
                />
                {formErrors.username && <span className="form-error">{formErrors.username}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-fullname">Nombre completo</label>
                <input
                  id="edit-fullname"
                  type="text"
                  className={`form-input ${formErrors.fullName ? 'input-error' : ''}`}
                  value={editForm.fullName}
                  onChange={(e) => {
                    setEditForm(prev => ({ ...prev, fullName: e.target.value }));
                    if (formErrors.fullName) setFormErrors(prev => ({ ...prev, fullName: '' }));
                  }}
                  required
                />
                {formErrors.fullName && <span className="form-error">{formErrors.fullName}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-avatarurl">URL de Foto de Perfil</label>
                <input
                  id="edit-avatarurl"
                  type="text"
                  className="form-input"
                  value={editForm.avatarUrl}
                  onChange={(e) => setEditForm(prev => ({ ...prev, avatarUrl: e.target.value }))}
                  placeholder="https://..."
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-bio">Biografía</label>
                <textarea
                  id="edit-bio"
                  className="form-input"
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Cuéntale a la comunidad algo sobre ti..."
                />
              </div>

              <div className="divider">Cambiar Contraseña (Opcional)</div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-password">Nueva contraseña</label>
                <input
                  id="edit-password"
                  type="password"
                  className={`form-input ${formErrors.password ? 'input-error' : ''}`}
                  value={editForm.password}
                  onChange={(e) => {
                    setEditForm(prev => ({ ...prev, password: e.target.value }));
                    if (formErrors.password) setFormErrors(prev => ({ ...prev, password: '' }));
                  }}
                  placeholder="Mínimo 6 caracteres"
                />
                {formErrors.password && <span className="form-error">{formErrors.password}</span>}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="edit-confirmpassword">Confirmar nueva contraseña</label>
                <input
                  id="edit-confirmpassword"
                  type="password"
                  className={`form-input ${formErrors.confirmPassword ? 'input-error' : ''}`}
                  value={editForm.confirmPassword}
                  onChange={(e) => {
                    setEditForm(prev => ({ ...prev, confirmPassword: e.target.value }));
                    if (formErrors.confirmPassword) setFormErrors(prev => ({ ...prev, confirmPassword: '' }));
                  }}
                  placeholder="Repite tu contraseña"
                />
                {formErrors.confirmPassword && <span className="form-error">{formErrors.confirmPassword}</span>}
              </div>

              <div className="modal-buttons">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditModal(false)} disabled={formSubmitting}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={formSubmitting}>
                  {formSubmitting ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Post Modal View */}
      {selectedPost && (
        <div className="modal-backdrop post-modal-backdrop" onClick={() => setSelectedPost(null)}>
          <div className="post-modal-content" onClick={(e) => e.stopPropagation()}>
            <PostCard 
              post={selectedPost}
              onLike={handleLike}
              onReport={handleReport}
              onDelete={handleDeletePost}
            />
          </div>
        </div>
      )}
    </div>
  );
};
