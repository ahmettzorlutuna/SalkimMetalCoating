import express from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

router.get(
  '/stats', 
  [authMiddleware.checkToken], 
  dashboardController.getDashboardStats
);

export default router;
