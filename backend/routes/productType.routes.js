const express = require('express');
const router = express.Router();
const productTypeController = require('../controllers/productType.controller');
const authMiddleware = require('../middleware/auth.middleware');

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

module.exports = router;