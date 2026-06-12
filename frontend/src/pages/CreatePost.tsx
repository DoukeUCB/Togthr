import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postService } from '../services/postService';
import { uploadService } from '../services/uploadService';
import { useSEO } from '../hooks/useSEO';
import { Send, AlertCircle, FileImage, Film, Terminal } from 'lucide-react';
import './CreatePost.css';

export const CreatePost: React.FC = () => {
  const navigate = useNavigate();
  const [type, setType] = useState<'photo' | 'video' | 'code'>('photo');
  const [contentUrl, setContentUrl] = useState('');
  const [codeContent, setCodeContent] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState<File | null>(null);
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useSEO({
    title: 'Crear Publicación',
    description: 'Comparte un nuevo momento o fragmento de código con la comunidad de Togthr.',
  });

  const validate = () => {
    const tempErrors: Record<string, string> = {};

    if (!caption.trim()) {
      tempErrors.caption = 'La descripción es obligatoria.';
    } else if (caption.length < 5) {
      tempErrors.caption = 'La descripción debe tener al menos 5 caracteres.';
    }

    if (type === 'photo' || type === 'video') {
      if (!file) {
        tempErrors.contentUrl = `El archivo de ${type === 'photo' ? 'imagen' : 'video'} es obligatorio.`;
      }
    }

    if (type === 'code') {
      if (!codeContent.trim()) {
        tempErrors.codeContent = 'El fragmento de código es obligatorio.';
      } else if (codeContent.length < 3) {
        tempErrors.codeContent = 'El fragmento de código debe tener al menos 3 caracteres.';
      }
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setApiError(null);

    let finalContentUrl = contentUrl;

    // Si hay un archivo local seleccionado, subirlo primero
    if ((type === 'photo' || type === 'video') && file) {
      try {
        finalContentUrl = await uploadService.uploadFile(file);
      } catch (err: any) {
        console.error('File upload failed:', err);
        setApiError(err.response?.data?.message || 'Error al subir el archivo al almacenamiento.');
        setIsSubmitting(false);
        return;
      }
    }

    const postData: any = {
      type,
      caption,
    };

    if (type === 'photo' || type === 'video') {
      postData.contentUrl = finalContentUrl;
    } else if (type === 'code') {
      postData.codeContent = codeContent;
      postData.codeLanguage = codeLanguage;
    }

    try {
      await postService.createPost(postData);
      navigate('/feed');
    } catch (err: any) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.message) {
        setApiError(err.response.data.message);
      } else {
        setApiError('Error al publicar. Asegúrate de que el servidor esté activo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTypeChange = (newType: 'photo' | 'video' | 'code') => {
    setType(newType);
    setContentUrl('');
    setFile(null);
    setErrors({});
    setApiError(null);
  };

  return (
    <div className="create-post-container page-fade">
      <div className="create-post-card glass-card">
        <h2>Crear Nueva Publicación</h2>
        <p className="subtitle">Comparte una foto, un video o un fragmento de código con la comunidad</p>

        {apiError && (
          <div className="api-error-banner">
            <AlertCircle size={18} />
            <span>{apiError}</span>
          </div>
        )}

        {/* Post Type Selector */}
        <div className="type-selector-tabs">
          <button 
            type="button" 
            className={`type-tab ${type === 'photo' ? 'active' : ''}`}
            onClick={() => handleTypeChange('photo')}
          >
            <FileImage size={18} />
            <span>Foto</span>
          </button>
          <button 
            type="button" 
            className={`type-tab ${type === 'video' ? 'active' : ''}`}
            onClick={() => handleTypeChange('video')}
          >
            <Film size={18} />
            <span>Video</span>
          </button>
          <button 
            type="button" 
            className={`type-tab ${type === 'code' ? 'active' : ''}`}
            onClick={() => handleTypeChange('code')}
          >
            <Terminal size={18} />
            <span>Código</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Media File Upload */}
          {(type === 'photo' || type === 'video') && (
            <div className="form-group">
              <label className="form-label" htmlFor="media-file">
                Seleccionar archivo local ({type === 'photo' ? 'Imagen' : 'Video'})
              </label>
              <input
                id="media-file"
                type="file"
                accept={type === 'photo' ? 'image/*' : 'video/*'}
                className="form-input"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const selectedFile = e.target.files[0];
                    setFile(selectedFile);
                    // Vista previa local usando object URL
                    const objectUrl = URL.createObjectURL(selectedFile);
                    setContentUrl(objectUrl);
                    if (errors.contentUrl) setErrors(prev => ({ ...prev, contentUrl: '' }));
                  }
                }}
                disabled={isSubmitting}
              />
              {errors.contentUrl && <span className="form-error">{errors.contentUrl}</span>}

              {/* Preview Box */}
              {contentUrl && (
                <div className="preview-container">
                  <span className="preview-label">Vista previa:</span>
                  {type === 'photo' ? (
                    <img 
                      src={contentUrl} 
                      alt="Vista previa" 
                      className="media-preview"
                    />
                  ) : (
                    <video src={contentUrl} controls className="media-preview" />
                  )}
                </div>
              )}
            </div>
          )}

          {/* Code Inputs */}
          {type === 'code' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="codeLanguage">Lenguaje de Programación</label>
                <select
                  id="codeLanguage"
                  className="form-input"
                  value={codeLanguage}
                  onChange={(e) => setCodeLanguage(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="html">HTML</option>
                  <option value="css">CSS</option>
                  <option value="sql">SQL</option>
                  <option value="cpp">C++</option>
                  <option value="java">Java</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="codeContent">Código</label>
                <textarea
                  id="codeContent"
                  className={`form-input font-mono ${errors.codeContent ? 'input-error' : ''}`}
                  rows={8}
                  placeholder="// Escribe o pega tu código aquí..."
                  value={codeContent}
                  onChange={(e) => {
                    setCodeContent(e.target.value);
                    if (errors.codeContent) setErrors(prev => ({ ...prev, codeContent: '' }));
                  }}
                  disabled={isSubmitting}
                />
                {errors.codeContent && <span className="form-error">{errors.codeContent}</span>}
              </div>
            </>
          )}

          {/* Description / Caption */}
          <div className="form-group">
            <label className="form-label" htmlFor="caption">Descripción de la publicación</label>
            <textarea
              id="caption"
              className={`form-input ${errors.caption ? 'input-error' : ''}`}
              rows={3}
              placeholder="Escribe un pie de foto interesante o detalla de qué trata tu código..."
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value);
                if (errors.caption) setErrors(prev => ({ ...prev, caption: '' }));
              }}
              disabled={isSubmitting}
            />
            {errors.caption && <span className="form-error">{errors.caption}</span>}
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
            {isSubmitting ? 'Publicando...' : <><Send size={18} /> Publicar</>}
          </button>
        </form>
      </div>
    </div>
  );
};
