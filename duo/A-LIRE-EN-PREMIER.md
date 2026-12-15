# Duo — à lire en premier

Ce dossier contient tout ce qu'il faut pour construire l'appli Duo.

## Contenu
| Dossier / fichier | À quoi ça sert |
|---|---|
| `CLAUDE.md` | Règles de travail, stack, règles non négociables. À mettre à la racine du repo. |
| `CAHIER_DES_CHARGES.md` | Tout le fonctionnel, les données, le design et le plan par étapes. Mis à jour après les maquettes. |
| `maquettes/ecrans/` | Captures des 9 écrans validés (référence visuelle à reproduire). |
| `maquettes/sources-html/` | Sources HTML des maquettes : valeurs exactes de couleurs, tailles, espacements et textes. Format de maquette, pas du code à copier. Les images y sont référencées par des liens `/_blob/...` qui ne marchent pas hors de l'outil de maquette : les photos sont dans `photos/`. |
| `photos/profil/` | Photo de profil de Yoel et de Shirelle (affichées en entier, cadre vertical arrondi). |
| `photos/couple/` | Photos du diaporama « Rien que vous deux », dans l'ordre d'affichage. |

## Ordre de lecture
1. `CLAUDE.md`
2. `CAHIER_DES_CHARGES.md`
3. Les captures de `maquettes/ecrans/`, dans l'ordre 01 → 09.

## Écrans
| Capture | Écran |
|---|---|
| 01 Qui es-tu | Choix de la personne, photos, diaporama du couple |
| 02 Code a 6 chiffres | Pavé du code (exemple : Shirelle), option « Rester connectée » |
| 03 Ma page | Photo + raccourcis + chat IA (exemple : Yoel) |
| 04 Ecrire au partenaire | Message brut + 2 reformulations CNV |
| 05 Dispute - mon resume | Résumé CNV à relire, partage ou non |
| 06 Synthese partagee | Synthèse quand les deux ont partagé |
| 07 Bibliotheque | Fiches psy / cours du Rav |
| 08 Ajouter un cours | Lien, transcription, passages extraits à relire |
| 09 Profil | Photo, prénom, couleur de page, connexion |

## Points d'attention
- **Photos privées.** Ne jamais les mettre dans le repo ni dans `public/`. Le script de seed les envoie dans le bucket Supabase privé `photos`.
- **Qualité des photos.** Elles viennent de captures d'écran : si on te donne les originaux avec les mêmes noms, remplace-les.
- **Rav Benchetrit.** Les contenus du Rav sont des cases à remplir dans les maquettes. N'invente jamais de titre ni d'idée.
- **Mode sombre.** Il n'est pas maquetté : à décliner à partir des couleurs du §7 du cahier des charges (étape 7).
- **Captures.** Elles ont été rendues hors de l'outil de maquette : de petits écarts de rendu sont possibles. En cas de doute, les valeurs des sources HTML font foi.
