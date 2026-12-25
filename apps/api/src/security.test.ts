import { describe, expect, it } from "vitest";
import {
  decryptCredential,
  encryptCredential,
  hashPassword,
  signWebhookPayload,
  verifyPassword,
  verifyWebhookSignature,
} from "./security";

describe("API Security Helpers", () => {
  it("encrypts and decrypts trading credentials with AES-256-GCM", () => {
    const key = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const encrypted = encryptCredential("Mt5Secret!99", key);
    expect(encrypted.ciphertext).not.toContain("Mt5Secret");
    expect(decryptCredential(encrypted, key)).toBe("Mt5Secret!99");
  });

  it("verifies valid HMAC-SHA256 webhook signatures and rejects tampering", () => {
    const secret = "sandbox_webhook_secret";
    const body = JSON.stringify({ eventId: "evt_123", orderId: "ord_1" });
    const sig = signWebhookPayload(body, secret);
    expect(verifyWebhookSignature(body, sig, secret)).toBe(true);
    expect(verifyWebhookSignature(body + "x", sig, secret)).toBe(false);
    expect(verifyWebhookSignature(body, "invalid", secret)).toBe(false);
  });

  it("hashes and verifies passwords with scrypt timing-safe compare", () => {
    const hash = hashPassword("StrongPass123");
    expect(hash).not.toBe("StrongPass123");
    expect(verifyPassword("StrongPass123", hash)).toBe(true);
    expect(verifyPassword("WrongPass123", hash)).toBe(false);
  });
});
