import { Response } from 'express';
import bcrypt from 'bcryptjs';
import db from '../models';

const User = db.User;
const Department = db.Department;

interface AuthRequest {
  params: Record<string, string>;
  body: Record<string, unknown>;
  userId?: number;
  userRole?: string;
}

// Tüm kullanıcıları listele (sadece admin)
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // Admin kontrolü
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
    }

    const users = await User.findAll({
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name']
        }
      ],
      attributes: ['id', 'username', 'role', 'department_id', 'created_at'],
      order: [['id', 'ASC']]
    });

    return res.status(200).json(users);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kullanıcılar listelenirken bir hata oluştu.',
      error: err.message
    });
  }
};

// Yeni kullanıcı oluştur (sadece admin)
export const createUser = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // Admin kontrolü
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
    }

    const { username, password, role, department_id } = req.body;

    // Validasyon
    if (!username || typeof username !== 'string') {
      return res.status(400).json({ message: 'Kullanıcı adı zorunludur.' });
    }

    if (!password || typeof password !== 'string' || (password as string).length < 6) {
      return res.status(400).json({ message: 'Şifre en az 6 karakter olmalıdır.' });
    }

    if (!role || !['admin', 'user'].includes(role as string)) {
      return res.status(400).json({ message: 'Geçerli bir rol seçiniz (admin veya user).' });
    }

    // Kullanıcı adı kontrolü
    const existingUser = await User.findOne({ where: { username: username as string } });
    if (existingUser) {
      return res.status(400).json({ message: 'Bu kullanıcı adı zaten kullanılıyor.' });
    }

    // Şifreyi hash'le
    const hashedPassword = await bcrypt.hash(password as string, 10);

    const newUser = await User.create({
      username: username as string,
      password_hash: hashedPassword,
      role: role as 'admin' | 'user',
      department_id: department_id ? (department_id as number) : null
    });

    // Şifreyi response'dan çıkar
    const userResponse = await User.findByPk(newUser.id, {
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name']
        }
      ],
      attributes: ['id', 'username', 'role', 'department_id', 'created_at']
    });

    return res.status(201).json(userResponse);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kullanıcı oluşturulurken bir hata oluştu.',
      error: err.message
    });
  }
};

// Kullanıcı güncelle (sadece admin)
export const updateUser = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // Admin kontrolü
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
    }

    const { id } = req.params;
    const { username, password, role, department_id } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });
    }

    // Kullanıcı adı güncelleniyorsa, benzersizlik kontrolü
    if (username && username !== user.username) {
      const existingUser = await User.findOne({ where: { username: username as string } });
      if (existingUser) {
        return res.status(400).json({ message: 'Bu kullanıcı adı zaten kullanılıyor.' });
      }
      user.username = username as string;
    }

    // Şifre güncelleniyorsa
    if (password && typeof password === 'string' && password.length >= 6) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password_hash = hashedPassword;
    }

    // Rol güncelleniyorsa
    if (role && ['admin', 'user'].includes(role as string)) {
      user.role = role as 'admin' | 'user';
    }

    // Department güncelleniyorsa
    if (department_id !== undefined) {
      user.department_id = department_id ? (department_id as number) : null;
    }

    await user.save();

    // Güncel veriyi döndür (şifre olmadan)
    const updatedUser = await User.findByPk(user.id, {
      include: [
        {
          model: Department,
          as: 'department',
          attributes: ['id', 'name']
        }
      ],
      attributes: ['id', 'username', 'role', 'department_id', 'created_at']
    });

    return res.status(200).json(updatedUser);
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kullanıcı güncellenirken bir hata oluştu.',
      error: err.message
    });
  }
};

// Kullanıcı sil (sadece admin)
export const deleteUser = async (req: AuthRequest, res: Response): Promise<Response> => {
  try {
    // Admin kontrolü
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Bu işlem için admin yetkisi gereklidir.' });
    }

    const { id } = req.params;
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });
    }

    // Kendi hesabını silemez
    if (user.id === req.userId) {
      return res.status(400).json({ message: 'Kendi kullanıcı hesabınızı silemezsiniz.' });
    }

    // İlişkili kayıtları kontrol et
    const jobCount = await db.Job.count({ where: { created_by_user_id: user.id } });
    if (jobCount > 0) {
      return res.status(400).json({
        message: `Bu kullanıcı silinemez. ${jobCount} adet iş kaydı bu kullanıcı tarafından oluşturulmuş.`
      });
    }

    await user.destroy();
    return res.status(204).send();
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: 'Kullanıcı silinirken bir hata oluştu.',
      error: err.message
    });
  }
};
