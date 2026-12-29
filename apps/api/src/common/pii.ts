export function maskPhone(phone: string): string {
  const clean = phone.trim();
  if (clean.length <= 6) return '***';
  return `${clean.slice(0, 3)}****${clean.slice(-3)}`;
}

export function maskEmail(email: string): string {
  const clean = email.trim();
  const [local, domain] = clean.split('@');
  if (!local || !domain) return '***';
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***@${domain}`;
}
