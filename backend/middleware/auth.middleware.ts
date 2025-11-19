import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AuthRequest extends Request {
  userId?: number;
  userRole?: string;
  user?: {
    id: number;
    role: string;
  };
}

interface JwtPayload {
  id: number;
  role: string;
}

export const checkToken = (req: AuthRequest, res: Response, next: NextFunction): Response | void => {
  let token = req.headers['authorization'];

  if (!token) {
    return res.status(403).json({ message: "You need to login. Cannot find token." });
  }
  
  if (token.startsWith('Bearer ')) {
    token = token.slice(7, token.length);
  }

  jwt.verify(token, process.env.JWT_SECRET_KEY as string, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Invalid or expired Token." });
    }

    const payload = decoded as JwtPayload;
    req.userId = payload.id;
    req.userRole = payload.role;
    // Controller'lar için user objesi ekle
    req.user = {
      id: payload.id,
      role: payload.role
    };
    next();
  });
};

export const isAdmin = (req: AuthRequest, res: Response, next: NextFunction): Response | void => {
  if (req.userRole === 'admin') {
    next();
    return;
  }
  return res.status(403).json({ message: "Administrator privileges are required to perform this operation." });
};
