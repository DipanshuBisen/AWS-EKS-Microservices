import assert from 'node:assert/strict';
import type { InternalAxiosRequestConfig } from 'axios';
import { axiosClient } from '../src/api/axiosClient';
import { ENV } from '../src/config/env';
import { authService } from '../src/services/authService';
import { isJwtExpired, parseUserFromActiveToken } from '../src/utils/jwt';
import { tokenStorage } from '../src/utils/tokenStorage';

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${header}.${body}.signature`;
}

// Polyfill browser localStorage for Node execution
const memoryStore = new Map<string, string>();
Object.defineProperty(globalThis, 'window', {
  value: {
    localStorage: {
      getItem: (key: string) => memoryStore.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memoryStore.set(key, value);
      },
      removeItem: (key: string) => {
        memoryStore.delete(key);
      },
    },
  },
  configurable: true,
});

async function runAuthModuleTests() {
  const capturedRequests: Array<{
    method?: string;
    url?: string;
    baseURL?: string;
    data?: unknown;
    headers: Record<string, unknown>;
  }> = [];

  const originalAdapter = axiosClient.defaults.adapter;

  try {
    // 1. Verify environment-based Gateway URL
    assert.equal(ENV.API_BASE_URL, 'http://localhost:5050');
    assert.equal(axiosClient.defaults.baseURL, 'http://localhost:5050');

    const nowSec = Math.floor(Date.now() / 1000);
    const activeToken = createFakeJwt({
      sub: 'alice',
      tokenType: 'active',
      roles: [{ authority: 'user' }],
      iat: nowSec,
      exp: nowSec + 120,
    });
    const refreshToken = createFakeJwt({
      sub: 'alice',
      tokenType: 'refresh',
      iat: nowSec,
      exp: nowSec + 600,
    });

    // Mock adapter to inspect exact Axios requests sent to the API Gateway
    axiosClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const normalizedHeaders: Record<string, unknown> = {};
      if (config.headers) {
        for (const [k, v] of Object.entries(config.headers)) {
          normalizedHeaders[k.toLowerCase()] = v;
        }
      }

      capturedRequests.push({
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        data: config.data,
        headers: normalizedHeaders,
      });

      if (config.url === '/security/consumer/register') {
        return {
          data: 'Register Successfully',
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }

      if (config.url === '/security/consumer/login') {
        return {
          data: { activeToken, refreshToken },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }

      if (config.url === '/security/consumer/getActiveToken') {
        return {
          data: { activeToken, refreshToken },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }

      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    };

    // 2. Test register() skips Authorization even if a stale token exists
    tokenStorage.setTokens({ activeToken: 'stale-token', refreshToken });
    const regMsg = await authService.register({
      username: 'alice',
      password: 'Password123!',
      roles: ['user'],
    });
    assert.equal(regMsg, 'Register Successfully');
    assert.equal(capturedRequests[0].method, 'POST');
    assert.equal(capturedRequests[0].url, '/security/consumer/register');
    assert.equal(capturedRequests[0].baseURL, 'http://localhost:5050');
    assert.deepEqual(JSON.parse(capturedRequests[0].data as string), {
      username: 'alice',
      password: 'Password123!',
      roles: ['user'],
    });
    assert.equal(capturedRequests[0].headers.authorization, undefined);

    // 3. Test login() sends LoginDTO and returns TokenDTO without Authorization header
    const tokens = await authService.login({
      username: 'alice',
      password: 'Password123!',
    });
    assert.equal(tokens.activeToken, activeToken);
    assert.equal(tokens.refreshToken, refreshToken);
    assert.equal(capturedRequests[1].method, 'POST');
    assert.equal(capturedRequests[1].url, '/security/consumer/login');
    assert.deepEqual(JSON.parse(capturedRequests[1].data as string), {
      username: 'alice',
      password: 'Password123!',
    });
    assert.equal(capturedRequests[1].headers.authorization, undefined);

    // 4. Test JWT parsing & expiration helpers
    assert.equal(isJwtExpired(activeToken), false);
    const parsedUser = parseUserFromActiveToken(activeToken);
    assert.deepEqual(parsedUser, {
      username: 'alice',
      roles: ['user'],
      expiresAt: (nowSec + 120) * 1000,
    });

    // 5. Test getActiveToken() sends raw string as text/plain (matching @RequestBody String)
    await authService.getActiveToken(refreshToken);
    assert.equal(capturedRequests[2].method, 'POST');
    assert.equal(capturedRequests[2].url, '/security/consumer/getActiveToken');
    assert.equal(capturedRequests[2].data, refreshToken);
    assert.equal(capturedRequests[2].headers['content-type'], 'text/plain');
    assert.equal(capturedRequests[2].headers.authorization, undefined);

    // 6. Test JWT Request Interceptor attaches Bearer activeToken on protected routes
    tokenStorage.setTokens(tokens);
    await axiosClient.get('/query/queryLoan/getLoanByID', { params: { id: 1 } });
    assert.equal(capturedRequests[3].method, 'GET');
    assert.equal(capturedRequests[3].url, '/query/queryLoan/getLoanByID');
    assert.equal(capturedRequests[3].headers.authorization, `Bearer ${activeToken}`);

    console.log('ALL AUTH MODULE INTEGRATION CHECKS PASSED (6/6)');
  } finally {
    axiosClient.defaults.adapter = originalAdapter;
  }
}

runAuthModuleTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
