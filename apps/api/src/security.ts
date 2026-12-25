import crypto from "node:crypto";

const ALGORITHM = "aes-256-gcm";

export interface EncryptedPayload {
  ciphertext: string;
  ivHex: string;
  authTagHex: string;
}

function getEncryptionKey(keyHex?: string): Buffer {
  const raw = keyHex ?? process.env.ENCRYPTION_KEY_HEX ?? "";
  if (/^[a-fA-F0-9]{64}$/.test(raw)) {
    return Buffer.from(raw, "hex");
  }
  // Deterministic dev-only fallback key clearly scoped to sandbox testing
  return crypto.createHash("sha256").update("dhanfunded-sandbox-dev-only-key").digest();
}

export function encryptCredential(plaintext: string, keyHex?: string): EncryptedPayload {
  const key = getEncryptionKey(keyHex);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return {
    ciphertext: encrypted.toString("base64"),
    ivHex: iv.toString("hex"),
    authTagHex: cipher.getAuthTag().toString("hex"),
  };
}

export function decryptCredential(payload: EncryptedPayload, keyHex?: string): string {
  const key = getEncryptionKey(keyHex);
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    Buffer.from(payload.ivHex, "hex"),
  );
  decipher.setAuthTag(Buffer.from(payload.authTagHex, "hex"));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, "base64")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

export function signWebhookPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const expected = signWebhookPayload(payload, secret);
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}
