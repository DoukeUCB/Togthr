import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';
import { Code, LogIn, AlertCircle } from 'lucide-react';
import './AuthPage.css';

export const LoginPage: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/feed');
    }
  }, [user, navigate]);
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useSEO({
    title: 'Iniciar Sesión',
    description: 'Inicia sesión en tu cuenta de Togthr y empieza a compartir fotos, videos y código.',
  });

  const validate = () => {
    const tempErrors: Record<string, string> = {};
    if (!formData.email) {
      tempErrors.email = 'El correo electrónico es obligatorio.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'El correo electrónico no es válido.';
    }

    if (!formData.password) {
      tempErrors.password = 'La contraseña es obligatoria.';
    } else if (formData.password.length < 6) {
      tempErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setApiError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError(null);

    try {
      await login(formData);
      navigate('/feed');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setApiError(err.response.data.message);
      } else {
        setApiError('No se pudo conectar con el servidor. Por favor, asegúrate de que el backend esté ejecutándose.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page-container page-fade">
      <div className="auth-brand-side">
        <div className="brand-overlay"></div>
        <div className="brand-content">
          <div className="brand-logo-large">
            <Code size={48} />
          </div>
          <h1>Togthr</h1>
          <p>Conecta con creadores y desarrolladores. Comparte tu visión en código, imágenes y videos.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-card glass-card">
          <div className="form-header">
            <h2>Bienvenido de vuelta</h2>
            <p>Ingresa tus credenciales para acceder a la plataforma</p>
          </div>

          {apiError && (
            <div className="api-error-banner">
              <AlertCircle size={18} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="email-input">Correo electrónico</label>
              <input
                id="email-input"
                name="email"
                type="email"
                className={`form-input ${errors.email ? 'input-error' : ''}`}
                placeholder="ejemplo@correo.com"
                value={formData.email}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="password-input">Contraseña</label>
              <input
                id="password-input"
                name="password"
                type="password"
                className={`form-input ${errors.password ? 'input-error' : ''}`}
                placeholder="Mínimo 6 caracteres"
                value={formData.password}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Iniciando sesión...' : <><LogIn size={18} /> Iniciar Sesión</>}
            </button>
          </form>

          <div className="auth-switch-link">
            ¿No tienes una cuenta? <Link to="/register">Regístrate aquí</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
