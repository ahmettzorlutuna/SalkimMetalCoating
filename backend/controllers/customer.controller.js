const db = require('../models');
const Customer = db.Customer;

exports.createCustomer = async (req, res) => {
    try {
        const { name, contact_info } = req.body;
        if(!name){
            return res.status(400).json({ 
                message: 'Name is required' 
            });
        }
        const newCustomer = await Customer.create({ 
            name: name,
            contact_info: contact_info,
            created_by_user_id: req.userId
        });
        res.status(201).json(newCustomer);
    }catch (error) {
        res.status(500).json({ 
            message: 'An error occurred while creating the customer',
            error: error.message
        });
    }
}

exports.getAllCustomers = async (req, res) => {
    try {
        const customers =   await Customer.findAll();
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({
            message: 'An error occurred while listing customers',
            error: error.message
        });
    }
};