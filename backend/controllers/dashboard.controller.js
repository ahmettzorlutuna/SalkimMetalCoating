const db = require('../models');

const { Op } = require('sequelize');

const Job = db.Job;
const Shipment = db.Shipment;

exports.getDashboardStats = async (req, res) => {
    try{
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [jobsGelen, jobsKaplamada, jobsTamamlandi, sevkedilenBugun] = await Promise.all([
            Job.count({ where: { status: 'GELDI' } }),
            Job.count({ where: { status: 'KAPLAMADA' } }),
            Job.count({ where: { status: 'TAMAMLANDI' } }),
            Shipment.count({ where: { shipped_date: { [Op.gte]: today } },distinct: true, col: 'job_id' })
        ]);

        res.status(200).json({
            jobsGelen,
            jobsKaplamada,
            jobsTamamlandi,
            sevkedilenBugun
        });
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}