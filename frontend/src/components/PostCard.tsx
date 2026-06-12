import React, { useState } from 'react';
import type { Post } from '../types/post';
import { useAuth } from '../context/AuthContext';
import { Heart, Flag, Trash2, Edit, Copy, Check, Code } from 'lucide-react';
import './PostCard.css';

interface PostCardProps {
  post: Post;
  onLike: (postId: string) => void;
  onReport: (postId: string, reason: string) => void;
  onDelete: (postId: string) => void;
  onEdit?: (post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onLike, onReport, onDelete, onEdit }) => {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');

  if (!user) return null;

  const isLiked = post.likes.includes(user.id);
  const isOwner = post.userId === user.id;
  const isAdmin = user.role === 'Administrador';

  const handleCopyCode = async () => {
    if (post.codeContent) {
      await navigator.clipboard.writeText(post.codeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportReason.trim()) {
      onReport(post.id, reportReason);
      setShowReportModal(false);
      setReportReason('');
    }
  };

  return (
    <div className="post-card glass-card">
      {/* Header */}
      <div className="post-header">
        <div className="post-user-info">
          <img 
            src={post.userAvatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'} 
            alt={post.userFullName} 
            className="post-avatar"
          />
          <div className="post-metadata">
            <span className="post-username">{post.username}</span>
            <span className="post-fullname">{post.userFullName}</span>
          </div>
        </div>

        <div className="post-actions-menu">
          {isOwner && onEdit && (
            <button className="post-action-btn edit-btn" onClick={() => onEdit(post)} title="Editar publicación">
              <Edit size={18} />
            </button>
          )}
          {(isOwner || isAdmin) && (
            <button className="post-action-btn delete-btn" onClick={() => onDelete(post.id)} title="Eliminar publicación">
              <Trash2 size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="post-content-area">
        {post.type === 'photo' && post.contentUrl && (
          <img src={post.contentUrl} alt={post.caption} className="post-media" loading="lazy" />
        )}
        
        {post.type === 'video' && post.contentUrl && (
          <video src={post.contentUrl} controls className="post-media" />
        )}

        {post.type === 'code' && post.codeContent && (
          <div className="code-block-container">
            <div className="code-header">
              <span className="code-lang-tag"><Code size={14} /> {post.codeLanguage || 'code'}</span>
              <button className="copy-code-btn" onClick={handleCopyCode}>
                {copied ? <Check size={14} className="success-text" /> : <Copy size={14} />}
                {copied ? 'Copiado!' : 'Copiar'}
              </button>
            </div>
            <pre className="code-content"><code>{post.codeContent}</code></pre>
          </div>
        )}
      </div>

      {/* Footer Info / Interactions */}
      <div className="post-footer">
        <div className="interaction-bar">
          <button 
            className={`interaction-btn like-btn ${isLiked ? 'liked' : ''}`} 
            onClick={() => onLike(post.id)}
          >
            <Heart size={22} fill={isLiked ? 'currentColor' : 'none'} />
            <span>{post.likes.length}</span>
          </button>
          
          {!isOwner && (
            <button 
              className="interaction-btn report-btn" 
              onClick={() => setShowReportModal(true)}
              title="Reportar publicación"
            >
              <Flag size={20} />
              {post.reports && post.reports.length > 0 && (
                <span className="report-count">{post.reports.length}</span>
              )}
            </button>
          )}
        </div>

        <div className="post-caption-box">
          <span className="caption-username">{post.username}</span>
          <span className="caption-text">{post.caption}</span>
        </div>
        
        <div className="post-time">
          {new Date(post.createdAt).toLocaleDateString(undefined, { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="modal-backdrop">
          <div className="modal-content glass-card">
            <h3>Reportar Publicación</h3>
            <form onSubmit={handleReportSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor={`report-reason-${post.id}`}>
                  ¿Por qué deseas reportar esta publicación?
                </label>
                <textarea
                  id={`report-reason-${post.id}`}
                  className="form-input"
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder="Ej. Contenido ofensivo, spam, derechos de autor..."
                  required
                />
              </div>
              <div className="modal-buttons">
                <button type="button" className="btn btn-secondary" onClick={() => setShowReportModal(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Enviar Reporte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
