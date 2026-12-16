# Ricreare il database di RoleFit su un nuovo progetto Supabase

Serve se il vecchio progetto (`tywckwehbitvxjxhldiv`) non è più raggiungibile.
**I report e gli account salvati nel vecchio progetto non si trasferiscono**:
si riparte da un database vuoto. Il codice resta uguale.

## 1. Crea il progetto
1. Entra su https://supabase.com/dashboard con l'account che vuoi usare d'ora in poi.
2. **New project** → nome `RoleFit`, piano gratuito, regione in Europa (Frankfurt o Ireland).
3. Scegli una password del database e conservala nel gestore password.
4. Attendi circa due minuti, finché il progetto è attivo.

## 2. Crea le tabelle
1. Nel progetto apri **SQL Editor** → **New query**.
2. Incolla tutto il contenuto di `supabase/ricrea-database.sql` e premi **Run**.
3. Deve finire con "Success". Si esegue **una volta sola**.
4. Lo script comprende i permessi della Data API (`migration-9-grant.sql`): nei progetti nuovi le tabelle create dal SQL Editor non sono accessibili senza questi GRANT e ogni richiesta risponde "permission denied for table ..." (codice 42501). Su un progetto già creato senza di loro basta eseguire solo `supabase/migration-9-grant.sql`, che si può rieseguire senza danni.
5. Lo script comprende anche `migration-10-test-history.sql`: la colonna `reports.test_history`, che nel primo progetto era stata aggiunta a mano. Senza, il salvataggio del report risponde 400 (PGRST204). Su un progetto già creato basta eseguire solo quel file.

## 3. Configura gli accessi (magic link)
In **Authentication**:
- **URL Configuration** → *Site URL*: `https://role-fit-beta.vercel.app`
- **URL Configuration** → *Redirect URLs*: aggiungi `https://role-fit-beta.vercel.app/**`
- **Emails / SMTP**: se prima le mail partivano da Gmail, va rimessa la stessa
  configurazione. Senza, Supabase manda poche mail all'ora e il magic link
  può non arrivare.

## 4. Copia le chiavi
In **Project Settings → API Keys** trovi:
- **Project URL** (`https://xxxx.supabase.co`)
- **Publishable key** (`sb_publishable_...`): pubblica, si può condividere
- **Secret key** (o `service_role`): **segreta**, non va mai scritta in chat né nel codice

## 5. Collega Vercel
In Vercel → progetto RoleFit → **Settings → Environment Variables**, aggiorna
(per Production, Preview e Development):

| Nome | Valore |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_ANON_KEY` | Publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret key |

Poi **Deployments → ⋯ → Redeploy** sull'ultimo deploy.

## 6. Aggiorna il codice
Servono solo il Project URL e la Publishable key (entrambi pubblici):
- `js/supabase.js`: costanti `SUPABASE_URL` e `SUPABASE_ANON_KEY`
- `.mcp.json`: il valore di `project_ref`

## 7. Prova
1. Fai un test fino al risultato e chiedi il link per email: deve portare al report.
2. Apri `/api/keepalive`: deve rispondere `"ok":true` (dopo il merge della PR del controllo giornaliero).
