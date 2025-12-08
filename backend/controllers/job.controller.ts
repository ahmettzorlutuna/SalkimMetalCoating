import { Response } from 'express';
import db from '../models';
import { updateOrderStatus } from './order.controller';
import { Op } from 'sequelize';

const Job = db.Job;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  query: Record<string, unknown>; // Added query
  userId?: number;
  userRole?: string;
}

export const createJob = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // ZORUNLU ALANLAR: order_id, coating_id, quantity_received
    const { order_id, coating_id, quantity_received, notes } = req.body;

    const created_by_user_id = req.userId;

    if (!order_id || !coating_id || !quantity_received) {
      return res.status(400).json({
        message: "Zorunlu alanlar: Sipariş, Kaplama, Miktar"
      });
    }

    // Kullanıcının department bilgisini al
    const user = await db.User.findByPk(created_by_user_id);
    if (!user || !user.department_id) {
      return res.status(400).json({
        message: "Kullanıcıya bölüm atanmamış. Lütfen yöneticinizle iletişime geçin."
      });
    }

    // Sipariş var mı kontrol et
    const order = await db.Order.findByPk(order_id as number);
    if (!order) {
      return res.status(404).json({
        message: "Seçilen sipariş bulunamadı."
      });
    }

    // Seçilen coating'in unit bilgisini al
    const coating = await db.Coating.findByPk(coating_id as number);
    if (!coating) {
      return res.status(404).json({
        message: "Seçilen kaplama türü bulunamadı."
      });
    }

    // Barkod oluştur: JOB-20241115-00001
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const jobCount = await Job.count();
    const job_barcode = `JOB-${today}-${String(jobCount + 1).padStart(5, '0')}`;

    const newJob = await Job.create({
      job_barcode: job_barcode,
      order_id: order_id as number,
      customer_id: order.customer_id, // Siparişten otomatik
      coating_id: coating_id as number,
      department_id: user.department_id, // Kullanıcının bölümü
      quantity_received: quantity_received as number,
      unit: coating.unit, // Coating'den otomatik
      notes: notes as string | null,
      created_by_user_id: created_by_user_id!
    });

    // Sipariş durumunu güncelle
    await updateOrderStatus(order_id as number);

    // İlişkili verileri yükle (frontend'de gösterim için)
    const jobWithRelations = await Job.findByPk(newJob.id, {
      include: [
        {
          model: db.Customer,
          attributes: ['id', 'name']
        },
        {
          model: db.Coating,
          attributes: ['id', 'name', 'unit']
        },
        {
          model: db.Department,
          attributes: ['id', 'name']
        },
        {
          model: db.Order,
          attributes: ['id', 'order_number']
        }
      ]
    });

    return res.status(201).json(jobWithRelations);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'İş (Job) oluşturulurken bir hata oluştu.',
      error: err.message
    });
  }
};

export const getAllJobs = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { startDate, endDate, status, customerId, coatingId, search } = req.query as any;

    const whereClause: any = {};

    // Date Filter
    if (startDate && endDate) {
      whereClause.received_date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.received_date = { [Op.gte]: new Date(startDate) };
    }

    // Status Filter
    if (status) {
      whereClause.status = status;
    }

    // Customer Filter
    if (customerId) {
      whereClause.customer_id = customerId;
    }

    // Coating Filter
    if (coatingId) {
      whereClause.coating_id = coatingId;
    }

    // Search (Barcode or Notes)
    if (search) {
      whereClause[Op.or] = [
        { job_barcode: { [Op.iLike]: `%${search}%` } },
        { notes: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const jobs = await Job.findAll({
      where: whereClause,
      include: [
        { model: db.Customer },
        { model: db.Coating },
        { model: db.Department },
        {
          model: db.Order,
          attributes: ['id', 'order_number'],
          // Search in Order Number too if needed, but keeping it simple for now
        },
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
    return res.status(200).json(jobs);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'İşler listelenirken bir hata oluştu',
      error: err.message
    });
  }
};

// UPDATE: İş güncelle
export const updateJob = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const { coating_id, quantity_received, notes } = req.body;

    const job = await Job.findByPk(id);
    if (!job) {
      return res.status(404).json({ message: 'İş bulunamadı' });
    }

    // Güncelleme
    if (coating_id) {
      const cid = Number(coating_id);
      const coating = await db.Coating.findByPk(cid);
      if (coating) {
        job.coating_id = cid;
        job.unit = coating.unit; // Birim de değişebilir
      }
    }
    if (quantity_received) job.quantity_received = Number(quantity_received);
    if (notes !== undefined) job.notes = String(notes);

    await job.save();

    // Güncel veriyi döndür
    const updatedJob = await Job.findByPk(id, {
      include: [
        { model: db.Coating, attributes: ['id', 'name', 'unit'] }
      ]
    });

    return res.status(200).json(updatedJob);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({ message: 'İş güncellenirken hata oluştu', error: err.message });
  }
};

// DELETE: İş sil
export const deleteJob = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;

    const job = await Job.findByPk(id);
    if (!job) {
      return res.status(404).json({ message: 'İş bulunamadı' });
    }

    const orderId = job.order_id;
    await job.destroy();

    // Sipariş durumunu güncelle (adet değiştiği için)
    if (orderId) {
      await updateOrderStatus(orderId);
    }

    return res.status(200).json({ message: 'İş silindi' });
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({ message: 'İş silinirken hata oluştu', error: err.message });
  }
};
