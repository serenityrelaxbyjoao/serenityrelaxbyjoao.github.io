# Audit visuel des bons cadeaux

Cet audit est isolé dans `scripts/voucher-audit/` et ne modifie pas les tarifs, données ou règles commerciales.

## Prérequis

- Playwright Chromium installé dans cet dossier.
- Python avec PyMuPDF (`fitz`) et OpenCV (`cv2`), déjà vérifiés dans l'environnement.

## Exécution

1. Démarrer le site local : `python -m http.server 8000`
2. Exécuter : `npm run audit --prefix scripts/voucher-audit`
3. Exécuter : `python scripts/voucher-audit/audit_artifacts.py`
4. Ouvrir `scripts/voucher-audit/reports/index.html`

L'audit génère par modèle :

- Une capture PNG de prévisualisation
- Un PDF d'impression
- Les coordonnées des blocs
- Les débordements de texte
- Les chevauchements
- Les violations axe/contraste
- Les scans PyMuPDF/OpenCV des PDF et images
