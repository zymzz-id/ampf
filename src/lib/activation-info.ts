const AVATAR_KEYS = ['photoUrl', 'photo_url', 'avatar', 'avatarUrl', 'picture', 'profilePhoto'];
const NAME_KEYS = ['displayName', 'display_name', 'name', 'fullName', 'username'];
const EMAIL_KEYS = ['email', 'accountEmail'];
const EXPIRY_KEYS = [
  'premiumEndDate', 'premiumExpire', 'premiumExpiry', 'premiumUntil', 'premiumValidUntil',
  'expiry', 'expiries', 'expiresAt', 'expireAt', 'expireDate', 'expirationDate',
  'validUntil', 'validUntilDate', 'endDate', 'end_date', 'validTo', 'premium_valid_until',
];
const PLAN_KEYS = ['plan', 'planName', 'membership', 'subscription', 'tier'];

type Dict = Record<string, unknown>;

function isObj(v: unknown): v is Dict {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Depth-first search for the first string value matching any of the keys (case-insensitive). */
export function deepFindString(value: unknown, keys: string[], depth = 0): string | undefined {
  if (depth > 8) return undefined;
  if (Array.isArray(value)) {
    for (const item of value) {
      const hit = deepFindString(item, keys, depth + 1);
      if (hit) return hit;
    }
    return undefined;
  }
  if (!isObj(value)) return undefined;
  const lower = Object.fromEntries(Object.entries(value).map(([k, v]) => [k.toLowerCase(), v]));
  for (const key of keys) {
    const hit = lower[key.toLowerCase()];
    if (typeof hit === 'string' && hit.trim()) return hit;
    if (typeof hit === 'number') return String(hit);
  }
  for (const child of Object.values(value)) {
    const hit = deepFindString(child, keys, depth + 1);
    if (hit) return hit;
  }
  return undefined;
}

export interface ActivationInfo {
  email?: string;
  displayName?: string;
  photoUrl?: string;
  expiryDate?: string;
  plan?: string;
}

/** Extract account/premium info from a raw upstream response payload. */
export function extractActivationInfo(payload: Record<string, unknown> | null): ActivationInfo {
  if (!payload) return {};
  return {
    email: deepFindString(payload, EMAIL_KEYS),
    displayName: deepFindString(payload, NAME_KEYS),
    photoUrl: deepFindString(payload, AVATAR_KEYS),
    expiryDate: deepFindString(payload, EXPIRY_KEYS),
    plan: deepFindString(payload, PLAN_KEYS),
  };
}

/** Decode Firebase idToken (JWT) claims — real profile: name, picture, email. */
export function extractIdTokenProfile(idToken: string | undefined): ActivationInfo {
  if (!idToken) return {};
  try {
    const part = idToken.split('.')[1];
    if (!part) return {};
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('utf8');
    const claims = JSON.parse(json) as Record<string, unknown>;
    const name = typeof claims.name === 'string' ? claims.name : typeof claims.friendly_name === 'string' ? claims.friendly_name : undefined;
    const picture = typeof claims.picture === 'string' ? claims.picture : undefined;
    const mail = typeof claims.email === 'string' ? claims.email : undefined;
    return {
      ...(name ? { displayName: name } : {}),
      ...(picture ? { photoUrl: picture } : {}),
      ...(mail ? { email: mail } : {}),
    };
  } catch {
    return {};
  }
}

/** Best-effort date rendering for expiry values (ISO string, unix seconds, or ms). */
export function formatExpiry(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  // pure number: unix seconds or ms
  if (/^\d{10}$/.test(trimmed)) {
    const d = new Date(Number(trimmed) * 1000);
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  if (/^\d{13}$/.test(trimmed)) {
    const d = new Date(Number(trimmed));
    if (!Number.isNaN(d.getTime())) return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  const d = new Date(trimmed);
  if (!Number.isNaN(d.getTime())) return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  // unparseable but human-readable already — show raw
  if (trimmed.length <= 40) return trimmed;
  return null;
}
