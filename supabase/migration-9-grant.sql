-- Migrazione 9 — permessi della Data API (GRANT) sulle tabelle di RoleFit.
--
-- Perché: nei progetti Supabase nuovi, le tabelle create dal SQL Editor NON
-- vengono più esposte in automatico ai ruoli della Data API (anon,
-- authenticated, service_role). Senza GRANT ogni richiesta risponde
-- "permission denied for table ..." (SQLSTATE 42501), anche con la chiave
-- segreta e con la RLS attiva: è un controllo che viene PRIMA della RLS.
--
-- Cosa fa: concede solo i permessi che il sito usa davvero. La RLS non si
-- tocca: i GRANT dicono quali operazioni un ruolo può provare, le policy
-- decidono su quali righe. Dove non serve, anon non ha nessun permesso.
--
-- Si può rieseguire senza danni: azzera i permessi di anon/authenticated sulle
-- tabelle del sito e li riassegna, ogni volta, nello stesso stato.
-- Non contiene chiavi né dati.

-- ─── Schema ────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated, service_role;

-- ─── Punto di partenza: nessun permesso per anon e authenticated ─
revoke all on table
  public.profiles, public.reports, public.report_drafts,
  public.company_profiles, public.job_requests, public.job_matches,
  public.saved_roles, public.feedback
from anon, authenticated;

-- ─── authenticated: chi ha fatto l'accesso, solo sulle proprie righe (RLS) ─
-- profili e report: leggere, creare, aggiornare i propri
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.reports  to authenticated;
-- ruoli salvati: anche togliere
grant select, insert, update, delete on public.saved_roles to authenticated;
-- feedback: lasciare e rileggere il proprio
grant select, insert on public.feedback to authenticated;
-- ricerche delle aziende in cui compare il candidato: sola lettura
grant select on public.job_matches to authenticated;
-- bozze del test: solo creare (si leggono e si cancellano dalle funzioni sotto)
grant insert on public.report_drafts to authenticated;

-- ─── anon: chi non ha ancora fatto l'accesso ───────────────────
-- Solo salvare la bozza del test prima dell'email. Nessuna lettura.
grant insert on public.report_drafts to anon;
-- company_profiles e job_requests: nessun permesso. I test azienda passano
-- da /api/azienda con la chiave segreta, non dal browser.

-- ─── service_role: i server (/api) ─────────────────────────────
-- Bypassa la RLS per design, ma i GRANT servono lo stesso.
grant select, insert, update, delete on table
  public.profiles, public.reports, public.report_drafts,
  public.company_profiles, public.job_requests, public.job_matches,
  public.saved_roles, public.feedback
to service_role;

-- ─── Funzioni ──────────────────────────────────────────────────
-- Reclamare/cancellare la bozza: solo utenti con l'accesso fatto (e i server).
revoke execute on function public.claim_report_draft(uuid)  from public, anon;
revoke execute on function public.delete_report_draft(uuid) from public, anon;
grant  execute on function public.claim_report_draft(uuid)  to authenticated, service_role;
grant  execute on function public.delete_report_draft(uuid) to authenticated, service_role;
-- Funzioni dei trigger: nessuno le chiama dalla Data API.
revoke execute on function public.handle_new_user()          from public, anon, authenticated;
revoke execute on function public.handle_user_email_change() from public, anon, authenticated;
