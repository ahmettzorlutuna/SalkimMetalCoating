const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customer.controller');
const authMiddleware = require('../middleware/auth.middleware');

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
)

router.delete(
    '/:id',
    adminOnly,
    CustomerController.deleteCustomer
)

module.exports = router;

