const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipment.controller');
const authMiddleware = require('../middleware/auth.middleware');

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

module.exports = router;