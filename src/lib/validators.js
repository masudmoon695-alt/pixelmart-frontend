export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function validatePassword(password) {
  const p = String(password || '');
  const errors = [];
  if (p.length < 6) errors.push('Password must be at least 6 characters.');
  if (!/[A-Z]/.test(p)) errors.push('Include at least one uppercase letter.');
  if (!/[a-z]/.test(p)) errors.push('Include at least one lowercase letter.');
  return errors;
}

export function validateRegister({ name, email, password }) {
  const errors = {};
  if (!String(name || '').trim()) errors.name = 'Name is required.';
  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  const pw = validatePassword(password);
  if (pw.length) errors.password = pw[0];
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!String(password || '')) errors.password = 'Password is required.';
  return errors;
}

export function isSafeCallbackUrl(value) {
  if (!value || typeof value !== 'string') return false;
  if (!value.startsWith('/')) return false;
  if (value.startsWith('//')) return false;
  if (value.includes('://')) return false;
  return true;
}

export function sanitizeCallbackUrl(value, fallback = '/') {
  return isSafeCallbackUrl(value) ? value : fallback;
}
