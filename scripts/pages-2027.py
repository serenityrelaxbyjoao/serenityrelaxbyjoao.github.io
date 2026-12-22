import io,re
src=io.open('contact.html',encoding='utf-8').read()
def make(fn,title,desc,body):
    h=src
    h=re.sub(r'<title>.*?</title>','<title>%s | Serenity &amp; Relax by João, Cointrin</title>'%title,h,1)
    h=re.sub(r'(<meta name="description" content=")[^"]*"',r'\1%s"'%desc,h,1)
    h=h.replace('https://serenityrelaxbyjoao.ch/contact.html','https://serenityrelaxbyjoao.ch/'+fn)
    h=re.sub(r'(og:title" content=")[^"]*"',r'\1%s | Serenity &amp; Relax by João"'%title,h,1)
    h=re.sub(r'(og:description" content=")[^"]*"',r'\1%s"'%desc,h,1)
    h=re.sub(r'<main id="top">.*?</main>','<main id="top">\n'+body+'\n</main>',h,1,re.S)
    h=h.replace('commun.css?v=7','commun.css?v=7')
    io.open(fn,'w',encoding='utf-8').write(h)
CTA='<p style="margin-top:22px"><a class="sh-book" style="height:44px;padding:0 24px;font-size:13px" href="/reservation/?lang=fr%s">Réserver</a></p>'
make('signature.html','Serenity Signature, massage sur mesure','Serenity Signature : le massage le plus complet de João, composé sur le moment pour vous. 90 minutes 170 francs, 120 minutes 220 francs, à Cointrin, Genève.','''<section class="page-hero"><div class="wrap"><p class="eyebrow">Le choix de João</p><h1>Serenity <em>Signature.</em></h1><p class="lead">Mon massage le plus complet, composé sur le moment pour vous. Rien n’est précipité.</p></div></section>
<section><div class="wrap" style="max-width:860px">
<div class="info-grid">
<div class="info"><h3>90 minutes</h3><p style="font-size:30px;margin:6px 0">170.–</p><p>Le temps de composer une séance complète.</p></div>
<div class="info"><h3>120 minutes</h3><p style="font-size:30px;margin:6px 0">220.–</p><p>Une séance encore plus profonde, sans regarder l’heure.</p></div>
</div>
<h2 style="margin-top:36px">Comment se déroule la séance</h2>
<p>Nous commençons par un temps d’écoute : vos tensions, ce qui vous fatigue, ce dont vous avez besoin aujourd’hui. Je compose ensuite la séance parmi les techniques que je pratique (relaxation, libération myofasciale, pierres chaudes, drainage et autres), et j’adapte la pression et le rythme tout au long du massage.</p>
<p>Il n’y a pas de protocole fixe : deux séances Signature ne se ressemblent jamais.</p>
<h2 style="margin-top:28px">Pour qui</h2>
<p>Pour celles et ceux qui veulent prendre vraiment le temps, pour une occasion à marquer, ou pour un cadeau. La Signature existe aussi en <a href="/bons-cadeaux/">bon cadeau</a>.</p>
'''+CTA%'&service=signature'+'''
</div></section>''')
make('premiere-visite.html','Votre première visite','Avant, pendant et après votre première séance chez Serenity & Relax by João à Cointrin : accueil, déroulement, conseils.','''<section class="page-hero"><div class="wrap"><p class="eyebrow">Votre première visite</p><h1>Ce qui vous <em>attend.</em></h1><p class="lead">Venir pour la première fois, c’est souvent la partie la plus difficile. Voici comment cela se passe, simplement.</p></div></section>
<section><div class="wrap" style="max-width:860px">
<h2>Avant la séance</h2>
<p>Vous réservez en ligne, avec le massage et la durée de votre choix. Le cabinet est situé au 4e étage de l’Alpha Business Center, Chemin de Joinville 26, à Cointrin. Prévoyez d’arriver quelques minutes à l’avance. Les détails d’accès sont sur la page <a href="/infos-pratiques.html">Infos pratiques &amp; accès</a>.</p>
<h2 style="margin-top:28px">Pendant la séance</h2>
<p>Nous prenons d’abord quelques minutes pour parler : vos tensions, vos attentes, ce que vous préférez éviter. Vous restez à l’aise à chaque instant : la pression, le rythme et les zones travaillées s’ajustent à vos retours. Vous pouvez dire stop ou changer à tout moment.</p>
<h2 style="margin-top:28px">Après la séance</h2>
<p>Prenez un moment pour revenir doucement. Boire de l’eau et ne pas reprendre un rythme trop soutenu juste après aide à profiter des effets. Le paiement se fait à la fin, en espèces, par carte bancaire ou TWINT.</p>
<h2 style="margin-top:28px">Bon à savoir</h2>
<p>Annulation gratuite jusqu’à 24 h avant. Moins de 24 h : 50 % sauf cas de force majeure. Changer la date ou l’heure est gratuit, selon les disponibilités. Les prestations ne sont pas remboursées par les assurances maladie, y compris les assurances complémentaires. Plus de réponses dans la <a href="/faq.html">FAQ</a>.</p>
'''+CTA%''+'''
</div></section>''')
make('notre-espace.html','Notre espace','Le cabinet de Serenity & Relax by João à Cointrin, Genève : un espace privé, calme, au 4e étage, près de l’aéroport.','''<section class="page-hero"><div class="wrap"><p class="eyebrow">Notre espace</p><h1>Un lieu <em>à part.</em></h1><p class="lead">Un cabinet privé et discret, au calme, à deux pas de l’aéroport de Genève.</p></div></section>
<section><div class="wrap" style="max-width:960px">
<img src="/images/accueil/cabinet-1200.webp" alt="Le cabinet de Serenity & Relax by João à Cointrin" style="width:100%;height:auto;border-radius:16px">
<p style="margin-top:22px">Le cabinet se trouve au 4e étage de l’Alpha Business Center, Chemin de Joinville 26, à Cointrin. Un espace calme, loin de l’agitation, où chaque séance se déroule en tête à tête, sans attente ni croisement.</p>
<p>Ouvert 7 jours sur 7, de 9h30 à 22h30, sur rendez-vous.</p>
<p><a href="/infos-pratiques.html">Comment venir</a> · <a href="/premiere-visite.html">Votre première visite</a></p>
</div></section>''')
