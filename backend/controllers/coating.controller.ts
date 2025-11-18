import { Response } from 'express';
import db from '../models';

const Coating = db.Coating;
const Job = db.Job;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  userId?: number;
  userRole?: string;
}

// Kaplama oluştur (ör: "Bakır Kalay", "Mirollay Pirinç")
export const createCoating = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { name, unit, unit_price, description } = req.body;
    
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ 
        message: 'Kaplama adı zorunludur.' 
      });
    }

    if (!unit || !['kg', 'adet', 'lt', 'm'].includes(unit as string)) {
      return res.status(400).json({ 
        message: 'Geçerli bir birim seçiniz (kg, adet, lt, m).' 
      });
    }

    const newCoating = await Coating.create({ 
      name: name as string,
      unit: unit as 'kg' | 'adet' | 'lt' | 'm',
      unit_price: (unit_price as number) || 0,
      description: description as string | null,
      created_by_user_id: req.userId!
    });

    return res.status(201).json(newCoating);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({ 
      message: 'Kaplama oluşturulurken bir hata oluştu.',
      error: err.message
    });
  }
};

// Tüm kaplamaları listele
export const getAllCoatings = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const coatings = await Coating.findAll({
      include: [
        {
          model: db.User,
          as: 'creator',
          attributes: ['id', 'username']
        }
      ],
      order: [
        ['name', 'ASC']
      ]
    });
    return res.status(200).json(coatings);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kaplamalar listelenirken bir hata oluştu.',
      error: err.message
    });
  }
};

// Kaplama güncelle
export const updateCoating = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const { name, unit, unit_price, description } = req.body;

    const coating = await Coating.findByPk(id);
    if (!coating) {
      return res.status(404).json({ message: 'Kaplama bulunamadı.' });
    }

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Kaplama adı zorunludur.' });
    }

    if (unit && !['kg', 'adet', 'lt', 'm'].includes(unit as string)) {
      return res.status(400).json({ 
        message: 'Geçerli bir birim seçiniz (kg, adet, lt, m).' 
      });
    }

    coating.name = name as string;
    coating.unit = (unit as 'kg' | 'adet' | 'lt' | 'm') || coating.unit;
    coating.unit_price = unit_price !== undefined ? (unit_price as number) : coating.unit_price;
    coating.description = description as string | null;
    await coating.save();

    return res.status(200).json(coating);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kaplama güncellenirken bir hata oluştu.',
      error: err.message
    });
  }
};

// Kaplama sil
export const deleteCoating = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const coating = await Coating.findByPk(id);
    
    if (!coating) {
      return res.status(404).json({ message: 'Kaplama bulunamadı.' });
    }

    // İlişkili job'ları kontrol et
    const associatedJobs = await Job.count({ where: { coating_id: parseInt(id) } });
    if (associatedJobs > 0) {
      return res.status(400).json({ 
        message: `Bu kaplama silinemez. ${associatedJobs} adet iş kaydı bu kaplamayı kullanıyor.` 
      });
    }

    await coating.destroy();
    return res.status(204).send();
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kaplama silinirken bir hata oluştu.',
      error: err.message
    });
  }
};
