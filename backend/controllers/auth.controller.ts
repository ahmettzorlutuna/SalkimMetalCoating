import { Request, Response } from 'express';
import db from '../models';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const User = db.User;

// interface AuthRequest extends Request {
//   userId?: number;
//   userRole?: string;
// }

export const register = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { username, password, role } = req.body;
    
    if (!username || !password) {
      return res.status(400).json({ message: "Kullanici adi ve parola zorunludur !" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      username: username,
      password_hash: passwordHash,
      role: role || 'user'
    });

    return res.status(201).json({
      id: newUser.id,
      username: newUser.username,
      role: newUser.role,
    });
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: "Kullanici kaydedilirken bir hata olustu.",
      error: err.message
    });
  }
};

export const login = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ where: { username: username } });

    if (!user) {
      return res.status(404).json({ message: "Kullanici bulunamadi." });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Girdiğiniz şifre geçersiz." });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET_KEY as string,
      {
        expiresIn: '24h'
      }
    );

    return res.status(200).json({
      message: "Giris basarili",
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      token: token
    });
  } catch (error: unknown) {
    const err = error as Error;
    return res.status(500).json({
      message: "Giris yapilirken bir hata olustu",
      error: err.message
    });
  }
};
