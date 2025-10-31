const db = require('../models');
const Job = db.Job;
const Shipment = db.Shipment;
const Customer = db.Customer;
const ProductType = db.ProductType;
const User = db.User;
const sequelize = db.sequelize;

exports.createShipment = async (req,res) => {

    const t = await sequelize.transaction();

    try {
        const { job_id, quantity_shipped } = req.body;
        const shipped_by_user_id = req.userId;

        const quantityToShip = parseInt(quantity_shipped, 10);

        if (!job_id || !quantityToShip) {
            return res.status(400).json({ message: "İş ID (job_id) ve Gönderilen Adet (quantity_shipped) zorunludur." });
        }

        if(quantityToShip <= 0){
            return res.status(400).json({ message: "Gönderilen adet 0'dan büyük olmalıdır."});
        }

        const job = await Job.findByPk(job_id, { transaction: t, lock: t.LOCK.UPDATE});

        if (!job) {
            await t.rollback();
            return res.status(404).json({ message: "İş (Job) bulunamadı." });
        }

        const previousShipments = await Shipment.findAll({
            where: { job_id: job_id},
            attributes: ['quantity_shipped'],
            transaction: t
        });

        const totalShippedSoFar = previousShipments.reduce((acc, shipment) => acc + shipment.quantity_shipped, 0);

        const currentBalance = job.quantity_received - totalShippedSoFar;

        if(quantityToShip > currentBalance){
            await t.rollback();
            return res.status(400).json({
                message: `Hata: Bu iş için en fazla ${currentBalance} adet sevkiyat yapılabilir. Gelen: ${job.quantity_received}, Bugüne kadar sevk edilen: ${totalShippedSoFar || 0}`,
            })
        }

        const newShipment = await Shipment.create({
            job_id: job_id,
            quantity_shipped: quantityToShip,
            shipped_by_user_id: shipped_by_user_id
        }, { transaction: t});

        if ((totalShippedSoFar + quantityToShip) === job.quantity_received) {
                await job.update({ status: 'SEVK EDILDI' }, { transaction: t });
        } else if (job.status === 'GELDI') {
            await job.update({ status: 'KAPLAMADA' }, { transaction: t });
        }

        await t.commit();

        res.status(201).json(newShipment);

    }catch (error) {
        if(!t.finished){
            await t.rollback();
        }
        res.status(500).json({
            message: 'Sevkiyat oluşturulurken bir hata oluştu.',
            error: error.message
        });
    }
};

exports.getAllShipments = async (req, res) => {
  try {
    const shipments = await Shipment.findAll({
      include: [
        { 
          model: Job,
          include: [Customer, ProductType]
        },
        { 
          model: User, 
          as: 'shipper',
          attributes: ['id', 'username']
        }
      ],
      order: [
        ['shipped_date', 'DESC']
      ]
    });
    
    res.status(200).json(shipments);

  } catch (error) {
     res.status(500).json({ 
      message: 'Sevkiyatlar listelenirken bir hata oluştu.',
      error: error.message 
    });
  }
};