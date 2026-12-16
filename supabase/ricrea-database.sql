-- RoleFit: ricrea l'intero database in un colpo solo.
-- Da incollare nel SQL Editor di un progetto Supabase NUOVO e VUOTO (Run).
-- Contiene, nell'ordine, tutte le migrazioni: migration.sql e da migration-2 a migration-10 (permessi e colonna test_history).
-- Eseguilo UNA volta sola, su un progetto vuoto.

-- ═══════════════════════════════════════════════════════
-- migration.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — schema profilazione (profiles + reports) con RLS
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).

-- profiles: 1 riga per utente, creata automaticamente al primo login
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now()
);

-- reports: N report per utente
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  report_json jsonb not null,            -- l'oggetto `report` completo
  aspiration text,
  current_role_eval jsonb,               -- risultato valutaRuoloAttuale (se presente)
  aspired_role_eval jsonb                 -- risultato valutaRuoloAspirato (se presente)
);

create index if not exists reports_user_id_created_idx
  on public.reports (user_id, created_at desc);

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.reports  enable row level security;

-- profiles: ogni utente vede/gestisce solo la propria riga
create policy "own profile select" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "own profile insert" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "own profile update" on public.profiles
  for update to authenticated using ((select auth.uid()) = id);

-- reports: ogni utente vede/gestisce solo i propri report
create policy "own reports select" on public.reports
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own reports insert" on public.reports
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own reports update" on public.reports
  for update to authenticated using ((select auth.uid()) = user_id);

-- crea la riga profiles automaticamente alla registrazione di un nuovo utente
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Hardening: impedisce di invocare la funzione come RPC pubblica
-- (/rest/v1/rpc/handle_new_user). Il trigger sopra continua a funzionare.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ═══════════════════════════════════════════════════════
-- migration-2-report-drafts.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — migrazione 2: bozze anonime del test (fix "report perso dopo il login")
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query) del progetto RoleFit.
-- Va applicata DOPO supabase/migration.sql.
--
-- A cosa serve: quando l'utente arriva al gate e chiede il magic link, salviamo gli
-- input del test come "bozza anonima". L'id della bozza viaggia dentro il link
-- (report.html?draft=<id>), quindi i dati tornano anche se il link si apre in un
-- altro browser/dispositivo. Al ritorno la bozza viene reclamata (letta + eliminata)
-- e da lì si genera e salva il report definitivo sull'account dell'utente.

-- Bozza anonima degli input del test, creata prima del login e reclamata dopo
create table if not exists public.report_drafts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  history jsonb not null,          -- rf_history (conversazione del test)
  activities jsonb,                -- rf_activities (risultati attività)
  aspiration text                  -- rf_aspiration (ruolo aspirato)
);

alter table public.report_drafts enable row level security;

-- Chiunque (anche non loggato) può CREARE una bozza; nessuno può leggerla direttamente.
drop policy if exists "anyone can create draft" on public.report_drafts;
create policy "anyone can create draft" on public.report_drafts
  for insert to anon, authenticated with check (true);

-- Reclamo sicuro: legge la bozza per id, la elimina, restituisce i dati.
-- L'id uuid non indovinabile funge da capability token. Solo utenti loggati.
create or replace function public.claim_report_draft(p_id uuid)
returns public.report_drafts
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.report_drafts;
begin
  select * into d from public.report_drafts where id = p_id;
  if not found then
    return null;
  end if;
  delete from public.report_drafts where id = p_id;
  return d;
end;
$$;

-- La funzione è invocabile solo da utenti autenticati (non via anon/pubblico).
revoke execute on function public.claim_report_draft(uuid) from public, anon;
grant  execute on function public.claim_report_draft(uuid) to authenticated;

-- Igiene: pulizia bozze vecchie (spam anon o link mai cliccati).
-- Eseguibile a mano ogni tanto, oppure schedulabile con pg_cron se disponibile:
-- delete from public.report_drafts where created_at < now() - interval '1 day';

