import { createContext } from 'react';

export interface User {
  id: number;
  username: string;
  role: string;
}

export interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (data: { token: string; user: User }) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);
