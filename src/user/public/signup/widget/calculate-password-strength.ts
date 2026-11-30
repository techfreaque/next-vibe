/**
 * Password Strength Logic
 * Shared password strength calculation
 * Used by both React and CLI implementations
 */

interface PasswordStrengthResult {
  /** Strength score from 0-5 */
  strength: number;
  /** Strength level: "weak" | "fair" | "good" | "strong". "good" and
   *  "strong" only once the required rules (length, upper, lower, number)
   *  hold, so the meter never praises a password the form rejects. */
  level: "weak" | "fair" | "good" | "strong";
  /** Width percentage for progress bar (20-100) */
  widthPercentage: number;
  /** Whether the password passes the signup rule */
  meetsRequirements: boolean;
  /** Missing requirements */
  missing: {
    minLength: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    special: boolean;
  };
}

/**
 * Calculate password strength score and level
 * Based on length, uppercase, numbers, and special characters
 */
export function calculatePasswordStrength(
  password: string | undefined,
): PasswordStrengthResult {
  if (!password) {
    return {
      strength: 0,
      level: "weak",
      widthPercentage: 0,
      meetsRequirements: false,
      missing: {
        minLength: true,
        uppercase: true,
        lowercase: true,
        number: true,
        special: true,
      },
    };
  }

  let strength = 0;

  // Check requirements
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  // Length checks
  if (hasMinLength) {
    strength += 1;
  }
  if (password.length >= 10) {
    strength += 1;
  }

  // Character type checks
  if (hasUppercase && hasLowercase) {
    strength += 1;
  }
  if (hasNumber) {
    strength += 1;
  }
  if (hasSpecial) {
    strength += 1;
  }

  // The level never contradicts the signup rule (8+ chars, upper, lower,
  // number): the old pure score called "abcdefgh!!12" Good and "Abcdefg1"
  // Fair, so users submitted a rejected password and hit the complexity
  // block (prod error log 2026-11-30, the most frequent signup block).
  const meetsRequirements =
    hasMinLength && hasUppercase && hasLowercase && hasNumber;
  const level: "weak" | "fair" | "good" | "strong" = !meetsRequirements
    ? "weak"
    : strength >= 5
      ? "strong"
      : strength >= 4
        ? "good"
        : "fair";

  // Calculate width percentage (minimum 20%, maximum 100%). A rejected
  // password never fills more than the "weak" share of the bar.
  const widthPercentage = Math.max(
    20,
    Math.min(meetsRequirements ? 100 : 40, (strength / 5) * 100),
  );

  return {
    strength,
    level,
    widthPercentage,
    meetsRequirements,
    missing: {
      minLength: !hasMinLength,
      uppercase: !hasUppercase,
      lowercase: !hasLowercase,
      number: !hasNumber,
      special: !hasSpecial,
    },
  };
}