-- ═══════════════════════════════════════════════════════
-- migration-3-aziende.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — schema lato aziende (test azienda + matching con i candidati)
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).
--
-- Nota sull'accesso: le aziende non hanno un login in questa fase (MVP di test).
-- L'inserimento è aperto (anon insert), la lettura NON è esposta via anon key:
-- il calcolo del matching e la lettura dei risultati passano sempre dal server
-- (api/azienda.js, con la service role key), mai da query dirette del browser.
-- Questo evita di esporre l'intera tabella reports (con dati dei candidati)
-- a chiunque abbia la chiave pubblica del progetto.

create table if not exists public.company_profiles (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  contact_name text,
  contact_email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.job_requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.company_profiles(id) on delete cascade,
  role_title text not null,
  test_history jsonb,       -- conversazione del test azienda (domande + risposte)
  target_profile jsonb,     -- { assi: {...}, focus: "...", settori: [...] }
  status text not null default 'active',
  created_at timestamptz not null default now()
);

create index if not exists job_requests_company_id_idx
  on public.job_requests (company_id, created_at desc);

alter table public.company_profiles enable row level security;
alter table public.job_requests enable row level security;

-- Inserimento libero (anon): creare un profilo azienda o una ricerca non
-- richiede login in questa fase.
create policy "anyone can create company profile" on public.company_profiles
  for insert to anon, authenticated with check (true);

create policy "anyone can create job request" on public.job_requests
  for insert to anon, authenticated with check (true);

-- Nessuna policy di SELECT per anon/authenticated: la lettura (profilo target
-- + candidati compatibili) avviene solo lato server con la service role key,
-- che bypassa RLS by design. Così i risultati (che includono email e profili
-- dei candidati) non sono raggiungibili con la sola chiave pubblica.

-- ═══════════════════════════════════════════════════════
-- migration-4-cv.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — CV del candidato (upload PDF + rigenerazione profilo)
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).

alter table public.profiles
  add column if not exists cv_path text,
  add column if not exists cv_updated_at timestamptz;

-- Bucket privato per i CV: nessun accesso pubblico diretto. Il download da
-- parte delle aziende avviene sempre tramite URL firmato generato lato server
-- (api/azienda.js, con la service role key), mai con la chiave pubblica.
-- file_size_limit e allowed_mime_types replicano lato server i controlli già
-- fatti dal frontend (solo PDF, max 10MB), come difesa in profondità.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cv', 'cv', false, 10485760, array['application/pdf'])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- RLS su storage.objects per il bucket 'cv': ogni utente autenticato può
-- caricare/leggere/sostituire/eliminare solo i file dentro la propria
-- cartella (il primo segmento del path deve coincidere col suo user id).
-- Il path usato dal frontend è sempre "<user_id>/cv.pdf".
create policy "own cv insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'cv' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "own cv select" on storage.objects
  for select to authenticated
  using (bucket_id = 'cv' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "own cv update" on storage.objects
  for update to authenticated
  using (bucket_id = 'cv' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "own cv delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'cv' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Nessuna policy di lettura per il ruolo anon: le aziende (che non hanno un
-- login) non possono mai leggere i file direttamente. Vedono il CV solo
-- tramite un URL firmato a scadenza generato da api/azienda.js con la
-- service role key, che bypassa RLS by design.

-- ═══════════════════════════════════════════════════════
-- migration-5-draft-fix.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — migrazione 5: le bozze del test non si cancellano più al primo tentativo
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).
--
-- BUG CORRETTO: claim_report_draft cancellava la bozza appena letta, prima
-- ancora che il report fosse stato generato e salvato con successo. Se la
-- generazione (chiamata a Claude) andava in timeout, o il salvataggio su
-- "reports" falliva per qualsiasi motivo, le risposte del test venivano
-- perse per sempre: ricaricare la pagina o ricliccare il link nella mail
-- non recuperava più nulla, perché la riga in report_drafts non c'era già più.
--
-- Ora la lettura NON cancella nulla: la bozza si elimina solo con la nuova
-- funzione delete_report_draft, chiamata dal frontend (js/report.js) SOLO
-- dopo che il report è stato generato E salvato con successo su "reports".
-- Nel frattempo la bozza resta comunque protetta: nessuna policy di SELECT
-- diretta per anon/authenticated, leggibile solo tramite questa funzione
-- (security definer), che richiede comunque di conoscere l'id (uuid non
-- indovinabile, generato lato client e mai esposto se non nel link email).

