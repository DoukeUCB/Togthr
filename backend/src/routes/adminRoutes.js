import express from 'express';
import {
  getAllUsers,
  suspendUser,
  getReportedPosts,
  deleteReportedPost,
} from '../controllers/adminController.js';
import protect from '../middleware/authMiddleware.js';
import authorize from '../middleware/roleMiddleware.js';

const router = express.Router();

// Todas las rutas de administración requieren inicio de sesión y rol de Administrador
router.use(protect);
router.use(authorize(['Administrador']));

router.get('/users', getAllUsers);
router.post('/users/:userId/suspend', suspendUser);
router.get('/reports/posts', getReportedPosts);
router.delete('/posts/:postId', deleteReportedPost);

export default router;
