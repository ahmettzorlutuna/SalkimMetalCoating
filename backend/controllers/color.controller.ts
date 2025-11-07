import { Response } from 'express';
import db from '../models';

const Color = db.Color;
const Job = db.Job;

interface AuthRequest {
  params: any;
  body: any;
  userId?: number;
  userRole?: string;
}

export const createColor = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { name, code } = req.body;
    if (!name || !code) {
      return res.status(400).json({ 
        message: 'Renk seçeneği zorunludur.' 
      });
    }
    const newColor = await Color.create({
      name: name,
      code: code,
      created_by_user_id: req.userId!
    });
    return res.status(201).json(newColor);
  } catch (error: any) {
    return res.status(500).json({ 
      message: 'Renk seçeneği oluşturulurken bir hata oluştu.',
      error: error.message
    });
  }
};

export const getAllColors = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const colors = await Color.findAll({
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
    return res.status(200).json(colors);
  } catch (error: any) {
    return res.status(500).json({
      message: 'Renk seçenekleri listelenirken bir hata oluştu.',
      error: error.message
    });
  }
};

export const updateColor = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const { name, color_code } = req.body;

    const color = await Color.findByPk(id);
    if (!color) {
      return res.status(404).json({ message: 'Renk bulunamadı.' });
    }

    if (!name || !color_code) {
      return res.status(400).json({ message: 'Renk adı (name) ve Renk Kodu (color_code) zorunludur.' });
    }

    color.name = name;
    color.code = color_code;
    await color.save();

    return res.status(200).json(color);
  
  } catch (error: any) {
    return res.status(500).json({ message: 'Renk güncellenirken hata.', error: error.message });
  }
};

export const deleteColor = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const color = await Color.findByPk(id);
    if (!color) {
      return res.status(404).json({ message: 'Renk bulunamadı.' });
    }

    const associatedJobs = await Job.count({ where: { color_id: id } });
    if (associatedJobs > 0) {
      return res.status(400).json({ 
        message: `Bu renk silinemez. Bu renge ait ${associatedJobs} adet iş kaydı bulunmaktadır.` 
      });
    }

    await color.destroy();
    return res.status(204).send();
  
  } catch (error: any) {
    return res.status(500).json({ message: 'Renk silinirken hata.', error: error.message });
  }
};
