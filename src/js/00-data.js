/* ============ DCG Coach v2 — données fixes ============ */
'use strict';
const APP_VERSION='2.0.0';
/* Contenu de la v1 (8 chapitres de démonstration), conservé tel quel */
const data=[
['UE 9','Comptabilité',[
['TVA et factures','La TVA collectée sur les ventes est due à l’État ; la TVA déductible sur les achats peut être récupérée sous conditions. TTC = HT × (1 + taux).','HT, TVA, TTC ; distinguer TVA collectée et déductible.',[['Une vente de 100 € HT à 20 % donne quel TTC ?','120','100 × 1,20 = 120 €'],['Un achat de 750 € HT à 20 % : montant de TVA ?','150','750 × 0,20 = 150 €'],['TVA collectée 900 €, déductible 340 € : TVA à payer ?','560','900 − 340 = 560 €'],['Cas type examen : ventes HT 12 000 €, achats HT 7 000 €, taux 20 %, TVA intégralement déductible. TVA due ?','1000','2 400 − 1 400 = 1 000 €']]],
['Bilan et résultat','Le bilan présente le patrimoine à une date. Le compte de résultat présente les produits et charges sur une période.','Actif, passif, produits, charges.',[['Le bilan décrit-il le patrimoine ou les ventes ?','patrimoine','Le bilan présente le patrimoine à une date.'],['Produits 8000 €, charges 6500 € : résultat ?','1500','Produits moins charges.'],['Actif 30000 €, dettes 12000 € : capitaux propres ?','18000','Actif moins dettes, dans ce bilan simplifié.'],['Cas type examen : produits 45 000 €, charges 48 000 €. Résultat signé ?','-3000','Une perte de 3 000 €.']]]]],
['UE 1','Fondamentaux du droit',[
['Le contrat','Un contrat est un accord de volontés destiné à créer, modifier, transmettre ou éteindre des obligations. Sa validité suppose notamment consentement, capacité et contenu licite et certain.','Méthode : faits, question juridique, règle, application, conclusion.',[['Un contrat suppose-t-il un accord de volontés ? (oui/non)','oui','Le contrat repose sur un accord de volontés.'],['Un consentement obtenu par violence peut-il être vicié ? (oui/non)','oui','La violence est un vice du consentement sous conditions.'],['Un contenu illicite satisfait-il les conditions de validité ? (oui/non)','non','Le contenu doit être licite.'],['Cas type examen : une personne signe sous une menace déterminante et illégitime. Quel vice du consentement ?','violence','Qualifier les faits, rappeler la règle puis appliquer aux circonstances.']]],
['Les sources du droit','La Constitution, les traités, la loi et les règlements sont des sources du droit. La jurisprudence contribue à son interprétation.','Hiérarchie des normes ; distinguer loi et règlement.',[['La jurisprudence interprète-t-elle le droit ? (oui/non)','oui','Les décisions judiciaires contribuent à son interprétation.'],['Qui vote généralement la loi : Parlement ou tribunal ?','parlement','Le Parlement vote la loi.'],['Un règlement doit-il respecter la loi ? (oui/non)','oui','En principe, les normes inférieures respectent les normes supérieures.'],['Cas type examen : une décision judiciaire interprète un texte. De quelle notion relève-t-elle ?','jurisprudence','Il s’agit de jurisprudence.']]]]],
['UE 5','Économie contemporaine',[
['PIB et croissance','Le PIB mesure la production finale sur un territoire. La croissance réelle mesure l’évolution du PIB en volume.','Taux de variation = (final − initial) / initial × 100.',[['PIB de 100 à 105 : croissance en % ?','5','(105−100)/100 × 100.'],['PIB de 200 à 210 : croissance en % ?','5','10/200 × 100.'],['PIB réel de 500 à 490 : variation en % ?','-2','−10/500 × 100.'],['Cas type examen : PIB nominal augmente de 5 %, prix de 5 %. Croissance réelle approximative en % ?','0','La hausse nominale reflète ici la hausse des prix.']]],
['Inflation','L’inflation désigne une hausse générale et durable du niveau des prix.','Pouvoir d’achat, indice des prix, taux d’inflation.',[['Une hausse générale des prix correspond-elle à l’inflation ? (oui/non)','oui','C’est la définition de l’inflation.'],['Indice des prix de 100 à 108 : inflation en % ?','8','8/100 × 100.'],['Revenu inchangé, prix en hausse : pouvoir d’achat augmente ou baisse ?','baisse','Le même revenu permet moins d’achats.'],['Cas type examen : salaire +2 %, prix +5 %. Variation approximative du pouvoir d’achat en % ?','-3','Approximation : 2 − 5 = −3 %.']]]]],
['UE 8','Systèmes d’information de gestion',[
['Données et information','Une donnée est un élément brut ; une information est une donnée interprétée dans un contexte.','Donnée, information, traitement, qualité.',[['Une donnée brute est-elle toujours une information utile ? (oui/non)','non','Le contexte permet de lui donner du sens.'],['Une donnée erronée nuit-elle à la qualité de l’information ? (oui/non)','oui','L’exactitude est un critère de qualité.'],['Une sauvegarde aide-t-elle à restaurer les données ? (oui/non)','oui','Une sauvegarde permet une restauration si elle est utilisable.'],['Cas type examen : un fichier client perdu doit être restauré. Quel mécanisme préventif ?','sauvegarde','Prévoir des sauvegardes régulières et tester la restauration.']]],
['Tableur','Un tableur organise des données en cellules et permet des calculs par formules. Une référence absolue reste fixe lors de la recopie.','SOMME, références relatives et absolues.',[['Quelle fonction additionne une plage dans Excel français ?','somme','SOMME additionne les valeurs numériques.'],['La référence $A$1 est-elle absolue ? (oui/non)','oui','Les deux signes $ fixent ligne et colonne.'],['A1 = 5, A2 = 8. Résultat de SOMME(A1:A2) ?','13','5 + 8 = 13.'],['Cas type examen : taux fixe dans B1, à recopier sur plusieurs lignes. Quelle référence absolue ?','$b$1','Fixer la colonne et la ligne avec $.']]]]]];
/* Correspondance UE v1 → v2 */
const V1_UE={'UE 9':'UE9','UE 1':'UE1','UE 5':'UE5','UE 8':'UE8'};

