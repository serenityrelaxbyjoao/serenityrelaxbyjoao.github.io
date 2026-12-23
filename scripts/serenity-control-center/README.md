# Serenity Control Center

Centre local de détection pour les audits Serenity.

## Utilisation

```powershell
.\serenity-control-center.cmd
.\serenity-control-center.cmd all
.\serenity-control-center.cmd bons
.\serenity-control-center.cmd reservations coherence publication responsive performance french
```

## Audit

- Aucun paiement, patient réel ou réservation réelle n'est utilisé.
- Aucun déploiement ni publication n'est lancé.
- Les résultats sont écrits dans `scripts/serenity-control-center/reports/`.

## Intégration future Serenity Hub / S:

Le manifest central doit être placé ensuite sous `S:\Serenity\control-center\`.
Les skills restent disponibles dans `.github/skills`, `.claude/skills` et `.agents/skills`.
