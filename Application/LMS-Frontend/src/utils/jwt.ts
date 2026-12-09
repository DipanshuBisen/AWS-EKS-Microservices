import type { AuthUser, JwtClaims, RoleName } from '../types/auth';

const VALID_ROLES: ReadonlySet<string> = new Set(['user', 'manager', 'admin']);

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeJwtClaims(token: string): JwtClaims | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const json = decodeBase64Url(parts[1]);
    return JSON.parse(json) as JwtClaims;
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string, skewSeconds = 5): boolean {
  const claims = decodeJwtClaims(token);
  if (!claims || typeof claims.exp !== 'number') return true;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return claims.exp <= nowSeconds + skewSeconds;
}

export function parseUserFromActiveToken(token: string): AuthUser | null {
  const claims = decodeJwtClaims(token);
  if (!claims?.sub) return null;

  const roles = (claims.roles ?? [])
    .map((r) => r.authority)
    .filter((role): role is RoleName => VALID_ROLES.has(role));

  return {
    username: claims.sub,
    roles,
    expiresAt: typeof claims.exp === 'number' ? claims.exp * 1000 : null,
  };
}
