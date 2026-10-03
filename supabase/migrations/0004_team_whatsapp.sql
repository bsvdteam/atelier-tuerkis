-- WhatsApp-Nummer pro Team-Mitglied: daraus entstehen die Personen im
-- WhatsApp-Fenster der Website (leer = Person erscheint nicht).
alter table public.team_members
  add column if not exists whatsapp text;

-- Bisherige Atelier-Nummer gehört Elena.
update public.team_members
  set whatsapp = '+41 79 656 11 26'
  where name = 'Elena Borlini' and (whatsapp is null or whatsapp = '');
