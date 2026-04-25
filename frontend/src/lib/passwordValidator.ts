/**
 * Password Strength Validator
 * Ensures strong password requirements for admin and user accounts
 */

interface PasswordStrengthResult {
  isStrong: boolean;
  score: number; // 0-100
  messages: string[];
  requirements: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumbers: boolean;
    hasSpecialChars: boolean;
  };
}

/**
 * Validate password strength
 * Requirements:
 * - Minimum 12 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 * - At least one special character
 */
export const validatePasswordStrength = (password: string): PasswordStrengthResult => {
  const messages: string[] = [];
  let score = 0;

  // Check minimum length (12 characters)
  const minLength = password.length >= 12;
  if (minLength) {
    score += 20;
  } else {
    messages.push(`Password must be at least 12 characters (currently ${password.length})`);
  }

  // Check for uppercase letters
  const hasUppercase = /[A-Z]/.test(password);
  if (hasUppercase) {
    score += 20;
  } else {
    messages.push('Password must contain at least one uppercase letter');
  }

  // Check for lowercase letters
  const hasLowercase = /[a-z]/.test(password);
  if (hasLowercase) {
    score += 20;
  } else {
    messages.push('Password must contain at least one lowercase letter');
  }

  // Check for numbers
  const hasNumbers = /[0-9]/.test(password);
  if (hasNumbers) {
    score += 20;
  } else {
    messages.push('Password must contain at least one number');
  }

  // Check for special characters
  const hasSpecialChars = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
  if (hasSpecialChars) {
    score += 20;
  } else {
    messages.push('Password must contain at least one special character (!@#$%^&*, etc.)');
  }

  return {
    isStrong: score === 100,
    score,
    messages,
    requirements: {
      minLength,
      hasUppercase,
      hasLowercase,
      hasNumbers,
      hasSpecialChars,
    },
  };
};

/**
 * Check if password meets minimum security requirements
 */
export const isPasswordSecure = (password: string): boolean => {
  const result = validatePasswordStrength(password);
  return result.isStrong;
};

/**
 * Generate a strong password (for testing/reset purposes)
 */
export const generateStrongPassword = (): string => {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*()_+-=';

  let password = '';
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += specialChars[Math.floor(Math.random() * specialChars.length)];

  // Add random characters to reach 16 chars minimum
  const allChars = uppercase + lowercase + numbers + specialChars;
  for (let i = password.length; i < 16; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle password
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

/**
 * Entropy checker - how unpredictable is the password
 */
export const calculatePasswordEntropy = (password: string): number => {
  let charsetSize = 0;

  if (/[a-z]/.test(password)) charsetSize += 26;
  if (/[A-Z]/.test(password)) charsetSize += 26;
  if (/[0-9]/.test(password)) charsetSize += 10;
  if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 32; // Special chars

  const entropy = Math.log2(Math.pow(charsetSize, password.length));
  return entropy;
};
