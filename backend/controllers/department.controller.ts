import { Response } from 'express';
import db from '../models';

const Department = db.Department;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  userId?: number;
  userRole?: string;
}

// Tüm bölümleri listele (dropdown için)
export const getAllDepartments = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const departments = await Department.findAll({
      order: [['name', 'ASC']]
    });
    return res.status(200).json(departments);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Bölümler listelenirken bir hata oluştu.',
      error: err.message
    });
  }
};

// Yeni bölüm oluştur (sadece admin)
export const createDepartment = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { name, description } = req.body;
    
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ 
        message: 'Bölüm adı zorunludur.' 
      });
    }

    const newDepartment = await Department.create({ 
      name: name as string,
      description: description as string | null
    });

    return res.status(201).json(newDepartment);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({ 
      message: 'Bölüm oluşturulurken bir hata oluştu.',
      error: err.message
    });
  }
};

// Bölüm güncelle (sadece admin)
export const updateDepartment = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const department = await Department.findByPk(id);
    if (!department) {
      return res.status(404).json({ message: 'Bölüm bulunamadı.' });
    }

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ message: 'Bölüm adı zorunludur.' });
    }

    department.name = name as string;
    department.description = description as string | null;
    await department.save();

    return res.status(200).json(department);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Bölüm güncellenirken bir hata oluştu.',
      error: err.message
    });
  }
};

// Bölüm sil (sadece admin)
export const deleteDepartment = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    const { id } = req.params;
    const department = await Department.findByPk(id);
    
    if (!department) {
      return res.status(404).json({ message: 'Bölüm bulunamadı.' });
    }

    // İlişkili user veya job varsa silinmemeli
    const associatedUsers = await db.User.count({ where: { department_id: parseInt(id) } });
    const associatedJobs = await db.Job.count({ where: { department_id: parseInt(id) } });
    
    if (associatedUsers > 0 || associatedJobs > 0) {
      return res.status(400).json({ 
        message: `Bu bölüm silinemez. ${associatedUsers} kullanıcı ve ${associatedJobs} iş kaydı bu bölümü kullanıyor.` 
      });
    }

    await department.destroy();
    return res.status(204).send();
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Bölüm silinirken bir hata oluştu.',
      error: err.message
    });
  }
};
