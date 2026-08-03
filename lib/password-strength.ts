export type StrengthColour = "muted" | "error" | "warning" | "primary" | "success";

export interface StrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  colour: StrengthColour;
}

/**
 * Computes a password strength score in [0, 4] based on four independent criteria.
 * Returns only semantic Design System token names — never raw hex values.
 */
export function calculatePasswordStrength(password: string): StrengthResult {
  if (password.length === 0) {
    return { score: 0, label: "", colour: "muted" };
  }

  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  const clampedScore = Math.min(4, Math.max(0, score)) as 0 | 1 | 2 | 3 | 4;

  switch (clampedScore) {
    case 0:
    case 1:
      return { score: clampedScore, label: "Weak", colour: "error" };
    case 2:
      return { score: clampedScore, label: "Fair", colour: "warning" };
    case 3:
      return { score: clampedScore, label: "Good", colour: "primary" };
    case 4:
      return { score: clampedScore, label: "Strong", colour: "success" };
  }
}
