// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { fetchUsers } from '../src/api/users';
import { makeUser } from './fixtures';

vi.mock('../src/api/users', () => ({ fetchUsers: vi.fn() }));
const mockFetchUsers = vi.mocked(fetchUsers);

beforeEach(() => mockFetchUsers.mockReset());
afterEach(cleanup);

describe('identity dashboard', () => {
  const alice = makeUser({ name: 'Alice' });
  const bob = makeUser({
    name: 'Bob', mfaEnabled: false,
    daysSincePasswordChange: 366, daysSinceLastAccess: 90,
  });

  it('shows loading, then renders user records and warning labels', async () => {
    mockFetchUsers.mockResolvedValue([alice, bob]);
    render(<App />);
    expect(screen.getByText('Loading users…')).toBeTruthy();
    const table = await screen.findByRole('table');
    expect(within(table).getAllByRole('columnheader')).toHaveLength(7);
    expect(within(table).getAllByRole('row')).toHaveLength(3);
    const aliceRow = within(table).getByRole('row', { name: /Alice/ });
    const bobRow = within(table).getByRole('row', { name: /Bob/ });
    expect(within(aliceRow).queryByText('Outdated')).toBeNull();
    expect(within(aliceRow).queryByText('Inactive')).toBeNull();
    expect(within(bobRow).getByText('Outdated')).toBeTruthy();
    expect(within(bobRow).getByText('Inactive')).toBeTruthy();
    expect(within(bobRow).getByText('366')).toBeTruthy();
    expect(within(bobRow).getByText('90')).toBeTruthy();
  });

  it('filters by MFA without making another API request', async () => {
    const user = userEvent.setup();
    mockFetchUsers.mockResolvedValue([alice, bob]);
    render(<App />);
    await screen.findByRole('table');
    const filter = screen.getByRole('combobox', { name: 'MFA status' });

    await user.selectOptions(filter, 'disabled');
    expect(screen.queryByRole('rowheader', { name: 'Alice' })).toBeNull();
    expect(screen.getByRole('rowheader', { name: 'Bob' })).toBeTruthy();
    expect(screen.getByText('1 of 2 users')).toBeTruthy();

    await user.selectOptions(filter, 'enabled');
    expect(screen.getByRole('rowheader', { name: 'Alice' })).toBeTruthy();
    expect(screen.queryByRole('rowheader', { name: 'Bob' })).toBeNull();

    await user.selectOptions(filter, 'all');
    expect(screen.getByText('2 of 2 users')).toBeTruthy();
    expect(mockFetchUsers).toHaveBeenCalledTimes(1);
  });

  it('offers to clear a filter with no matching users', async () => {
    const user = userEvent.setup();
    mockFetchUsers.mockResolvedValue([alice]);
    render(<App />);
    await screen.findByRole('table');
    await user.selectOptions(screen.getByRole('combobox'), 'disabled');
    expect(screen.getByText('No users match this MFA filter.')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Clear filter' }));
    expect(screen.getByRole('rowheader', { name: 'Alice' })).toBeTruthy();
  });

  it('shows an empty state for an empty API response', async () => {
    mockFetchUsers.mockResolvedValue([]);
    render(<App />);
    expect(await screen.findByText('No users found.')).toBeTruthy();
    expect(screen.queryByRole('table')).toBeNull();
  });

  it('shows an error and can retry successfully', async () => {
    const user = userEvent.setup();
    mockFetchUsers.mockRejectedValueOnce(new Error('Service unavailable')).mockResolvedValueOnce([alice]);
    render(<App />);
    expect(await screen.findByRole('alert')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('rowheader', { name: 'Alice' })).toBeTruthy();
    expect(mockFetchUsers).toHaveBeenCalledTimes(2);
  });

  it('refreshes the data while preserving the selected filter', async () => {
    const user = userEvent.setup();
    mockFetchUsers.mockResolvedValueOnce([alice, bob]).mockResolvedValueOnce([alice, { ...bob, name: 'Robert' }]);
    render(<App />);
    await screen.findByRole('table');
    await user.selectOptions(screen.getByRole('combobox'), 'disabled');
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(await screen.findByRole('rowheader', { name: 'Robert' })).toBeTruthy();
    expect(screen.queryByRole('rowheader', { name: 'Alice' })).toBeNull();
    expect((screen.getByRole('combobox') as HTMLSelectElement).value).toBe('disabled');
    expect(mockFetchUsers).toHaveBeenCalledTimes(2);
  });
});
