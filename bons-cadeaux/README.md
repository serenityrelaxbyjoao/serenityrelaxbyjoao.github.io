# Bons cadeaux : achat en ligne

Mis à jour le 30 novembre 2026, d'après le code des deux dépôts (aucune vérification sur la console Firebase ni sur Stripe).

## État
- `bons-cadeaux/test-config.js` est en `mode: 'live'` et `enabled: true` (projet Firebase `serenity-relax-gestion`).
- L'ouverture réelle des ventes est décidée **côté serveur** (dépôt privé `serenity-relax-gestion-patients`, `functions/src/index.ts`). Une vente réelle exige à la fois le projet de production, `GIFT_MODE=live` avec une clé Stripe `sk_live`, et `GIFT_LIVE_SALES_OPEN=true`. Sans ces trois conditions, aucun paiement réel n'est possible.
- Les prix sont recalculés par le serveur. Un webhook Stripe signé crée un seul bon par commande payée. PDF, e-mail et renvoi depuis l'administration sont dans les Cloud Functions.
- Formulaire : choix du massage et de la durée, occasion, dédicace, vérification de l'e-mail par code à 6 chiffres, téléphone international, acceptation des CGV, page de retour Stripe.
- Offre en cours : Cyber Week, bon cadeau 90 min · 90 CHF, jusqu'au 6 décembre 2026 (identifiant technique `black-friday`, conservé côté serveur).
- Durée d'utilisation conseillée : 12 mois.

## À confirmer (non vérifiable depuis le dépôt)
1. Secrets Firebase en place : clé Stripe live, secret du webhook, SMTP (`GIFT_SMTP_*`).
2. Valeur réelle de `GIFT_LIVE_SALES_OPEN` et de `GIFT_LIVE_ALLOWED_EMAILS` dans la production.
3. Un achat complet réussi : e-mail vérifié, Checkout, webhook, bon unique, PDF reçu, renvoi.
4. CGV et confidentialité validées par un conseil juridique genevois.
5. Après le 6 décembre : fermer l'offre Cyber Week côté serveur (`BLACK_FRIDAY_*`) et retirer la carte de l'accueil.

## Sécurité
Aucune clé Stripe ni identifiant SMTP dans ce dépôt public. Les secrets restent dans Firebase Secret Manager.

## Vérification locale
`node scripts/check-gift-preview.cjs`
