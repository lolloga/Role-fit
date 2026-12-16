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
