const { Customer } = require('../models');

exports.createCustomer = async (req, res) => {
    try {
        const { name, contact_info } = req.body;
        if(!name){
            return res.status(400).json({ 
                message: 'Name is required' 
            });
        }
        const newCustomer = await Customer.create({ 
            name, contact_info
        });
        res.status(201).json(newCustomer);
    }catch (error) {
        res.status(500).json({ 
            message: 'An error occurred while creating the customer',
            error: error.message
        });
    }
}