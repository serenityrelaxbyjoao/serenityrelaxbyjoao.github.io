from pathlib import Path
import json
import cv2
import pymupdf as fitz

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).parent / "reports"
ARTIFACTS = [p for p in ROOT.rglob("*") if p.suffix.lower() in {".pdf", ".png", ".jpg", ".jpeg"}]

def scan_qr(image):
    detector = cv2.QRCodeDetector()
    value, points, _ = detector.detectAndDecode(image)
    return bool(value), bool(points is not None), value if value else ""

def scan_pdf(path):
    results = []
    doc = fitz.open(path)
    for page_number, page in enumerate(doc, start=1):
        pix = page.get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
        image_path = OUT / f"{path.stem}-page-{page_number}.png"
        image_path.parent.mkdir(parents=True, exist_ok=True)
        pix.save(str(image_path))
        image = cv2.imread(str(image_path))
        readable, detected, value = scan_qr(image)
        results.append({
            "page": page_number,
            "size": [page.rect.width, page.rect.height],
            "qrDetected": detected,
            "qrReadable": readable,
            "qrValueLength": len(value),
            "raster": str(image_path.relative_to(ROOT)).replace("\\", "/"),
        })
    doc.close()
    return results

def scan_image(path):
    image = cv2.imread(str(path))
    if image is None:
        return None
    readable, detected, value = scan_qr(image)
    mean = cv2.mean(image)[0:3]
    return {
        "size": [int(image.shape[1]), int(image.shape[0])],
        "qrDetected": detected,
        "qrReadable": readable,
        "qrValueLength": len(value),
        "meanBGR": [round(v, 2) for v in mean],
    }

report = {"artifacts": []}
for path in sorted(ARTIFACTS):
    if ".git" in path.parts or "node_modules" in path.parts:
        continue
    if path.suffix.lower() == ".pdf":
        report["artifacts"].append({"path": str(path.relative_to(ROOT)).replace("\\", "/"), "pages": scan_pdf(path)})
    elif path.stat().st_size < 25_000_000:
        scan = scan_image(path)
        if scan:
            report["artifacts"].append({"path": str(path.relative_to(ROOT)).replace("\\", "/"), **scan})

(OUT / "artifacts.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Audit artifacts terminé : {len(report['artifacts'])} fichiers")
