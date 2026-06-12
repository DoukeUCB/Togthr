import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, PlusSquare, User, ShieldAlert, LogOut, Code } from 'lucide-react';
import './Navbar.css';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="app-navbar">
      <div className="navbar-brand" onClick={() => navigate('/feed')}>
        <span className="brand-logo"><Code size={28} /></span>
        <span className="brand-name">Togthr</span>
      </div>

      <div className="navbar-links">
        <NavLink to="/feed" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Home size={22} />
          <span className="nav-label">Feed</span>
        </NavLink>
        <NavLink to="/create-post" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <PlusSquare size={22} />
          <span className="nav-label">Publicar</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <User size={22} />
          <span className="nav-label">Mi Perfil</span>
        </NavLink>
        
        {user.role === 'Administrador' && (
          <NavLink to="/admin" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} nav-admin`}>
            <ShieldAlert size={22} />
            <span className="nav-label">Admin</span>
          </NavLink>
        )}
      </div>

      <div className="navbar-footer">
        <div className="user-badge" onClick={() => navigate('/profile')}>
          <img 
            src={user.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'} 
            alt={user.fullName} 
            className="user-avatar-sm"
          />
          <div className="user-info-text">
            <span className="user-fullname">{user.fullName}</span>
            <span className={`user-role-tag role-${user.role.toLowerCase()}`}>{user.role}</span>
          </div>
        </div>
        
        <button onClick={handleLogout} className="logout-btn" title="Cerrar sesión">
          <LogOut size={20} />
          <span className="logout-label">Cerrar Sesión</span>
        </button>
      </div>
    </nav>
  );
};
