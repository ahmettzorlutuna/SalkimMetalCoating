import { Response } from 'express';
import db from '../models';
import { Transaction, Op } from 'sequelize'; // Op'u ekledik

const Job = db.Job;
const Shipment = db.Shipment;
const Customer = db.Customer;
const User = db.User;
const sequelize = db.sequelize;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  userId?: number;
  userRole?: string;
}

export const createShipment = async (req: AuthRequest, res: Response): Promise<Response> => {
  let t: Transaction | null = null;

  try {
    t = await sequelize.transaction();

    // YENİ ŞEMA: Birden fazla job'u bir arada sevk edebiliriz
    const { customer_id, job_ids, total_quantity, unit, notes } = req.body;
    const created_by_user_id = req.userId;

    // Validasyon
    if (!customer_id || !job_ids || !Array.isArray(job_ids) || job_ids.length === 0) {
      await t.rollback();
      return res.status(400).json({ 
        message: "Müşteri ID ve en az bir iş ID'si gereklidir." 
      });
    }

    if (!total_quantity || typeof total_quantity !== 'number' || total_quantity <= 0) {
      await t.rollback();
      return res.status(400).json({ 
        message: "Toplam miktar 0'dan büyük olmalıdır." 
      });
    }

    // Seçilen job'ları kontrol et
    const jobs = await Job.findAll({
      where: { 
        id: job_ids,
        customer_id: customer_id,
        status: { [Op.ne]: 'SEVK_EDILDI' } // Zaten sevk edilmişleri alma
      },
      transaction: t
    });

    if (jobs.length === 0) {
      await t.rollback();
      return res.status(404).json({ 
        message: "Seçilen işler bulunamadı veya zaten sevk edilmiş." 
      });
    }

    // Barkod oluştur: SHIP-20241115-00001
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const shipmentCount = await Shipment.count({ transaction: t });
    const shipment_barcode = `SHIP-${today}-${String(shipmentCount + 1).padStart(5, '0')}`;

    // Sevkiyat kaydı oluştur
    const newShipment = await Shipment.create({
      shipment_barcode,
      customer_id: customer_id as number,
      total_quantity: total_quantity as number,
      unit: ((unit as string) || 'kg') as 'kg' | 'adet' | 'lt' | 'm',
      job_ids: job_ids as number[],
      notes: notes as string | null,
      created_by_user_id: created_by_user_id!
    }, { transaction: t });

    // Job'ların durumunu güncelle
    await Promise.all(
      jobs.map(job => 
        job.update({ status: 'SEVK_EDILDI' }, { transaction: t })
      )
    );

    await t.commit();

    return res.status(201).json(newShipment);

  } catch (error: unknown) {
    const err = error as Error;
    if (t) {
      try {
        await t.rollback();
      } catch {
        // Transaction already completed
      }
    }
    return res.status(500).json({
      message: 'Sevkiyat oluşturulurken bir hata oluştu.',
      error: err.message
    });
  }
};

export const getAllShipments = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const shipments = await Shipment.findAll({
      include: [
        { 
          model: Customer,
          attributes: ['id', 'name']
        },
        { 
          model: User, 
          as: 'creator',
          attributes: ['id', 'username']
        }
      ],
      order: [
        ['shipment_date', 'DESC']
      ]
    });
    
    return res.status(200).json(shipments);

  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({ 
      message: 'Sevkiyatlar listelenirken bir hata oluştu.',
      error: err.message 
    });
  }
};
