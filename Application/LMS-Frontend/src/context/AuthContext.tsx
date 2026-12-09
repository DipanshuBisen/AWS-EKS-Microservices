import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { registerAuthLifecycleListeners } from '../api/axiosClient';
import { authService } from '../services/authService';
import type {
  AuthUser,
  LoginRequest,
  RegisterRequest,
  RoleName,
  TokenResponse,
} from '../types/auth';
import { isJwtExpired, parseUserFromActiveToken } from '../utils/jwt';
import { tokenStorage } from '../utils/tokenStorage';
import { AuthContext, type AuthContextValue } from './authContextValue';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [activeToken, setActiveToken] = useState<string | null>(() =>
    tokenStorage.getActiveToken(),
  );
  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = tokenStorage.getActiveToken();
    return token && !isJwtExpired(token) ? parseUserFromActiveToken(token) : null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const applyTokens = useCallback((tokens: TokenResponse): AuthUser => {
    const parsedUser = parseUserFromActiveToken(tokens.activeToken);
    if (!parsedUser) {
      throw new Error('Received an invalid JWT access token from server.');
    }
    tokenStorage.setTokens(tokens);
    setActiveToken(tokens.activeToken);
    setUser(parsedUser);
    return parsedUser;
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clearTokens();
    setActiveToken(null);
    setUser(null);
  }, []);

  const refreshSession = useCallback(async (): Promise<TokenResponse | null> => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken || isJwtExpired(refreshToken)) {
      logout();
      return null;
    }

    const tokens = await authService.getActiveToken(refreshToken);
    applyTokens(tokens);
    return tokens;
  }, [applyTokens, logout]);

  useEffect(() => {
    return registerAuthLifecycleListeners({
      onTokensRefreshed: (tokens) => {
        const parsedUser = parseUserFromActiveToken(tokens.activeToken);
        setActiveToken(tokens.activeToken);
        setUser(parsedUser);
      },
      onSessionExpired: () => {
        setActiveToken(null);
        setUser(null);
      },
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      try {
        const storedActive = tokenStorage.getActiveToken();
        const storedRefresh = tokenStorage.getRefreshToken();

        if (storedActive && !isJwtExpired(storedActive)) {
          const parsed = parseUserFromActiveToken(storedActive);
          if (mounted && parsed) {
            setActiveToken(storedActive);
            setUser(parsed);
          }
          return;
        }

        if (storedRefresh && !isJwtExpired(storedRefresh)) {
          const newTokens = await authService.getActiveToken(storedRefresh);
          if (mounted) {
            applyTokens(newTokens);
          }
          return;
        }

        if (storedActive || storedRefresh) {
          tokenStorage.clearTokens();
        }
        if (mounted) {
          setActiveToken(null);
          setUser(null);
        }
      } catch {
        tokenStorage.clearTokens();
        if (mounted) {
          setActiveToken(null);
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    void bootstrapSession();
    return () => {
      mounted = false;
    };
  }, [applyTokens]);

  const login = useCallback(
    async (credentials: LoginRequest): Promise<AuthUser> => {
      const tokens = await authService.login(credentials);
      return applyTokens(tokens);
    },
    [applyTokens],
  );

  const register = useCallback(async (payload: RegisterRequest): Promise<string> => {
    const message = await authService.register(payload);
    if (message.toLowerCase().includes('internal server error')) {
      throw new Error(message);
    }
    return message;
  }, []);

  const hasRole = useCallback(
    (...roles: RoleName[]): boolean => {
      if (!user) return false;
      return roles.some((role) => user.roles.includes(role));
    },
    [user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      activeToken,
      isAuthenticated: Boolean(user && activeToken),
      isLoading,
      login,
      register,
      refreshSession,
      logout,
      hasRole,
    }),
    [user, activeToken, isLoading, login, register, refreshSession, logout, hasRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
