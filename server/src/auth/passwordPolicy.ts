const MIN_LENGTH = 10;
// bcrypt ignores everything after 72 bytes, so longer passwords would silently be truncated.
const MAX_BYTES = 72;

// Small offline denylist of the most common breached passwords (lower-cased).
const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password12',
  'password123',
  'password1234',
  'passw0rd123',
  '1234567890',
  '12345678910',
  '0123456789',
  '1111111111',
  '0987654321',
  '1q2w3e4r5t',
  'qwertyuiop',
  'qwerty1234',
  'qwerty12345',
  'asdfghjkl1',
  'zxcvbnm123',
  'iloveyou12',
  'iloveyou123',
  'welcome123',
  'welcome1234',
  'letmein123',
  'admin12345',
  'administrator',
  'changeme123',
  'football123',
  'baseball123',
  'princess123',
  'sunshine123',
  'monkey12345',
  'dragon12345',
  'trustno1234',
  'starwars123',
  'whatever123',
  'superman123',
  'qazwsxedc1',
  'abc1234567',
  'abcd123456',
  'aa12345678',
  'computer12',
  'internet12',
  'shopping123',
  'retail1234',
  'tilltally1',
  'tilltally123',
]);

export function validatePassword(password: string, email: string): string | null {
  if (password.length < MIN_LENGTH) {
    return `Password must be at least ${MIN_LENGTH} characters`;
  }

  if (Buffer.byteLength(password, 'utf8') > MAX_BYTES) {
    return 'Password is too long (maximum 72 bytes)';
  }

  const lowered = password.toLowerCase();

  if (COMMON_PASSWORDS.has(lowered)) {
    return 'Password is too common. Try a longer phrase that is unique to you';
  }

  if (isTrivialPattern(lowered)) {
    return 'Password is too easy to guess. Avoid repeated or sequential characters';
  }

  const emailName = email.split('@')[0]?.toLowerCase() ?? '';
  if (emailName.length >= 4 && lowered.includes(emailName)) {
    return 'Password must not contain your email address';
  }

  return null;
}

function isTrivialPattern(value: string): boolean {
  if (new Set(value).size <= 2) return true;

  const codes = [...value].map((char) => char.charCodeAt(0));
  const steps = codes.slice(1).map((code, index) => code - (codes[index] ?? 0));
  return steps.every((step) => step === 1) || steps.every((step) => step === -1);
}
