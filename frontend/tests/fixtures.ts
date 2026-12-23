import type { User } from '../src/types/user';

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    name: 'Sample user',
    createdAt: '2022-01-01',
    passwordChangedAt: '2024-01-01',
    lastAccessedAt: '2024-02-01',
    mfaEnabled: true,
    daysSincePasswordChange: 365,
    daysSinceLastAccess: 89,
    ...overrides,
  };
}
