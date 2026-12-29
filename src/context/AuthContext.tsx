import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  createSalt,
  hashPassword,
  loadSessionEmail,
  loadUsers,
  normalizeEmail,
  saveSessionEmail,
  saveUsers,
  type StoredUser,
} from '../utilities';

export type AuthUser = {
  childName: string;
  parentName: string;
  email: string;
};

export type RegisterDetails = {
  childName: string;
  parentName: string;
  email: string;
  password: string;
};

export type AuthResult = { ok: true; user: AuthUser } | { ok: false; error: string };

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  register: (details: RegisterDetails) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_ERROR = 'Could not save your details on this device. Please try again.';

function toAuthUser(stored: StoredUser): AuthUser {
  return {
    childName: stored.childName,
    parentName: stored.parentName,
    email: stored.email,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const [users, sessionEmail] = await Promise.all([
          loadUsers(),
          loadSessionEmail(),
        ]);
        if (!active) return;

        const normalizedSession = sessionEmail ? normalizeEmail(sessionEmail) : null;
        const match = normalizedSession
          ? users.find((account) => account.email === normalizedSession)
          : undefined;

        setUser(match ? toAuthUser(match) : null);
        if (normalizedSession && !match) {
          await saveSessionEmail(null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const register = useCallback(async (details: RegisterDetails): Promise<AuthResult> => {
    try {
      const users = await loadUsers();
      const email = normalizeEmail(details.email);
      if (users.some((account) => account.email === email)) {
        return {
          ok: false,
          error: 'This email is already registered. Try logging in instead.',
        };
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
    } catch {
      return { ok: false, error: STORAGE_ERROR };
    }
  }, []);

  const login = useCallback(async (emailInput: string, password: string): Promise<AuthResult> => {
    try {
      const users = await loadUsers();
      const email = normalizeEmail(emailInput);
      const match = users.find((account) => account.email === email);
      if (!match) {
        return {
          ok: false,
          error: 'No account found for this email. Please register first.',
        };
      }

      const passwordHash = await hashPassword(password, match.salt);
      if (passwordHash !== match.passwordHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }

      await saveSessionEmail(email);
      setUser(toAuthUser(match));
      return { ok: true, user: toAuthUser(match) };
    } catch {
      return { ok: false, error: STORAGE_ERROR };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await saveSessionEmail(null);
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoading, register, login, logout }),
    [user, isLoading, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
