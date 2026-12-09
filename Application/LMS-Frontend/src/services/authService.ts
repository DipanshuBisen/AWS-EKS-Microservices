import { axiosClient } from '../api/axiosClient';
import type { LoginRequest, RegisterRequest, TokenResponse } from '../types/auth';

const SECURITY_BASE = '/security/consumer';

export const authService = {
  /**
   * POST /security/consumer/register -> LMS-SecurityService /consumer/register
   * Body (CustomerDTO): { username, password, roles }
   */
  async register(payload: RegisterRequest): Promise<string> {
    const response = await axiosClient.post<string>(`${SECURITY_BASE}/register`, payload);
    return response.data;
  },

  /**
   * POST /security/consumer/login -> LMS-SecurityService /consumer/login
   * Body (LoginDTO): { username, password }
   * Returns (TokenDTO): { activeToken, refreshToken }
   */
  async login(payload: LoginRequest): Promise<TokenResponse> {
    const response = await axiosClient.post<TokenResponse>(`${SECURITY_BASE}/login`, payload);
    return response.data;
  },

  /**
   * POST /security/consumer/getActiveToken -> LMS-SecurityService /consumer/getActiveToken
   * Body (@RequestBody String refreshToken): raw JWT string as text/plain
   */
  async getActiveToken(refreshToken: string): Promise<TokenResponse> {
    const response = await axiosClient.post<TokenResponse>(
      `${SECURITY_BASE}/getActiveToken`,
      refreshToken,
      {
        headers: {
          'Content-Type': 'text/plain',
        },
      },
    );
    return response.data;
  },
};
