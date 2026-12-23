import { useEffect, useState } from 'react';
import { fetchUsers } from './api/users';
import { SecuritySummary } from './components/SecuritySummary';
import { UserTable } from './components/UserTable';
import type { User } from './types/user';

type LoadState =
  | { status: 'loading' }
  | { status: 'success'; users: User[] }
  | { status: 'error'; message: string };

export default function App() {
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [request, setRequest] = useState(0);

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
            <span className="record-count">{state.users.length} records</span>
          )}
        </header>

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
            : <UserTable users={state.users} />
        )}
      </section>
    </main>
  );
}
