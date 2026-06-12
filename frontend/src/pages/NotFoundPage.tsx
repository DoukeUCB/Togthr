import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSEO } from '../hooks/useSEO';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import './ErrorPages.css';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  useSEO({
    title: 'Página No Encontrada (404)',
    description: 'La página que buscas no existe en Togthr.',
  });

  return (
    <div className="error-page-container page-fade">
      <div className="error-card glass-card">
        <div className="error-icon-wrapper secondary-glow">
          <FileQuestion size={48} />
        </div>
        <h2>404 - Página No Encontrada</h2>
        <p className="error-text">
          Lo sentimos, el enlace que has seguido puede estar roto o la página puede haber sido eliminada de la plataforma.
        </p>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Volver Atrás
        </button>
      </div>
    </div>
  );
};
