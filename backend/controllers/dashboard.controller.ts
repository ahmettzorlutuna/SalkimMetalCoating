import { Request, Response } from 'express';
import db from '../models';
import { Op } from 'sequelize';

const Job = db.Job;
const Shipment = db.Shipment;

export const getDashboardStats = async (req: Request, res: Response): Promise<Response> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [jobsGelen, jobsKaplamada, jobsTamamlandi, sevkedilenBugun] = await Promise.all([
      Job.count({ where: { status: 'GELDI' } }),
      Job.count({ where: { status: 'KAPLAMADA' } }),
      Job.count({ where: { status: 'TAMAMLANDI' } }),
      Shipment.count({ where: { shipped_date: { [Op.gte]: today } }, distinct: true, col: 'job_id' })
    ]);

    return res.status(200).json({
      jobsGelen,
      jobsKaplamada,
      jobsTamamlandi,
      sevkedilenBugun
    });
  } catch (error: any) {
    console.error("Error fetching dashboard stats:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
