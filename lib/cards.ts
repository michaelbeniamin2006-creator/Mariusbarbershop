import "server-only";
import { createClient } from "@supabase/supabase-js";
import { PAID_CUTS, UUID, type Card } from "./shared";

const COLUMNS = "id,name,phone,stamps,last_stamp_at";

// Nøkkelen brukes kun her, på serveren. Importer aldri denne filen (eller
// NEXT_PUBLIC_SUPABASE_ANON_KEY) i klientkode: da havner nøkkelen i nettleseren.
function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || key.startsWith("LIM_INN")) {
    throw new Error("Supabase er ikke konfigurert. Sjekk .env.local.");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function getCard(id: string): Promise<Card | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await db().from("cards").select(COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function getCardByPhone(phone: string): Promise<Card | null> {
  const { data, error } = await db().from("cards").select(COLUMNS).eq("phone", phone).maybeSingle();
  if (error) throw error;
  return data;
}

export async function findOrCreateCard(name: string, phone: string): Promise<Card> {
  const existing = await getCardByPhone(phone);
  if (existing) return existing;

  const { data, error } = await db().from("cards").insert({ name, phone }).select(COLUMNS).single();
  if (!error) return data;
  // Noen registrerte samme nummer i mellomtiden.
  if (error.code === "23505") {
    const card = await getCardByPhone(phone);
    if (card) return card;
  }
  throw error;
}

export async function searchCards(query: string): Promise<Card[]> {
  const compact = query.replace(/[\s()-]/g, "").replace(/^00/, "+");
  const isPhone = /^\+?\d+$/.test(compact);
  const term = (isPhone ? compact : query.trim()).replace(/[\\%_]/g, "\\$&");
  const { data, error } = await db()
    .from("cards")
    .select(COLUMNS)
    .ilike(isPhone ? "phone" : "name", `%${term}%`)
    .order("name")
    .limit(20);
  if (error) throw error;
  return data;
}

// Oppdaterer bare hvis kortet fortsatt har antallet frisøren ser på skjermen,
// slik at dobbelttrykk eller to telefoner aldri gir to stempler.
async function setStamps(id: string, from: number, values: Partial<Card>): Promise<Card | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await db()
    .from("cards")
    .update(values)
    .eq("id", id)
    .eq("stamps", from)
    .select(COLUMNS)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function addStamp(id: string, from: number) {
  if (!Number.isInteger(from) || from < 0 || from >= PAID_CUTS) return null;
  return setStamps(id, from, { stamps: from + 1, last_stamp_at: new Date().toISOString() });
}

export async function resetCard(id: string, from: number) {
  if (!Number.isInteger(from)) return null;
  return setStamps(id, from, { stamps: 0 });
}
