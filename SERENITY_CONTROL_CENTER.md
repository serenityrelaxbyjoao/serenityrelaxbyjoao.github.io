# Serenity Control Center

## Emplacements

- Source centrale Copilot: `.github/skills/`
- Compatibilité Claude: `.claude/skills/`
- Compatibilité Codex: `.agents/skills/`
- Manifest: `scripts/serenity-control-center/skills-manifest.json`
- Commande: `serenity-control-center.cmd`
- Audit bons: `serenity-bons-audit.cmd`

## Règles

- Les audits utilisent des données fictives.
- Aucun paiement, patient, réservation ou bon réel n'est utilisé.
- Aucun déploiement ou publication n'est automatique.
- Toute correction nécessite une demande explicite.
- Toute publication nécessite une autorisation explicite.

## Intégration future Serenity Hub sur S:

À intégrer ultérieurement sous `S:\Serenity\control-center\`:

1. Copier le manifest.
2. Copier les scripts `scripts/serenity-control-center/` et `scripts/voucher-audit/`.
3. Copier les skills depuis `.github/skills/` comme source unique.
4. Conserver les adaptateurs Claude et Codex.
5. Ajouter des chemins absolus au manifest après validation.
6. N'exposer aucun secret, cookie, Stripe key ou compte patient.