/* Parcours : programme fixé par l’arrêté du 4 août 2025 (session 2027).
   Les intitulés des sous-thèmes ne sont pas embarqués : ils sont chargés depuis l’annexe 1 dans l’appli. */
const UES=[
 {id:'UE1',n:1,title:'Fondamentaux du droit',hours:150,struct:'3 parties, 9 sous-thèmes (1.1 à 3.4)',session:2027,year:1},
 {id:'UE5',n:5,title:'Économie contemporaine',hours:165,struct:'7 parties, 19 sous-thèmes',session:2027,year:1},
 {id:'UE7',n:7,title:'Management',hours:null,struct:'à extraire de l’annexe 1',session:2027,year:1},
 {id:'UE8',n:8,title:'Systèmes d’information de gestion',hours:200,struct:'4 parties, 13 sous-thèmes',session:2027,year:1},
 {id:'UE9',n:9,title:'Comptabilité',hours:170,struct:'6 parties',session:2027,year:1},
 {id:'UE12',n:12,title:'Anglais des affaires',hours:null,struct:'à extraire',session:2027,year:1,lang:'en'},
 {id:'UE13',n:13,title:'Intitulé 2025 à vérifier',hours:null,struct:'à extraire',session:2027,year:1},
];
const UES2=['UE2','UE3','UE4','UE6','UE10','UE11'];
const ueById=id=>UES.find(u=>u.id===id);
const ORDER_IMPORT=['UE9','UE1','UE5','UE8','UE7','UE12','UE13'];
const METHOD={
 UE1:'Syllogisme juridique : faits qualifiés, problème de droit, règle (avec l’article si possible), application aux faits, conclusion.',
 UE5:'Argumentation : introduction (définitions, problématique, annonce), parties avec idée + mécanisme + illustration, conclusion. Taux de variation = (arrivée − départ) / départ × 100.',
 UE7:'Analyse de situation : repérer le problème de management, mobiliser la notion du cours, justifier avec un élément du cas, conclure par une recommandation.',
 UE8:'Lis l’annexe d’abord. Tableur : formule exacte, avec $ là où la référence ne doit pas bouger. SQL : SELECT … FROM … WHERE …',
 UE9:'Écriture : date, comptes débités puis crédités, libellé, montants ; total débit = total crédit. TVA = HT × taux.',
 UE12:'Read the question twice, answer in full sentences, reuse the vocabulary of the document, check tenses and articles.',
 UE13:'Méthode de l’épreuve à préciser une fois l’intitulé 2025 vérifié.'
};
const STEPS=['Comprendre','Fiche et flashcards','Rappel','Application','Approfondissement','Cas type examen','Évaluation finale'];
const STEPS_SHORT=['Comprendre','Fiche','Rappel','Application','Approfondir','Cas examen','Évaluation'];
const STEP_MIN=[35,15,15,25,25,30,20];
const STEP_N=[0,0,8,6,6,4,5];
const PASS=15;
const ENC=["Bien joué {n}, une étape de plus dans la boîte !","{n}, tu viens de prouver que tu sais le faire.","Solide. Ce qui est compris aujourd’hui reste demain.","Encore un cadenas qui saute, {n} !","Étape par étape : c’est comme ça qu’on réussit le DCG.","Propre ! Ton futur toi te remercie.","Une notion de plus que tu maîtrises, {n}.","Ça, c’est du travail de pro.","Tu poses tes fondations, brique par brique.","Bravo {n}, la régularité fait la différence.","Étape validée. Tu peux être fier de toi.","Tu viens de gagner du terrain sur l’examen.","Rien ne t’arrête aujourd’hui, {n}.","Encore un pas vers le diplôme.","Nouvelle compétence débloquée, {n} !","C’est carré. On garde ce rythme ?","Tu transformes le cours en réflexes.","Validé ! Ton cerveau vient de bien bosser.","Tu as la méthode, {n}. Continue.","Encore une victoire à ajouter à la playlist.","Ce cadenas n’a pas fait le poids.","Belle concentration, {n}.","Chaque étape validée, ce sont des points de plus le jour J.","Tu progresses plus vite que tu ne le crois, {n}."];
const ANEC=["Le dernier concert public des Beatles a eu lieu sur le toit de leur maison de disques, à Londres, le 30 janvier 1969.","Paul McCartney a trouvé la mélodie de « Yesterday » en rêve ; en attendant les paroles, il chantait « Scrambled eggs » (œufs brouillés).","« Bohemian Rhapsody » de Queen dure presque 6 minutes et n’a pas de refrain.","Mozart a écrit « Une plaisanterie musicale », volontairement truffée de « fautes » pour se moquer des mauvais compositeurs.","Jimi Hendrix était gaucher et jouait souvent sur une guitare de droitier retournée.","Le titre « Smells Like Teen Spirit » vient d’un graffiti ; Teen Spirit était une marque de déodorant.","Stromae est le verlan de « Maestro ».","ABBA a gagné l’Eurovision en 1974 avec « Waterloo ».","Céline Dion a gagné l’Eurovision en 1988… pour la Suisse.","Beethoven était presque totalement sourd lors de la création de sa 9e symphonie, en 1824.","Ravel disait de son Boléro que c’était une pièce « sans musique ».","Johnny Hallyday s’appelait en réalité Jean-Philippe Smet.","« Get Lucky » de Daft Punk a remporté le Grammy de l’enregistrement de l’année en 2014.","L’accord final de « A Day in the Life » des Beatles résonne pendant plus de 40 secondes."];
const ARTIST=[[100,'Journée Daft Punk à Coachella en 2006 : tout s’est enchaîné.'],[75,'Comme les Beatles en studio : presque toutes les prises sont dans la boîte.'],[50,'Comme Queen sur « Bohemian Rhapsody » : un morceau ambitieux, construit couche par couche.'],[1,'Ta journée version studio : un bon premier jet, pas encore le master.'],[0,'Beethoven raturait énormément ses partitions : les brouillons font partie du chef-d’œuvre.']];
const TROPHIES=[['diag','Point de départ','Diagnostic terminé'],['first_step','Première prise','Première étape validée'],['first_chapter','Premier chapitre','Un chapitre entier validé'],['perfect','Note parfaite','20/20 à une étape notée'],['comeback','La remontée','Évaluation réussie après un échec'],['day_perfect','Journée parfaite','Tous les objectifs du jour'],['reviews5','Bonne mémoire','5 révisions espacées réussies'],['hyperfocus','Plein régime','90 minutes dans une même séance'],['coach','Bonne question','Première question au prof IA'],['ue_all','Tournée des 4 UE','Un chapitre validé dans chaque UE'],['import1','Bibliothèque','Premier cours importé'],['week26','Semaine pleine','26 blocs dans la semaine'],['exam_blanc','Répétition générale','Premier examen blanc terminé']];
const CAUSES=[['comprehension','Compréhension'],['memorisation','Mémorisation'],['methode','Méthode'],['attention','Attention'],['temps','Temps']];
/* Paliers musicaux : un lien de recherche Apple Music / Spotify se débloque à chaque palier (l’appli ne joue rien). */
const RANKS=[[0,'Premier single'],[600,'Disque d’or'],[2000,'Disque de platine'],[5000,'Superstar']];
const TRACKS=[['Daft Punk','One More Time'],['Queen','Don’t Stop Me Now'],['Stromae','Alors on danse'],['Michael Jackson','Thriller'],['Beyoncé','Run the World (Girls)'],['Kendrick Lamar','HUMBLE.'],['Coldplay','Viva la Vida'],['Aya Nakamura','Djadja'],['The Weeknd','Blinding Lights'],['Earth, Wind & Fire','September'],['Orelsan','Basique'],['Bob Marley','Could You Be Loved'],['Mozart','Symphonie n° 40'],['Angèle','Balance ton quoi'],['Bruno Mars','Uptown Funk']];
const REFOCUS=[['Bouger 1 minute','Lève-toi, étire-toi, marche jusqu’à la fenêtre et reviens.'],['Une seule action','Oublie le reste : ta seule mission est d’écrire le début de ta réponse.'],['Respirer 1 minute','Inspire 4 secondes, expire 6 secondes. Suis le cercle.'],['Changer de modalité','Passe à l’écoute : lance la lecture à voix haute et suis à l’oral.'],['Relancer','Relis la consigne à voix haute, puis réponds.']];
const CHECKIN=[
 ['energy','Énergie','bolt',['Très basse','Basse','Moyenne','Bonne','Très bonne']],
 ['fatigue','Fatigue','moon',['Aucune','Légère','Moyenne','Forte']],
 ['motivation','Motivation','up',['Faible','Moyenne','Bonne','Forte']],
 ['attention','Concentration','eye',['Facile','Correcte','Difficile']]];
