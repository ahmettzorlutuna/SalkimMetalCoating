import express from 'express';
import * as authController from '../controllers/auth.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

router.post(
  '/register',
  [authMiddleware.checkToken, authMiddleware.isAdmin],
  authController.register
);

router.post('/login', authController.login);

export default router;