create or replace function public.claim_report_draft(p_id uuid)
returns public.report_drafts
language plpgsql
security definer
set search_path = ''
as $$
declare
  d public.report_drafts;
begin
  select * into d from public.report_drafts where id = p_id;
  return d; -- null se non esiste (link scaduto, mai creato, o già ripulito)
end;
$$;

create or replace function public.delete_report_draft(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.report_drafts where id = p_id;
end;
$$;

revoke execute on function public.delete_report_draft(uuid) from public, anon;
grant  execute on function public.delete_report_draft(uuid) to authenticated;

-- ═══════════════════════════════════════════════════════
-- migration-6-nome.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — nome del candidato (per rendere il test/report meno anonimi
-- dal secondo tentativo in poi, senza doverlo indovinare dall'email).
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).

alter table public.profiles
  add column if not exists nome text;

-- Nessuna nuova policy RLS necessaria: la colonna è coperta dalle policy
-- "own profile select/update" già esistenti sulla tabella profiles.

-- ═══════════════════════════════════════════════════════
-- migration-7-feedback.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — migrazione 7: tabella feedback documentata + correzioni prestazioni
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).
--
-- La tabella "feedback" (usata da js/feedback.js) esiste già nel database ma
-- non era mai stata registrata tra le migrazioni del repo: il "create table
-- if not exists" qui sotto la documenta e non modifica nulla se c'è già.
--
-- In più risolve i due avvisi del Performance Advisor di Supabase:
-- 1. manca un indice sulla foreign key report_id;
-- 2. le policy RLS chiamano auth.uid() riga per riga invece di una volta sola.
-- Nessun cambiamento di comportamento: stesse regole di accesso, più veloci.

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  report_id uuid not null references public.reports(id) on delete cascade,
  created_at timestamptz not null default now(),
  q1_rispecchio integer check (q1_rispecchio between 1 and 10),
  q2_ruoli integer check (q2_ruoli between 1 and 10),
  q3_domande integer check (q3_domande between 1 and 10),
  q4_coinvolgimento integer check (q4_coinvolgimento between 1 and 10),
  q5_fiducia integer check (q5_fiducia between 1 and 10),
  q6_consiglio integer check (q6_consiglio between 1 and 10),
  suggerimenti text,
  unique (user_id, report_id)
);

alter table public.feedback enable row level security;

create index if not exists feedback_report_id_idx on public.feedback (report_id);

drop policy if exists feedback_select_own on public.feedback;
create policy feedback_select_own on public.feedback
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists feedback_insert_own on public.feedback;
create policy feedback_insert_own on public.feedback
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- ═══════════════════════════════════════════════════════
-- migration-8-profilo.sql
-- ═══════════════════════════════════════════════════════
-- RoleFit — migrazione 8: profilo arricchito
-- Eseguire nel SQL editor di Supabase (Database → SQL editor → New query).
--
-- 1. job_matches: le ricerche aziendali in cui un candidato visibile è
--    comparso, e se l'azienda ha aperto il suo profilo. Le scrive solo il
--    server (api/azienda.js, service role); il candidato può solo leggere le
--    proprie righe, dalla sezione "Aziende e CV" del profilo.
-- 2. saved_roles: i ruoli che l'utente mette da parte dal banco di prova o
--    dal dizionario. Ognuno legge e gestisce solo i propri.
-- 3. Trigger che tiene profiles.email allineata quando l'utente cambia email
--    dalle impostazioni: api/azienda.js legge l'email da profiles, non da
--    auth.users, quindi senza questo le aziende vedrebbero quella vecchia.
--
-- Il sito funziona anche prima di eseguire questo file: le sezioni nuove
-- restano vuote finché le tabelle non esistono.