const FICHEBEN='https://ficheben.com/pages/annales-dcg';
const ANNALE_YEARS=[2025,2024,2023,2022,2021,2020];

/* Icônes (traits 1,6 px, couleur héritée) */
const P={
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
 route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16"/>',
 chat:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
 chart:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
 book:'<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5"/>',
 cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 type:'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
 expand:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',
 check:'<path d="M4 12l5 5L20 6"/>',
 lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 x:'<path d="M18 6L6 18M6 6l12 12"/>',
 alert:'<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
 bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
 camera:'<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
 send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
 speaker:'<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
 upload:'<path d="M12 20V8M7 13l5-5 5 5M4 4h16"/>',
 download:'<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
 file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
 ext:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>',
 eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
 bolt:'<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>',
 moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
 up:'<path d="M7 17L17 7M8 7h9v9"/>',
 coffee:'<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 1v3M10 1v3M14 1v3"/>',
 music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 gift:'<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H4a3 3 0 0 0 3 4M16 6h4a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
 flag:'<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
 pause:'<path d="M9 4v16M15 4v16"/>',
 headphones:'<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
 refresh:'<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
 arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3L21 2M17 6l3 3"/>',
 copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
 home:'<path d="M3 10l9-7 9 7v11H3z"/><path d="M9 21v-8h6v8"/>',
 repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
 diamond:'<path d="M12 2l10 10-10 10L2 12z"/>'
};
const ic=(k,cls='')=>`<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k]||''}</svg>`;
/* Avatar fictif de Max (maquette 10) */
const MAX_SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" fill="#E9DFC8"/><circle cx="100" cy="100" r="78" fill="#E2D5B9"/><path d="M16 200 C20 162 50 147 78 140 L122 140 C150 147 180 162 184 200 Z" fill="#184D32"/><path d="M82 138 L100 172 L118 138 Z" fill="#F5EFE3"/><path d="M82 138 L93 151 L86 160 Z" fill="#FFFFFF"/><path d="M118 138 L107 151 L114 160 Z" fill="#FFFFFF"/><path d="M77 141 L97 182 L88 200 L62 200 C64 176 69 156 77 141 Z" fill="#103A25"/><path d="M123 141 L103 182 L112 200 L138 200 C136 176 131 156 123 141 Z" fill="#103A25"/><circle cx="128" cy="168" r="2.6" fill="#C9A24A"/><rect x="88" y="114" width="24" height="30" rx="9" fill="#C68C66"/><ellipse cx="63" cy="92" rx="7" ry="11" fill="#D29A73"/><ellipse cx="137" cy="92" rx="7" ry="11" fill="#D29A73"/><path d="M63 80 C63 54 80 42 100 42 C120 42 137 54 137 80 L137 96 C137 118 120 132 100 132 C80 132 63 118 63 96 Z" fill="#DCA680"/><path d="M64 96 C66 117 82 133 100 133 C118 133 134 117 136 96 C132 105 126 110 118 112 C112 105 88 105 82 112 C74 110 68 105 64 96 Z" fill="#3A2A20"/><path d="M89 115 Q100 122 111 115 Q100 119 89 115 Z" fill="#A9654F"/><path d="M61 84 C57 56 74 35 100 35 C128 35 145 54 139 86 C135 73 130 65 122 60 C110 67 90 67 74 60 C68 66 64 75 61 84 Z" fill="#3A2A20"/><path d="M84 43 C91 52 104 58 122 60" fill="none" stroke="#5A4334" stroke-width="2" stroke-linecap="round"/><path d="M75 79 Q84 74 93 78" fill="none" stroke="#3A2A20" stroke-width="4" stroke-linecap="round"/><path d="M107 78 Q116 74 125 79" fill="none" stroke="#3A2A20" stroke-width="4" stroke-linecap="round"/><ellipse cx="85" cy="90" rx="3.6" ry="4" fill="#2A1F18"/><ellipse cx="115" cy="90" rx="3.6" ry="4" fill="#2A1F18"/><circle cx="85" cy="90" r="11.5" fill="none" stroke="#B8902F" stroke-width="2.6"/><circle cx="115" cy="90" r="11.5" fill="none" stroke="#B8902F" stroke-width="2.6"/><path d="M96.5 88 Q100 85 103.5 88" fill="none" stroke="#B8902F" stroke-width="2.6"/><path d="M73.5 87 L64 85" fill="none" stroke="#B8902F" stroke-width="2.6" stroke-linecap="round"/><path d="M126.5 87 L136 85" fill="none" stroke="#B8902F" stroke-width="2.6" stroke-linecap="round"/><path d="M100 93 Q96.5 104 99.5 106.5 Q103 107.5 105 105" fill="none" stroke="#B57B59" stroke-width="2" stroke-linecap="round"/></svg>';
const avatar=(px=64)=>`<span class="avatar" style="width:${px}px;height:${px}px">${MAX_SVG}</span>`;
