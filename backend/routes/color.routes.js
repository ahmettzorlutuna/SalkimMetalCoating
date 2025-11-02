const express = require('express');
const router = express.Router();
const colorController = require('../controllers/color.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post(
    '/',
    [authMiddleware.checkToken, authMiddleware.isAdmin],
    colorController.createColor
);

router.get(
    '/',
    [authMiddleware.checkToken],
    colorController.getAllColors
);

module.exports = router;