const fs=require('fs');const S='https://serenityrelaxbyjoao.ch';
const P={
 'massages.html':['/massages.html','Tous les massages et tarifs à Cointrin (Genève) : thérapeutique, sportif, deep tissue, relaxant, pierres chaudes, drainage lymphatique. Réservation en ligne.','/en/massages.html'],
 'contact.html':['/contact.html','Cabinet de massage à Cointrin, près de l’aéroport de Genève : adresse, transports, parking, horaires (7 j/7, 9h30 – 22h30) et contact.','/en/contact.html'],
 'faq.html':['/faq.html','Première séance, annulation, problème de santé, réflexologie, déplacement à domicile : les réponses aux questions fréquentes sur les massages à Cointrin.','/en/faq.html'],
 'avis.html':['/avis.html','Avis Google de patients du cabinet Serenity & Relax by João à Cointrin (Genève) : 5,0 sur 5, publiés dans leur langue d’origine.'],
 'qui-suis-je.html':['/qui-suis-je.html','João, massothérapeute à Genève : parcours, formation (300 heures, libération myofasciale, drainage lymphatique) et façon de travailler.'],
 'quel-massage.html':['/quel-massage.html','Mal de dos, nuque, stress, sport, jambes lourdes : trouvez le massage le plus adapté à vos besoins au cabinet de Cointrin (Genève).'],
 'bons-cadeaux/index.html':['/bons-cadeaux/','Offrez un bon cadeau massage à Cointrin (Genève) : vous choisissez le massage et la dédicace, le bon est reçu en PDF par e-mail, valable un an.'],
};
for(const [f,[path,desc,en]] of Object.entries(P)){
 let h=fs.readFileSync(f,'utf8');const crlf=/\r\n/.test(h);const nl=crlf?'\r\n':'\n';
 h=h.replace(/<meta name="description"[^>]*>\r?\n?/,'');
 const t=(h.match(/<title>([^<]*)<\/title>/)||[])[1];
 let add=`<meta name="description" content="${desc}">`;
 if(!/rel="canonical"/.test(h)) add+=nl+`<link rel="canonical" href="${S}${path}">`;
 if(en) add+=nl+`<link rel="alternate" hreflang="fr" href="${S}${path}">`+nl+`<link rel="alternate" hreflang="en" href="${S}${en}">`+nl+`<link rel="alternate" hreflang="x-default" href="${S}${path}">`;
 if(!/og:title/.test(h)) add+=nl+`<meta property="og:type" content="website">`+nl+`<meta property="og:locale" content="fr_CH">`+nl+`<meta property="og:site_name" content="Serenity &amp; Relax by João">`+nl+`<meta property="og:title" content="${t}">`+nl+`<meta property="og:description" content="${desc}">`+nl+`<meta property="og:url" content="${S}${path}">`+nl+`<meta property="og:image" content="${S}/images/partage.jpg">`;
 if(en) h=h.replace(/(<a class="nav-book"[^>]*>[^<]*<\/a>)/,`$1<a class="nav-lang" href="${en}" hreflang="en" lang="en">EN</a>`);
 h=h.replace(/(<\/title>)/,`$1${nl}${add}`);
 fs.writeFileSync(f,h);
}
// home FR : hreflang + lien EN
let i=fs.readFileSync('index.html','utf8');
i=i.replace('<link rel="canonical" href="https://serenityrelaxbyjoao.ch/">','<link rel="canonical" href="https://serenityrelaxbyjoao.ch/">\n  <link rel="alternate" hreflang="fr" href="https://serenityrelaxbyjoao.ch/">\n  <link rel="alternate" hreflang="en" href="https://serenityrelaxbyjoao.ch/en/">\n  <link rel="alternate" hreflang="x-default" href="https://serenityrelaxbyjoao.ch/">');
i=i.replace(/(<a class="nav-gift" href="bons-cadeaux\/">Bons cadeaux<\/a>)(<\/nav>)/,'$1<a class="nav-lang" href="/en/" hreflang="en" lang="en">EN</a>$2');
i=i.replace('"availableLanguage": ["fr", "pt", "en", "es", "it", "de"]','"availableLanguage": ["fr", "pt", "en", "es"]');
fs.writeFileSync('index.html',i);
// sitemap
let m=fs.readFileSync('sitemap.xml','utf8');
const add=['/en/','/en/massages.html','/en/contact.html','/en/faq.html'].map(p=>`  <url><loc>${S}${p}</loc></url>`).join('\n');
m=m.replace('</urlset>',add+'\n</urlset>');fs.writeFileSync('sitemap.xml',m);
