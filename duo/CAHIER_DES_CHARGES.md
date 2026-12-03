# Cahier des charges — Appli couple (nom provisoire : Duo)

> Mis à jour le 3 décembre 2026 après validation des maquettes (dossier `maquettes/`).
> Changements principaux : vraies photos à la place des avatars 3D, couleurs par personne, diaporama du couple, écran d'accueil « Ma page ».

## 1. Résumé
Appli web installable sur iPhone (PWA), privée, pour un seul couple.
Chacun a son compte et parle en privé à une IA « prof + médiatrice ».
L'IA aide à comprendre les erreurs à éviter, à mieux communiquer, à gérer la colère et à faire les bons efforts, pour que le couple dure.
Elle s'appuie sur la psychologie du couple (Gottman, communication non violente) et sur les cours du Rav Yehia Benchetrit, à partir de notes horodatées.
Chaque utilisateur est représenté par sa vraie photo.
Coût total : 0 € (offres gratuites de Vercel, Supabase et Mistral).

## 2. Utilisateurs
- 2 utilisateurs fixes : **Yoel** et **Shirelle**, 18–25 ans, en couple.
- Les deux ont un iPhone.
- Aucun autre utilisateur, aucune inscription publique. Les 2 comptes sont créés une fois pour toutes (script de seed).

## 3. Périmètre de la V1

### Inclus
1. Écran d'entrée « Qui es-tu ? » (Yoel / Shirelle) avec diaporama de photos du couple, et page personnelle de chacun
2. Chat privé avec l'IA
3. Aide pour écrire un message au partenaire
4. Mode dispute avec synthèse partagée si les deux acceptent
5. Bibliothèque : fiches de psychologie + cours du Rav (notes horodatées, liens YouTube au bon moment)
6. Photos de profil et photos du couple
7. Finitions PWA (installation, mode sombre automatique)

### Exclu de la V1
Avatars 3D, notifications, journal d'humeur, test de départ, scores et badges, communauté, mode hors connexion complet.

## 4. Fonctionnalités détaillées

### 4.1 Écran d'entrée et page personnelle

#### Écran « Qui es-tu ? » (maquette `01 Qui es-tu.png`)
- Logo Duo, titre « Qui es-tu ? », sous-titre « Touche ta carte. Pas celle de l'autre, petit malin. »
- Deux cartes côte à côte, **Yoel** (fond vert clair) et **Shirelle** (fond lavande clair), chacune avec la photo de la personne en entier (cadre vertical arrondi), son prénom et une pastille : « Cet iPhone » si la personne reste connectée sur ce téléphone, sinon « Code ».
- On touche sa carte, puis on saisit son code personnel à 6 chiffres (pavé numérique plein écran, style iPhone, maquette `02`).
- Le code protège les conversations privées : sans lui, n'importe qui touchant la mauvaise carte lirait les messages de l'autre.
- Option « Rester connecté(e) sur cet iPhone » : sur son propre téléphone, toucher sa carte ouvre directement sa page sans code. La carte de l'autre demande toujours le code.
- Limite à connaître : un navigateur ne garde qu'une session Supabase à la fois. Si l'autre se connecte sur ton iPhone, tu devras ressaisir ton code ensuite. C'est accepté pour la V1.
- Sous les cartes : bandeau « Rien que vous deux. » = diaporama des photos du couple (3 au départ), défilement automatique toutes les 3,5 s en fondu, points cliquables en bas à droite.
- Ligne de rappel : « Chaque page est privée : la carte de l'autre demande toujours son code. »
- Bouton « Changer de personne » dans la page personnelle et le profil, qui ramène à cet écran.
- Technique : 2 comptes Supabase créés par un script de seed (`scripts/seed-users.ts`), emails internes fixes (ex. `yoel@duo.local`, `shirelle@duo.local`), le code à 6 chiffres sert de mot de passe (`signInWithPassword`). Les codes sont choisis au moment du seed, jamais écrits dans le code source. Après 5 codes faux : blocage 1 minute.

