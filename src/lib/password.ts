import bcrypt from "bcryptjs";

export async function hashPassword(raw: string) {
  return bcrypt.hash(raw, 12);
}

export async function verifyPassword(raw: string, hashed?: string | null) {
  if (!hashed) return false;
  return bcrypt.compare(raw, hashed);
}
