const express = require('express');
const router = express.Router();
const productTypeController = require('../controllers/productType.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post(
    '/',
    [authMiddleware.checkToken, authMiddleware.isAdmin],
    productTypeController.createProductType
);

router.get(
    '/',
    [authMiddleware.checkToken],
    productTypeController.getAllProductTypes
);

module.exports = router;