import express from 'express';
import * as colorController from '../controllers/color.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

const adminOnly = [authMiddleware.checkToken, authMiddleware.isAdmin];

router.post(
  '/',
  adminOnly,
  colorController.createColor
);

router.get(
  '/',
  [authMiddleware.checkToken],
  colorController.getAllColors
);

router.put(
  '/:id', 
  adminOnly, 
  colorController.updateColor
);

router.delete(
  '/:id', 
  adminOnly, 
  colorController.deleteColor
);

export default router;
