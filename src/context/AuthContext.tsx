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
  hydrateSession,
  loginAccount,
  logoutSession,
  registerAccount,
} from './authLogic';
import type { AuthResult, AuthUser, RegisterDetails } from './types';

export type { AuthResult, AuthUser, RegisterDetails };

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  register: (details: RegisterDetails) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_ERROR = 'Could not save your details on this device. Please try again.';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const restored = await hydrateSession();
        if (active) setUser(restored);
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
      return await registerAccount(details);
    } catch {
      return { ok: false, error: STORAGE_ERROR };
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const result = await loginAccount(email, password);
      if (result.ok) setUser(result.user);
      return result;
    } catch {
      return { ok: false, error: STORAGE_ERROR };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutSession();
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
