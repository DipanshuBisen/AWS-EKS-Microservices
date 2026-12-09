import type { TokenResponse } from '../types/auth';

const ACTIVE_TOKEN_KEY = 'lms_active_token';
const REFRESH_TOKEN_KEY = 'lms_refresh_token';

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export const tokenStorage = {
  getActiveToken(): string | null {
    return getStorage()?.getItem(ACTIVE_TOKEN_KEY) ?? null;
  },

  getRefreshToken(): string | null {
    return getStorage()?.getItem(REFRESH_TOKEN_KEY) ?? null;
  },

  setTokens(tokens: TokenResponse): void {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(ACTIVE_TOKEN_KEY, tokens.activeToken);
    storage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  },

  clearTokens(): void {
    const storage = getStorage();
    if (!storage) return;
    storage.removeItem(ACTIVE_TOKEN_KEY);
    storage.removeItem(REFRESH_TOKEN_KEY);
  },
};
