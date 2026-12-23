import { describe, expect, it } from 'vitest';
import { filterUsersByMfa, hasOutdatedPassword, isInactive } from '../src/domain/security';
import { makeUser } from './fixtures';

describe('MFA filtering', () => {
  const enabled = makeUser({ name: 'Enabled account' });
  const disabled = makeUser({ name: 'Disabled account', mfaEnabled: false });
  const users = [enabled, disabled];

  it('includes all users by default', () => {
    expect(filterUsersByMfa(users, 'all')).toEqual(users);
  });

  it('selects only enabled or disabled accounts without mutating the source', () => {
    expect(filterUsersByMfa(users, 'enabled')).toEqual([enabled]);
    expect(filterUsersByMfa(users, 'disabled')).toEqual([disabled]);
    expect(users).toEqual([enabled, disabled]);
  });

  it('handles an empty list or no matches', () => {
    expect(filterUsersByMfa([], 'all')).toEqual([]);
    expect(filterUsersByMfa([enabled], 'disabled')).toEqual([]);
  });
});

describe('security thresholds', () => {
  it.each([[364, false], [365, false], [366, true]] as const)(
    'password age %i days has outdated status %s',
    (days, expected) => {
      expect(hasOutdatedPassword(makeUser({ daysSincePasswordChange: days }))).toBe(expected);
    },
  );

  it.each([[89, false], [90, true], [91, true]] as const)(
    'last access %i days ago has inactive status %s',
    (days, expected) => {
      expect(isInactive(makeUser({ daysSinceLastAccess: days }))).toBe(expected);
    },
  );
});
