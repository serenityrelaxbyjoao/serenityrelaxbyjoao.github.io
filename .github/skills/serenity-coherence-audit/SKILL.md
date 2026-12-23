---
name: serenity-coherence-audit
description: Vérifie la cohérence locale entre site, Gestion, Firebase et Stripe sans accès réel.
---

# Audit de cohérence Serenity

- Comparer tables, modèles, noms, durées, prix et statuts.
- Inspecter les contrats, tests et fichiers de configuration fictifs.
- Ne jamais appeler Stripe, Firebase ou une API patient en direct.
- Signaler les divergences avec gravité et preuve.
