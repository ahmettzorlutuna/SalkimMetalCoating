const db = require('../models');
const Customer = db.Customer;
const Job = db.Job;

exports.createCustomer = async (req, res) => {
    try {
        const { name, contact_info } = req.body;
        if(!name){
            return res.status(400).json({ 
                message: 'Müşteri ismi zorunludur.' 
            });
        }
        const newCustomer = await Customer.create({ 
            name: name,
            contact_info: contact_info,
            created_by_user_id: req.userId
        });
        res.status(201).json(newCustomer);
    } catch (error) {
        res.status(500).json({ 
            message: 'Müşteri oluşturulurken bir hata oluştu.',
            error: error.message
        });
    }
}

exports.getAllCustomers = async (req, res) => {
    try {
        const customers =   await Customer.findAll({
            include: [
                {
                model: db.User,
                as: 'creator',
                attributes: ['id', 'username']
                }
            ],
            order: [
                ['id', 'ASC']
            ]
        });
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({
            message: 'An error occurred while listing customers',
            error: error.message
        });
    }
};

exports.updateCustomer = async (req, res) => {
    try{
        const { id } = req.params;
        const { name, contact_info } = req.body;

        const customer = await Customer.findByPk(id);
        if(!customer){
            return res.status(404).json({ message: 'Müşteri bulunamadı.' });
        }
        if(!name){
            return res.status(400).json({ message: 'Müşteri ismi zorunludur.' });
        }

        customer.name = name;
        customer.contact_info = contact_info;
        await customer.save();

        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({
            message: 'Müşteri güncellenirken bir hata oluştu.',
            error: error.message
        });
    }
};

exports.deleteCustomer = async (req, res) => {
    try{
        const { id } = req.params;
        const customer = await Customer.findByPk(id);
        if(!customer){
            return res.status(404).json({ message: 'Müşteri bulunamadı.' });
        }
        const associatedJobs = await Job.count({ where: { customer_id: id } });
        if(associatedJobs > 0){
            return res.status(400).json({ message: `Bu müşteri silinemez. Müşteriye ait ${associatedJobs} adet iş kaydı bulunmaktadır.` });
        }
        await customer.destroy();
        res.status(204).send();
    } catch (error) {
        res.status(500).json({
            message: 'Müşteri silinirken bir hata oluştu.',
            error: error.message
        });
    }
};