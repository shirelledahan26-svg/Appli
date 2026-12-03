# CLAUDE.md — Appli couple (nom provisoire : Duo)

## Contexte
Appli privée pour UN seul couple : Yoel et Shirelle, chacun sur son iPhone. Pas de commercialisation. Budget : 0 €.
À l'ouverture : écran « Qui es-tu ? » (cartes Yoel / Shirelle avec leurs photos + diaporama de photos du couple), code à 6 chiffres, puis la page personnelle de chacun : sa photo en haut, son chat privé avec l'IA juste en dessous.
But : aider le couple à mieux communiquer, désamorcer les disputes et devenir de meilleurs partenaires, pour que le couple dure.
L'IA est « prof + médiatrice ». Elle s'appuie sur :
- la psychologie du couple (Gottman, communication non violente de Rosenberg) ;
- les cours du Rav Yehia Benchetrit, à partir des notes enregistrées dans l'appli.

Le cahier des charges complet est dans `CAHIER_DES_CHARGES.md`. Lis-le avant chaque étape.
Les maquettes validées sont dans `maquettes/` : les captures PNG sont la référence visuelle, à reproduire fidèlement (mise en page, textes, couleurs). Commence par `A-LIRE-EN-PREMIER.md`.

## Stack (ne pas changer sans me demander)
- Next.js (App Router) + TypeScript + Tailwind CSS, police Nunito via `next/font`
- PWA installable sur iPhone via Safari > Partager > « Sur l'écran d'accueil » (manifest, service worker, icônes, `display: standalone`). Pas d'App Store, pas de Mac.
- Supabase (offre gratuite) : auth (email interne + code à 6 chiffres comme mot de passe), Postgres, Row Level Security (RLS) partout, Storage avec bucket privé `photos`
- IA : API Mistral (offre gratuite), SDK `@mistralai/mistralai`, appelée côté serveur uniquement (route handlers Next.js), réponses en streaming
- Pas de 3D : les avatars sont les vraies photos (pas de three.js)
- Déploiement : Vercel (offre Hobby gratuite), relié au repo GitHub **privé**
- Aucun service payant. Si une solution nécessite de payer, propose une alternative gratuite.

## Règles non négociables
1. `MISTRAL_API_KEY` et `SUPABASE_SERVICE_ROLE_KEY` ne sont JAMAIS envoyées au navigateur. Aucun import de ces variables dans un composant client.
2. RLS activée sur toutes les tables. Un utilisateur ne lit jamais les messages privés de l'autre, même via une requête directe.
3. Le texte brut d'une dispute n'est jamais montré au partenaire. Seuls les résumés validés par leur auteur sont partagés.
4. Ne jamais logger le contenu des messages.
5. L'IA n'attribue au Rav Benchetrit QUE des idées présentes dans la table `course_passages`. Jamais d'invention, jamais de citation inventée, même dans des données de test.
6. L'IA ne propose ni n'évoque jamais la séparation. Elle cherche toujours à réparer.
7. Pas de longues citations des livres : les principes sont reformulés avec nos propres mots.
8. Interface 100 % en français, tutoiement, ton avec de l'humour léger. Code, variables et commits en anglais.
9. Mobile d'abord : tout est conçu et testé en largeur 390 px. Respecter les safe areas iOS.
10. Les photos du couple sont privées : jamais commitées dans le repo, jamais publiques. Bucket Supabase privé, accès réservé aux deux comptes, URL signées.
11. Couleurs : vert forêt pour Yoel, lavande pour Shirelle (valeurs exactes dans le §7 du cahier des charges).

## Façon de travailler
- Une étape du plan à la fois (section « Plan par étapes » du cahier des charges). Ne pas anticiper les étapes suivantes.
- Avant de coder une étape : résume en 5 lignes max ce que tu vas faire. Pose une question seulement si c'est bloquant ; sinon fais le choix le plus simple et dis lequel.
- Pour chaque écran, compare ton rendu à la capture correspondante dans `maquettes/ecrans/`.
- À la fin de chaque étape : vérifie les critères d'acceptation, lance `npm run build` et `npm run lint`, corrige, puis commit.
- Code simple et lisible. Pas de dépendance sans raison.
- Si une variable d'environnement manque, dis exactement laquelle et où la récupérer.

## Commandes
- `npm run dev` — serveur local
- `npm run build` — build de production
- `npm run lint` — lint

## Variables d'environnement (`.env.local`, à recopier dans Vercel)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement)
- `MISTRAL_API_KEY` (serveur uniquement)
- `MISTRAL_MODEL` (par défaut `mistral-large-latest` ; vérifier le nom exact dans la console Mistral)