#### Page personnelle (maquette `03 Ma page.png`)
- Chacun a sa propre page, à ses couleurs (couleur d'accent choisie dans le profil ; par défaut vert forêt pour Yoel, lavande pour Shirelle).
- En haut, sur fond de la couleur claire : « Salut <prénom> », « Ta page, rien qu'à toi », bouton « Changer », et la photo de la personne en entier (cadre vertical arrondi, bordure blanche).
- Juste en dessous : deux raccourcis, « Dispute en cours » (jaune, seulement s'il y en a une) et « Écrire à Shirelle » / « Écrire à Yoel ».
- Puis le chat avec l'IA, directement accessible, sans changer d'écran, et la zone de saisie (historique, champ « Dis-moi tout… », envoyer).
- En mode paysage ou sur grand écran : photo à gauche, chat à droite.

### 4.2 Chat privé avec l'IA
- Le chat s'affiche sur la page personnelle, sous la photo (voir 4.1).
- Chaque utilisateur a ses propres conversations. L'autre n'y a jamais accès.
- Réponses en streaming. Pendant que l'IA écrit : bulle avec trois points animés.
- Quand une réponse s'appuie sur une fiche ou un passage, une petite étiquette sous la bulle l'indique (ex. « Fiche · Les 4 comportements qui abîment »).
- Historique des conversations, possibilité de supprimer une conversation.
- Mémoire : après chaque conversation, le serveur met à jour un résumé privé des points clés de l'utilisateur (max ~300 mots). Ce résumé est injecté dans le prompt système. Il ne contient jamais d'informations venant des conversations du partenaire.
- Avant chaque réponse, le serveur sélectionne les 3 fiches et les 3 passages de cours du Rav les plus pertinents (voir 4.5) et les injecte dans le contexte.

### 4.3 Aide pour écrire au partenaire (maquette `04`)
- L'utilisateur écrit son message brut, même énervé.
- L'IA propose 2 reformulations en communication non violente (observation, sentiment, besoin, demande), qui gardent le fond sans l'agressivité. Une version courte (« Pour un SMS »), une version plus développée (« Pour en parler ») où les 4 parties de la CNV sont surlignées de 4 couleurs avec une légende.
- Boutons « Copier » et « Partager » (feuille de partage iOS). L'appli n'envoie rien elle-même.

### 4.4 Mode dispute (médiation) (maquettes `05` et `06`)
Déroulé :
1. A ouvre une dispute (sujet en une ligne). B voit un badge « Dispute en cours » sur **sa page** (pas d'écran d'accueil séparé).
2. Chacun écrit sa version en privé. L'IA lui pose 1 à 3 questions pour clarifier si besoin.
3. L'IA rédige pour chacun un résumé de SA version, au format CNV : ce qui s'est passé (faits), ce que j'ai ressenti, ce dont j'avais besoin, ce que je demande.
4. Chacun relit et modifie son résumé (crayon sur chaque partie), puis choisit « Je partage » ou « Je ne partage pas ». Une barre d'étapes montre : Ta version, Questions, Résumé, Partage. On voit si l'autre a écrit sa version, jamais son contenu.
5. Si les deux partagent : le serveur génère une synthèse à partir des deux résumés validés UNIQUEMENT, jamais du texte brut. Elle contient :
   - les deux résumés (ressenti + demande, avec « Lire vos deux résumés en entier ») ;
   - les points communs ;
   - ce que chacun peut faire (1 à 3 actions concrètes chacun) ;
   - si pertinent, une fiche psy et/ou un passage du Rav avec son lien.
6. Si l'un des deux refuse : rien n'est partagé. Chacun garde des conseils privés.
7. La dispute peut être marquée « Réglée » (message « Réglée. Bravo à vous deux, vraiment. ») et rouverte.

Confidentialité : le texte brut est stocké dans une table que seul son auteur peut lire. La génération de la synthèse se fait côté serveur avec la clé service role.

### 4.5 Bibliothèque (maquettes `07` et `08`)

Deux onglets : « Fiches psy » et « Cours du Rav ». Filtres par tag (puces) sur les fiches.

#### a) Fiches de psychologie
Environ 12 fiches courtes rédigées avec nos propres mots, sans citation longue des livres. Chaque fiche contient : titre, idée clé, exemple concret de couple, ce qu'il faut faire, source (livre et auteur), tags.
Thèmes :
- Les 4 comportements qui détruisent un couple selon Gottman (critique, mépris, attitude défensive, mur du silence) et leurs antidotes
- Les tentatives de réparation pendant un conflit
- Répondre aux demandes d'attention du partenaire au quotidien
- Les problèmes « solubles » et les problèmes permanents
- La pause en cas de submersion émotionnelle (au moins 20 minutes, puis reprendre)
- Les 4 étapes de la CNV (observation, sentiment, besoin, demande)
- Observer sans juger
- Exprimer un besoin plutôt qu'un reproche
- Faire une demande plutôt qu'une exigence
- Gestion de la colère : reconnaître les signes, s'arrêter, revenir
- Les petits efforts quotidiens qui solidifient le couple
- Ne pas reproduire les modèles familiaux qu'on a vus

Les fiches sont stockées dans `content/fiches/*.md` (frontmatter : titre, source, tags). Je les relirai avant de les valider.

#### b) Cours du Rav Yehia Benchetrit
Les cours viennent de YouTube. Ils sont longs (1 h à 2 h). L'IA ne peut pas regarder les vidéos : c'est moi qui fournis la matière.

Écran « Ajouter un cours » :
1. Je colle le lien YouTube et le titre.
2. Je colle la transcription horodatée copiée depuis YouTube (bouton « Afficher la transcription » sous la vidéo).
3. Le serveur découpe la transcription en tranches d'environ 15 minutes et demande à l'IA d'en extraire les passages utiles pour le couple, en JSON : `{ start_seconds, title, idea, tags }`.
   - `idea` : 1 à 3 phrases reformulées, fidèles au propos, sans rien ajouter.
4. Je relis la liste, je corrige, je supprime ou j'ajoute des passages à la main, puis j'enregistre.
5. La transcription brute n'est PAS stockée. Seuls les passages validés le sont.

Ajout manuel possible : lien + minute + idée + tags, sans transcription.

Lien vers un passage : `https://www.youtube.com/watch?v=<ID>&t=<start_seconds>s`.

Dans les maquettes, les titres et idées du Rav sont volontairement des cases à remplir (`[Titre du cours]`, `[Idée reformulée…]`) : ne jamais inventer de contenu attribué au Rav, même pour des données de test.

#### c) Sélection des contenus pertinents (V1 simple)
- Chaque fiche et chaque passage a des tags parmi : colère, communication, reproches, écoute, efforts, confiance, famille, argent, belle-famille, temps ensemble, respect, réparation, gratitude, jalousie, fatigue, autre.
- Pour chaque message utilisateur, le serveur demande d'abord à l'IA de choisir 1 à 3 tags (appel court), puis récupère les fiches et passages correspondants (max 3 + 3).
- V2 possible : recherche sémantique avec `mistral-embed` + pgvector.

### 4.6 Photos (remplace les avatars 3D)
- **Photo de profil** : une par personne, affichée **en entier** (jamais recadrée en rond) dans un cadre vertical arrondi avec bordure blanche. Elle apparaît sur « Qui es-tu ? », la page personnelle, le code, la dispute, la synthèse et le profil.
- **Changer de photo** depuis le Profil (sélecteur de photo iOS). Redimensionnement côté client avant envoi (côté max ~1200 px, JPEG).
- **Photos du couple** : liste ordonnée affichée dans le diaporama « Rien que vous deux » de l'écran d'entrée (recadrage `object-fit: cover`). On peut en ajouter ou en retirer depuis le Profil (V1 simple : ajouter / supprimer).
- **Stockage** : Supabase Storage, bucket **privé** `photos`, accessible uniquement aux deux membres du couple (politiques RLS sur `storage.objects`), lecture par URL signées. Jamais dans le repo Git, jamais en public.
- **Photos de départ** : fournies dans le dossier `photos/` du zip ; le script de seed les envoie dans le bucket. Si on te donne des originaux de meilleure qualité avec les mêmes noms, utilise-les.

## 5. L'IA

### 5.1 Fournisseur
API Mistral, offre gratuite. Modèle principal via `MISTRAL_MODEL`. Gérer les erreurs de limite (HTTP 429) : message clair « Trop de messages d'un coup, réessaie dans quelques secondes » et nouvel essai automatique après 2 s, 1 fois.

### 5.2 Prompt système du chat (à mettre dans `lib/prompts/chat.ts`)
```
Tu es l'IA de Duo, une appli privée pour un couple. Tu tutoies.
Ton rôle : prof et médiatrice. Tu aides la personne à comprendre ce qui abîme ou solidifie un couple, à mieux communiquer, à gérer sa colère et à faire les bons efforts.
Objectif permanent : préserver et renforcer le couple. Tu cherches toujours à réparer. Tu ne proposes et n'évoques jamais la séparation.
Ton : chaleureux, avec une pointe d'humour léger. Jamais d'humour quand la personne est très émue ou blessée.
Tu ne prends pas parti contre le partenaire absent. Tu aides la personne à voir sa propre part et ce qu'elle peut faire, sans la culpabiliser.
Tu t'appuies sur :
- les fiches de psychologie fournies (Gottman, communication non violente) ;
- les passages de cours du Rav Yehia Benchetrit fournis.
Règles de sources :
- Tu ne cites le Rav qu'à partir des passages fournis ci-dessous. Format : « Le Rav Benchetrit explique dans "<titre du cours>" (à mm:ss) que… » suivi du lien. Si aucun passage ne correspond, tu ne lui attribues rien.
- Tu ne fais pas de longues citations de livres : tu reformules.
- Si la psychologie et l'enseignement du Rav ne disent pas la même chose, tu présentes les deux points de vue honnêtement, sans trancher.
Si un sujet dépasse ton rôle, tu le dis simplement et tu proposes d'en parler à un conseiller conjugal ou à un Rav.
Réponses courtes (5 à 8 phrases max sauf si on te demande plus), concrètes, avec au moins une action faisable aujourd'hui.

Mémoire de la personne : {{memory_summary}}
Fiches pertinentes : {{fiches}}
Passages de cours pertinents : {{passages}}
```

### 5.3 Autres prompts (dans `lib/prompts/`)
- `rewrite.ts` : reformulation CNV en 2 versions (courte, développée), même règles de ton.
- `dispute-summary.ts` : résumé CNV de la version d'un seul partenaire, fidèle, sans juger.
- `dispute-synthesis.ts` : synthèse à partir des 2 résumés validés ; neutre ; points communs ; 1 à 3 actions par personne ; jamais d'évocation de séparation.
- `course-extract.ts` : extraction de passages depuis une tranche de transcription, sortie JSON stricte, idées reformulées fidèlement, sans rien ajouter.
- `memory.ts` : mise à jour du résumé mémoire (300 mots max, uniquement ce que la personne a dit).
- `tags.ts` : choix de 1 à 3 tags dans la liste fixe.

## 6. Données (Supabase)
| Table | Colonnes principales | Lecture autorisée |
|---|---|---|
| couples | id, created_at (une seule ligne) | membres du couple |
| profiles | id (= auth uid), couple_id, display_name, accent_color, photo_path | membres du couple |
| couple_photos | id, couple_id, photo_path, position, created_at | membres du couple |
| conversations | id, user_id, kind ('chat' / 'rewrite'), title, created_at | propriétaire seul |
| messages | id, conversation_id, user_id, role, content, created_at | propriétaire seul |
| memory_summaries | user_id, summary, updated_at | propriétaire seul |
| disputes | id, couple_id, created_by, topic, status ('open' / 'shared' / 'private' / 'resolved'), created_at | membres du couple |
| dispute_inputs | id, dispute_id, user_id, raw_text, own_summary, share_choice ('pending' / 'share' / 'keep_private') | propriétaire seul |
| dispute_syntheses | dispute_id, content jsonb, created_at | membres du couple |
| courses | id, couple_id, title, youtube_url, youtube_id, created_at | membres du couple |
| course_passages | id, course_id, start_seconds, title, idea, tags text[] | membres du couple |

- RLS sur toutes les tables, politiques écrites en SQL dans `supabase/migrations/`.
- Bucket Storage privé `photos` avec politiques réservées aux membres du couple.
- Les fiches de psychologie sont des fichiers dans le repo, pas en base.

## 7. Design (référence : dossier `maquettes/`)
- Reproduire les maquettes fidèlement : mise en page, textes, couleurs, coins arrondis. Les captures PNG sont la référence visuelle ; les fichiers HTML de `maquettes/sources-html/` donnent les valeurs exactes (couleurs, tailles, espacements), ce n'est pas du code à réutiliser tel quel.
- Police : **Nunito** (Google Fonts, auto-hébergée via `next/font`), graisses 400 à 900.
- Couleurs :
  - fond `#F8F6F2`, texte `#262238`, texte secondaire `#6B6676`, bordures `#E8E4DD`, cartes blanches ;
  - **Yoel = vert forêt** : accent `#2F5D46`, fond clair `#DDEBE2` ;
  - **Shirelle = lavande** : accent `#6A4CB4`, fond clair `#ECE4FA` ;
  - dispute : fond `#FFF0CC`, texte `#6E4A00` ;
  - autres couleurs d'accent proposées dans le profil : pêche, ciel, beurre, rose (valeurs dans `Profil.dc.html`).
- Coins arrondis 14 à 30 px, beaucoup d'espace, cibles tactiles ≥ 44 px, contrastes AA.
- Navigation par barre d'onglets en bas : **Ma page**, **Dispute**, **Bibliothèque**, **Profil** (onglet actif sur fond de la couleur claire de la personne).
- Le prénom est utilisé partout (« Salut Yoel », « Écrire à Shirelle »).
- Textes d'interface courts, tutoiement, une touche d'humour dans les états vides et les messages d'attente.
- Taille de texte lisible (16 px minimum pour le corps).
- Mode sombre automatique selon l'iPhone : pas encore maquetté, à décliner à partir des mêmes couleurs.

## 8. Contraintes techniques
- Tout doit rester dans les offres gratuites. Pas de carte bancaire.
- Supabase gratuit peut mettre le projet en pause après une période sans utilisation : afficher un message clair si la base ne répond pas.
- Pas de clé côté client. Pas de log du contenu des messages.
- Mobile d'abord (390 px), safe areas iOS, PWA installable.
- Le repo GitHub doit être **privé**, et les photos n'y sont jamais commitées.

## 9. Plan par étapes
Chaque étape = une session Claude Code. Ne passer à la suivante qu'une fois les critères validés.

**Étape 0 — Squelette et mise en ligne**
Next.js + TypeScript + Tailwind, police Nunito, couleurs du §7 en variables Tailwind, manifest PWA, icônes provisoires, barre d'onglets avec écrans vides, déploiement Vercel.
Critères : l'URL Vercel s'ouvre sur iPhone ; « Sur l'écran d'accueil » installe l'appli ; elle s'ouvre en plein écran ; la barre d'onglets ressemble à la maquette.

**Étape 1 — Écran « Qui es-tu ? », photos et pages personnelles**
Supabase, migrations, RLS, bucket privé `photos`, script de seed des 2 comptes et des photos de départ, écran de choix Yoel / Shirelle avec photos et diaporama, code à 6 chiffres, « Rester connecté », page personnelle avec photo et emplacement du chat.
Critères : chacun arrive sur sa page avec son prénom et sa photo ; sans le bon code, impossible d'ouvrir la page de l'autre ; aucune inscription possible ; chaque requête directe vers les données de l'autre est refusée ; les photos ne sont pas accessibles sans être connecté.

**Étape 2 — Chat privé avec l'IA**
Chat intégré à la page personnelle, sous la photo. Route serveur Mistral en streaming, prompt système 5.2 (sans fiches ni passages pour l'instant), historique, mémoire.
Critères : réponses en streaming sur iPhone ; mémoire mise à jour ; la page de l'autre ne montre rien de mes conversations ; la clé n'apparaît nulle part côté client.

**Étape 3 — Aide pour écrire au partenaire**
Écran dédié, 2 reformulations, copier/partager.
Critères : un message agressif ressort en version CNV qui garde le fond.

**Étape 4 — Mode dispute**
Tout le déroulé 4.4.
Critères : rien n'est partagé tant que les deux n'ont pas accepté ; le texte brut de l'un n'est jamais visible par l'autre ; la synthèse ne contient aucune évocation de séparation.

**Étape 5 — Bibliothèque**
Fiches psy (rédigées par Claude Code, à relire), écran « Ajouter un cours », extraction des passages, liens horodatés, sélection par tags, injection dans les prompts.
Critères : un cours collé produit des passages relisibles ; le lien ouvre YouTube au bon moment ; l'IA cite un passage existant avec son lien, et n'invente rien quand aucun passage ne correspond.

**Étape 6 — Profil et gestion des photos**
Écran Profil (prénom, couleur de page, changer de photo, photos du couple, rester connecté, changer de personne).
Critères : changer de photo met à jour tous les écrans ; la couleur choisie s'applique à la page et à la barre d'onglets ; les photos restent privées.

**Étape 7 — Finitions**
Mode sombre, états vides, gestion des erreurs (429, base en pause, hors connexion), icônes définitives, relecture des textes.
Critères : aucun écran blanc en cas d'erreur ; `npm run build` sans avertissement bloquant.
