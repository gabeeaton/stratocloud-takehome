import type { User } from '../types/user';

export function SecuritySummary({ users }: { users: User[] }) {
  const enabled = users.filter((user) => user.mfaEnabled).length;
  const stats = [
    { label: 'Total users', value: users.length },
    { label: 'MFA enabled', value: enabled },
    { label: 'MFA disabled', value: users.length - enabled },
  ];

  return (
    <dl className="summary-grid" aria-label="User security summary">
      {stats.map((stat) => (
        <div className="summary-card" key={stat.label}>
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
