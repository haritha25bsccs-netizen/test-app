import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { normalizeEmail } from '../utilities';

export type RegisteredAccount = {
  childName: string;
  parentName: string;
  email: string;
  createdAt: string;
};

type RegisterDetails = {
  childName: string;
  parentName: string;
  email: string;
};

type RegisterResult = { ok: true } | { ok: false; error: string };

type RegistrationContextValue = {
  accounts: RegisteredAccount[];
  isEmailTaken: (email: string) => boolean;
  register: (details: RegisterDetails) => RegisterResult;
};

const RegistrationContext = createContext<RegistrationContextValue | null>(null);

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<RegisteredAccount[]>([]);

  const isEmailTaken = useCallback(
    (email: string) => accounts.some((account) => account.email === normalizeEmail(email)),
    [accounts],
  );

  const register = useCallback(
    (details: RegisterDetails): RegisterResult => {
      const normalized = normalizeEmail(details.email);
      if (accounts.some((account) => account.email === normalized)) {
        return {
          ok: false,
          error: 'This email is already registered. Try logging in instead.',
        };
      }

      setAccounts((current) => [
        ...current,
        {
          childName: details.childName.trim(),
          parentName: details.parentName.trim(),
          email: normalized,
          createdAt: new Date().toISOString(),
        },
      ]);
      return { ok: true };
    },
    [accounts],
  );

  const value = useMemo<RegistrationContextValue>(
    () => ({ accounts, isEmailTaken, register }),
    [accounts, isEmailTaken, register],
  );

  return (
    <RegistrationContext.Provider value={value}>{children}</RegistrationContext.Provider>
  );
}

export function useRegistration(): RegistrationContextValue {
  const context = useContext(RegistrationContext);
  if (!context) {
    throw new Error('useRegistration must be used inside a RegistrationProvider');
  }
  return context;
}
