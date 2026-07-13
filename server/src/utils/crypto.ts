import crypto from "crypto";

/**
 * Channel credentials (Twilio auth tokens etc.) belong to the business,
 * not to us — they are encrypted at rest so a database dump alone can't
 * be used to send messages from someone's number.
 */

const ALGORITHM = "aes-256-gcm";

function key(): Buffer {
  const secret = process.env.ENCRYPTION_KEY;
  if (!secret) {
    throw new Error("ENCRYPTION_KEY is not configured — set it in the environment");
  }
  // Any passphrase length works; hashing gives the 32 bytes AES needs.
  return crypto.createHash("sha256").update(secret).digest();
}

export function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plain, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  // iv:tag:ciphertext — everything needed to decrypt, minus the key.
  return [
    iv.toString("base64"),
    tag.toString("base64"),
    encrypted.toString("base64"),
  ].join(":");
}

export function decrypt(payload: string): string {
  const [ivB64, tagB64, dataB64] = payload.split(":");
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key(),
    Buffer.from(ivB64, "base64")
  );
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, "base64")),
    decipher.final(),
  ]).toString("utf8");
}

// Shows just enough for the owner to recognise their own credential.
export function maskSecret(value: string, visible = 4): string {
  if (value.length <= visible) return "•".repeat(8);
  return "•".repeat(8) + value.slice(-visible);
}
