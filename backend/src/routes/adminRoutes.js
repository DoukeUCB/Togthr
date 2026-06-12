import express from 'express';
import {
  getAllUsers,
  suspendUser,
  unsuspendUser,
  getReportedPosts,
  deleteReportedPost,
} from '../controllers/adminController.js';
import protect from '../middleware/authMiddleware.js';
import authorize from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(authorize(['Administrador']));

router.get('/users', getAllUsers);
router.post('/users/:userId/suspend', suspendUser);
router.post('/users/:userId/unsuspend', unsuspendUser);
router.get('/reports/posts', getReportedPosts);
router.delete('/posts/:postId', deleteReportedPost);

export default router;
