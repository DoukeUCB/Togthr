import React, { useEffect, useState } from 'react';
import type { Post } from '../types/post';
import { postService } from '../services/postService';
import { PostCard } from '../components/PostCard';
import { useSEO } from '../hooks/useSEO';
import { Search, RefreshCw, AlertCircle, FileImage, Film, Terminal } from 'lucide-react';
import './FeedPage.css';

export const FeedPage: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'photo' | 'video' | 'code'>('all');
  
  // Edit State
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [editCaption, setEditCaption] = useState('');
  const [editCodeContent, setEditCodeContent] = useState('');
  const [editLanguage, setEditLanguage] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useSEO({
    title: 'Muro Principal',
    description: 'Explora y comparte fotos, videos y bloques de código de toda la comunidad en Togthr.',
  });

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await postService.getAllPosts();
      // Sort by newest first
      const sorted = data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setPosts(sorted);
      setFilteredPosts(sorted);
    } catch (err: any) {
      console.error(err);
      setError('Error al cargar publicaciones. Por favor, asegúrate de iniciar el backend para poder ver los posts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Handle Search and Filter changes
  useEffect(() => {
    let result = posts;

    // Filter by type
    if (selectedType !== 'all') {
      result = result.filter(post => post.type === selectedType);
    }

    // Filter by search term
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase();
      result = result.filter(post => 
        post.username.toLowerCase().includes(query) || 
        post.userFullName.toLowerCase().includes(query) ||
        post.caption.toLowerCase().includes(query)
      );
    }

    setFilteredPosts(result);
  }, [searchTerm, selectedType, posts]);

  const handleLike = async (postId: string) => {
    try {
      const updatedPost = await postService.toggleLike(postId);
      setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
    } catch (err) {
      console.error('Error liking post:', err);
    }
  };

  const handleReport = async (postId: string, reason: string) => {
    try {
      await postService.reportPost(postId, reason);
      // Remove reported post from this user's view (standard social network policy)
      setPosts(prev => prev.filter(p => p.id !== postId));
    } catch (err) {
      console.error('Error reporting post:', err);
    }
  };

  const handleDelete = async (postId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta publicación?')) {
      try {
        await postService.deletePost(postId);
        setPosts(prev => prev.filter(p => p.id !== postId));
      } catch (err) {
        console.error('Error deleting post:', err);
      }
    }
  };

  const handleOpenEdit = (post: Post) => {
    setEditingPost(post);
    setEditCaption(post.caption);
    setEditCodeContent(post.codeContent || '');
    setEditLanguage(post.codeLanguage || '');
    setEditError(null);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;

    if (!editCaption.trim()) {
      setEditError('La descripción es obligatoria.');
      return;
    }

    setIsUpdating(true);
    setEditError(null);

    try {
      const updatedData: Partial<Post> = {
        caption: editCaption,
      };

      if (editingPost.type === 'code') {
        updatedData.codeContent = editCodeContent;
        updatedData.codeLanguage = editLanguage;
      }

      const updated = await postService.updatePost(editingPost.id, updatedData);
      setPosts(prev => prev.map(p => p.id === editingPost.id ? { ...p, ...updated } : p));
      setEditingPost(null);
    } catch (err: any) {
      setEditError(err.response?.data?.message || 'Error al actualizar la publicación.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="feed-container page-fade">
      {/* Feed Header */}
      <div className="feed-header-section">
        <h1>Explorar</h1>
        <button className="refresh-btn" onClick={fetchPosts} title="Actualizar feed" disabled={loading}>
          <RefreshCw size={18} className={loading ? 'spinning' : ''} />
        </button>
      </div>

      {/* Search and Filters */}
      <div className="search-filter-container glass-card">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Buscar por usuario o descripción..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-group">
          <button 
            className={`filter-btn ${selectedType === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedType('all')}
          >
            Todos
          </button>
          <button 
            className={`filter-btn ${selectedType === 'photo' ? 'active' : ''}`}
            onClick={() => setSelectedType('photo')}
          >
            <FileImage size={16} /> Fotos
          </button>
          <button 
            className={`filter-btn ${selectedType === 'video' ? 'active' : ''}`}
            onClick={() => setSelectedType('video')}
          >
            <Film size={16} /> Videos
          </button>
          <button 
            className={`filter-btn ${selectedType === 'code' ? 'active' : ''}`}
            onClick={() => setSelectedType('code')}
          >
            <Terminal size={16} /> Código
          </button>
        </div>
      </div>

      {/* Main Feed */}
      {loading ? (
        <div className="feed-loading">
          <div className="spinner"></div>
          <p>Cargando publicaciones...</p>
        </div>
      ) : error ? (
        <div className="feed-error-card glass-card">
          <AlertCircle size={40} className="error-icon" />
          <h3>No se pudo conectar al servidor</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchPosts}>
            Intentar de nuevo
          </button>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="feed-empty glass-card">
          <p>No se encontraron publicaciones.</p>
        </div>
      ) : (
        <div className="posts-list">
          {filteredPosts.map(post => (
            <PostCard 
              key={post.id} 
              post={post}
              onLike={handleLike}
              onReport={handleReport}
              onDelete={handleDelete}
              onEdit={handleOpenEdit}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingPost && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card">
            <h3>Editar Publicación</h3>
            {editError && (
              <div className="api-error-banner">
                <AlertCircle size={18} />
                <span>{editError}</span>
              </div>
            )}
            <form onSubmit={handleUpdateSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="edit-caption-textarea">Descripción</label>
                <textarea
                  id="edit-caption-textarea"
                  className="form-input"
                  rows={3}
                  value={editCaption}
                  onChange={(e) => setEditCaption(e.target.value)}
                  required
                />
              </div>

              {editingPost.type === 'code' && (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-lang-input">Lenguaje del Código</label>
                    <input
                      id="edit-lang-input"
                      type="text"
                      className="form-input"
                      value={editLanguage}
                      onChange={(e) => setEditLanguage(e.target.value)}
                      placeholder="javascript, typescript, python..."
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="edit-code-textarea">Código</label>
                    <textarea
                      id="edit-code-textarea"
                      className="form-input font-mono"
                      rows={8}
                      value={editCodeContent}
                      onChange={(e) => setEditCodeContent(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}

              <div className="modal-buttons">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingPost(null)} disabled={isUpdating}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={isUpdating}>
                  {isUpdating ? 'Actualizando...' : 'Guardar Cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
