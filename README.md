# DCG Coach v2

L’appli Mac qui guide Yoel jusqu’aux épreuves du DCG (session 2027), construite d’après `docs/DCG-Coach-Prompt-v2.1.pdf` et les maquettes de `docs/maquettes/`.

Elle est publiée comme **artifact Claude** (pas d’Electron, pas de clé API) : l’IA (Max), la sauvegarde synchronisée, la dictée, les téléchargements et les notifications passent par les services de Claude. Elle met à jour l’artifact de la v1 avec **la même clé de sauvegarde** (`yoel-dcg-v2`) : les données de la v1 sont reprises, et les champs de la v1 restent intacts (retour arrière possible avec `legacy/v1.html`).

## Construire et tester

```bash
node build.mjs            # assemble src/ en dist/index.html (la page publiée)
node tests/smoke.mjs      # tous les écrans en 1280 / 900 / 390 px, clair et sombre : aucune erreur
node tests/e2e.mjs        # parcours fonctionnels (reprise v1, chapitre complet, remédiation, replanification, copine, import, programme, IA simulée)
```

## Organisation

| Fichier | Rôle |
|---|---|
| `src/styles.css` | Thème crème / vert forêt / blanc, clair, sombre et automatique |
| `src/js/00-data.js` | Contenu de la v1, UE, étapes, icônes, avatar de Max |
| `src/js/10-core.js` | Sauvegarde (locale + synchronisée), moteurs IA interchangeables, voix, dictée, notifications |
| `src/js/20-model.js` | Chapitres, progression, cadenas, révisions J1 à J30, planning et replanification |
| `src/js/30-shell.js` | Navigation, barre du haut, thème, raccourcis, recentrage |
| `src/js/40-journee.js` | Journée, check-in, diagnostic, révisions, bilan du soir |
| `src/js/50-seance.js` | Séance en 7 étapes, types d’exercices, chrono par bloc, mode concentration |
| `src/js/55-gen.js` | Max rédige cours, exercices et remédiations |
| `src/js/60-max.js` | Prof Max : écrit, oral, anglais (UE12), copie photographiée |
| `src/js/70-parcours.js` | Parcours, calendrier, import des ressources, programme officiel |
| `src/js/80-suivi.js` | Bilan hebdomadaire, retard visible, annales, examens blancs |
| `src/js/90-reglages.js` | Réglages, volet copine, appli Mac, démarrage |

## Ce qui reste à confirmer (voir « Risques » du prompt)

- Programme officiel 2025 : non embarqué. On l’importe dans l’appli (Parcours › Charger le programme, PDF de l’annexe 1) ; l’appli lit les sous-thèmes et Yoel valide.
- Liens d’annales : ils ouvrent la page FicheBEN ; les liens directs des PDF se collent dans Annales.
- Moteur gratuit externe (Gemini, Groq, Mistral) : à tester au jalon 3 depuis l’appli installée ; s’il est bloqué, l’option se désactive seule.
- Durées des épreuves 2027, intitulés et volumes de l’UE7, l’UE12 et l’UE13, dates de la session 2027.
- Lancement à l’ouverture de session : non disponible dans la capacité desktop ; l’icône de barre des menus et les notifications marchent quand l’appli est ouverte.
