const express = require('express');

const router = express.Router();

const CustomerController = require('../controllers/customer.controller');

router.post('/', CustomerController.createCustomer);

module.exports = router;

