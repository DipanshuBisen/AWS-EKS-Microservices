import { createContext } from 'react';
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  RoleName,
  TokenResponse,
} from '../types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  activeToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<AuthUser>;
  register: (payload: RegisterRequest) => Promise<string>;
  refreshSession: () => Promise<TokenResponse | null>;
  logout: () => void;
  hasRole: (...roles: RoleName[]) => boolean;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
