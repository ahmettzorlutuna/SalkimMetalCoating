const express = require('express');
const router = express.Router();

const authController  = require('../controllers/auth.controller');
const authMiddleware = require('../middleware/auth.middleware'); 

router.post(
    '/register',
    [authMiddleware.checkToken, authMiddleware.isAdmin],
    authController.register
);

router.post('/login', authController.login);

module.exports = router;