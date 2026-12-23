import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchUsers } from '../src/api/users';
import { makeUser } from './fixtures';

const signal = new AbortController().signal;

function stubResponse(data: unknown, status = 200) {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(data), { status }));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

afterEach(() => vi.unstubAllGlobals());

describe('fetchUsers', () => {
  it('requests the API and returns validated user records', async () => {
    const users = [makeUser()];
    const fetch = stubResponse(users);
    await expect(fetchUsers(signal)).resolves.toEqual(users);
    expect(fetch).toHaveBeenCalledWith('/api/users', {
      signal,
      headers: { Accept: 'application/json' },
    });
  });

  it('accepts an empty array', async () => {
    stubResponse([]);
    await expect(fetchUsers(signal)).resolves.toEqual([]);
  });

  it('rejects unsuccessful HTTP responses', async () => {
    stubResponse({}, 503);
    await expect(fetchUsers(signal)).rejects.toThrow('HTTP 503');
  });

  it('propagates network failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network error')));
    await expect(fetchUsers(signal)).rejects.toThrow('Network error');
  });

  it('rejects malformed JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{')));
    await expect(fetchUsers(signal)).rejects.toThrow();
  });

  it.each([
    { label: 'non-array response', data: { users: [] } },
    { label: 'null record', data: [null] },
    { label: 'missing fields', data: [{ name: 'Incomplete' }] },
    { label: 'invalid MFA type', data: [{ ...makeUser(), mfaEnabled: 'true' }] },
    { label: 'negative day count', data: [makeUser({ daysSinceLastAccess: -1 })] },
    { label: 'fractional day count', data: [makeUser({ daysSincePasswordChange: 1.5 })] },
    { label: 'invalid calendar date', data: [makeUser({ createdAt: '2024-02-30' })] },
  ])('rejects $label', async ({ data }) => {
    stubResponse(data);
    await expect(fetchUsers(signal)).rejects.toThrow('unexpected user response');
  });
});
