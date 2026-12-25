"use server";

import { redirect } from "next/navigation";
import { findOrCreateCard } from "@/lib/cards";
import { normalizePhone } from "@/lib/shared";

export type RegisterState = { error?: string; name?: string; phone?: string };

export async function register(_: RegisterState, form: FormData): Promise<RegisterState> {
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  const rawPhone = String(form.get("phone") ?? "").trim();
  const values = { name, phone: rawPhone };

  if (!name || name.length > 80) return { ...values, error: "Skriv inn navnet ditt." };
  const phone = normalizePhone(rawPhone);
  if (!phone) {
    return { ...values, error: "Telefonnummeret ser ikke riktig ut. Skriv 8 siffer, eller landkode først." };
  }

  let id: string;
  try {
    id = (await findOrCreateCard(name, phone)).id;
  } catch (e) {
    console.error("Registrering feilet:", e);
    return { ...values, error: "Vi fikk ikke hentet kortet ditt. Prøv igjen om litt." };
  }
  redirect(`/kort/${id}`);
}
