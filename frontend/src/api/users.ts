import type { User } from '../types/user';

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;

  const user = value as Record<string, unknown>;
  const isDayCount = (v: unknown) =>
    typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
  const isDate = (v: unknown) => {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const parsed = new Date(`${v}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === v;
  };

  return (
    typeof user.name === 'string' &&
    isDate(user.createdAt) &&
    isDate(user.passwordChangedAt) &&
    isDate(user.lastAccessedAt) &&
    typeof user.mfaEnabled === 'boolean' &&
    isDayCount(user.daysSincePasswordChange) &&
    isDayCount(user.daysSinceLastAccess)
  );
}

export async function fetchUsers(signal: AbortSignal): Promise<User[]> {
  const response = await fetch('/api/users', {
    signal,
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`The API returned HTTP ${response.status}.`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.every(isUser)) {
    throw new Error('The API returned an unexpected user response.');
  }

  return data;
}
