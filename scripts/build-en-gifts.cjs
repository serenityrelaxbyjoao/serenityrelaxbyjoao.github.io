// Génère /en/gift-vouchers/ et sa page de confirmation à partir de la page française. Lancer depuis la racine du site.
const fs = require('fs');
const SITE = 'https://serenityrelaxbyjoao.ch';
let h = fs.readFileSync('bons-cadeaux/index.html', 'utf8').replace(/\r\n/g, '\n');
const R = (a, b) => { if (!h.includes(a)) throw new Error('manque: ' + a.slice(0, 70)); h = h.split(a).join(b); };
const RX = (re, b) => { if (!re.test(h)) throw new Error('manque rx: ' + re); h = h.replace(re, b); };

// --- head
R('<html lang="fr">', '<html lang="en">');
RX(/<title>[^<]*<\/title>/, '<title>Offers &amp; gift vouchers | Serenity &amp; Relax by João</title>');
const DESC = 'Current offers and massage gift vouchers in Cointrin (Geneva): Cyber Week, Christmas vouchers, 30 free minutes with code NOEL30. Voucher received as a PDF by email, valid for one year.';
RX(/<meta name="description"[^>]*>/, `<meta name="description" content="${DESC}">`);
RX(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITE}/en/gift-vouchers/">\n<link rel="alternate" hreflang="en" href="${SITE}/en/gift-vouchers/">\n<link rel="alternate" hreflang="fr" href="${SITE}/bons-cadeaux/">\n<link rel="alternate" hreflang="x-default" href="${SITE}/bons-cadeaux/">`);
R('content="fr_CH"', 'content="en_GB"');
RX(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="Offers &amp; gift vouchers | Serenity &amp; Relax by João">');
RX(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${DESC}">`);
RX(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${SITE}/en/gift-vouchers/">`);
// chemins relatifs → absolus
R('url(../fonts/', 'url(/fonts/');
R('href="../site-navigation.css', 'href="/site-navigation.css'); R('href="gift-certificate.css', 'href="/bons-cadeaux/gift-certificate.css');
R('href="../site-menu.css', 'href="/site-menu.css'); R('src="../site-menu.js', 'src="/site-menu.js');
R('href="../site-header.css', 'href="/site-header.css'); R('href="../site-typo.css', 'href="/site-typo.css');
R('src="artwork/', 'src="/bons-cadeaux/artwork/');
R('src="./test-config.js"', 'src="/bons-cadeaux/test-config.js"'); R('src="./bons-cadeaux.js?v=gift-flow-8"', 'src="/bons-cadeaux/bons-cadeaux.js?v=gift-flow-8"');

// --- en-tête / menu
RX(/<header class="site-subnav">[\s\S]*?<\/header>/, `<header class="site-subnav">
<div class="site-subnav-inner">
  <a class="site-subnav-brand" href="/en/" aria-label="Home Serenity &amp; Relax by João"><b>Serenity &amp; Relax</b><small>by João</small></a>
  <nav aria-label="Main menu">
    <a href="/en/massages.html">Massages &amp; prices</a>
    <a href="/en/contact.html">The practice</a>
    <a class="nav-gift" href="/en/gift-vouchers/" aria-current="page">Offers &amp; gift vouchers</a>
    <a class="nav-book" href="/reservation/?lang=en">Book</a>
    <a class="nav-lang" href="/bons-cadeaux/" hreflang="fr" lang="fr">FR</a>
  </nav>
</div></header>`);

// --- corps
const D = [
  ['<h1>Offres &amp; bons cadeaux</h1>', '<h1>Offers &amp; gift vouchers</h1>'],
  ['<h2 class="buy-title" id="acheter">Acheter un bon cadeau</h2>', '<h2 class="buy-title" id="acheter">Buy a gift voucher</h2>'],
  ['Les offres du moment au cabinet, et le bon cadeau à offrir ou à s’offrir : choisissez, personnalisez et payez en ligne.', 'The current offers at the practice, and the gift voucher to give or to treat yourself: choose, personalise and pay online.'],
  ['<h2>1. Choisissez votre offre</h2>', '<h2>1. Choose your offer</h2>'],
  ['L’offre Cyber Week est indisponible. Vous pouvez choisir un autre bon cadeau.', 'The Cyber Week offer is unavailable. You can choose another gift voucher.'],
  ['Cyber Week · 90 min · 90 CHF</label>', 'Cyber Week · 90 min · 90 CHF</label>'],
  ['Novembre Bleu · 90 min · 110 CHF', 'Blue November · 90 min · 110 CHF'],
  [' Anniversaire</label>', ' Birthday</label>'], [' Noël</label>', ' Christmas</label>'], [' Saint-Valentin</label>', ' Valentine’s Day</label>'],
  [' Fête des Mères</label>', ' Mother’s Day</label>'], [' Fête des Pères</label>', ' Father’s Day</label>'], [' Mariage</label>', ' Wedding</label>'],
  [' Juste un remerciement</label>', ' Just a thank you</label>'],
  ['. Choisissez votre massage</h2>', '. Choose your massage</h2>'],
  ['<a href="./">Voir les autres bons cadeaux</a>', '<a href="./">See the other gift vouchers</a>'],
  ['<label for="service">Massage</label>', '<label for="service">Massage</label>'],
  ['<label for="duration">Durée</label>', '<label for="duration">Duration</label>'],
  ['. Personnalisez votre bon cadeau</h2>', '. Personalise your gift voucher</h2>'],
  ['Titre du bon cadeau', 'Gift voucher title'],
  ['Pour qui ?', 'Who is it for?'], ['<option value="self">Pour moi</option>', '<option value="self">For me</option>'], ['<option value="gift">À offrir</option>', '<option value="gift">To give as a gift</option>'],
  ['Nom du destinataire', 'Recipient’s name'],
  ['>Dédicace<', '>Message<'], ['Utiliser le message proposé', 'Use the suggested message'], ['Écrire mon propre message', 'Write my own message'],
  ['Votre message', 'Your message'], ['placeholder="Votre petit mot..."', 'placeholder="Your little note..."'],
  ['. Vos coordonnées</h2>', '. Your details</h2>'],
  ['Prénom et nom *', 'First and last name *'], ['Adresse email *', 'Email address *'],
  ['Vérification de votre adresse email *', 'Verify your email address *'], ['>Recevoir mon code<', '>Send me the code<'],
  ['placeholder="Code à 6 chiffres"', 'placeholder="6-digit code"'], ['>Vérifier le code<', '>Verify the code<'],
  ['Vous recevrez un code à 6 chiffres par e-mail pour confirmer votre adresse.', 'You will receive a 6-digit code by email to confirm your address.'],
  ['>Indicatif<', '>Country code<'], ['>Téléphone *<', '>Phone *<'],
  ['Uniquement pour vous joindre au sujet de votre bon, si nécessaire.', 'Only to contact you about your voucher, if necessary.'],
  ['. Conditions de vente</h2>', '. Terms of sale</h2>'],
  ['Le bon cadeau est délivré après confirmation du paiement, envoyé par email et utilisable une seule fois. À utiliser de préférence dans les 12 mois suivant l’émission. Bon non remboursable.', 'The gift voucher is issued once payment is confirmed, sent by email and can be used once. Best used within 12 months of issue. Non-refundable.'],
  ['J\'ai lu et j\'accepte les conditions générales de vente des bons cadeaux.', 'I have read and accept the terms of sale for gift vouchers (in French; the French version is legally binding).'],
  ['>Votre bon cadeau</h2>', '>Your gift voucher</h2>'], ['aria-label="Aperçu du bon cadeau"', 'aria-label="Gift voucher preview"'],
  ['BON CADEAU · MASSAGE &amp; BIEN-ÊTRE', 'GIFT VOUCHER · MASSAGE &amp; WELLNESS'],
  ['aria-label="Bon cadeau de Noël"', 'aria-label="Christmas gift voucher"'],
  ['<span class="gift-noel-title-main">BON CADEAU</span>', '<span class="gift-noel-title-main">GIFT VOUCHER</span>'], ['<span class="gift-noel-title-preposition">de</span>', '<span class="gift-noel-title-preposition">for</span>'], ['<span class="gift-noel-title-script">Noël</span>', '<span class="gift-noel-title-script">Christmas</span>'],
  ['Pour :</span>', 'For:</span>'], ['De la part de :</span>', 'From:</span>'],
  ['aria-label="Informations du bon"', 'aria-label="Voucher information"'],
  ['Bon numéro : <b>APERÇU</b>', 'Voucher no.: <b>PREVIEW</b>'], ['Émis le : <b>JJ.MM.AAAA</b>', 'Issued: <b>DD.MM.YYYY</b>'],
  ['À utiliser de préférence avant le <b>JJ.MM.AAAA</b>', 'Best used before <b>DD.MM.YYYY</b>'],
  ['>Bon numéro<', '>Voucher no.<'], ['>APERÇU<', '>PREVIEW<'], ['>Émis le<', '>Issued<'], ['>JJ.MM.AAAA<', '>DD.MM.YYYY<'],
  ['>À utiliser de préférence<', '>Best used within<'], ['>Dans les 12 mois<', '>12 months<'],
  ['1216 Cointrin, Genève', '1216 Cointrin, Geneva'], ['Réservation en ligne<br>', 'Online booking<br>'],
  ['<span>Prestation</span>', '<span>Treatment</span>'], ['<span>Durée</span>', '<span>Duration</span>'], ['<span>Offre</span>', '<span>Offer</span>'],
  ['Paiement sécurisé.', 'Secure payment.'],
  ['>Vérifiez votre adresse e-mail pour continuer<', '>Verify your email address to continue<'],
  ['<a href="../">Retour au site</a>', '<a href="/en/">Back to the site</a>'],
];
for (const [a, b] of D) R(a, b);
const STRIP_EN = "<!--strip-->\n<section class=\"offer-strip\" id=\"offres\" aria-label=\"Current offers\">\n<h2>Current offers</h2>\n<div class=\"offer-cards\">\n<article class=\"offer-card\" id=\"offerCyber\" hidden>\n<a class=\"offer-img\" href=\"#acheter\" data-pick=\"black-friday\" tabindex=\"-1\" aria-hidden=\"true\"><img src=\"/images/cyber-week-2026-bandeau.webp?v=2\" width=\"1600\" height=\"500\" loading=\"lazy\" alt=\"\"></a>\n<div class=\"offer-text\"><span class=\"offer-tag\">Cyber Week · until 6 December</span><h3>Gift voucher 90 min · 90 CHF</h3><p>A 90-minute massage of your choice, to give or to treat yourself.</p><a class=\"offer-btn\" href=\"#acheter\" data-pick=\"black-friday\">Get this offer</a></div>\n</article>\n<article class=\"offer-card\" id=\"offerNoel\">\n<a class=\"offer-img\" href=\"#acheter\" data-pick=\"noel\" tabindex=\"-1\" aria-hidden=\"true\"><img src=\"/images/noel-2026-banner-horizontal.webp\" width=\"1600\" height=\"533\" loading=\"lazy\" alt=\"\"></a>\n<div class=\"offer-text\"><span class=\"offer-tag\">Christmas gift vouchers</span><h3>Give well-being</h3><p>The massage of your choice, at regular prices, received as a PDF by email.</p><a class=\"offer-btn\" href=\"#acheter\" data-pick=\"noel\">Give a Christmas voucher</a></div>\n</article>\n<article class=\"offer-card\" id=\"offerNoel30\">\n<a class=\"offer-img\" href=\"/reservation/?lang=en&amp;code=NOEL30\" tabindex=\"-1\" aria-hidden=\"true\"><img src=\"/images/noel30-bandeau.webp?v=4\" width=\"1600\" height=\"534\" loading=\"lazy\" alt=\"\"></a>\n<div class=\"offer-text\"><span class=\"offer-tag\">Offer of the month · December 2026</span><h3>30 minutes of massage free</h3><p>From 60 minutes, with code <b class=\"offer-code\">NOEL30</b>. Sessions until 31 December 2026. Cannot be combined with other offers; closed on 24, 25 and 31 December.</p><a class=\"offer-btn\" href=\"/reservation/?lang=en&amp;code=NOEL30\">Book with the offer</a></div>\n</article>\n</div>\n</section>\n<!--/strip-->";
h = h.replace(/<!--strip-->[\s\S]*?<!--\/strip-->/, () => STRIP_EN);
// conditions et question newsletter (bloc anglais complet)
RX(/<div class="options terms-check">[\s\S]*?<\/fieldset>/, "<div class=\"options terms-check\"><label><input type=\"checkbox\" id=\"acceptTerms\" required> <span>I have read and accept the <a href=\"/en/terms.html\" target=\"_blank\" rel=\"noopener\">general terms</a> and the <a href=\"/en/gift-vouchers/terms.html\" target=\"_blank\" rel=\"noopener\">gift voucher terms of sale</a> (the French version is legally binding).</span></label></div>\n<fieldset class=\"news\" id=\"newsletterChoice\" aria-describedby=\"newsletterNote newsletterError\">\n<legend>Newsletter and exclusive offers</legend>\n<p>Would you like to receive news, exclusive offers, wellness tips and updates from Serenity &amp; Relax by João by email?</p>\n<div class=\"news-row\"><label><input type=\"radio\" name=\"newsletterChoice\" value=\"yes\" required> Yes, please.</label><label><input type=\"radio\" name=\"newsletterChoice\" value=\"no\" required> No, thank you.</label></div>\n<p class=\"note\" id=\"newsletterNote\">You can unsubscribe at any time. Your choice has no effect on your booking or purchase. It concerns only your own address, never the recipient’s.</p>\n<p class=\"error\" id=\"newsletterError\" role=\"alert\"></p>\n</fieldset>");
// indicatifs téléphoniques (liste statique remplacée par le JS), noms anglais au cas où
for (const [fr, en] of [['Suisse', 'Switzerland'], ['Espagne', 'Spain'], ['Italie', 'Italy'], ['Allemagne', 'Germany'], ['Royaume-Uni', 'United Kingdom'], ['États-Unis / Canada', 'United States / Canada'], ['Brésil', 'Brazil'], ['Belgique', 'Belgium'], ['Pays-Bas', 'Netherlands']]) h = h.split('>' + fr + ' (').join('>' + en + ' (');
h = h.replace(/(\n<\/body>)/, '$1');

fs.mkdirSync('en/gift-vouchers/confirmation', { recursive: true });
fs.writeFileSync('en/gift-vouchers/index.html', h);

// --- confirmation
let c = fs.readFileSync('bons-cadeaux/confirmation/index.html', 'utf8').replace(/\r\n/g, '\n');
const C = [
  ['<html lang="fr">', '<html lang="en">'], ['Commande de bon cadeau', 'Gift voucher order'],
  ['url(../../fonts/', 'url(/fonts/'], ['href="../../site-typo.css', 'href="/site-typo.css'], ['href="../../"', 'href="/en/"'],
  ['Merci pour votre commande', 'Thank you for your order'],
  ['Si vous venez d\'effectuer un paiement, sa confirmation est vérifiée de manière sécurisée par notre service de paiement.', 'If you have just made a payment, its confirmation is being securely verified by our payment provider.'],
  ['Votre bon cadeau PDF sera envoyé à l\'adresse e-mail indiquée lors de votre achat, dès que le paiement aura été confirmé et le document préparé.', 'Your PDF gift voucher will be sent to the email address you gave when you ordered, as soon as the payment is confirmed and the document is ready.'],
  ['Vous ne recevez rien ? Vérifiez votre courrier indésirable, puis contactez', 'Nothing received? Check your spam folder, then contact'],
  [' avec vos coordonnées d\'achat.', ' with your purchase details.'],
  ['Cette page ne constitue pas une preuve de paiement.', 'This page is not proof of payment.'],
  ['Seule la confirmation sécurisée de Stripe permet d\'émettre le bon cadeau.', 'Only Stripe’s secure confirmation allows the gift voucher to be issued.'],
  ['>Retour au site<', '>Back to the site<'],
];
for (const [a, b] of C) { if (!c.includes(a)) throw new Error('conf manque: ' + a.slice(0, 50)); c = c.split(a).join(b); }
fs.writeFileSync('en/gift-vouchers/confirmation/index.html', c);
console.log('en gifts written');
