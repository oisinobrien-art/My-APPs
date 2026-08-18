/**
 * Webflow's form_submissions payload gives us a free-form
 * `{ [fieldDisplayName]: value }` map (`formResponse`) rather than fixed
 * name/email/message columns — every site's form asks different questions.
 * We lift out best-guess name/email/message so the table has fast,
 * sortable/searchable columns, while keeping the full raw map in
 * Submission.dataJson for anything this heuristic misses.
 */
const NAME_KEY_PATTERN = /^(full[\s_-]?name|name|your[\s_-]?name)$/i;
const FIRST_NAME_PATTERN = /first[\s_-]?name/i;
const LAST_NAME_PATTERN = /last[\s_-]?name/i;
const EMAIL_KEY_PATTERN = /e[\s_-]?mail/i;
const MESSAGE_KEY_PATTERN = /(message|comment|details|inquiry|enquiry|question|notes|description)/i;
const EMAIL_VALUE_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toDisplayString(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value === "string") return value.trim() || undefined;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return undefined;
}

export interface DerivedSubmissionFields {
  name?: string;
  email?: string;
  message?: string;
}

export function deriveSubmissionFields(formResponse: Record<string, unknown>): DerivedSubmissionFields {
  let name: string | undefined;
  let firstName: string | undefined;
  let lastName: string | undefined;
  let email: string | undefined;
  let message: string | undefined;
  let longestFallback: string | undefined;

  for (const [key, rawValue] of Object.entries(formResponse ?? {})) {
    const value = toDisplayString(rawValue);
    if (!value) continue;

    if (!email && EMAIL_KEY_PATTERN.test(key)) email = value;
    if (!email && EMAIL_VALUE_PATTERN.test(value)) email = value;

    if (!name && NAME_KEY_PATTERN.test(key)) name = value;
    if (!firstName && FIRST_NAME_PATTERN.test(key)) firstName = value;
    if (!lastName && LAST_NAME_PATTERN.test(key)) lastName = value;

    if (!message && MESSAGE_KEY_PATTERN.test(key)) message = value;

    if (!longestFallback || value.length > longestFallback.length) {
      longestFallback = value;
    }
  }

  if (!name && (firstName || lastName)) {
    name = [firstName, lastName].filter(Boolean).join(" ");
  }
  if (!message && longestFallback && longestFallback !== name && longestFallback !== email) {
    message = longestFallback;
  }

  return { name, email, message };
}
