# Duo

Appli privée (PWA iPhone) pour Yoel et Shirelle. Règles : `CLAUDE.md`. Fonctionnel : `CAHIER_DES_CHARGES.md`.

**État : étapes 0 et 1 du plan codées** (squelette PWA, « Qui es-tu ? », code à 6 chiffres, « Ma page », base Supabase avec RLS, script de seed). Le chat IA (étape 2) et la suite ne sont pas encore faits.

> Les captures `maquettes/ecrans/` et les photos ne sont **pas** dans le repo (elles montrent vos photos privées). Garde-les sur ton ordinateur.

## Mise en route (une seule fois)

1. **Supabase** (supabase.com, offre gratuite) : crée un projet.
   - SQL Editor › colle `supabase/migrations/20261203000000_init.sql` › Run.
   - Authentication › Sign In / Providers › **désactive « Allow new users to sign up »** (personne d'autre ne peut créer de compte).
   - Authentication › Providers › Email : désactive « Confirm email ».
   - Project Settings › API : récupère l'URL, la clé `anon` et la clé `service_role`.
2. Dans `duo/`, copie `.env.example` en `.env.local` et remplis les 3 variables Supabase.
3. Crée les comptes et envoie les photos (le dossier `photos/` du zip, gardé **hors du repo**). Choisis vos deux codes ici, ils ne sont écrits nulle part ailleurs :
   ```bash
   npm install
   SEED_CODE_YOEL=xxxxxx SEED_CODE_SHIRELLE=yyyyyy \
     node --env-file=.env.local scripts/seed-users.ts ~/chemin/vers/photos
   ```
4. **Vercel** (offre Hobby) : importe le repo GitHub, **Root Directory = `duo`**, ajoute les variables de `.env.local` (Settings › Environment Variables), déploie.
5. Sur chaque iPhone : ouvre l'URL dans Safari › Partager › « Sur l'écran d'accueil ».

## Commandes

```bash
npm run dev     # serveur local
npm run build   # build de production
npm run lint
```

## Organisation

| Chemin | Rôle |
|---|---|
| `app/page.tsx` | « Qui es-tu ? » + diaporama |
| `app/code/[person]` + `components/CodePad.tsx` | Pavé du code, « Rester connecté(e) », pause après 5 codes faux |
| `app/(app)/` | Pages protégées + barre d'onglets (`components/Session.tsx` vérifie la session) |
| `lib/supabase/client.ts` | Client Supabase ; la session ne survit à la fermeture de l'appli que si « Rester connecté(e) » est activé |
| `lib/photos.ts` | Photos via URL signées (2 min), copie gardée sur l'iPhone pour l'écran d'entrée |
| `lib/device.ts` | Réglages propres à l'iPhone (rester connecté, compteur de codes faux) |
| `supabase/migrations/` | Tables, RLS, bucket privé `photos` |
| `scripts/seed-users.ts` | Création des 2 comptes et envoi des photos |
