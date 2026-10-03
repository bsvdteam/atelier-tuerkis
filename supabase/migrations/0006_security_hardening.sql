-- Sicherheits-Hinweise des Supabase-Advisors
-- 1) Trigger-Funktion darf nicht per API (rpc) aufrufbar sein
revoke execute on function public.handle_new_user() from public, anon, authenticated;
-- 2) Fester search_path für die updated_at-Funktion
alter function public.touch_updated_at() set search_path = '';
-- Hinweis: public.is_admin() bleibt für anon/authenticated ausführbar –
-- die RLS-Policies brauchen das (liefert nur true/false für den eigenen Login).
