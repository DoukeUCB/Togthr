import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema({
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reason: {
    type: String,
    required: [true, 'El motivo del reporte es obligatorio'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['photo', 'video', 'code'],
      required: [true, 'El tipo de publicación (foto, video, código) es obligatorio'],
    },
    contentUrl: {
      type: String,
      // Obligatorio para fotos o videos
      validate: {
        validator: function (v) {
          if (this.type === 'photo' || this.type === 'video') {
            return !!v && /^https?:\/\/.+/i.test(v);
          }
          return true;
        },
        message: 'Las publicaciones de fotos o videos requieren una URL de contenido válida.',
      },
    },
    codeContent: {
      type: String,
      validate: {
        validator: function (v) {
          if (this.type === 'code') {
            return !!v && v.trim().length >= 3;
          }
          return true;
        },
        message: 'Las publicaciones de código requieren un fragmento de código de al menos 3 caracteres.',
      },
    },
    codeLanguage: {
      type: String,
      default: 'javascript',
    },
    caption: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      minlength: [5, 'La descripción debe tener al menos 5 caracteres'],
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    reports: [reportSchema],
  },
  {
    timestamps: true,
  }
);

const Post = mongoose.model('Post', postSchema);
export default Post;
