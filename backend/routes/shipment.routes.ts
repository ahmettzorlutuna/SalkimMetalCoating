import express from 'express';
import * as shipmentController from '../controllers/shipment.controller';
import * as authMiddleware from '../middleware/auth.middleware';

const router = express.Router();

router.post(
  '/', 
  [authMiddleware.checkToken],
  shipmentController.createShipment
);

router.get(
  '/',
  [authMiddleware.checkToken],
  shipmentController.getAllShipments
);

export default router;
