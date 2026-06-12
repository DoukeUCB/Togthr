import { postService } from '../services/postService.js';
import cloudflareService from '../services/cloudflareService.js';

export const getAllPosts = async (req, res) => {
  try {
    const posts = await postService.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserPosts = async (req, res) => {
  try {
    const posts = await postService.getUserPosts(req.params.userId);
    res.status(200).json(posts);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const getPostById = async (req, res) => {
  try {
    const post = await postService.getPostById(req.params.id);
    res.status(200).json(post);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const createPost = async (req, res) => {
  try {
    const post = await postService.createPost(req.user.id, req.body);
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updatePost = async (req, res) => {
  try {
    const post = await postService.updatePost(req.params.id, req.user.id, req.body);
    res.status(200).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    await postService.deletePost(req.params.id, req.user);
    res.status(200).json({ message: 'Publicación eliminada correctamente.' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const toggleLike = async (req, res) => {
  try {
    const post = await postService.toggleLike(req.params.id, req.user.id);
    res.status(200).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const reportPost = async (req, res) => {
  try {
    const { reason } = req.body;
    const post = await postService.reportPost(req.params.id, req.user.id, reason);
    res.status(200).json(post);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const uploadFileController = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No se ha proporcionado ningún archivo.' });
    }
    const fileUrl = await cloudflareService.uploadFile(req.file);
    res.status(200).json({ url: fileUrl });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
