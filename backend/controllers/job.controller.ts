import { Response } from 'express';
import db from '../models';

const Job = db.Job;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  userId?: number;
  userRole?: string;
}

export const createJob = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // GÜNCEL ALANLAR: coating_id, quantity_received, notes
    // department_id kullanıcının kendi department'ından gelecek
    const { customer_id, coating_id, quantity_received, notes } = req.body;

    const created_by_user_id = req.userId;

    if (!customer_id || !coating_id || !quantity_received) {
      return res.status(400).json({ 
        message: "Zorunlu alanlar: Müşteri, Kaplama, Miktar" 
      });
    }

    // Kullanıcının department bilgisini al
    const user = await db.User.findByPk(created_by_user_id);
    if (!user || !user.department_id) {
      return res.status(400).json({ 
        message: "Kullanıcıya bölüm atanmamış. Lütfen yöneticinizle iletişime geçin." 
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
      customer_id: customer_id as number,
      coating_id: coating_id as number,
      department_id: user.department_id, // Kullanıcının bölümü
      quantity_received: quantity_received as number,
      unit: coating.unit, // Coating'den otomatik
      location: `DEPT-${user.department_id}`, // Otomatik konum
      notes: notes as string | null,
      created_by_user_id: created_by_user_id!
    });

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
    const jobs = await Job.findAll({
      include: [
        { model: db.Customer },
        { model: db.Coating }, // YENİ: Coating (eski: ProductType + Color)
        { model: db.Department }, // YENİ: Department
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
