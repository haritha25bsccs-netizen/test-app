import { formatCoins } from './format';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const COIN_AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;
export const MIN_PASSWORD_LENGTH = 6;
export const MIN_NAME_LENGTH = 2;

export type LoginErrors = {
  email?: string;
  password?: string;
};

export type RegistrationDetails = {
  childName: string;
  parentName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegistrationErrors = {
  childName?: string;
  parentName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateName(
  value: string,
  who: 'child' | 'parent',
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return who === 'child'
      ? "Please enter the child's name."
      : "Please enter the parent's name.";
  }
  if (trimmed.length < MIN_NAME_LENGTH) {
    return 'Names must be at least 2 characters.';
  }
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'That email does not look right. Try alex@kidfin.app';
  }
  return undefined;
}

export function validatePassword(password: string): string | undefined {
  if (!password) return 'Please enter your password.';
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return undefined;
}

export function validateLoginDetails(email: string, password: string): LoginErrors {
  return {
    email: validateEmail(email),
    password: validatePassword(password),
  };
}

export function validateRegistrationDetails(
  details: RegistrationDetails,
): RegistrationErrors {
  return {
    childName: validateName(details.childName, 'child'),
    parentName: validateName(details.parentName, 'parent'),
    email: validateEmail(details.email),
    password: validatePassword(details.password),
    confirmPassword: validateConfirmPassword(details.password, details.confirmPassword),
  };
}

export type AmountValidation = { amount?: number; error?: string };

export function validateSavingsAmount(
  input: string,
  availableCoins: number,
  remainingGoalSpace?: number,
): AmountValidation {
  const trimmed = input.trim();
  if (!trimmed) {
    return { error: 'Enter how many coins you want to save.' };
  }
  if (!COIN_AMOUNT_REGEX.test(trimmed)) {
    return { error: 'Enter a valid amount (numbers only, up to 2 decimals).' };
  }

  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'Enter a coin amount greater than 0.' };
  }
  if (amount > availableCoins) {
    return {
      error: `You only have ${formatCoins(availableCoins)} available — you cannot save ${formatCoins(amount)}.`,
    };
  }
  if (remainingGoalSpace !== undefined && amount > remainingGoalSpace) {
    return { error: `Only ${formatCoins(remainingGoalSpace)} left to reach this goal.` };
  }
  return { amount };
}

export function validateSpendAmount(input: string, availableCoins: number): AmountValidation {
  const trimmed = input.trim();
  if (!trimmed) {
    return { error: 'Enter how many coins you want to spend.' };
  }
  if (!COIN_AMOUNT_REGEX.test(trimmed)) {
    return { error: 'Enter a valid amount (numbers only, up to 2 decimals).' };
  }

  const amount = Number(trimmed);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { error: 'Enter a coin amount greater than 0.' };
  }
  if (amount > availableCoins) {
    return {
      error: `You only have ${formatCoins(availableCoins)} available. You cannot spend ${formatCoins(amount)}.`,
    };
  }
  return { amount };
}

export function validateSpendDescription(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Enter what you are spending coins on.';
  if (trimmed.length < 2) return 'Description is too short.';
  return undefined;
}
