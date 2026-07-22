import axios from 'axios';

export const USER_ROLES = [
  { value: 'MINISTRY_EMPLOYEE', label: 'עובד/ת משרד' },
  { value: 'COMMITTEE_MEMBER', label: 'חבר/ת ועדה' },
  { value: 'ACCOUNTANT', label: 'חשב/ת משרד' },
  { value: 'ADMIN', label: 'מנהל/ת מערכת' },
] as const;

export type UserRoleValue = (typeof USER_ROLES)[number]['value'];

const ROLE_STORAGE_KEY = 'support-system.demo-role';

let currentRole: UserRoleValue =
  (localStorage.getItem(ROLE_STORAGE_KEY) as UserRoleValue | null) ?? 'MINISTRY_EMPLOYEE';

/**
 * There is no real login in this POC — the acting role is sent as a header
 * and the server resolves it to a seeded demo user (see CurrentUserMiddleware).
 * This lets the UI demonstrate role-awareness without building auth.
 */
export function getCurrentRole(): UserRoleValue {
  return currentRole;
}

export function setCurrentRole(role: UserRoleValue): void {
  currentRole = role;
  localStorage.setItem(ROLE_STORAGE_KEY, role);
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
});

apiClient.interceptors.request.use((config) => {
  config.headers['x-user-role'] = currentRole;
  return config;
});
