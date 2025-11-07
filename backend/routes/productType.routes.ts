import express from 'express';
import * as productTypeController from '../controllers/productType.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

const adminOnly = [authMiddleware.checkToken, authMiddleware.isAdmin];

router.post(
  '/',
  adminOnly,
  productTypeController.createProductType
);

router.get(
  '/',
  [authMiddleware.checkToken],
  productTypeController.getAllProductTypes
);

router.put(
  '/:id',
  adminOnly,
  productTypeController.updateProductType
);

router.delete(
  '/:id',
  adminOnly,
  productTypeController.deleteProductType
);

export default router;
