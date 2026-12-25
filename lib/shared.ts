export const MAX_STAMPS = 8;

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type Card = {
  id: string;
  name: string;
  phone: string;
  stamps: number;
  last_stamp_at: string | null;
};

/** Gir nummeret på formen +4791234567, eller null hvis det er ugyldig. */
export function normalizePhone(input: string): string | null {
  const p = input.replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (/^[2-9]\d{7}$/.test(p)) return `+47${p}`;
  if (p.startsWith("+47")) return /^\+47[2-9]\d{7}$/.test(p) ? p : null;
  return /^\+[1-9]\d{7,14}$/.test(p) ? p : null;
}

export function formatPhone(phone: string) {
  const no = phone.match(/^\+47(\d{3})(\d{2})(\d{3})$/);
  return no ? `${no[1]} ${no[2]} ${no[3]}` : phone;
}
