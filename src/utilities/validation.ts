export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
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
