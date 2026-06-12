import express from 'express';
import multer from 'multer';
import {
  getAllPosts,
  getUserPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
  reportPost,
  uploadFileController,
} from '../controllers/postController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Ruta de subida de archivos (Fotos/Videos) a Cloudflare R2
router.post('/upload', protect, upload.single('file'), uploadFileController);

// Rutas de posts (Todas requieren autenticación JWT)
router.route('/')
  .get(protect, getAllPosts)
  .post(protect, createPost);

router.get('/user/:userId', protect, getUserPosts);

router.route('/:id')
  .get(protect, getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.post('/:id/like', protect, toggleLike);
router.post('/:id/report', protect, reportPost);

export default router;
