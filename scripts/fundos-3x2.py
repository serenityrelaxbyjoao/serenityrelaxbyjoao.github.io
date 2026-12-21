"""Fundos dos bons cadeaux : converte PNG (qualquer formato) para WebP 3:2 (1536x1024, canevas da Gestão / giftPdf.ts)
e gera a página de verificação esbocos/fundos-v2.html (logótipo, morada, QR, texto de exemplo por cima).
Uso : python -X utf8 scripts/fundos-3x2.py <pasta-com-PNG> [saida=bons-cadeaux/artwork-v2]
Se o PNG já é 3:2 (versão GPT v2), é só redimensionado; senão faz recorte central (provisório)."""
import sys, os, glob
from PIL import Image
src = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else 'bons-cadeaux/artwork-v2'
os.makedirs(out, exist_ok=True); W, H = 1536, 1024
names = []
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    slug = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(f).convert('RGB'); w, h = im.size; r = W / H
    note = 'natif 3:2'
    if abs(w / h - r) > 0.01:
        if w / h < r: nh = round(w / r); t = (h - nh) // 2; im = im.crop((0, t, w, t + nh))
        else: nw = round(h * r); l = (w - nw) // 2; im = im.crop((l, 0, l + nw, h))
        note = 'recorte central provisório (%dx%d)' % (w, h)
    im.resize((W, H), Image.LANCZOS).save(os.path.join(out, slug + '.webp'), quality=90, method=6)
    names.append((slug, note)); print(slug, note)
cards = ''.join(f'''<figure><div class="c"><img src="/{out}/{s}.webp" alt=""><img class="logo" src="/bons-cadeaux/artwork/serenity-logo-gold.png" alt="">
<div class="pill">BON CADEAU</div><div class="txt"><i>Pour vous, un moment de détente</i><b>Massage relaxant</b><span>60 minutes</span><em>Prénom Nom</em><small>Bon n° 20261221 · Émis le 21.12.2026 · À utiliser de préférence dans les 12 mois</small></div>
<div class="addr">Chemin de Joinville 26, 1216 Cointrin · +41 78 333 68 23 · serenityrelaxbyjoao.ch</div><div class="qr"><span>QR</span></div><div class="code">Code de réservation : ABCD-1234</div></div><figcaption>{s} — {n}</figcaption></figure>''' for s, n in names)
html = '''<!doctype html><meta charset="utf-8"><title>Fundos v2 : verificação</title><style>
body{margin:0;padding:24px;background:#222;color:#eee;font:14px Jost,sans-serif}h1{font:500 24px Cormorant,serif}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:24px}figure{margin:0}figcaption{padding:6px 0}
.c{position:relative;width:1536px;height:1024px;transform:scale(.36);transform-origin:top left;margin-bottom:-655px}
figure{width:560px;height:395px;overflow:hidden}.c>img:first-child{width:100%;height:100%;display:block}
.logo{position:absolute;left:1325px;top:26px;width:160px;height:120px;object-fit:contain}
.pill{position:absolute;left:640px;top:172px;width:680px;height:68px;display:grid;place-items:center;color:#fff;font:500 40px Georgia;letter-spacing:3px;text-shadow:0 2px 6px #0008}
.txt{position:absolute;left:600px;top:290px;width:740px;text-align:center;color:#fff;display:grid;gap:22px;text-shadow:0 2px 8px #000a}
.txt i{font-size:34px}.txt b{font:400 52px Georgia}.txt span{font-size:40px}.txt em{font-size:44px}.txt small{font-size:22px}
.addr{position:absolute;left:560px;top:880px;width:720px;text-align:center;color:#fff;font:22px Georgia;text-shadow:0 2px 6px #000a}
.qr{position:absolute;left:1330px;top:780px;width:150px;height:150px;background:#fff;display:grid;place-items:center;color:#000;font:700 28px sans-serif}
.code{position:absolute;left:1290px;top:940px;width:230px;text-align:center;color:#fff;font:18px Georgia;text-shadow:0 2px 6px #000a}
</style><h1>Fundos v2 : verificação (texto, logótipo, QR e morada de exemplo, canevas 1536×1024)</h1><div class="g">''' + cards + '</div>'
os.makedirs('esbocos', exist_ok=True); open('esbocos/fundos-v2.html', 'w', encoding='utf8').write(html)
