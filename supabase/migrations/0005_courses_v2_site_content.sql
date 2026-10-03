-- ============================================================================
-- Kurse v2 + Seiten-Inhalte
-- Enthält auch 0004 (idempotent), falls diese noch nicht ausgeführt wurde.
-- ============================================================================

-- 0004: WhatsApp-Nummer pro Team-Mitglied
alter table public.team_members add column if not exists whatsapp text;
update public.team_members
  set whatsapp = '+41 79 656 11 26'
  where name = 'Elena Borlini' and (whatsapp is null or whatsapp = '');

-- Neue Zielgruppen: Jugendliche + "Für alle" (ohne Altersgrenze)
alter table public.courses drop constraint if exists courses_audience_check;
alter table public.courses add constraint courses_audience_check
  check (audience in ('erwachsene', 'jugendliche', 'kinder', 'alle'));

-- Uhrzeit strukturiert (gilt für alle Kalendertermine des Kurses), "HH:MM"
alter table public.courses add column if not exists time_start text;
alter table public.courses add column if not exists time_end text;

-- Externe Kursleitung (nicht im Team): {"name": "...", "role": "...", "image": "..."}
alter table public.courses add column if not exists instructor_external jsonb;

-- Bilder & Inhalte pro Seiten-Abschnitt (z.B. "atelier.geschichte" -> ["url", ...])
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
drop policy if exists "site_content_read" on public.site_content;
create policy "site_content_read" on public.site_content for select using (true);
drop policy if exists "site_content_write" on public.site_content;
create policy "site_content_write" on public.site_content
  for all using (public.is_admin()) with check (public.is_admin());

-- Shop: Portokosten pro Produkt (leer = nur Abholung / nach Absprache)
alter table public.products add column if not exists shipping text;
