import crypto from 'node:crypto';

/** Short, human-readable label for a stored media file (unique by DB index). */
export function generateShortId(): string {
  // 48 bits of entropy rendered as base36 (≈9–10 chars); collisions retry upstream.
  return crypto.randomBytes(6).readUIntBE(0, 6).toString(36).padStart(9, '0');
}
