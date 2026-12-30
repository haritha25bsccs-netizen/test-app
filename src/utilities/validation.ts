import { formatCoins, isValidISODate, localDateISO } from './format';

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

export type GoalInput = {
  title: string;
  target: string;
  emoji: string;
  targetDate: string;
};

export type GoalInputErrors = {
  title?: string;
  target?: string;
  emoji?: string;
  targetDate?: string;
};

export function validateGoalInput(
  input: GoalInput,
  options: { existingTargetDate?: string } = {},
): {
  errors: GoalInputErrors;
  parsedTarget?: number;
} {
  const errors: GoalInputErrors = {};
  const title = input.title.trim();
  const emoji = input.emoji.trim();
  const targetTrimmed = input.target.trim();
  const dateTrimmed = input.targetDate.trim();

  if (!title) errors.title = 'Please enter a goal name.';
  else if (title.length < 2) errors.title = 'Goal name is too short.';

  if (!targetTrimmed) {
    errors.target = 'Please enter target coins.';
  } else if (!COIN_AMOUNT_REGEX.test(targetTrimmed) || Number(targetTrimmed) <= 0) {
    errors.target = 'Enter a valid target (numbers only, greater than 0).';
  }

  if (!emoji) errors.emoji = 'Please choose an emoji.';

  if (!dateTrimmed) {
    errors.targetDate = 'Please enter a target date (YYYY-MM-DD).';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dateTrimmed)) {
    errors.targetDate = 'Use date format YYYY-MM-DD (for example 2026-12-31).';
  } else if (!isValidISODate(dateTrimmed)) {
    errors.targetDate = 'That date is not valid.';
  } else if (
    dateTrimmed < localDateISO(new Date()) &&
    dateTrimmed !== options.existingTargetDate
  ) {
    errors.targetDate = 'Target date cannot be in the past.';
  }

  return { errors, parsedTarget: errors.target ? undefined : Number(targetTrimmed) };
}
