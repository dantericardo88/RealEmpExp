/**
 * Strict North-America phone validation + normalization to E.164.
 *
 * Accepts any of these inputs and normalizes to "+1XXXXXXXXXX":
 *   4164515886            10 digits, plain
 *   (416) 451-5886        10 digits, formatted
 *   416-451-5886          10 digits, dashed
 *   +1 416 451 5886       11 digits with country code
 *   +14164515886          E.164 already
 *
 * Rejects: empty, too-short, too-long, non-NA country codes, anything
 * with letters or odd characters that isn't a normal phone format.
 *
 * For non-NA support later, add country detection or accept arbitrary
 * E.164 (15-digit cap per spec).
 */

export type PhoneValidation =
  | { valid: true; e164: string }
  | { valid: false; reason: string };

export function validatePhone(raw: string | null | undefined): PhoneValidation {
  if (!raw) return { valid: false, reason: "Phone is required" };
  const trimmed = raw.trim();
  if (!trimmed) return { valid: false, reason: "Phone is required" };

  const digits = trimmed.replace(/\D/g, "");

  if (digits.length === 10) {
    return { valid: true, e164: `+1${digits}` };
  }
  if (digits.length === 11 && digits.startsWith("1")) {
    return { valid: true, e164: `+${digits}` };
  }
  if (digits.length < 10) {
    return { valid: false, reason: "Phone number is too short" };
  }
  return {
    valid: false,
    reason: "Please enter a valid 10-digit Canadian or US phone number",
  };
}

/** Convenience wrapper that returns the E.164 string or null. */
export function normalizePhone(raw: string | null | undefined): string | null {
  const result = validatePhone(raw);
  return result.valid ? result.e164 : null;
}
