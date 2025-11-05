const express = require('express');
const router = express.Router();
const colorController = require('../controllers/color.controller');
const authMiddleware = require('../middleware/auth.middleware');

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

module.exports = router;