import express from 'express';
import multer from 'multer';
import { register, login, getProfile, updateProfile, deleteAccount } from '../controllers/authController.js';
import { uploadFileController } from '../controllers/postController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/register', register);
router.post('/login', login);
router.post('/upload-avatar', upload.single('file'), uploadFileController);

router.route('/profile')
  .get(protect, getProfile)
  .put(protect, updateProfile)
  .delete(protect, deleteAccount);

export default router;
