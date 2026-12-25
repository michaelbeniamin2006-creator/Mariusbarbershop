import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

const COOKIE = "mb_admin";
const SESSION_SECONDS = 60 * 60 * 24 * 180; // et halvt år, så frisøren slipper å taste PIN hver gang
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

const fails = new Map<string, { count: number; until: number }>();

function equal(a: string, b: string) {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(a), hash(b));
}

// Databasenøkkelen er med i signeringen, så cookien ikke kan forfalskes ved å
// prøve alle PIN-koder. Bytter du PIN, logges alle ut.
function sign(expires: string) {
  const secret = [
    process.env.ADMIN_PIN,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ].join(":");
  return createHmac("sha256", secret).update(expires).digest("hex");
}

export async function isAdmin() {
  if (!process.env.ADMIN_PIN) return false;
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return equal(signature, sign(expires));
}

export async function login(pin: string): Promise<string | null> {
  const correct = process.env.ADMIN_PIN;
  if (!correct) return "ADMIN_PIN mangler i miljøvariablene.";

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "ukjent";
  const now = Date.now();
  for (const [key, f] of fails) if (f.until < now) fails.delete(key);
  const entry = fails.get(ip) ?? { count: 0, until: 0 };
  if (entry.count >= MAX_FAILS) return "For mange forsøk. Vent 15 minutter og prøv igjen.";

  if (!equal(pin, correct)) {
    fails.set(ip, { count: entry.count + 1, until: now + LOCK_MS });
    return "Feil PIN-kode. Prøv igjen.";
  }

  fails.delete(ip);
  const expires = String(now + SESSION_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    // "lax" så innloggingen også gjelder når kundens QR-lenke åpnes fra en annen app.
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_SECONDS,
    path: "/",
  });
  return null;
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}
