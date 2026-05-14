const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const numbers = '0123456789';
const symbols = '!@#$%^&*_+-=?';

export function generatePassword(length: number = 16, includeSymbols: boolean = true): string {
  const chars = letters + numbers + (includeSymbols ? symbols : '');
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export function getStrength(password: string): { label: string; color: string; width: `${number}%` } {
  if (password.length === 0) return { label: '', color: '#e5e7eb', width: '0%' };
  if (password.length < 6)  return { label: 'Weak',   color: '#ef4444', width: '25%' };
  if (password.length < 10) return { label: 'Fair',   color: '#f59e0b', width: '50%' };
  if (password.length < 14) return { label: 'Good',   color: '#3b82f6', width: '75%' };
  return { label: 'Strong', color: '#10b981', width: '100%' };
}
