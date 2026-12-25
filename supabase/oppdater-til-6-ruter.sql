-- Kjør denne hvis tabellen ble opprettet mens kortet hadde 8 klipp.
-- Kunder med mer enn 5 klipp får gratisklippet klart til bruk.

begin;
alter table public.cards drop constraint if exists cards_stamps_check;
update public.cards set stamps = 5 where stamps > 5;
alter table public.cards add constraint cards_stamps_check check (stamps between 0 and 5);
commit;
