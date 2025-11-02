const db = require('../models');
const Job = db.Job;

exports.createJob = async (req, res) => {
    try {
        const { customer_id, product_type_id, color_id, quantity_received, location } = req.body;

        const created_by_user_id = req.userId;

        if(!customer_id || !product_type_id || !color_id || !quantity_received || !location){
            return res.status(400).json({ message: "Tüm alanlar zorunludur: Müşteri, Ürün Tipi, Renk, Adet, Konum"});
        }
        const job_barcode = `JOB-${Date.now()}`;
        const newJob = await Job.create({
            job_barcode: job_barcode,
            customer_id: customer_id,
            product_type_id: product_type_id,
            color_id: color_id,
            quantity_received: quantity_received,
            location: location,
            created_by_user_id: created_by_user_id
        });
        res.status(201).json(newJob);
    } catch (error) {
        res.status(500).json({
            message: 'İş (Job) oluşturulurken bir hata oluştu.',
            error: error.message
        })
    }
}

exports.getAllJobs = async (req, res) => {
    try {
        const jobs  =   await Job.findAll({
            include: [
                { model : db.Customer},
                { model : db.ProductType},
                { model : db.Color},
                {
                    model: db.User,
                    as: 'creator',
                    attributes: ['id', 'username']
                }
            ],
            order: [
                ['received_date', 'DESC']
            ]
        });
        res.status(200).json(jobs);
    } catch (error) {
        res.status(500).json({
            message: 'İşler listelenirken bir hata oluştu',
            error: error.message
        });
    }
};