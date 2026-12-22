# Serenity & Relax by João — Fonds Bons Cadeaux v2

**Livraison pour validation locale uniquement — 21 décembre 2026. Ne rien publier sans l'accord de João.**

15 occasions, chacune en PNG sans perte et WebP qualité 90, dimensions vérifiées de 3072 × 2048 pixels (3:2). Les 11 fonds créés ou retouchés ont été générés en 1536 × 1024, puis agrandis à 3072 × 2048. Les quatre fonds conservés (`elle`, `lui`, `remerciement`, `toute-occasion`) ont été redimensionnés sans recadrage ; le passage de leur format initial 2480 × 1748 au 3:2 implique une légère adaptation horizontale. Les originaux restent intacts.

## Règle impérative validée par João

- **Le logo officiel Serenity & Relax by João est en haut à droite, jamais à gauche.** Utiliser le fichier officiel fourni par João, en surimpression, sans recréer le logo et sans l’intégrer au fond. Le test `TEST-toute-occasion(1).png` ne fait pas autorité pour sa position : il montre l’ancien emplacement à gauche.
- Le **QR de réservation est en bas à droite**. Il sera généré par le système (Claude), jamais dessiné dans le fond. Prévoir une zone blanche et la marge de lecture nécessaires ; valider le QR effectivement imprimé et scanné. Ne jamais créer un QR factice pour une mise en production.
- Le titre, les données, le numéro du bon, les dates, la durée, le bénéficiaire, le message, le code et les coordonnées sont des éléments dynamiques ajoutés par le site et le PDF de la Gestion. Aucun texte ni logo ne doit être fusionné avec les fonds.
- Zone théorique du cartouche : x 40–88 %, y 15–25 %. Zone du texte : x 38–88 %, y 28–72 %. Pied de page : y 85–95 %, en évitant impérativement le QR. Coins droits réservés : 14 % × 20 %. Utiliser des marges intérieures suffisantes.
- Le cartouche peut toucher la zone théorique du logo dans certains fonds : commencer les tests du logo autour de x 89–97 %, y 3–14 %, sans superposer le cartouche ; adapter sa taille si nécessaire. Ce point doit être contrôlé visuellement, compte tenu du logo officiel relativement large. Pour le QR, réserver x 86–97 %, y 79–97 % et arrêter les coordonnées du pied de page avant x 84 %.

## Positions observées du cartouche

Coordonnées en pourcentage de la largeur et hauteur de l'image, origine en haut à gauche. Estimations visuelles sur planche de contrôle (tolérance environ ±1 point de pourcentage), bord externe du cartouche, hors filets décoratifs latéraux. Les positions ne sont pas parfaitement uniformes : ne pas supposer un cartouche identique dans tous les modèles ; adapter la position du titre par occasion. Les valeurs cibles sont indiquées ci-dessus.

| Fichier (sans extension) | X gauche–droite | Y haut–bas | Couleur du texte à tester | Notes |
|---|---:|---:|---|---|
| anniversaire | 40–87 % | 16–24 % | ivoire | Nouveau fond terracotta |
| carnaval | 40–88 % | 18–25 % | ivoire | Couleurs adoucies ; activation à valider par João |
| elle | 41–85 % | 20–27 % | brun prune foncé | Composition conservée |
| ete | 40–88 % | 15–23 % | blanc/ivoire | Bleu plus profond ; vérifier la zone du texte devant le paysage |
| fete-des-meres | 38–85 % | 15–24 % | brun foncé | Cartouche remonté ; fleurs à gauche |
| fete-des-peres | 40–88 % | 18–26 % | ivoire | Zone olive adoucie ; table à gauche à éviter pour le pied |
| lui | 41–85 % | 20–27 % | ivoire | Composition conservée ; table en bas à gauche |
| mariage | 39–88 % | 17–24 % | brun foncé | Cadre renforcé |
| noel | 38–87 % | 17–24 % | ivoire | Nouveau fond bordeaux et or |
| paques | 38–85 % | 18–26 % | vert très foncé | Cadre continu ; fond vert clair |
| remerciement | 41–95 % | 15–22 % | bleu nuit ou ivoire selon contraste | Composition conservée ; cartouche plus large, risque de conflit logo |
| reveillon-champagne | 38–87 % | 15–25 % | ivoire | Cadre et cartouche ajoutés, fond droit assombri |
| reveillon-fogos | 40–86 % | 20–28 % | ivoire | Deux coins droits nettoyés ; cartouche un peu bas |
| saint-valentin | 41–88 % | 16–24 % | ivoire | Zone droite bordeaux assombrie visuellement |
| toute-occasion | 41–85 % | 17–24 % | ivoire | Composition conservée ; coins droits dégagés |

## Contrôles avant intégration et publication

1. Charger les nouveaux fichiers dans la copie locale, **sans écraser les anciens modèles**. La livraison a été réalisée dans le Drive professionnel, pas dans le dépôt Git.
2. Vérifier sur `http://localhost:5600/` chaque fond avec les véritables champs dynamiques, notamment titres longs, expéditeur/bénéficiaire, dédicace, durée, et numéro. Les motifs atteignent encore la zone du pied de page à gauche sur plusieurs modèles ; positionner les informations en conséquence. Le modèle Remerciement doit recevoir une validation spécifique du logo et de son cartouche large.
3. Utiliser exactement la même composition relative en prévisualisation HTML et dans le PDF généré par la Gestion (`giftPdf.ts`), sans déformation supplémentaire. Contrôler le contraste : certaines couleurs de texte doivent être foncées pour les fonds clairs.
4. Générer et tester le QR réel, format et lien sécurisés selon le moteur de réservation existant. Vérifier PDF, e-mail et fonctionnement sur téléphone, sans créer de réservation réelle ni de paiement réel.
5. Aucune publication avant validation expresse de João. La décision d'activer ou non Carnaval ainsi que la fenêtre commerciale de Noël ne sont pas modifiées par cette livraison. Les versions verticales 2:3, facultatives, ne sont pas incluses : priorité à la cohérence du PDF et du bon 3:2.
