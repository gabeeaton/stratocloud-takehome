import { useEffect, useState } from 'react';
import { fetchUsers } from './api/users';
import { SecuritySummary } from './components/SecuritySummary';
import { UserTable } from './components/UserTable';
import type { User } from './types/user';
import { filterUsersByMfa, INACTIVITY_LIMIT, PASSWORD_AGE_LIMIT, type MfaFilter } from './domain/security';

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; users: User[] }
  | { status: 'error'; message: string };

export default function App() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [request, setRequest] = useState(0);
  const [mfaFilter, setMfaFilter] = useState<MfaFilter>('all');
  const visibleUsers = state.status === 'success' ? filterUsersByMfa(state.users, mfaFilter) : [];

  useEffect(() => {
    const controller = new AbortController();

    fetchUsers(controller.signal)
      .then((users) => {
        if (!controller.signal.aborted) setState({ status: 'success', users });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : 'An unexpected error occurred.',
          });
        }
      });

    return () => controller.abort();
  }, [request]);

  function refresh() {
    setState({ status: 'loading' });
    setRequest((previous) => previous + 1);
  }

  return (
    <main className="dashboard">
      <header className="page-header">
        <div>
          <h1>User identities</h1>
          <p>Monitor password age, account activity, and MFA enrollment.</p>
        </div>
        <button type="button" onClick={refresh} disabled={state.status === 'loading'}>
          {state.status === 'loading' ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {state.status === 'success' && <SecuritySummary users={state.users} />}

      <section className="panel" aria-labelledby="users-heading" aria-busy={state.status === 'loading'}>
        <header className="panel-header">
          <div>
            <h2 id="users-heading">Human users</h2>
            <p>Activity metrics are calculated in UTC.</p>
          </div>
          {state.status === 'success' && (
            <span className="record-count" role="status">{visibleUsers.length} of {state.users.length} users</span>
          )}
        </header>

        {state.status === 'success' && state.users.length > 0 && (
          <div className="table-toolbar">
            <label className="filter-control">
              MFA status
              <select value={mfaFilter} onChange={(event) => setMfaFilter(event.target.value as MfaFilter)}>
                <option value="all">All users</option>
                <option value="enabled">MFA enabled</option>
                <option value="disabled">MFA disabled</option>
              </select>
            </label>
            <p className="risk-legend">
              Warnings: passwords older than {PASSWORD_AGE_LIMIT} days; inactivity of {INACTIVITY_LIMIT} days or more.
            </p>
          </div>
        )}

        {state.status === 'loading' && (
          <div className="message" role="status">Loading users…</div>
        )}
        {state.status === 'error' && (
          <div className="message error" role="alert">
            <h3>Unable to load users</h3>
            <p>{state.message} Make sure the Go API is running and try again.</p>
            <button type="button" onClick={refresh}>Try again</button>
          </div>
        )}
        {state.status === 'success' && (
          state.users.length === 0
            ? <div className="message" role="status">No users found.</div>
            : visibleUsers.length === 0
              ? <div className="message" role="status">
                  <p>No users match this MFA filter.</p>
                  <button className="clear-filter" type="button" onClick={() => setMfaFilter('all')}>
                    Clear filter
                  </button>
                </div>
              : <UserTable users={visibleUsers} />
        )}
      </section>
    </main>
  );
}
