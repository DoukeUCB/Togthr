import React, { useEffect, useState } from 'react';
import { useSEO } from '../hooks/useSEO';
import { userService } from '../services/userService';
import type { User } from '../types/auth';
import type { Post } from '../types/post';
import { ShieldAlert, Users, AlertTriangle, CheckCircle, Trash2, ShieldOff, Search } from 'lucide-react';
import './AdminPage.css';

interface UserReportStats {
  user: User;
  totalReports: number;
  reportedPostsCount: number;
  eligibleForSuspension: boolean;
}

export const AdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [reportedPosts, setReportedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'reports' | 'users'>('reports');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useSEO({
    title: 'Panel de Administración',
    description: 'Panel de control administrativo de Togthr para gestionar reportes, publicaciones y suspensiones de cuentas.',
  });

  const loadAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const allUsers = await userService.getAllUsers();
      const reports = await userService.getReportedPosts();
      setUsers(allUsers);
      setReportedPosts(reports);
    } catch (err: any) {
      console.error(err);
      setError('Error al cargar datos administrativos. Verifica que el servidor backend esté corriendo y que tu usuario sea Administrador.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const getUserReportStats = (): UserReportStats[] => {
    return users.map(user => {
      const userOwnedPosts = reportedPosts.filter(post => post.userId === user.id);
      
      const reportedPostsCount = userOwnedPosts.filter(post => post.reports && post.reports.length > 0).length;
      
      const totalReports = userOwnedPosts.reduce((sum, post) => sum + (post.reports?.length || 0), 0);
      
      const eligibleForSuspension = totalReports >= 10 && reportedPostsCount > 2;

      return {
        user,
        totalReports,
        reportedPostsCount,
        eligibleForSuspension
      };
    });
  };

  const handleDeletePost = async (postId: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar permanentemente esta publicación debido a los reportes?')) {
      try {
        await userService.deleteReportedPost(postId);
        setReportedPosts(prev => prev.filter(p => p.id !== postId));
        showActionSuccess('Publicación eliminada correctamente.');
      } catch (err) {
        console.error(err);
        alert('Error al eliminar la publicación.');
      }
    }
  };

  const handleSuspendUser = async (userId: string, username: string) => {
    if (window.confirm(`¿Estás seguro de que deseas suspender (borrado lógico) la cuenta de @${username}? El usuario no podrá iniciar sesión.`)) {
      try {
        await userService.suspendUser(userId);
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, isSuspended: true } : u));
        showActionSuccess(`La cuenta de @${username} ha sido suspendida.`);
      } catch (err) {
        console.error(err);
        alert('Error al suspender la cuenta del usuario.');
      }
    }
  };

  const handleUnsuspendUser = async (userId: string, username: string) => {
    if (window.confirm(`¿Estás seguro de que deseas reactivar (quitar la suspensión de) la cuenta de @${username}?`)) {
      try {
        await userService.unsuspendUser(userId);
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, isSuspended: false } : u));
        showActionSuccess(`La cuenta de @${username} ha sido reactivada.`);
      } catch (err) {
        console.error(err);
        alert('Error al reactivar la cuenta del usuario.');
      }
    }
  };

  const showActionSuccess = (message: string) => {
    setActionSuccess(message);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  const userStatsList = getUserReportStats();

  const filteredUsersList = userStatsList.filter(item => 
    item.user.username.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    item.user.fullName.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
    item.user.email.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Cargando panel de administración...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-error-card glass-card">
        <ShieldAlert size={40} className="error-icon" />
        <h3>Acceso Denegado / Error del Servidor</h3>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={loadAdminData}>
          Reintentar Carga
        </button>
      </div>
    );
  }

  const activeUsersCount = users.filter(u => !u.isSuspended).length;
  const suspendedUsersCount = users.filter(u => u.isSuspended).length;
  const totalReportsCount = reportedPosts.reduce((sum, p) => sum + (p.reports?.length || 0), 0);

  return (
    <div className="admin-container page-fade">
      <div className="admin-header">
        <h1><ShieldAlert /> Panel de Control Administrativo</h1>
        <p>Gestión de contenido reportado, cuentas e infracciones de las normas de la comunidad.</p>
      </div>

      <div className="admin-stats-grid">
        <div className="stat-card glass-card">
          <div className="stat-icon users-icon"><Users size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Usuarios Activos</span>
            <span className="stat-val">{activeUsersCount}</span>
          </div>
        </div>
        
        <div className="stat-card glass-card">
          <div className="stat-icon suspended-icon"><ShieldOff size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Cuentas Suspendidas</span>
            <span className="stat-val">{suspendedUsersCount}</span>
          </div>
        </div>

        <div className="stat-card glass-card">
          <div className="stat-icon reports-icon"><AlertTriangle size={20} /></div>
          <div className="stat-content">
            <span className="stat-label">Total de Reportes</span>
            <span className="stat-val">{totalReportsCount}</span>
          </div>
        </div>
      </div>

      {actionSuccess && (
        <div className="success-banner">
          <CheckCircle size={18} />
          <span>{actionSuccess}</span>
        </div>
      )}

      <div className="admin-tabs">
        <button 
          className={`admin-tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          <AlertTriangle size={16} /> Publicaciones Reportadas ({reportedPosts.length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={16} /> Control de Cuentas ({users.length})
        </button>
      </div>

      {activeTab === 'reports' ? (
        <div className="admin-tab-content">
          {reportedPosts.length === 0 ? (
            <div className="empty-state glass-card">
              <CheckCircle size={40} className="success-icon-large" />
              <p>¡Excelente! No hay publicaciones reportadas en este momento.</p>
            </div>
          ) : (
            <div className="reported-posts-list">
              {reportedPosts.map(post => (
                <div key={post.id} className="reported-post-card glass-card">
                  <div className="reported-post-header">
                    <div className="creator-info">
                      <span className="creator-label">Creador:</span>
                      <strong className="creator-username">@{post.username}</strong>
                      <span className={`status-badge ${post.reports.length >= 5 ? 'danger-badge' : 'warning-badge'}`}>
                        {post.reports.length} reportes
                      </span>
                    </div>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeletePost(post.id)}>
                      <Trash2 size={14} /> Eliminar Publicación
                    </button>
                  </div>
                  
                  <div className="reported-post-body">
                    <div className="post-preview-snippet">
                      <span className="info-label">Tipo:</span> <span className="type-tag">{post.type}</span> <br/>
                      <span className="info-label">Pie:</span> <p className="preview-caption">"{post.caption}"</p>
                    </div>

                    {post.type === 'code' && (
                      <pre className="admin-code-preview"><code>{post.codeContent?.substring(0, 150)}...</code></pre>
                    )}

                    {post.type === 'photo' && post.contentUrl && (
                      <img src={post.contentUrl} alt="Reportado" className="admin-img-preview" />
                    )}

                    {post.type === 'video' && post.contentUrl && (
                      <video src={post.contentUrl} className="admin-img-preview" muted />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="admin-tab-content">
          <div className="search-box admin-search">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Buscar usuarios por nombre, username o email..." 
              value={userSearchTerm}
              onChange={(e) => setUserSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="users-table-container glass-card">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Posts Reportados</th>
                  <th>Total Reportes</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsersList.map(item => (
                  <tr key={item.user.id} className={item.eligibleForSuspension && !item.user.isSuspended ? 'row-highlight' : ''}>
                    <td>
                      <div className="table-user-cell">
                        <img 
                          src={item.user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'} 
                          alt={item.user.fullName} 
                          className="user-avatar-sm"
                        />
                        <div className="user-text">
                          <span className="user-table-fullname">{item.user.fullName}</span>
                          <span className="user-table-username">@{item.user.username}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`user-role-tag role-${item.user.role.toLowerCase()}`}>
                        {item.user.role}
                      </span>
                    </td>
                    <td className="text-center">{item.reportedPostsCount}</td>
                    <td className="text-center font-bold">{item.totalReports}</td>
                    <td>
                      {item.user.isSuspended ? (
                        <span className="status-suspended-tag">Suspendido</span>
                      ) : item.eligibleForSuspension ? (
                        <span className="status-warning-tag" title="Regla: >= 10 reportes en > 2 posts">Crítico (Infracción)</span>
                      ) : (
                        <span className="status-active-tag">Activo</span>
                      )}
                    </td>
                    <td>
                      {item.user.isSuspended ? (
                        <button 
                          className="btn btn-sm btn-success"
                          onClick={() => handleUnsuspendUser(item.user.id, item.user.username)}
                        >
                          Activar
                        </button>
                      ) : item.user.role === 'Administrador' ? (
                        <span className="action-restricted">Protegido</span>
                      ) : (
                        <button 
                          className={`btn btn-sm ${item.eligibleForSuspension ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => handleSuspendUser(item.user.id, item.user.username)}
                        >
                          Suspender
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
