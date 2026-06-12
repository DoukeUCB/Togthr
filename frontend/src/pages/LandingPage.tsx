import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';
import { Camera, Code, ArrowRight } from 'lucide-react';
import './LandingPage.css';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  useSEO({
    title: 'Comparte Momentos y Código',
    description: 'Togthr es la red social moderna para creadores, fotógrafos y desarrolladores. Comparte fotos, videos y snippets de código en un solo lugar.',
  });

  const handleStart = () => {
    if (user) {
      navigate('/feed');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="landing-container page-fade">
      {/* Background Gradients */}
      <div className="gradient-sphere sphere-1"></div>
      <div className="gradient-sphere sphere-2"></div>

      {/* Header */}
      <header className="landing-header">
        <div className="landing-logo">
          <Code size={30} className="logo-icon" />
          <span>Togthr</span>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/login')}>
          Iniciar Sesión
        </button>
      </header>

      {/* Hero Section */}
      <main className="landing-hero">
        <h1 className="hero-title">
          Donde las <span>Imágenes</span>, el <span>Video</span> y el <span>Código</span> se conectan.
        </h1>
        <p className="hero-subtitle">
          Togthr es el espacio definitivo para creadores multidisciplinares. Comparte tus capturas, producciones en video y fragmentos de código con una comunidad apasionada.
        </p>

        <div className="hero-buttons">
          <button className="btn btn-primary btn-lg" onClick={handleStart}>
            Comenzar ahora <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary btn-lg" onClick={() => navigate('/register')}>
            Crear cuenta gratis
          </button>
        </div>

        {/* Feature grid */}
        <section className="features-grid">
          <div className="feature-card glass-card">
            <div className="feature-icon-wrapper photo-gradient">
              <Camera size={24} />
            </div>
            <h3>Comparte Fotos</h3>
            <p>Muestra tu arte visual con soporte para imágenes de alta definición y filtros modernos.</p>
          </div>

          <div className="feature-card glass-card">
            <div className="feature-icon-wrapper video-gradient">
              <Camera size={24} style={{ transform: 'rotate(90deg)' }} />
            </div>
            <h3>Publica Videos</h3>
            <p>Sube clips cortos y comparte tus momentos en movimiento de manera fluida.</p>
          </div>

          <div className="feature-card glass-card">
            <div className="feature-icon-wrapper code-gradient">
              <Code size={24} />
            </div>
            <h3>Soporte para Código</h3>
            <p>Renderiza y resalta fragmentos de código en tus posts con soporte multilenguaje y copia directa.</p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; {new Date().getFullYear()} Togthr. Proyecto Final de Tecnologías Web. Hecho con ❤️ y React.</p>
      </footer>
    </div>
  );
};
