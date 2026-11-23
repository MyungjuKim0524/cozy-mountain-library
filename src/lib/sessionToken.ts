import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export interface SessionTokenPayload { userId: string; subjectId: string | null; durationMinutes: number; startedAt: number; nonce: string }

const encode = (value: string) => Buffer.from(value).toString("base64url");
function secret() {
  const value = process.env.SESSION_HMAC_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_HMAC_SECRET은 32자 이상이어야 합니다.");
  return value;
}
export function signSessionToken(payload: SessionTokenPayload): string {
  const body = encode(JSON.stringify(payload));
  const signature = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${signature}`;
}
export function verifySessionToken(token: string): SessionTokenPayload | null {
  const [body, given] = token.split(".");
  if (!body || !given) return null;
  const expected = createHmac("sha256", secret()).update(body).digest();
  const actual = Buffer.from(given, "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionTokenPayload;
    if (!parsed.userId || !Number.isInteger(parsed.durationMinutes) || !Number.isFinite(parsed.startedAt)) return null;
    return parsed;
  } catch { return null; }
}
