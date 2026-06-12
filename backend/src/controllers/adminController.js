import { adminService } from '../services/adminService.js';

export const getAllUsers = async (req, res) => {
  try {
    const users = await adminService.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const suspendUser = async (req, res) => {
  try {
    const suspended = await adminService.suspendUser(req.params.userId);
    res.status(200).json(suspended);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getReportedPosts = async (req, res) => {
  try {
    const reported = await adminService.getReportedPosts();
    res.status(200).json(reported);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteReportedPost = async (req, res) => {
  try {
    await adminService.deleteReportedPost(req.params.postId);
    res.status(200).json({ message: 'Publicación reportada eliminada correctamente.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const unsuspendUser = async (req, res) => {
  try {
    const unsuspended = await adminService.unsuspendUser(req.params.userId);
    res.status(200).json(unsuspended);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
