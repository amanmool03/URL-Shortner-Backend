import { Router } from 'express';
import authRoutes from './authRoutes';
import healthRoutes from './healthRoutes';
import config from '../config/env';

const router = Router();

// Health check routes (no version prefix)
router.use('/', healthRoutes);

// API routes with version prefix
router.use(`/api/${config.apiVersion}/auth`, authRoutes);

export default router;


