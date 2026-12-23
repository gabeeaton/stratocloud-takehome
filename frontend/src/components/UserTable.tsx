import type { User } from '../types/user';
import { hasOutdatedPassword, isInactive } from '../domain/security';

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});
const numberFormatter = new Intl.NumberFormat('en-US');

function formatDate(date: string) {
  // API values represent UTC calendar dates, not local timestamps.
  return dateFormatter.format(new Date(`${date}T00:00:00Z`));
}

export function UserTable({ users }: { users: User[] }) {
  return (
    <div className="table-scroll" role="region" aria-label="Identity details" tabIndex={0}>
      <table>
        <caption className="visually-hidden">Human identity security details</caption>
        <thead>
          <tr>
            <th scope="col">Human user</th>
            <th scope="col">Created</th>
            <th scope="col">Password changed</th>
            <th scope="col" className="numeric">Days since change</th>
            <th scope="col">Last access</th>
            <th scope="col" className="numeric">Days since access</th>
            <th scope="col">MFA</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={`${user.name}-${user.createdAt}`}>
              <th scope="row">{user.name}</th>
              <td><time dateTime={user.createdAt}>{formatDate(user.createdAt)}</time></td>
              <td><time dateTime={user.passwordChangedAt}>{formatDate(user.passwordChangedAt)}</time></td>
              <td className="numeric">
                {numberFormatter.format(user.daysSincePasswordChange)}
                {hasOutdatedPassword(user) && <span className="risk-label password-risk">Outdated</span>}
              </td>
              <td><time dateTime={user.lastAccessedAt}>{formatDate(user.lastAccessedAt)}</time></td>
              <td className="numeric">
                {numberFormatter.format(user.daysSinceLastAccess)}
                {isInactive(user) && <span className="risk-label inactivity-risk">Inactive</span>}
              </td>
              <td>
                <span className={user.mfaEnabled ? 'mfa-status mfa-enabled' : 'mfa-status mfa-disabled'}>
                  {user.mfaEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
