export type RoleName = 'user' | 'manager' | 'admin';

/** Mirrors LMS-SecurityService CustomerDTO */
export interface RegisterRequest {
  username: string;
  password: string;
  roles: RoleName[];
}

/** Mirrors LMS-SecurityService LoginDTO */
export interface LoginRequest {
  username: string;
  password: string;
}

/** Mirrors LMS-SecurityService TokenDTO */
export interface TokenResponse {
  activeToken: string;
  refreshToken: string;
}

/** Mirrors LMS-SecurityService ErrorResponses */
export interface BackendErrorResponse {
  message?: string;
  details?: string;
  localDateTime?: string;
  httpStatus?: string;
}

export interface JwtRoleClaim {
  authority: string;
}

export interface JwtClaims {
  sub?: string;
  tokenType?: 'active' | 'refresh' | string;
  roles?: JwtRoleClaim[];
  iat?: number;
  exp?: number;
}

export interface AuthUser {
  username: string;
  roles: RoleName[];
  expiresAt: number | null;
}
