"use server";

import { redirect } from "next/navigation";
import { isAdmin, login, logout } from "@/lib/auth";
import { addStamp, getCard, resetCard, searchCards } from "@/lib/cards";
import type { Card } from "@/lib/shared";

type Result<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function guarded<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
  if (!(await isAdmin())) return { error: "Du er logget ut. Last siden på nytt og skriv inn PIN-koden." };
  try {
    return await run();
  } catch (e) {
    console.error("Admin-handling feilet:", e);
    return { error: "Fikk ikke kontakt med databasen. Prøv igjen." };
  }
}

export async function loginAction(_: { error?: string }, form: FormData) {
  const error = await login(String(form.get("pin") ?? ""));
  if (error) return { error };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin");
}

export async function findCard(id: string) {
  return guarded<Card>(async () => {
    const card = await getCard(id);
    return card ? { data: card } : { error: "Fant ikke dette kortet." };
  });
}

export async function search(query: string) {
  return guarded<Card[]>(async () => {
    const q = String(query).trim().slice(0, 80);
    return { data: q.length < 2 ? [] : await searchCards(q) };
  });
}

const CHANGED = "Kortet er endret siden du åpnet det. Åpne det på nytt og sjekk antall stempler.";

export async function stamp(id: string, from: number) {
  return guarded<Card>(async () => {
    const card = await addStamp(id, from);
    return card ? { data: card } : { error: CHANGED };
  });
}

export async function reset(id: string, from: number) {
  return guarded<Card>(async () => {
    const card = await resetCard(id, from);
    return card ? { data: card } : { error: CHANGED };
  });
}
