import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const USERS_KEY = '@kidfin/users';
const SESSION_KEY = '@kidfin/session';

export type StoredUser = {
  childName: string;
  parentName: string;
  email: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
};

function isStoredUser(value: unknown): value is StoredUser {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<StoredUser>;
  return (
    typeof candidate.childName === 'string' &&
    typeof candidate.parentName === 'string' &&
    typeof candidate.email === 'string' &&
    typeof candidate.salt === 'string' &&
    typeof candidate.passwordHash === 'string' &&
    typeof candidate.createdAt === 'string'
  );
}

export async function loadUsers(): Promise<StoredUser[]> {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isStoredUser) : [];
  } catch {
    return [];
  }
}

export async function saveUsers(users: StoredUser[]): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function loadSessionEmail(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export async function saveSessionEmail(email: string | null): Promise<void> {
  if (email === null) {
    await AsyncStorage.removeItem(SESSION_KEY);
  } else {
    await AsyncStorage.setItem(SESSION_KEY, email);
  }
}

export function createSalt(): string {
  return Crypto.randomUUID();
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}
