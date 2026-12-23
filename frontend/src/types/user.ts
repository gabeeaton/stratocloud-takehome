export interface User {
  name: string;
  createdAt: string;
  passwordChangedAt: string;
  lastAccessedAt: string;
  mfaEnabled: boolean;
  daysSincePasswordChange: number;
  daysSinceLastAccess: number;
}
