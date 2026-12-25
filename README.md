# Marius barbershop – digitalt stempelkort

Next.js, Tailwind CSS og Supabase. Fem klipp, så er det sjette gratis.

- `/` – kunden registrerer seg eller henter fram kortet sitt
- `/kort/<id>` – kundens personlige kort med QR-kode (kan legges på hjemskjermen)
- `/admin?phone=<nummer>` – adressen i kundens QR-kode. Er frisøren innlogget, åpnes kunden med én gang.
- `/admin` – frisøren scanner eller søker, stempler og nullstiller. Her ligger også QR-koden til salongen.

## Kom i gang

1. Kjør `supabase/schema.sql` i Supabase → SQL Editor.
   Har du allerede tabellen fra 8-klippsversjonen, kjør `supabase/oppdater-til-6-ruter.sql` i stedet.
2. Kopier `.env.example` til `.env.local` og fyll inn verdiene.
3. `npm install` og `npm run dev`

Kameraet virker bare over https (eller på `localhost`).

## Publisering

Importer repoet i Vercel og legg inn de samme variablene under Environment Variables.
Endrer du en variabel, må du publisere på nytt.
Skriv ut salong-QR-koden fra `/admin` på den endelige adressen: koden peker til adressen du er inne på.

## Sikkerhet

Appen bruker Supabase-nøkkelen bare på serveren, så den sendes aldri til nettleseren.
Med anon-nøkkelen gjelder likevel dette: den som får tak i nøkkelen, kan lese og endre alle kort.

Anbefalt før appen tas i bruk med ekte kunder:

1. Legg inn `SUPABASE_SERVICE_ROLE_KEY` (service role-/secret-nøkkelen fra Supabase). Appen bruker den da automatisk.
2. Steng anon-nøkkelen ute i SQL Editor:

   ```sql
   drop policy if exists "app_les" on public.cards;
   drop policy if exists "app_opprett" on public.cards;
   drop policy if exists "app_oppdater" on public.cards;
   revoke all on public.cards from anon;
   ```

   Kjører du `schema.sql` på nytt senere, åpnes tilgangen igjen.

Frisøren forblir innlogget i nettleseren i et halvt år. Mister du en telefon, bytt `ADMIN_PIN` og
publiser på nytt: da logges alle ut.

Velg også en lengre PIN enn fire siffer. Fem feil forsøk sperrer i 15 minutter, men
telleren ligger i minnet og kan nullstilles når serveren starter på nytt.
