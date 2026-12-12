import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

// scrypt from Node's standard library, so no extra dependency. Stored as
// "scrypt$<salt hex>$<hash hex>".
const KEY_LENGTH = 64;

export function hashPassword(plain: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(plain, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(plain, Buffer.from(saltHex, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

/** Leave the password hash out before a user object goes back to a client. */
export function publicUser<T extends { password?: unknown }>(user: T): Omit<T, "password"> {
  const copy = { ...user };
  delete copy.password;
  return copy;
}
