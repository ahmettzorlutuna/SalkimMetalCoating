const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customer.controller');
const authMiddleware = require('../middleware/auth.middleware');

router.post(
    '/',
    [authMiddleware.checkToken, authMiddleware.isAdmin],
    CustomerController.createCustomer
);

router.get(
    '/',
    [authMiddleware.checkToken],
    CustomerController.getAllCustomers
);

module.exports = router;

