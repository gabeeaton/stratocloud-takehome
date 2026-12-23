import type { User } from '../types/user';

export type MfaFilter = 'all' | 'enabled' | 'disabled';

export function filterUsersByMfa(users: User[], filter: MfaFilter): User[] {
  if (filter === 'all') return users;
  return users.filter((user) => user.mfaEnabled === (filter === 'enabled'));
}

// A year is treated as 365 days to match the API's elapsed-day metrics.
export const PASSWORD_AGE_LIMIT = 365;
export const INACTIVITY_LIMIT = 90;

export function hasOutdatedPassword(user: User): boolean {
  return user.daysSincePasswordChange > PASSWORD_AGE_LIMIT;
}

export function isInactive(user: User): boolean {
  return user.daysSinceLastAccess >= INACTIVITY_LIMIT;
}
