import {
  createSalt,
  hashPassword,
  loadSessionEmail,
  loadUsers,
  saveSessionEmail,
  saveUsers,
  type StoredUser,
} from '../utilities/storage';
import { normalizeEmail } from '../utilities/validation';
import type { AuthResult, AuthUser, RegisterDetails } from './types';

export const DUPLICATE_EMAIL_ERROR =
  'This email is already registered. Try logging in instead.';
export const NO_ACCOUNT_ERROR = 'No account found for this email. Please register first.';
export const WRONG_PASSWORD_ERROR = 'Incorrect password. Please try again.';

export function toAuthUser(stored: StoredUser): AuthUser {
  return {
    childName: stored.childName,
    parentName: stored.parentName,
    email: stored.email,
  };
}

/** Restores the active session, clearing stale session emails automatically. */
export async function hydrateSession(): Promise<AuthUser | null> {
  const [users, sessionEmail] = await Promise.all([loadUsers(), loadSessionEmail()]);
  const normalizedSession = sessionEmail ? normalizeEmail(sessionEmail) : null;
  const match = normalizedSession
    ? users.find((account) => account.email === normalizedSession)
    : undefined;

  if (normalizedSession && !match) {
    await saveSessionEmail(null);
  }
  return match ? toAuthUser(match) : null;
}

export async function registerAccount(details: RegisterDetails): Promise<AuthResult> {
  const users = await loadUsers();
  const email = normalizeEmail(details.email);
  if (users.some((account) => account.email === email)) {
    return { ok: false, error: DUPLICATE_EMAIL_ERROR };
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(details.password, salt);
  const created: StoredUser = {
    childName: details.childName.trim(),
    parentName: details.parentName.trim(),
    email,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await saveUsers([...users, created]);
  return { ok: true, user: toAuthUser(created) };
}

export async function loginAccount(emailInput: string, password: string): Promise<AuthResult> {
  const users = await loadUsers();
  const email = normalizeEmail(emailInput);
  const match = users.find((account) => account.email === email);
  if (!match) {
    return { ok: false, error: NO_ACCOUNT_ERROR };
  }

  const passwordHash = await hashPassword(password, match.salt);
  if (passwordHash !== match.passwordHash) {
    return { ok: false, error: WRONG_PASSWORD_ERROR };
  }

  await saveSessionEmail(email);
  return { ok: true, user: toAuthUser(match) };
}

export async function logoutSession(): Promise<void> {
  await saveSessionEmail(null);
}
