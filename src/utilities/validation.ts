export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 6;

export type LoginErrors = {
  email?: string;
  password?: string;
};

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

export function validateLoginDetails(email: string, password: string): LoginErrors {
  return {
    email: validateEmail(email),
    password: validatePassword(password),
  };
}
