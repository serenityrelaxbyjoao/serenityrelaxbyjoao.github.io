# Refonte 2027 — nouvelle version (copie locale, NON publiée)

Dossier : Serenity-DEV/site-refonte-copie  |  Aperçu : http://localhost:5700/  (serveur local, voir plus bas)
Rien ici n'est relié à GitHub : aucune publication possible sans votre décision.

## Direction : « studio privé de massothérapie contemporain »
- Palette nouvelle (tirée de vos photos) : rose poudré, terre cuite, aubergine. Aucune couleur de l'ancien site.
- Une seule feuille de style : nouveau.css (plus 17 fichiers). En-tête et pied : commun.css.
- Titres en sans-serif léger + touches en italique serif (Instrument Serif, déjà dans /fonts).
- Accueil = un menu (index numéroté), pas une page à défiler.
- Pages refaites : accueil, massages (« Les séances » + Signature), qui suis-je, contact, FAQ, quel massage, avis.
- Pages NON refaites (fonctionnelles, gardent leur mise en page, nouvel en-tête/pied) : réservation, bons cadeaux, conditions, newsletter.
- Générateur des pages : un script hors du site (scratchpad build.py) ; les pages HTML sont dans ce dossier.

## Textes
- Une seule phrase assurances partout (accueil/FAQ/contact/conditions) : « Les prestations proposées ne sont pas remboursées par les assurances maladie, y compris les assurances complémentaires. »
- Plus aucune mention de la formation en cours ni de l'agrément ASCA/RME.
- Signature : 3 étapes (échange, rituel, retour au calme) = ma rédaction, À VALIDER par João (rien d'inventé sur le contenu réel).

## À décider par João
1. Garder ou non « 300 heures de formation » (retiré de la page Qui suis-je dans cette version).
2. Parking (contact) : texte publié, jamais confirmé.
3. Photos : sans originaux haute résolution, les images restent celles du site actuel (560–1200 px).
4. Pages réservation / bons cadeaux à refaire dans le même style (étape suivante).
5. Tests automatiques non adaptés à la nouvelle structure (à refaire avant toute publication).

## Revisão 21.12 (cópia local)
- Barra de oferta no cabeçalho partilhado: textos em `scripts/commun.cjs` (OFFRES, campos titre/court/texte/du/au); versão curta no telemóvel.
- Calendário da página inicial: `home-booking.js` (testado só com servidor simulado; dados reais não verificados).
- Rodapé: `scripts/commun.cjs` (footer). Bons: ver `../PREPARACAO-BONS-FUNDOS-V2.md`.
