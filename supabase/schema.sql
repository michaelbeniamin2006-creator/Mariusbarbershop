-- Marius barbershop: digitalt stempelkort
-- Lim inn alt i Supabase > SQL Editor og trykk Run. Trygt å kjøre flere ganger.

create table if not exists public.cards (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 80),
  phone         text not null unique check (phone ~ '^\+[0-9]{8,15}$'),
  stamps        smallint not null default 0,
  last_stamp_at timestamptz,
  created_at    timestamptz not null default now()
);

-- Fem betalte klipp, det sjette er gratis.
alter table public.cards drop constraint if exists cards_stamps_check;
update public.cards set stamps = 5 where stamps > 5;
alter table public.cards add constraint cards_stamps_check check (stamps between 0 and 5);

alter table public.cards enable row level security;

-- Appens server får lese, opprette og oppdatere kort. Ingen kan slette.
revoke all on public.cards from anon, authenticated;
grant select, insert, update on public.cards to anon;
grant all on public.cards to service_role;

drop policy if exists "app_les" on public.cards;
drop policy if exists "app_opprett" on public.cards;
drop policy if exists "app_oppdater" on public.cards;

create policy "app_les" on public.cards for select to anon using (true);
create policy "app_opprett" on public.cards for insert to anon with check (stamps = 0);
create policy "app_oppdater" on public.cards for update to anon using (true) with check (true);