-- ─── 1. Ricerche in cui il candidato è comparso ─────────────────
create table if not exists public.job_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.job_requests(id) on delete cascade,
  role_title text,
  company_name text,
  match integer check (match is null or match between 0 and 100),
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  viewed_at timestamptz,
  unique (user_id, job_id)
);

create index if not exists job_matches_job_id_idx on public.job_matches (job_id);

alter table public.job_matches enable row level security;

drop policy if exists job_matches_select_own on public.job_matches;
create policy job_matches_select_own on public.job_matches
  for select to authenticated using ((select auth.uid()) = user_id);
-- Nessuna policy di scrittura: inserimenti e aggiornamenti arrivano solo
-- dal server con la service role key, che non passa dalle RLS.

-- ─── 2. Ruoli salvati ───────────────────────────────────────────
create table if not exists public.saved_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 1 and 120),
  settore text check (settore is null or char_length(settore) <= 120),
  match integer check (match is null or match between 0 and 100),
  nota text check (nota is null or char_length(nota) <= 1000),
  fonte text not null default 'banco' check (fonte in ('banco', 'dizionario')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Chiavi normalizzate: "Product Manager" e "product manager " sono lo
  -- stesso ruolo salvato. Servono al vincolo unique usato dall'upsert.
  nome_key text generated always as (lower(trim(nome))) stored,
  settore_key text generated always as (coalesce(lower(trim(settore)), '')) stored,
  unique (user_id, nome_key, settore_key)
);

alter table public.saved_roles enable row level security;

drop policy if exists saved_roles_select_own on public.saved_roles;
create policy saved_roles_select_own on public.saved_roles
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists saved_roles_insert_own on public.saved_roles;
create policy saved_roles_insert_own on public.saved_roles
  for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists saved_roles_update_own on public.saved_roles;
create policy saved_roles_update_own on public.saved_roles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists saved_roles_delete_own on public.saved_roles;
create policy saved_roles_delete_own on public.saved_roles
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ─── 3. Email del profilo allineata a quella di accesso ─────────
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

revoke execute on function public.handle_user_email_change() from public, anon, authenticated;

-- ═══════════════════════════════════════════════════════
-- migration-9-grant.sql
-- ═══════════════════════════════════════════════════════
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

-- ═══════════════════════════════════════════════════════
-- migration-10-test-history.sql
-- ═══════════════════════════════════════════════════════
-- Migrazione 10 — colonna reports.test_history.
--
-- Il sito salva con ogni report la conversazione del test (domande, risposte,
-- attività) in reports.test_history: serve per rigenerare il report con il CV,
-- per mostrare alle aziende le risposte non personali e per i test successivi
-- (js/supabase.js: saveReport e getLastTestHistory; api/cv.js e api/azienda.js).
-- La colonna era stata aggiunta a mano al primo progetto Supabase e non era
-- mai finita in una migrazione: su un progetto ricreato dagli script manca, e
-- l'inserimento del report risponde 400 ("Could not find the 'test_history'
-- column of 'reports' in the schema cache", codice PGRST204).
--
-- Si può rieseguire senza danni. I permessi (migrazione 9) valgono già: sono
-- concessi sulla tabella, quindi coprono anche le colonne nuove.

alter table public.reports add column if not exists test_history jsonb;

-- Fa rileggere subito lo schema alla Data API, senza aspettare.
notify pgrst, 'reload schema';
