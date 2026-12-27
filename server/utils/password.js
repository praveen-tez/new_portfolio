// Password hashing without extra packages.
// New passwords use scrypt. Passwords made by the previous site (pbkdf2_sha256) still work
// and are upgraded to scrypt the next time that person logs in.
import { scryptSync, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto'

const safeEqual = (a, b) => a.length === b.length && timingSafeEqual(a, b)

export function hashAdminPassword(plain) {
  const salt = randomBytes(16).toString('base64url')
  const hash = scryptSync(plain, salt, 64).toString('base64url')
  return `scrypt$${salt}$${hash}`
}

export function verifyAdminPassword(plain, stored) {
  if (!stored || !plain) return false
  const parts = stored.split('$')
  if (parts[0] === 'scrypt') {
    const [, salt, hash] = parts
    return safeEqual(scryptSync(plain, salt, 64), Buffer.from(hash, 'base64url'))
  }
  if (parts[0] === 'pbkdf2_sha256') {
    const [, iterations, salt, hash] = parts
    return safeEqual(pbkdf2Sync(plain, salt, Number(iterations), 32, 'sha256'), Buffer.from(hash, 'base64'))
  }
  return false
}

/** True when the stored hash should be replaced by a fresh scrypt one. */
export const needsUpgrade = (stored) => !!stored && !stored.startsWith('scrypt$')
