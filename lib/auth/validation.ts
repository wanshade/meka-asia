export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateEmail(email: string): string | null {
  const normalized = normalizeEmail(email);
  if (!normalized.includes("@")) return "Email tidak valid.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password minimal 8 karakter.";
  return null;
}

export function validateName(name: string): string | null {
  if (name.trim().length < 2) return "Nama minimal 2 karakter.";
  return null;
}

export function validatePhone(phone: string): string | null {
  if (phone.trim().length < 8) return "Nomor HP minimal 8 karakter.";
  return null;
}
