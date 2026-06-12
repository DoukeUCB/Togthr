import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';
import { uploadService } from '../services/uploadService';
import { Code, UserPlus, AlertCircle, Camera } from 'lucide-react';
import './AuthPage.css';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    confirmPassword: '',
  });

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useSEO({
    title: 'Registro de Cuenta',
    description: 'Crea tu cuenta en Togthr, sube tu foto de perfil y empieza a compartir código, fotos y videos.',
  });

  const validate = () => {
    const tempErrors: Record<string, string> = {};

    if (!avatarFile) {
      tempErrors.avatar = 'La foto de perfil es obligatoria.';
    }

    if (!formData.username.trim()) {
      tempErrors.username = 'El nombre de usuario es obligatorio.';
    } else if (formData.username.length < 3) {
      tempErrors.username = 'El nombre de usuario debe tener al menos 3 caracteres.';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      tempErrors.username = 'Solo se permiten letras, números y guiones bajos.';
    }

    if (!formData.email) {
      tempErrors.email = 'El correo electrónico es obligatorio.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = 'El correo electrónico no es válido.';
    }

    if (!formData.fullName.trim()) {
      tempErrors.fullName = 'El nombre completo es obligatorio.';
    }

    if (!formData.password) {
      tempErrors.password = 'La contraseña es obligatoria.';
    } else if (formData.password.length < 6) {
      tempErrors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (formData.password !== formData.confirmPassword) {
      tempErrors.confirmPassword = 'Las contraseñas no coinciden.';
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

    let finalAvatarUrl = '';

    // Subir avatar a Cloudflare R2 primero
    if (avatarFile) {
      try {
        finalAvatarUrl = await uploadService.uploadFile(avatarFile);
      } catch (err: any) {
        console.error('Avatar upload failed:', err);
        setApiError(err.response?.data?.message || 'Error al subir la foto de perfil al almacenamiento.');
        setIsSubmitting(false);
        return;
      }
    }

    const registerData = {
      username: formData.username,
      email: formData.email,
      fullName: formData.fullName,
      password: formData.password,
      avatarUrl: finalAvatarUrl,
    };

    try {
      await register(registerData);
      navigate('/feed');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setApiError(err.response.data.message);
      } else {
        setApiError('No se pudo registrar la cuenta. Asegúrate de que el backend esté ejecutándose.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page-container page-fade">
      {/* Branding side */}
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

      {/* Form side */}
      <div className="auth-form-side">
        <div className="auth-form-card glass-card scrollable-form">
          <div className="form-header">
            <h2>Crear una Cuenta</h2>
            <p>Completa los campos para unirte a Togthr</p>
          </div>

          {apiError && (
            <div className="api-error-banner">
              <AlertCircle size={18} />
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Avatar Upload Field */}
            <div className="form-group avatar-upload-group text-center">
              <label className="form-label text-center">Foto de perfil</label>
              <div className="avatar-picker-wrapper">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar Vista Previa" className="avatar-preview-circle" />
                ) : (
                  <div className="avatar-placeholder-circle">
                    <Camera size={24} />
                  </div>
                )}
                <input
                  id="avatar-file-input"
                  type="file"
                  accept="image/*"
                  className="avatar-file-input-hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      const file = e.target.files[0];
                      setAvatarFile(file);
                      setAvatarPreview(URL.createObjectURL(file));
                      if (errors.avatar) setErrors(prev => ({ ...prev, avatar: '' }));
                    }
                  }}
                  disabled={isSubmitting}
                  style={{ display: 'none' }}
                />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm select-avatar-btn"
                  onClick={() => document.getElementById('avatar-file-input')?.click()}
                  disabled={isSubmitting}
                >
                  Seleccionar foto
                </button>
              </div>
              {errors.avatar && <span className="form-error text-center">{errors.avatar}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="username-input">Nombre de usuario (@)</label>
              <input
                id="username-input"
                name="username"
                type="text"
                className={`form-input ${errors.username ? 'input-error' : ''}`}
                placeholder="usuario123"
                value={formData.username}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.username && <span className="form-error">{errors.username}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="fullname-input">Nombre completo</label>
              <input
                id="fullname-input"
                name="fullName"
                type="text"
                className={`form-input ${errors.fullName ? 'input-error' : ''}`}
                placeholder="Nombre Apellido"
                value={formData.fullName}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.fullName && <span className="form-error">{errors.fullName}</span>}
            </div>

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

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password-input">Confirmar contraseña</label>
              <input
                id="confirm-password-input"
                name="confirmPassword"
                type="password"
                className={`form-input ${errors.confirmPassword ? 'input-error' : ''}`}
                placeholder="Repite tu contraseña"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isSubmitting}
              />
              {errors.confirmPassword && <span className="form-error">{errors.confirmPassword}</span>}
            </div>

            <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Creando cuenta...' : <><UserPlus size={18} /> Registrarse</>}
            </button>
          </form>

          <div className="auth-switch-link">
            ¿Ya tienes una cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </div>
        </div>
      </div>
    </div>
  );
};
