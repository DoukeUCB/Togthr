import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import './ErrorPages.css';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { logout, user } = useAuth();
  
  const isSuspended = searchParams.get('reason') === 'suspended';

  useSEO({
    title: isSuspended ? 'Cuenta Suspendida' : 'Acceso Denegado',
    description: isSuspended ? 'Tu cuenta en Togthr ha sido suspendida.' : 'No tienes permisos para acceder a esta página.',
  });

  const handleAction = () => {
    if (isSuspended || !user) {
      logout();
      navigate('/login');
    } else {
      navigate('/feed');
    }
  };

  return (
    <div className="error-page-container page-fade">
      <div className="error-card glass-card">
        <div className="error-icon-wrapper danger-glow">
          <ShieldAlert size={48} />
        </div>
        
        {isSuspended ? (
          <>
            <h2>Cuenta Suspendida</h2>
            <p className="error-text">
              Tu cuenta de Togthr ha sido suspendida temporal o permanentemente debido a múltiples reportes por infracciones de los términos de servicio y las pautas comunitarias.
            </p>
          </>
        ) : (
          <>
            <h2>Acceso Restringido</h2>
            <p className="error-text">
              No tienes los permisos necesarios para ver esta sección. Esta área está reservada exclusivamente para administradores del sistema.
            </p>
          </>
        )}

        <button className="btn btn-primary" onClick={handleAction}>
          {isSuspended || !user ? (
            <><LogOut size={18} /> Volver al Inicio de Sesión</>
          ) : (
            <><ArrowLeft size={18} /> Volver al Feed</>
          )}
        </button>
      </div>
    </div>
  );
};
