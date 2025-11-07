import express from 'express';
import * as CustomerController from '../controllers/customer.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

const adminOnly = [authMiddleware.checkToken, authMiddleware.isAdmin];

router.post(
  '/',
  adminOnly,
  CustomerController.createCustomer
);

router.get(
  '/',
  [authMiddleware.checkToken],
  CustomerController.getAllCustomers
);

router.put(
  '/:id',
  adminOnly,
  CustomerController.updateCustomer
);

router.delete(
  '/:id',
  adminOnly,
  CustomerController.deleteCustomer
);

export default router;
