import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ENV } from '../config/env';
import type { BackendErrorResponse, TokenResponse } from '../types/auth';
import { isJwtExpired } from '../utils/jwt';
import { tokenStorage } from '../utils/tokenStorage';

const PUBLIC_AUTH_PATHS = [
  '/security/consumer/register',
  '/security/consumer/login',
  '/security/consumer/getActiveToken',
] as const;

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

type AuthLifecycleListeners = {
  onTokensRefreshed?: (tokens: TokenResponse) => void;
  onSessionExpired?: () => void;
};

let authListeners: AuthLifecycleListeners = {};
let inflightRefresh: Promise<TokenResponse> | null = null;

export function registerAuthLifecycleListeners(listeners: AuthLifecycleListeners): () => void {
  authListeners = listeners;
  return () => {
    authListeners = {};
  };
}

function isPublicAuthPath(url?: string): boolean {
  if (!url) return false;
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path));
}

export const axiosClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Separate raw client for token refresh so it never enters the 401 retry loop.
 * LMS-SecurityService CustomerController#getActiveToken expects `@RequestBody String refreshToken`.
 */
async function requestActiveTokenRefresh(refreshToken: string): Promise<TokenResponse> {
  const response = await axios.post<TokenResponse>(
    `${ENV.API_BASE_URL}/security/consumer/getActiveToken`,
    refreshToken,
    {
      timeout: 15000,
      headers: {
        'Content-Type': 'text/plain',
      },
    },
  );
  return response.data;
}

// JWT Request Interceptor: attach Bearer activeToken to protected API Gateway calls
axiosClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (isPublicAuthPath(config.url)) {
      if (config.headers) {
        delete config.headers.Authorization;
      }
      return config;
    }

    const activeToken = tokenStorage.getActiveToken();
    if (activeToken && config.headers) {
      config.headers.Authorization = `Bearer ${activeToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: refresh activeToken once on 401 when a valid refreshToken exists
axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<BackendErrorResponse>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isPublicAuthPath(originalRequest.url)
    ) {
      const refreshToken = tokenStorage.getRefreshToken();

      if (!refreshToken || isJwtExpired(refreshToken)) {
        tokenStorage.clearTokens();
        authListeners.onSessionExpired?.();
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        if (!inflightRefresh) {
          inflightRefresh = requestActiveTokenRefresh(refreshToken).finally(() => {
            inflightRefresh = null;
          });
        }

        const newTokens = await inflightRefresh;
        tokenStorage.setTokens(newTokens);
        authListeners.onTokensRefreshed?.(newTokens);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newTokens.activeToken}`;
        }
        return axiosClient(originalRequest);
      } catch (refreshError) {
        tokenStorage.clearTokens();
        authListeners.onSessionExpired?.();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export function extractApiErrorMessage(error: unknown, fallback = 'Request failed'): string {
  if (axios.isAxiosError<BackendErrorResponse | string>(error)) {
    const data = error.response?.data;
    if (typeof data === 'string' && data.trim().length > 0) {
      return data;
    }
    if (data && typeof data === 'object') {
      if (data.message) return data.message;
      if (data.details) return data.details;
    }
    if (error.response?.status === 401) {
      return 'Unauthorized: invalid credentials or expired session.';
    }
    if (error.response?.status === 403) {
      return 'Forbidden: you do not have permission for this action.';
    }
    if (!error.response) {
      return `Unable to reach API Gateway at ${ENV.API_BASE_URL}. Ensure the gateway is running on port 5050.`;
    }
    return error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
}
