export const DEMO_MODE = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_SHUIDI_DEMO === "true";
export interface LicensePayload {
  version: 1;
  deviceId: string;
  firmName: string;
  licenseType: "ANNUAL" | "PERPETUAL";
  expiryDate: string | null;
}
const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const decode = (value: string) => Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
export function validatePayload(p: LicensePayload): void {
  if (p.version !== 1 || !p.deviceId?.trim() || !p.firmName?.trim() || !["ANNUAL", "PERPETUAL"].includes(p.licenseType)) throw new Error("invalidKey");
  if (p.licenseType === "ANNUAL" && (!p.expiryDate || !/^\d{4}-\d{2}-\d{2}$/.test(p.expiryDate) || !Number.isFinite(Date.parse(p.expiryDate)) || new Date(p.expiryDate).toISOString().slice(0,10) !== p.expiryDate)) throw new Error("invalidKey");
  if (p.licenseType === "PERPETUAL" && p.expiryDate !== null) throw new Error("invalidKey");
}
export function licenseStatus(p: LicensePayload, now = Date.now()): "ACTIVE" | "EXPIRED" {
  return p.licenseType === "ANNUAL" && now >= Date.parse(`${p.expiryDate}T00:00:00Z`) + 86400000 ? "EXPIRED" : "ACTIVE";
}
export async function signLicense(payload: LicensePayload, privateKey: JsonWebKey): Promise<string> {
  validatePayload(payload);
  const key = await crypto.subtle.importKey("jwk", privateKey, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const body = encode(new TextEncoder().encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(body));
  return `BMC-SHUIDI-${body}.${encode(new Uint8Array(signature))}`;
}
export async function verifyLicense(token: string, deviceId: string, publicKey: JsonWebKey): Promise<LicensePayload> {
  try {
    if (!token.startsWith("BMC-SHUIDI-")) throw new Error();
    const parts = token.slice(11).split(".");
    if (parts.length !== 2) throw new Error();
    const [body, signature] = parts;
    const key = await crypto.subtle.importKey("jwk", publicKey, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    if (!await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, decode(signature), new TextEncoder().encode(body))) throw new Error();
    const payload = JSON.parse(new TextDecoder().decode(decode(body))) as LicensePayload;
    validatePayload(payload);
    if (payload.deviceId !== deviceId) throw new Error();
    return payload;
  } catch { throw new Error("invalidKey"); }
}
export function trustedPublicKey(): JsonWebKey {
  const configured = process.env.NEXT_PUBLIC_LICENSE_PUBLIC_KEY;
  const demo = DEMO_MODE && typeof window !== "undefined" ? sessionStorage.getItem("shuidi_demo_public_key") : null;
  if (!configured && !demo) throw new Error("noVerificationKey");
  return JSON.parse(configured || demo!);
}
