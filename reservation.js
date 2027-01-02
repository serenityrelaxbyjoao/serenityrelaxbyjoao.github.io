/* Serenity & Relax by João — native booking form */
(function () {
  'use strict';

  var params = new URLSearchParams(location.search);
  // Une seule langue pour les patients (20.12.2026) : le français, même avec un ancien lien ?lang=en.
  var lang = 'fr';
  var preselect = params.get('service') || '';
  // Page rechargée : les choix (massage, durée, jour, horaire) et les coordonnées saisies sont repris, pour cet onglet seulement (sessionStorage, effacé à la confirmation).
  var SAVE_KEY = 'sr-form', SAVE_FIELDS = ['firstName','lastName','email','phoneDial','phoneDialOther','phoneNumber','birthDate','street','zip','city','country'], booked = false, saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { saved = null; }
  if (saved && saved.q && !preselect && !params.get('bon') && !location.hash) { params = new URLSearchParams(saved.q); preselect = params.get('service') || ''; }
  // Créneau retenu 5 minutes pendant la saisie (fonction holdBookingSlot). Tant que le serveur répond « hold-off » ou n'existe pas,
  // rien n'est affiché et la réservation fonctionne comme avant. Le jeton (aléatoire, sans donnée personnelle) reste en mémoire.
  var hold = { token: '', tokenUntil: 0, localOnly: false, until: 0, time: '', timer: 0, seq: 0, off: false, note: null };
  // Relire la retenue partagée à chaque requête ; seul le jeton et son expiration sont partagés.
  function validSharedHold(s){ return !!(s && s.u > Date.now() && /^[A-Za-z0-9_-]{22}$/.test(s.t)); }
  function currentHoldToken(){
    try {
      var s = JSON.parse(localStorage.getItem('sr-hold') || 'null');
      if(validSharedHold(s)){ hold.token=s.t; hold.tokenUntil=s.u; hold.localOnly=false; return hold.token; }
      if(!hold.localOnly){ hold.token=''; hold.tokenUntil=0; }
    }catch(e){ /* stockage bloqué : rester en mémoire */ }
    if(hold.tokenUntil<=Date.now()){ hold.token=''; hold.tokenUntil=0; }
    return hold.token;
  }
  function rememberHold(token, until){
    hold.token=token; hold.tokenUntil=until;
    try{ localStorage.setItem('sr-hold', JSON.stringify({t:token,u:until})); hold.localOnly=false; }
    catch(e){ hold.localOnly=true; }
  }
  // Capturer la version utilisée : une confirmation tardive ne doit pas effacer une retenue plus récente.
  function sharedHoldSnapshot(token){
    if(!token) return null;
    try{ var raw=localStorage.getItem('sr-hold'), s=JSON.parse(raw||'null'); return validSharedHold(s)&&s.t===token?raw:null; }catch(e){ return null; }
  }
  function clearSharedHoldSnapshot(raw){
    if(raw===null) return;
    try{ if(localStorage.getItem('sr-hold')===raw) localStorage.removeItem('sr-hold'); }catch(e){}
  }
  currentHoldToken();
  // Dernier jour de l'offre Novembre Bleu : à partir du lendemain, elle n'est plus proposée.
  var OFFER_LAST_DAY = '2026-11-24';
  document.documentElement.lang = lang;
  var OFFER_NAMES = {fr:'Offre du mois · Novembre Bleu 2026', en:'Offer of the month · Blue November 2026'};
  // Noms anglais : ceux déjà publiés sur les pages EN du site (en/). Le serveur garde les noms français.
  var SERVICE_NAMES_EN = {therapeutique:'Therapeutic massage',sportif:'Sports massage',relaxant:'Relaxing massage',myofasciale:'Myofascial release',drainage:'Manual lymphatic drainage',pierres_chaudes:'Hot stone massage',thai:'Thai oil massage',deep_tissue:'Deep Tissue',deep_relax:'Deep Relax',signature:'Serenity Signature'};
  function nameFor(id, fallback){ if (id === 'offre-du-mois' && OFFER_NAMES[lang]) return OFFER_NAMES[lang]; return (lang === 'en' && SERVICE_NAMES_EN[id]) || fallback; }
  function serviceName(s){ return nameFor(s.id, s.name); }

  var TXT = {
    fr:{homeVisit:'Massage à domicile (tarif sur demande selon la distance)',homeVisitLink:'Écrivez-moi sur WhatsApp',giftLabel:'N° de bon cadeau (facultatif)',giftErr:'Le numéro de bon cadeau comporte 8 chiffres (ex. 20261101).',back:'← Retour au site',title:'Réserver votre séance',subtitle:'Cabinet à Cointrin, près de l’aéroport de Genève · 7 jours sur 7, de 9h30 à 22h30, sur rendez-vous et selon disponibilités',step1:'1. Votre massage',serviceLabel:'Quel massage souhaitez-vous ?',loading:'Chargement…',duration:'Durée',step2:'2. Date et heure',date:'Date',time:'Heure',step3:'3. Vos précisions',areaWork:'Zones à travailler en priorité (facultatif)',areaAvoid:'Zones à éviter (facultatif)',areaOther:'Tensions particulières ou autre demande (ex. zones à éviter, zones à travailler) (facultatif)',codeLabel:'Code promo, n° de bon cadeau ou recommandation (facultatif)',step4:'4. Vos coordonnées',firstName:'Prénom',lastName:'Nom',email:'Adresse e-mail',phone:'Numéro de téléphone',birthDate:'Date de naissance',birthdayOk:'Je souhaite recevoir un message pour mon anniversaire.',address:'Adresse complète pour la facturation',street:'Rue et numéro',zip:'NPA',city:'Localité',country:'Pays',cancel:'Annulation gratuite jusqu’à 24 heures avant. Moins de 24 heures avant, 50 % du montant de la séance est facturé, sauf cas de force majeure. Changement de date ou d’horaire gratuit, selon disponibilités. Absence sans prévenir : séance facturée en totalité.',termsStart:'J’accepte les',termsPrivacy:'politique de confidentialité',termsAnd:'et j’ai pris connaissance de la',terms:'conditions générales',termsEnd:'et la politique de confidentialité. Je consens au traitement de mes données de santé (fiche d’anamnèse) afin d’adapter mes séances.',marketingOk:'Je souhaite recevoir occasionnellement des offres et nouvelles de Serenity & Relax by João, ainsi qu’un message après ma séance pour donner mon avis (facultatif, désinscription à tout moment).',footTerms:'Conditions générales et confidentialité',footGifts:'Conditions des bons cadeaux',footCookies:'Gérer les cookies',consentTitle:'Conditions et consentements',healthOk:'Je consens au traitement de mes données de santé afin d’adapter mes séances.',healthErr:'Merci de donner votre accord pour les données de santé : il est nécessaire pour la séance.',newsTitle:'Newsletter et offres exclusives',newsAsk:'Souhaitez-vous recevoir par e-mail mes actualités, mes offres exclusives et mes conseils bien-être ?',newsYes:'Oui, avec plaisir.',newsNo:'Non, merci.',newsNote:'Désinscription possible à tout moment.',newsErr:'Merci de sélectionner « Oui » ou « Non » pour continuer.',moreTitle:'Facultatif',reviewOk:'J’accepte de recevoir une demande d’avis Google après ma séance.',cancelGift:'Important : en cas d’annulation à moins de 24 heures ou d’absence, votre bon cadeau est considéré comme utilisé, sauf cas de force majeure.',confirm:'Confirmer ma réservation',problem:'Un problème avec la réservation ?',direct:'Ouvrir le formulaire direct',whatsapp:'WhatsApp',doneTitle:'Votre séance est réservée',doneMail:'La confirmation par e-mail peut prendre quelques minutes. Si elle n’arrive pas, vérifiez vos courriers indésirables ou contactez-moi sur WhatsApp.',anam:'Remplir la fiche d’anamnèse',backSite:'Retour au site',choose:'Choisir un massage',searching:'Recherche des horaires disponibles…',none:'Aucun horaire disponible ce jour-là. Essayez une autre date.',connection:'Connexion impossible pour le moment. Contactez-moi sur WhatsApp.',retry:'Réessayer',pickMassage:'Choisissez un massage et une durée.',pickDate:'Choisissez une date et une heure.',nameErr:'Indiquez votre prénom et votre nom.',emailErr:'Indiquez une adresse e-mail valide.',phoneErr:'Indiquez un numéro de téléphone valide.',birthErr:'Indiquez votre date de naissance.',addressErr:'Indiquez votre adresse complète.',termsErr:'Veuillez accepter les conditions générales et les conditions de réservation.',booking:'Réservation en cours…',sentTo:'Confirmation envoyée à :',checkEmail:'Vérifiez bien votre adresse e-mail : la confirmation y sera envoyée (elle arrive parfois dans les spams).'},

    en:{homeVisit:'Home visit (price on request, depending on distance)',homeVisitLink:'Message me on WhatsApp',giftLabel:'Gift voucher number (optional)',giftErr:'The gift voucher number has 8 digits (e.g. 20261101).',back:'← Back to site',title:'Book your session',subtitle:'Studio in Cointrin, near Geneva Airport · 7 days a week · by appointment',step1:'1. Your massage',serviceLabel:'Which massage would you like?',loading:'Loading…',duration:'Duration',step2:'2. Date and time',date:'Date',time:'Time',step3:'3. Your preferences',areaWork:'Areas to focus on (optional)',areaAvoid:'Areas to avoid (optional)',areaOther:'Particular tension or other request (optional)',codeLabel:'Promo code or name of the person who referred you (optional)',step4:'4. Your details',firstName:'First name',lastName:'Last name',email:'Email address',phone:'Phone number',birthDate:'Date of birth',birthdayOk:'I would like to receive a message for my birthday.',address:'Full billing address',street:'Street and number',zip:'Postcode',city:'City',country:'Country',cancel:'Free cancellation up to 24 hours before. Less than 24 hours before: 50% of the session, except force majeure. Changing the date or time is free, subject to availability.',termsStart:'I accept the',termsPrivacy:'privacy policy',termsAnd:'and I have read the',terms:'general terms',termsEnd:'and privacy policy. I consent to the processing of my health data (health questionnaire) so that my sessions can be adapted.',marketingOk:'I would like to receive occasional offers and news from Serenity & Relax by João, and a message after my session asking for my feedback (optional, unsubscribe at any time).',footTerms:'Terms and privacy (in French)',footGifts:'Gift voucher terms (in French)',footCookies:'Cookie settings',consentTitle:'Terms and consent',healthOk:'I consent to the processing of my health data so that my sessions can be adapted.',healthErr:'Please give your consent for health data: it is needed for the session.',newsTitle:'Newsletter and exclusive offers',newsAsk:'Would you like to receive our news, exclusive offers and wellness tips by email?',newsYes:'Yes, please.',newsNo:'No, thank you.',newsNote:'You can unsubscribe at any time.',newsErr:'Please select “Yes” or “No” to continue.',moreTitle:'Optional',reviewOk:'I agree to receive a Google review request after my session.',cancelGift:'Important: if you cancel less than 24 hours before the appointment or do not attend, your gift voucher is considered used, except in cases of force majeure.',confirm:'Confirm my booking',problem:'Problem with booking?',direct:'Open the direct form',whatsapp:'WhatsApp',doneTitle:'Your session is booked',doneMail:'The email confirmation can take a few minutes. If it does not arrive, check your junk folder or contact me on WhatsApp.',anam:'Complete the health questionnaire',backSite:'Back to site',choose:'Choose a massage',searching:'Looking for available times…',none:'No times available that day. Try another date.',connection:'Unable to connect right now. Please message me on WhatsApp.',retry:'Try again',pickMassage:'Choose a massage and duration.',pickDate:'Choose a date and time.',nameErr:'Enter your first and last name.',emailErr:'Enter a valid email address.',phoneErr:'Enter a valid phone number.',birthErr:'Enter your date of birth.',addressErr:'Enter your full address.',termsErr:'Please accept the general terms and the booking terms.',booking:'Booking…',sentTo:'Confirmation sent to:',checkEmail:'Please double-check your email address: the confirmation will be sent there (it sometimes lands in spam).'},

  };
  var t = TXT[lang];
  var firebaseTransport = window.serenityBookingV2;
  if (firebaseTransport) t = Object.assign({}, t, firebaseTransport.translations[lang]);
  // Bon cadeau sécurisé : le lien personnel (#bon=NUMÉRO-CODE) permet la réservation directe ; le numéro seul donne une demande à confirmer.
  var VK = {
    fr: {giftKeyLabel:'Code de réservation du bon (facultatif)',voucherReview:'Bon cadeau n° {n} : votre demande sera confirmée par le cabinet. Pour réserver immédiatement, utilisez le lien personnel reçu avec votre bon ou saisissez ci-dessous le code de réservation indiqué sur le bon.',voucherReviewLabel:'bon cadeau à confirmer',voucherInvalid:'Bon ou code de réservation non valable. Vérifiez le lien reçu avec votre bon, ou contactez le cabinet.',voucherReviewFull:'Pour réserver avec ce bon, utilisez le lien personnel reçu avec votre bon, ou contactez le cabinet.',doneReviewTitle:'Votre demande est enregistrée',doneReviewMail:'Le créneau est réservé pour vous en attendant la vérification de votre bon cadeau par le cabinet. Vous recevrez un e-mail de confirmation dès que la séance sera confirmée. Sans confirmation, le créneau est libéré et vous en êtes informé(e) par e-mail.'},
    en: {giftKeyLabel:'Voucher booking code (optional)',voucherReview:'Gift voucher no. {n}: your request will be confirmed by the practice. To book instantly, use the personal link received with your voucher or enter the booking code shown on the voucher below.',voucherReviewLabel:'gift voucher to be confirmed',voucherInvalid:'Voucher or booking code not valid. Check the link received with your voucher, or contact the practice.',voucherReviewFull:'To book with this voucher, use the personal link received with your voucher, or contact the practice.',doneReviewTitle:'Your request has been received',doneReviewMail:'The slot is held for you while the practice checks your gift voucher. You will receive a confirmation e-mail as soon as the session is confirmed. Without confirmation, the slot is released and you will be informed by e-mail.'}
  };
  t = Object.assign({}, t, VK[lang] || VK.fr);
  // Un numéro de bon tapé dans le champ « code » serait pris pour une recommandation (séance au plein tarif) : on arrête la réservation.
  var CODE_IS_VOUCHER = {
    fr:'Ce numéro est celui d’un bon cadeau : ouvrez le lien de réservation reçu par e-mail avec votre bon, ou contactez le cabinet. Pour réserver sans bon, effacez ce numéro.',
    en:'This is a gift voucher number: open the booking link received by e-mail with your voucher, or contact the practice. To book without a voucher, delete this number.'
  }[lang];
  function voucherTypedAsCode(){ var field=$('codeGift'); return !!(firebaseTransport && !state.voucher && field && /^\d{8}$/.test(field.value.replace(/\s+/g,''))); }
  // Clé lue par le script d'en-tête puis retirée de window : elle ne vit que dans cette fermeture (jamais stockée, jamais dans l'URL).
  var voucherLink = window.__srVoucherLink || null;
  try { delete window.__srVoucherLink; } catch (e) {}
  function normalizeVoucherKey(v) {
    var k = String(v || '').toUpperCase().replace(/[\s-]+/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
    return /^[0-9A-HJKMNP-TV-Z]{8}([0-9A-HJKMNP-TV-Z]{18})?$/.test(k) ? k : '';
  }

  // Le serveur répond en français : sur la page anglaise, le message est traduit d’après le code d’erreur.
  var EN_ERRORS = {
    'patient-review':'Please contact the practice on WhatsApp (+41 78 333 68 23) to complete your booking.',
    'too-soon':'This time is too soon or has already passed. Please choose another one.',
    'slot-unavailable':'This time is no longer available. Please choose another one.',
    'offer-changed':'The offer shown does not apply to your situation, so the duration or price has changed. Please check the updated summary, then confirm again.',
    'invalid-datetime':'Please choose one of the times offered in the form.',
    'date-out-of-range':'Please choose a date closer to today.',
    'online-closed':'Online booking is temporarily closed. Please message me on WhatsApp.',
    'invalid-email':'Enter a valid email address.',
    'invalid-email-domain':'This email address looks wrong: please check the part after the @.',
    'invalid-phone':'Please check your phone number, with or without the country code (e.g. 079 123 45 67 or +41 79 123 45 67).',
    'invalid-birthdate':'Please check your date of birth.',
    'invalid-field':'Please check the information you entered.',
    'invalid-service':'Choose a massage and duration.',
    'terms-required':'Please accept the terms and conditions.',
    'request-changed':'This request has changed. Please reload the page before booking.',
    'reload':'Please reload the page before booking.',
    'booking-cancelled':'This booking was cancelled. Please reload the page to make a new one.',
    'unavailable':'The service is temporarily unavailable. Please try again or message me on WhatsApp.'
  };
  function serverMessage(res){ return (res && (voucherError(res.code) || (lang==='en' && EN_ERRORS[res.code]) || res.error)) || t.connection; }

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  var shareToken = (function(){ var v = window.__srSlotShare; try { delete window.__srSlotShare; } catch(e) {} return typeof v === 'string' ? v : ''; })();
  function tr(){
    document.querySelectorAll('[data-i18n]').forEach(function(el){ var k=el.getAttribute('data-i18n'); if(t[k]) el.textContent=t[k]; });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el){ var k=el.getAttribute('data-i18n-placeholder'); if(t[k]) el.placeholder=t[k]; });
  }
  tr();

  var DIALS = [['+41','CH'],['+33','FR'],['+351','PT'],['+55','BR'],['+39','IT'],['+49','DE'],['+34','ES'],['+32','BE'],['+352','LU'],['+44','UK'],['+1','US/CA'],['other','+…']];
  $('phoneDial').innerHTML = DIALS.map(function(d){return '<option value="'+d[0]+'">'+(d[0]==='other'?'':d[0]+' ')+d[1]+'</option>';}).join('');
  $('phoneDial').onchange=function(){ $('phoneOther').hidden=this.value!=='other'; };
  // Indicatif reconnu dans le numéro (remplissage automatique iPhone/Android, numéro collé) : la liste suit.
  function syncPhoneDial(dial){
    var known=DIALS.some(function(d){return d[0]===dial;});
    var current=$('phoneDial').value==='other'?$('phoneDialOther').value.replace(/\s/g,''):$('phoneDial').value;
    if(current===dial) return;
    $('phoneDial').value=known?dial:'other';
    if(!known) $('phoneDialOther').value=dial;
    $('phoneOther').hidden=known;
  }
  // Erreur affich\u00E9e sous le champ, d\u00E8s qu'on le quitte (et pas seulement \u00E0 la confirmation, tout en bas).
  var phoneErr=document.createElement('div');
  phoneErr.id='phoneErr'; phoneErr.className='msg'; phoneErr.setAttribute('aria-live','polite');
  $('phoneOther').parentNode.insertBefore(phoneErr,$('phoneOther').nextSibling);
  $('phoneNumber').setAttribute('aria-describedby','phoneErr');
  // Adresse e-mail : message écrit sous le champ dès qu'on le quitte (et à la confirmation), pas seulement un liseré rouge.
  var emailErrBox=document.createElement('div');
  emailErrBox.id='emailErr'; emailErrBox.className='msg'; emailErrBox.setAttribute('aria-live','polite');
  $('email').parentNode.insertBefore(emailErrBox,$('email').nextSibling);
  $('email').setAttribute('aria-describedby','emailErr');
  function checkEmailField(){
    var v=$('email').value.trim(), bad=!!v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    emailErrBox.textContent=bad ? t.emailErr : ''; emailErrBox.className=bad ? 'msg error' : 'msg';
    if(bad) $('email').setAttribute('aria-invalid','true'); else $('email').removeAttribute('aria-invalid');
    return !bad;
  }
  $('email').addEventListener('blur',checkEmailField); $('email').addEventListener('input',function(){ if($('email').getAttribute('aria-invalid')) checkEmailField(); });
  function phoneFieldError(text){
    phoneErr.textContent=text||''; phoneErr.className=text?'msg error':'msg';
    if(text) $('phoneNumber').setAttribute('aria-invalid','true'); else $('phoneNumber').removeAttribute('aria-invalid');
  }
  function currentDial(){ return $('phoneDial').value==='other'?$('phoneDialOther').value.trim():$('phoneDial').value; }
  // Affichage du num\u00E9ro national seul, l'indicatif \u00E9tant dans la liste : 79 123 45 67, 6 12 34 56 78, 912 345 678.
  function displayNational(tel){
    var n=tel.national;
    if(tel.dial==='+41' && n.length===9) return n.replace(/^(\d{2})(\d{3})(\d{2})(\d{2})$/,'$1 $2 $3 $4');
    if(tel.dial==='+33' && n.length===9) return n.replace(/^(\d)(\d{2})(\d{2})(\d{2})(\d{2})$/,'$1 $2 $3 $4 $5');
    return n.replace(/(\d{3})(?=\d{2})/g,'$1 ');
  }
  // Normalise et v\u00E9rifie le num\u00E9ro (remplissage automatique iPhone/Android, collage, saisie) : true si valable.
  function checkPhoneField(showEmpty){
    var raw=$('phoneNumber').value;
    if(!raw.trim() && !showEmpty){ phoneFieldError(''); return false; }
    var tel=window.SerenityPhone.normalize(currentDial(),raw);
    if(!tel.ok){ phoneFieldError(window.SerenityPhone.message(tel,lang)); return false; }
    syncPhoneDial(tel.dial);
    var shown=displayNational(tel);
    if($('phoneNumber').value!==shown) $('phoneNumber').value=shown;
    phoneFieldError('');
    return true;
  }
  // Appui sur « Confirmer » : ne pas afficher l'erreur au moment où le champ perd le focus, sinon le bouton descend
  // sous le doigt ou la souris et le clic est perdu ; la confirmation vérifie le numéro et affiche l'erreur elle-même.
  var pressingSubmit=false;
  $('submit').addEventListener('pointerdown',function(){ pressingSubmit=true; setTimeout(function(){ pressingSubmit=false; },1500); });
  $('phoneNumber').addEventListener('change',function(){ if(!pressingSubmit) checkPhoneField(false); });
  $('phoneNumber').addEventListener('blur',function(){ if(!pressingSubmit) checkPhoneField(false); });
  $('phoneNumber').addEventListener('input',function(){ if(phoneErr.textContent) phoneFieldError(''); });
  $('phoneDial').addEventListener('change',function(){ if($('phoneNumber').value.trim()) checkPhoneField(false); });
  $('phoneDialOther').addEventListener('change',function(){ if($('phoneNumber').value.trim()) checkPhoneField(false); });

  var state={cfg:null,service:null,minutes:null,time:null,quote:null,availabilitySeq:0,voucher:null,share:null};
  // « Partager ce créneau » (#133) : lien personnel envoyé par le cabinet ; date et heure imposées, durées compatibles.
  var SH = {
    fr:{banner:'Créneau proposé par le cabinet :',choose:'Choisissez votre massage et sa durée, puis complétez vos coordonnées.',invalid:'Ce lien de réservation n’est plus valable (déjà utilisé, expiré ou annulé). Vous pouvez choisir un autre horaire ci-dessous ou contacter le cabinet.',full:'Ce créneau n’est plus disponible. Choisissez un autre horaire ci-dessous ou contactez le cabinet.',tooLong:'Cette durée ne tient pas dans le créneau proposé. Choisissez une durée plus courte.',mismatch:'Ce lien concerne un autre horaire.',at:'à'},
    en:{banner:'Time offered by the practice:',choose:'Choose your massage and its duration, then fill in your details.',invalid:'This booking link is no longer valid (already used, expired or cancelled). You can choose another time below or contact the practice.',full:'This time is no longer available. Please choose another time below or contact the practice.',tooLong:'This duration does not fit in the offered time. Please choose a shorter one.',mismatch:'This link is for another time.',at:'at'}
  }[lang==='en'?'en':'fr'];
  function shareAllows(serviceId, minutes){ return !state.share || state.share.options.some(function(o){ return o.serviceId===serviceId && (minutes===undefined || o.minutes===Number(minutes)); }); }
  function dropShare(text){
    state.share=null; shareToken=''; $('date').disabled=false;
    renderServices(); shareBanner(text, 'error'); showMsg(text);
  }
  var bookingRequestId = makeId('booking');

  // ---- Bon cadeau : il fixe la durée (le type de massage reste libre) et la séance est « déjà payée ».
  var GV={
    fr:{ok:'Bon cadeau reconnu : séance de {m} minutes associée à votre bon cadeau.',unknown:'Numéro de bon cadeau introuvable. Vérifiez-le ou écrivez-moi.',closed:'Ce bon cadeau n’est plus valable. Écrivez-moi si besoin.',used:'Ce bon cadeau est déjà associé à une réservation. Écrivez-moi si besoin.',none:'Ce bon couvre {m} minutes : choisissez un massage disponible en {m} minutes.',busy:'Vérification du bon impossible pour le moment. Réessayez dans un instant.',linked:'séance associée à un bon cadeau'},

    en:{ok:'Gift voucher recognised: {m}-minute session linked to your gift voucher.',unknown:'Gift voucher number not found. Please check it or write to us.',closed:'This gift voucher is no longer valid. Write to us if needed.',used:'This gift voucher is already linked to a booking. Write to us if needed.',none:'This voucher covers {m} minutes: please choose a massage available in {m} minutes.',busy:'The voucher cannot be checked right now. Please try again shortly.',linked:'session linked to a gift voucher'},

  };
  var gv=GV[lang]||GV.fr;
  function giftMsg(text,type){ var m=$('giftMsg'); if(!m) return; m.className='msg '+(type||'info'); m.textContent=text||''; if(!text) m.className='msg'; }
  function mins(text,m){ return text.split('{m}').join(String(m)); }
  var voucherSeq=0;
  async function checkVoucher(number){
    var seq=++voucherSeq;
    state.voucher=null; giftMsg('');
    if(!/^\d{8}$/.test(number)){ renderDurations(); loadSlots({preserveTime:true}); return; }
    // Ancienne vérification retirée (X-01) : sans transport Firebase, aucune réservation avec bon depuis cette page.
    if(seq===voucherSeq) giftMsg(t.voucherUnavailable||gv.busy,'error');
    renderDurations();
  }

  function voucherError(code) {
    if (!firebaseTransport) return undefined;
    var messages = firebaseTransport.voucherMessages[lang];
    return ({
      'voucher-review': t.voucherUnavailable, 'voucher-expired': messages[1], 'voucher-cancelled': messages[2],
      'voucher-used': gv.used, 'invalid-voucher': gv.unknown, 'voucher-busy': gv.busy, 'promo-voucher': firebaseTransport.voucherExclusive[lang],
      'voucher-invalid': t.voucherInvalid, 'voucher-review-full': t.voucherReviewFull
    })[code];
  }
  // Confidentialité financière (règle de João du 7.12.2026) : le bénéficiaire ne voit jamais le prix, le paiement
  // ni son état (« déjà payé », « à payer au cabinet ») ; seulement la mention d'une séance associée à un bon cadeau.
  function voucherPaymentLabel() {
    if (state.voucher && state.voucher.review) return t.voucherReviewLabel;
    return gv.linked;
  }
  function dateAllowed(input){
    return !!input.value && (!input.min || input.value >= input.min) &&
      (!input.max || input.value <= input.max) && (!input.validity || input.validity.valid);
  }
  function invalidDay(){
    return $('date').value && !dateAllowed($('date'));
  }
  function showDateError(){
    $('slotsBlock').hidden=true;
    showMsg(lang==='en'?'Select a date within the booking period.':'Choisissez une date dans la période de réservation.');
  }
  // Panneau « J'ai un bon cadeau » : montre le résultat de la vérification, d'où qu'elle vienne (lien personnel ou saisie).
  function giftPanel(number, type) {
    if (!$('giftUse')) return;
    var ok = type === 'ok';
    $('giftPanel').hidden = false; $('giftOpen').setAttribute('aria-expanded', 'true');
    if (number) $('giftNumber').value = number;
    $('giftFields').hidden = ok; $('giftRemove').hidden = !(ok || state.voucher);
    $('giftPanelMsg').className = 'msg ' + type;
    $('giftPanelMsg').textContent = ok ? mins(gv.ok, state.voucher.minutes + state.voucher.bonus) + ' Choisissez maintenant votre massage et l’heure.' : $('giftMsg').textContent;
  }
  function validateFirebaseVoucher() {
    var number = $('giftVoucher').value.replace(/\s+/g, '');
    var seq = ++voucherSeq;
    state.voucher = null;
    state.time = null;
    state.quote = null;
    renderDurations();
    renderSummary();
    $('slots').textContent = '';
    ++state.availabilitySeq;
    giftMsg('');
    if (invalidDay()) return showDateError();
    if (!number) return loadSlots();
    if (!/^\d{8}$/.test(number)) return;
    // Code du lien personnel (même numéro) ou code saisi. Envoyé seulement à la vérification et à la réservation.
    var key = voucherLink && voucherLink.number === number ? normalizeVoucherKey(voucherLink.key) : '';
    if (!key && $('giftKey')) key = normalizeVoucherKey($('giftKey').value);
    giftMsg(t.searching);
    return callApi('voucher', Object.assign({ number: number, date: $('date').value }, key ? { key: key } : {})).then(function(reply) {
      if (seq !== voucherSeq) return;
      if (!reply.ok) {
        if (reply.code === 'voucher-invalid' && $('giftKeyBlock')) $('giftKeyBlock').hidden = false;
        giftMsg(voucherError(reply.code) || gv.busy, 'error'); giftPanel(number, 'error'); return;
      }
      if (reply.review) {
        // Numéro seul : demande « à confirmer » (le serveur ne dit rien du bon) ; toutes les durées restent possibles.
        state.voucher = { number: number, review: true };
        if ($('giftKeyBlock')) $('giftKeyBlock').hidden = false;
        renderDurations();
        giftMsg(t.voucherReview.split('{n}').join(number), 'info'); giftPanel(number, 'info');
        return loadSlots();
      }
      state.voucher = { number: number, minutes: Number(reply.durationMinutes), bonus: reply.bonusMinutes === 30 ? 30 : 0, key: reply.verified ? key : '' };
      giftMsg(mins(gv.ok, state.voucher.minutes + state.voucher.bonus), 'ok'); giftPanel(number, 'ok');
      if ($('giftKeyBlock') && reply.verified) $('giftKeyBlock').hidden = true;
      // Bon lié à une prestation précise : elle est présélectionnée (le client peut encore choisir une autre prestation de la même durée).
      var hinted = reply.serviceId && (state.cfg.services || []).some(function(s){ return s.id === reply.serviceId; });
      if (hinted && !$('service').value) { $('service').value = reply.serviceId; state.service = (state.cfg.services || []).find(function(s){ return s.id === reply.serviceId; }); }
      renderDurations();
      return loadSlots();
    }).catch(function() {
      if (seq === voucherSeq) { giftMsg(gv.busy, 'error'); giftPanel(number, 'error'); }
    });
  }

  // Habillage « Quiet Luxury » (reservation-ui.js, facultatif) : reçoit un état lisible, sans clé de bon ni jeton de lien.
  // Absent (autres pages, tests, script non chargé) : le formulaire natif fonctionne seul.
  var UI = window.SRBookingUI || null, slotsState = '';
  function uiView(){
    var cfg=state.cfg, v=state.voucher, q=state.quote;
    return {
      services:(cfg.services||[]).filter(function(s){ return shareAllows(s.id); }).map(function(s){
        return {id:s.id, name:serviceName(s), options:s.options.filter(function(o){ return shareAllows(s.id,o.minutes) && (!v || v.review || Number(o.minutes)===v.minutes); })
          .map(function(o){ return {minutes:Number(o.minutes), shown:Number(o.minutes)+((v && v.bonus)||0), price:v?null:o.price}; })};
      }).filter(function(s){ return s.options.length; }),
      serviceId:state.service?state.service.id:'', minutes:state.minutes, time:state.time,
      date:$('date').value, min:$('date').min, max:$('date').max, shared:!!state.share, location:'Cointrin, Genève',
      voucherPending:!!($('giftVoucher').value.trim() && !v), voucherLabel:v?voucherPaymentLabel():'', slotsState:slotsState,
      offer:v?null:((cfg.offers||[]).filter(function(o){ return o.automatic && o.end && o.end>=(cfg.today||'') && (!o.start || o.start<=(cfg.today||'')); })[0]||null),
      quote:q?{totalMinutes:q.totalMinutes, extraMinutes:q.extraMinutes||0, price:v?null:q.price}:null
    };
  }
  function uiChanged(){ if(UI && state.cfg) UI.render(uiView()); }
  function setSlotsState(name){ slotsState=name; uiChanged(); }
  if(UI) UI.attach({
    pick:function(serviceId, minutes){
      if($('service').value!==serviceId){ $('service').value=serviceId; $('service').onchange(); }
      if(state.minutes!==minutes){ state.minutes=minutes; renderDurations(); loadSlots({preserveTime:false}); }
      uiChanged();
    },
    setDate:function(value){ $('date').value=value; $('date').onchange(); uiChanged(); }
  });

  function makeId(prefix){
    var rnd = (self.crypto && crypto.randomUUID) ? crypto.randomUUID().replace(/-/g,'') : Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
    return prefix+'-'+Date.now().toString(36)+'-'+rnd;
  }
  function showMsg(text,type){ var m=$('msg'); m.className='msg '+(type||'error'); m.textContent=text; }
  function clearMsg(){ var m=$('msg'); m.className='msg'; m.textContent=''; }
  function showRetry(text, retry){ var m=$('msg'); m.className='msg error'; m.textContent=text+' '; var b=document.createElement('button'); b.type='button'; b.textContent=t.retry; b.style.marginLeft='8px'; b.onclick=retry; m.appendChild(b); }

  function callApi(action,payload,timeoutMs){
    if (!firebaseTransport) return Promise.reject(new Error('Booking API unavailable'));
    return firebaseTransport.call(action, payload, timeoutMs);
  }

  function renderDurations(){
    var box=$('durations'); box.innerHTML='';
    if(!state.service){ $('durationBlock').hidden=true; return; }
    $('durationBlock').hidden=false;
    var options=state.service.options.filter(function(o){ return shareAllows(state.service.id, o.minutes); });
    if(options.length===1) state.minutes=Number(options[0].minutes);
    if(state.voucher && !state.voucher.review){
      // Le bon fixe la durée : seule la durée du bon est proposée, quel que soit le type de massage.
      options=options.filter(function(o){return Number(o.minutes)===state.voucher.minutes;});
      if(options.length){ state.minutes=state.voucher.minutes; giftMsg(firebaseTransport ? voucherPaymentLabel() : mins(gv.ok,state.voucher.minutes),'ok'); }
      else { state.minutes=null; giftMsg(mins(gv.none,state.voucher.minutes),'error'); }
    }
    options.forEach(function(o){
      var b=document.createElement('button'); b.type='button'; b.className='chip'; b.setAttribute('aria-pressed',state.minutes===Number(o.minutes)); b.textContent=(Number(o.minutes)+(state.voucher?.bonus || 0))+' min · '+(state.voucher?voucherPaymentLabel():o.price+' CHF');
      b.onclick=function(){ state.minutes=Number(o.minutes); renderDurations(); loadSlots({preserveTime:false}); };
      box.appendChild(b);
    });
    uiChanged();
  }

  function quoteInput(){ return Object.assign(firebaseTransport && state.voucher ? {giftVoucherNumber:state.voucher.number} : {}, {serviceId:state.service?state.service.id:'',minutes:state.minutes,code:$('code').value.trim(),date:$('date').value,lang:lang,origin:(function(){try{return sessionStorage.getItem('sr-origin')||'';}catch(e){return '';}})()}, state.share ? {shareToken:shareToken} : {}, currentHoldToken() ? {holdToken:hold.token} : {}); }

  // Message affiché quand l'horaire choisi n'est plus proposé (délai minimum, réservation par quelqu'un d'autre…).
  var slotGoneMsg = lang === 'en'
    ? 'That time is no longer available. Please choose another one.'
    : "Cet horaire n'est plus disponible. Choisissez un autre créneau.";
  // Les horaires dépendent de l'heure : ils sont relus régulièrement pendant que la page est ouverte.
  var SLOTS_REFRESH_MS = 30000;

  // silent : rafraîchissement en arrière-plan (liste conservée pendant la relecture, pas de message d'erreur).
  async function loadSlots(opts){
    opts=opts||{};
    var silent=!!opts.silent;
    if(invalidDay()){
      if(!silent){
        ++state.availabilitySeq;
        state.time=null; state.quote=null; renderSummary(); showDateError();
      }
      return;
    }
    if(silent && (!state.service || !state.minutes || !$('date').value || (firebaseTransport && $('giftVoucher').value.trim() && !state.voucher))) return;
    var seq=++state.availabilitySeq;
    var previousTime=opts.preserveTime ? state.time : null;
    if(!opts.preserveTime){ state.time=null; hideHold(); }
    if(!silent){ slotsState='loading'; state.quote=null; renderSummary(); if(!opts.keepMessage) clearMsg(); }
    if(!silent && firebaseTransport && $('giftVoucher').value.trim() && !state.voucher) { $('slotsBlock').hidden=true; return; }
    if(!silent && (!state.service || !state.minutes || !$('date').value)){ $('slotsBlock').hidden=true; return; }
    if(!silent){ $('slotsBlock').hidden=false; $('slots').innerHTML='<span class="loading">'+esc(t.searching)+'</span>'; }
    try{
      var availabilityInput = quoteInput();
      if (state.voucher?.bonus) availabilityInput.voucherBonusMinutes = state.voucher.bonus;
      var res=await callApi('availability',availabilityInput,12000);
      if(seq!==state.availabilitySeq) return;
      if(!res || !res.ok){ if(silent) return; $('slots').innerHTML=''; setSlotsState('error'); if(res&&res.code==='share-invalid'){ dropShare(SH.invalid); return; } showMsg(serverMessage(res)); return; }
      state.quote=res.quote;
      var offered=res.slots||[];
      // L'horaire choisi n'est plus proposé : on le désélectionne et on le dit à la cliente.
      var lost=!!previousTime && offered.indexOf(previousTime)<0;
      if(lost){ state.time=null; hideHold(); }
      // Horaire choisi sur l'accueil, pris entre-temps : annoncé en haut de la page.
      if(lost && state.resumed===previousTime) shareBanner('L’horaire de '+previousTime+' vient d’être pris. Choisissez un autre horaire ci-dessous.','error');
      if(!offered.length){ $('slots').innerHTML='<span class="loading">'+esc(state.share?SH.tooLong:t.none)+'</span>'; setSlotsState('empty'); renderSummary(); if(lost) showMsg(slotGoneMsg); return; }
      if(state.share && offered.indexOf(state.share.time)>=0 && !silent){ previousTime=state.share.time; lost=false; }
      $('slots').innerHTML='';
      offered.forEach(function(h){
        var b=document.createElement('button'); b.type='button'; b.className='chip slot'; b.textContent=h;
        var selected=!lost && previousTime===h;
        if(selected) state.time=h;
        b.setAttribute('aria-pressed',selected?'true':'false');
        b.onclick=function(){ state.time=h; clearMsg(); if(!state.share && $('shareBanner')) $('shareBanner').hidden=true; Array.from($('slots').children).forEach(function(x){ if(x.setAttribute && x.className!=='slot-part')x.setAttribute('aria-pressed',x===b?'true':'false'); }); renderSummary(); holdSlot(h); };
        $('slots').appendChild(b);
      });
      slotsState='ok';
      renderSummary();
      if(lost) showMsg(slotGoneMsg);
    }catch(e){
      if(seq!==state.availabilitySeq) return;
      if(silent) return;
      $('slots').innerHTML=''; setSlotsState('error'); showRetry(t.connection, function(){ loadSlots({preserveTime:true}); });
    }
  }

  function holdNote(){
    var n=hold.note;
    if(!n){ n=hold.note=document.createElement('p'); n.id='holdNote'; n.className='hold-note'; n.setAttribute('role','status'); n.hidden=true; var s=$('slots'); s.parentNode.insertBefore(n, s.nextSibling); }
    return n;
  }
  function hideHold(){ if(hold.timer) clearInterval(hold.timer); hold.timer=0; hold.until=0; hold.time=''; if(hold.note) hold.note.hidden=true; }
  function tickHold(){
    if(!hold.time || state.time!==hold.time){ hideHold(); return; }
    var left=Math.max(0, Math.round((hold.until-Date.now())/1000)), n=holdNote();
    n.hidden=false;
    if(left>0){ n.textContent='Votre créneau est réservé pendant 5 minutes. '; var c=document.createElement('span'); c.className='hold-left'; c.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0'); n.appendChild(c); return; }
    clearInterval(hold.timer); hold.timer=0;
    n.textContent='Les 5 minutes sont écoulées : l’horaire reste sélectionné tant qu’il est libre.';
    loadSlots({preserveTime:true, silent:true});
  }
  async function holdSlot(time){
    if(!firebaseTransport || hold.off || state.share) return;
    var seq=++hold.seq; hideHold();
    try{
      var input=Object.assign(quoteInput(), state.voucher && state.voucher.bonus ? {voucherBonusMinutes:state.voucher.bonus} : {}, {time:time});
      var r=await callApi('hold', input, 8000);
      if(seq!==hold.seq || state.time!==time) return;
      if(r && r.ok && /^[A-Za-z0-9_-]{22}$/.test(r.holdToken||'') && Date.parse(r.expiresAt)>Date.now()){
        hold.until=Date.parse(r.expiresAt); rememberHold(r.holdToken,hold.until); hold.time=time; tickHold(); hold.timer=setInterval(tickHold,1000);
        return;
      }
      if(r && r.code==='slot-unavailable'){ loadSlots({preserveTime:true}); return; }
      if(!r || r.code==='hold-off' || r.code==='disabled') hold.off=true;
    }catch(e){ hold.off=true; }
  }

  function refreshSlotsSilently(){ loadSlots({preserveTime:true, silent:true}); }

  function fmtDate(s){ if(!s)return''; var p=s.split('-'); return p[2]+'.'+p[1]+'.'+p[0]; }
  function emailLine(){
    if (firebaseTransport) return '';
    var v=$('email').value.trim();
    if(!v) return '<div class="sum-email"><small>'+esc(t.checkEmail)+'</small></div>';
    return '<div class="sum-email">'+esc(t.sentTo)+' <strong>'+esc(v)+'</strong><br><small>'+esc(t.checkEmail)+'</small></div>';
  }
  // #135 : un code reconnu mais non applicable ne bloque jamais la réservation (tarif habituel) ; on explique pourquoi.
  var PROMO_NOTICE = {
    fr:{'offer-min-duration':'s’applique dès 60 minutes','offer-ended':'n’est plus valable à cette date','offer-not-started':'n’est pas encore valable','offer-first-session-only':'est réservé à une première séance','offer-origin':'est réservé aux visiteurs venus de Google','promo-voucher':'ne se cumule pas avec un bon cadeau',lead:'Code',tail:'réservation au tarif habituel.'},
    en:{'offer-min-duration':'applies from 60 minutes','offer-ended':'is no longer valid on this date','offer-not-started':'is not valid yet','offer-first-session-only':'is for a first session only','promo-voucher':'cannot be combined with a gift voucher',lead:'Code',tail:'booking at the usual price.'}
  };
  function promoNoticeHtml(n){
    if(!n || !n.code) return '';
    var p=PROMO_NOTICE[lang]||PROMO_NOTICE.fr; var why=p[n.reason]||(lang==='en'?'does not apply':'ne s’applique pas');
    return '<div class="sum-email"><small>'+esc(p.lead+' '+n.code+' '+why+' : '+p.tail)+'</small></div>';
  }
  // Réponse au code saisi, juste sous le champ, dès que le serveur a calculé le prix.
  function codeFeedback(){
    var out=$('codeMsg'); if(!out) return;
    var q=state.quote, typed=$('code').value.trim(), text='';
    // Offre appliquée par le serveur sans le code saisi (offre automatique éventuelle).
    var autoOffer=!!(q && !state.voucher && q.extraMinutes && q.promo && q.promo!==typed.toUpperCase());
    if(autoOffer && !typed) text=autoOfferText(q);
    else if(typed && q && !state.voucher){
      var n=q.promoNotice, p=PROMO_NOTICE[lang]||PROMO_NOTICE.fr;
      if(n && n.code) text=p.lead+' '+n.code+' '+(p[n.reason]||(lang==='en'?'does not apply':'ne s’applique pas'))+' : '+p.tail;
      else if(autoOffer) text=(looksLikeCode(typed)?'':(lang==='en'?'Thank you: “'+typed+'” will be noted as a referral. ':'Merci : « '+typed+' » sera noté comme recommandation. '))+autoOfferText(q);
      else if(q.extraMinutes && q.promo) text=lang==='en'?'Code accepted: '+q.extraMinutes+' extra minutes':'Code accepté : '+q.extraMinutes+' minutes offertes';
      else if(unknownCode(q,typed)) text=looksLikeCode(typed)
        ? (lang==='en'?'No offer matches “'+typed+'”. Please check the spelling of the code; otherwise you can book at the usual price.':'Aucune offre ne correspond à « '+typed+' ». Vérifiez l’orthographe du code ; sinon, vous pouvez réserver au tarif habituel.')
        : (lang==='en'?'Thank you: “'+typed+'” will be noted as a referral. Booking at the usual price.':'Merci : « '+typed+' » sera noté comme recommandation. Réservation au tarif habituel.');
    }
    out.textContent=text;
  }
  function autoOfferText(q){
    // WELCOME2027 (1.1 → 1.3.2027) = première séance ; autre offre : message neutre (l'offre de Noël est arrêtée).
    if(q.promo==='WELCOME2027' || q.promo==='BIENVENUE30') return lang==='en'
      ? 'Your first session: '+q.extraMinutes+' minutes free.'
      : 'Votre première séance : '+q.extraMinutes+' minutes offertes.';
    return lang==='en'
      ? 'Offer applied automatically: '+q.extraMinutes+' extra minutes, same price.'
      : 'Offre appliquée automatiquement : '+q.extraMinutes+' minutes offertes, même prix.';
  }
  // Texte saisi qui n'est ni une offre ni un numéro de bon cadeau : gardé comme recommandation, tarif habituel.
  function unknownCode(q,typed){ return !!(typed && q && !state.voucher && !(q.promoNotice&&q.promoNotice.code) && typeof q.promo==='string' && !q.promo && !/^\d{8}$/.test(typed.replace(/\s+/g,''))); }
  // Un seul mot avec au moins un chiffre (NOEL20, GOOGLE3O…) : la personne a voulu saisir un code, pas un nom.
  function looksLikeCode(typed){ return /^[A-Za-z0-9-]{3,20}$/.test(typed) && /\d/.test(typed); }
  function unknownCodeHtml(q){
    var typed=$('code').value.trim();
    if(!unknownCode(q,typed) || !looksLikeCode(typed)) return '';
    return '<div class="sum-email"><small>'+esc(lang==='en'?'Code '+typed.toUpperCase()+': no matching offer, usual price.':'Code '+typed.toUpperCase()+' : aucune offre correspondante, tarif habituel.')+'</small></div>';
  }
  function renderSummary(){
    codeFeedback();
    uiChanged();
    var rule=document.querySelector('[data-i18n="cancel"]'); if(rule) rule.textContent=state.voucher?t.cancelGift:t.cancel;
    var box=$('summary');
    if(!state.quote || !state.time || !$('date').value){ box.hidden=true; return; }
    box.hidden=false;
    box.innerHTML='<strong>'+esc(nameFor(state.quote.serviceId, state.quote.service))+'</strong><br>'+esc(state.quote.totalMinutes)+' min'+(state.quote.extraMinutes?' ('+(lang==='en'?'incl. '+esc(state.quote.extraMinutes)+' min free':'dont '+esc(state.quote.extraMinutes)+' min offertes')+')':'')+' · '+(state.voucher?esc(voucherPaymentLabel()):esc(state.quote.price)+' CHF')+'<br>'+esc(fmtDate($('date').value))+' · '+esc(state.time)+'<br>Cointrin, Genève'+(state.voucher?'':promoNoticeHtml(state.quote.promoNotice)+unknownCodeHtml(state.quote))+emailLine();
  }

  var bookingStarted=false;
  function measureStart(){ if(!bookingStarted && $('service').value && window.SR && typeof window.SR.event==='function') bookingStarted=window.SR.event('booking_start',{service_id:$('service').value}); }
  // Visiteur qui accepte après une présélection : le départ est envoyé à ce moment-là.
  document.addEventListener('sr-consent',function(){ setTimeout(measureStart,0); });
  $('service').onchange=function(){ measureStart(); state.service=(state.cfg.services||[]).find(function(s){return s.id===$('service').value;})||null; state.minutes=null; renderDurations(); loadSlots({preserveTime:false}); };
  $('email').addEventListener('input',renderSummary);
  $('date').onchange=function(){ state.resumed=null; if(!state.share && $('shareBanner')) $('shareBanner').hidden=true; if(firebaseTransport && $('giftVoucher').value.trim()) validateFirebaseVoucher(); else loadSlots({preserveTime:false}); };
  if(firebaseTransport) {
    var voucherTimer;
    $('giftVoucher').addEventListener('input',function(){
      clearTimeout(voucherTimer);
      ++voucherSeq; ++state.availabilitySeq;
      state.voucher=null; state.time=null; state.quote=null; renderSummary();
      $('slots').textContent='';
      giftMsg('');
      voucherTimer=setTimeout(validateFirebaseVoucher,260);
    });
  }
  // « J'ai un bon cadeau » : même vérification que le lien personnel (numéro ET code, contrôlés par le serveur).
  if($('giftUse')) {
    $('giftOpen').onclick=function(){
      var open=$('giftPanel').hidden;
      $('giftPanel').hidden=!open; $('giftOpen').setAttribute('aria-expanded',String(open));
      if(open) $('giftNumber').focus();
    };
    $('giftUse').onclick=function(){
      var number=$('giftNumber').value.replace(/\s+/g,''), out=$('giftPanelMsg');
      var say=function(text,type){ out.className='msg '+type; out.textContent=text; };
      if(!/^\d{8}$/.test(number)) return say(t.giftErr,'error');
      if(!normalizeVoucherKey($('giftKey').value)) return say('Saisissez le code de réservation complet indiqué sur votre bon (8 caractères). Sans ce code, écrivez-moi sur WhatsApp.','error');
      // Un bon ne se cumule pas avec un code promo.
      $('codeGift').value=''; syncCodeGift();
      $('giftVoucher').value=number;
      $('giftUse').disabled=true; say(t.searching,'info');
      Promise.resolve(validateFirebaseVoucher()).then(function(){
        $('giftUse').disabled=false;
        if(state.voucher) return;
        // Bon refusé : rien ne reste associé, la réservation sans bon reste possible.
        say($('giftMsg').textContent || gv.busy,'error');
        ++voucherSeq; $('giftVoucher').value=''; giftMsg(''); renderDurations(); loadSlots({preserveTime:true});
      });
    };
    $('giftRemove').onclick=function(){
      $('giftNumber').value=''; $('giftKey').value=''; $('giftPanelMsg').className='msg'; $('giftPanelMsg').textContent='';
      $('giftFields').hidden=false; $('giftKeyBlock').hidden=false; $('giftRemove').hidden=true;
      voucherLink=null; $('giftVoucher').value=''; validateFirebaseVoucher();
    };
  }
  if($('giftKey')) {
    var keyTimer;
    $('giftKey').addEventListener('input',function(){
      var raw=$('giftKey').value.replace(/[\s-]+/g,'');
      if(raw && !normalizeVoucherKey(raw)) return; // attendre les 8 caractères
      if(!$('giftVoucher').value) return; // saisie dans le panneau : vérifiée par « Utiliser mon bon »
      clearTimeout(keyTimer);
      keyTimer=setTimeout(validateFirebaseVoucher,260);
    });
  }
  function syncCodeGift(){if(firebaseTransport){ $('code').value=$('codeGift').value.trim(); return; } var v=$('codeGift').value.trim();var digits=v.replace(/\s+/g,'');var isGift=/^\d{8}$/.test(digits);$('giftVoucher').value=isGift?digits:'';$('code').value=isGift?'':v;}
  $('codeGift').addEventListener('input',function(){syncCodeGift();var d=$('codeGift').value.replace(/\s+/g,''); if(!firebaseTransport && /^\d{8}$/.test(d)) checkVoucher(d); else if(state.voucher){ checkVoucher(''); }});
  $('codeGift').addEventListener('change',function(){syncCodeGift();var d=$('codeGift').value.replace(/\s+/g,''); if(!/^\d{8}$/.test(d)) loadSlots({preserveTime:true}); if(voucherTypedAsCode()) showMsg(CODE_IS_VOUCHER); else clearMsg(); });
  $('code').onchange=function(){ loadSlots({preserveTime:true}); };

  // Réponse obligatoire, accord libre : « Oui » ou « Non », jamais présélectionné.
  function newsletterAnswer(){ var r=document.querySelector('input[name="newsletterChoice"]:checked'); return r ? r.value : ($('marketingOk') && $('marketingOk').checked ? 'yes' : ''); }
  function validate(){
    var dial=$('phoneDial').value==='other'?$('phoneDialOther').value.trim():$('phoneDial').value;
    if(!state.service||!state.minutes){showMsg(t.pickMassage);return null;}
    if(invalidDay()){showDateError();return null;}
    if(!$('date').value||!state.time||!state.quote){showMsg(t.pickDate);return null;}
    if(!$('firstName').value.trim()||!$('lastName').value.trim()){showMsg(t.nameErr);return null;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('email').value.trim())){checkEmailField();showMsg(t.emailErr);$('email').focus();return null;}
    // Avec ou sans indicatif (+41, 0041, 41…), espaces ou tirets : normalisé en indicatif + numéro national (reservation-phone.js).
    if(!checkPhoneField(true)){ showMsg(phoneErr.textContent); $('phoneNumber').focus(); return null; }
    var tel=window.SerenityPhone.normalize(currentDial(),$('phoneNumber').value);
    if(!dateAllowed($('birthDate'))){
      showMsg(!$('birthDate').value ? t.birthErr : (lang==='en'?'Check your date of birth.':'Vérifiez votre date de naissance.'));
      return null;
    }
    if(!$('street').value.trim()||!$('zip').value.trim()||!$('city').value.trim()||!$('country').value.trim()){showMsg(t.addressErr);return null;}
    var gift=$('giftVoucher')?$('giftVoucher').value.replace(/\s+/g,''):'';
    if(firebaseTransport && gift && (!state.voucher || state.voucher.number!==gift)){showMsg(voucherError('invalid-voucher'));return null;}
    if(gift&&!/^\d{8}$/.test(gift)){showMsg(t.giftErr);return null;}
    if(voucherTypedAsCode()){showMsg(CODE_IS_VOUCHER);return null;}
    if(!$('accepted').checked){showMsg(t.termsErr);return null;}
    if($('healthOk') && !$('healthOk').checked){showMsg(t.healthErr);return null;}
    if($('newsletterChoice') && !newsletterAnswer()){showMsg(t.newsErr);return null;}
    return Object.assign(quoteInput(),{time:state.time,firstName:$('firstName').value.trim(),lastName:$('lastName').value.trim(),email:$('email').value.trim(),phoneDial:tel.dial,phoneNumber:tel.national,birthDate:$('birthDate').value,street:$('street').value.trim(),zip:$('zip').value.trim(),city:$('city').value.trim(),country:$('country').value.trim(),area:[['À travailler',$('areaWork').value],['À éviter',$('areaAvoid').value],['Autre',$('area').value],['Bon cadeau',!firebaseTransport&&$('giftVoucher')?$('giftVoucher').value.replace(/\s+/g,''):'']].map(function(x){return [x[0],x[1].trim()];}).filter(function(x){return x[1];}).map(function(x){return x[0]+' : '+x[1];}).join(' | '),website:$('website').value.trim(),accepted:true,birthdayOk:$('birthdayOk').checked,marketingOk:newsletterAnswer()==='yes',newsletterChoice:newsletterAnswer()||undefined,reviewOk:!!($('reviewOk') && $('reviewOk').checked),lang:lang,requestId:bookingRequestId});
  }

  // Sans adresse configurée, le bouton de la fiche reste masqué : il n'ouvrirait rien.
  function showAnamnesis(url){
    if(!$('anamLink')) return;
    if(!/^https:\/\/serenityrelaxbyjoao\.ch\/fiche\/#[A-Za-z0-9_-]{40,64}$/.test(url||'')) return;
    $('anamLink').href=url; if($('anamRow')) $('anamRow').hidden=false;
  }

  $('submit').onclick=async function(){
    if($('submit').disabled) return;
    pressingSubmit=false;
    clearMsg(); var data=validate(); if(!data)return;
    // Ne pas relire une sélection modifiée pendant la réponse du serveur.
    var submittedQuote=state.quote, giftLabel=state.voucher ? voucherPaymentLabel() : '';
    // Code du bon vérifié : seulement pour la réservation elle-même.
    if(state.voucher && state.voucher.key) data.giftVoucherKey=state.voucher.key;
    // Le tarif affiché provient du devis du serveur. Le renvoyer lors de la réservation
    // permet au serveur de refuser une différence sur toute séance hors bon.
    if (!state.voucher && state.quote && state.quote.price != null && Number.isFinite(Number(state.quote.price))) {
      data.expectedPrice = Number(state.quote.price);
    }
    // Durée affichée : le serveur refuse (« offer-changed ») plutôt que de raccourcir la séance si l'historique du patient la modifie.
    if(!state.voucher && state.quote && Number.isFinite(Number(state.quote.totalMinutes))) data.expectedMinutes = Number(state.quote.totalMinutes);
    var submittedHold=sharedHoldSnapshot(data.holdToken);
    var btn=$('submit'); btn.disabled=true; btn.textContent=t.booking;
    try{
      var res=await callApi('book',data,20000);
      if(res && state.share && /^share-/.test(res.code||'')){ btn.disabled=false; btn.textContent=t.confirm; if(res.code==='share-invalid') dropShare(SH.invalid); else showMsg(res.code==='share-too-long'?SH.tooLong:SH.mismatch); return; }
      if(res && state.share && res.code==='slot-unavailable'){ btn.disabled=false; btn.textContent=t.confirm; dropShare(SH.full); return; }
      if(!res || !res.ok){
        btn.disabled=false; btn.textContent=t.confirm;
        var unavailable=res && /^(too-soon|slot-unavailable|invalid-datetime)$/.test(res.code||'');
        var changed=res && res.code==='offer-changed';
        var declined = changed && !state.voucher && /^GOOGLE30$/i.test(data.code || '') &&
          /^GOOGLE30$/i.test($('codeGift').value.trim());
        if(declined){
          // Le devis public ne connaît pas l’historique du patient.
          $('codeGift').value='';
          syncCodeGift();
        }
        showMsg(declined ? (lang==='en'
          ? 'GOOGLE30 was removed after verification. Select a time and check the new duration and price before confirming.'
          : 'GOOGLE30 a été retiré après vérification. Sélectionnez un horaire et vérifiez la nouvelle durée et le prix avant de confirmer.')
          : unavailable ? slotGoneMsg : serverMessage(res));
        if(unavailable || changed) loadSlots({preserveTime:false,keepMessage:true});
        return;
      }
      var r=res.receipt||{};
      if(r.review){ document.querySelector('#doneCard h1,#doneCard h2').textContent=t.doneReviewTitle; var mail=document.querySelector('#doneCard [data-i18n="doneMail"]'); if(mail) mail.textContent=t.doneReviewMail; }
      var amount=r.price == null ? submittedQuote.price : r.price;
      $('doneBox').innerHTML='<strong>'+esc(nameFor(r.serviceId||submittedQuote.serviceId, r.service||submittedQuote.service))+'</strong><br>'+esc(r.totalMinutes||submittedQuote.totalMinutes)+' min · '+(giftLabel?esc(giftLabel):esc(amount)+' CHF')+'<br>'+esc(fmtDate(r.date||data.date))+' · '+esc(r.time||data.time)+'<br>'+esc(r.location||'Cointrin, Genève')+(giftLabel?'':promoNoticeHtml(r.promoNotice));
      if(!r.review && !res.repeated && r.anamnesisUrl) showAnamnesis(r.anamnesisUrl);
      // Demande encore à confirmer : pas d'agenda, l'horaire n'est pas acquis.
      try{ if(!r.review && window.serenityAgenda) window.serenityAgenda.show($('doneAgenda'),{date:r.date||data.date,time:r.time||data.time,minutes:r.totalMinutes||submittedQuote.totalMinutes,service:nameFor(r.serviceId||submittedQuote.serviceId, r.service||submittedQuote.service),place:/^Cointrin/.test(r.location||'Cointrin')?'Alpha Business Center, chemin de Joinville 26, 1216 Cointrin':r.location}); }catch(agendaErr){}
      booked=true; hideHold(); hold.token=''; hold.tokenUntil=0; hold.localOnly=false; clearSharedHoldSnapshot(submittedHold); try{ sessionStorage.removeItem(SAVE_KEY); }catch(e){}
      $('bookingCard').hidden=true; $('doneCard').hidden=false; window.scrollTo(0,0); if(UI) UI.done();
      try{
        // Une demande encore à confirmer par le cabinet n’est pas une réservation confirmée : pas de conversion.
        if(!r.review && window.SR && typeof window.SR.trackBooking==='function') window.SR.trackBooking(bookingRequestId, giftLabel ? 0 : Number(amount));
      }catch(trackErr){}
    }catch(e){ btn.disabled=false; btn.textContent=t.confirm; showMsg(t.connection); }
  };

  function renderServices(){
    var list=(state.cfg.services||[]).filter(function(s){ return shareAllows(s.id); });
    var keep=$('service').value;
    $('service').innerHTML='<option value="">'+esc(t.choose)+'</option>'+list.map(function(s){return '<option value="'+esc(s.id)+'">'+esc(serviceName(s))+'</option>';}).join('');
    if(keep && list.some(function(s){return s.id===keep;})) $('service').value=keep;
  }
  // Lien du cabinet : date et heure fixées ; le serveur indique les massages et durées compatibles.
  // Message du lien en haut du formulaire (visible sur téléphone sans défiler).
  function shareBanner(text, type){
    var b=document.getElementById('shareBanner'); if(!b){ b=document.createElement('p'); b.id='shareBanner'; var card=$('bookingCard'); card.insertBefore(b, card.firstChild); }
    b.className='msg '+type; b.setAttribute('role', type==='error'?'alert':'status'); b.textContent=text;
  }
  async function openShare(){
    try{
      var r=await callApi('shared',{token:shareToken},12000);
      if(!r || !r.ok || !r.options || !r.options.length){ shareToken=''; shareBanner(r && r.ok ? SH.full : SH.invalid, 'error'); return; }
      state.share={time:r.time,date:r.date,options:r.options};
      $('date').value=r.date; $('date').disabled=true;
      shareBanner(SH.banner+' '+fmtDate(r.date)+' '+SH.at+' '+r.time+'. '+SH.choose, 'ok');
    }catch(e){ shareToken=''; shareBanner(SH.invalid, 'error'); }
  }

  // Choix faits sur l'accueil (?service=…&minutes=…&date=…&heure=…) : repris ici, puis l'horaire est de nouveau demandé au serveur.
  function resumeChoice(){
    var service=state.cfg.services.find(function(s){return s.id===preselect;}), minutes=Number(params.get('minutes'));
    var date=params.get('date')||'', time=params.get('heure')||'';
    if(state.share || voucherLink || params.get('bon') || !service || !service.options.some(function(o){return Number(o.minutes)===minutes;})) return false;
    $('service').value=preselect; state.service=service; state.minutes=minutes; measureStart();
    if(/^\d{4}-\d{2}-\d{2}$/.test(date) && date>=$('date').min && (!$('date').max || date<=$('date').max)){
      $('date').value=date;
      if(/^\d{2}:\d{2}$/.test(time)) state.time=state.resumed=time;
    }
    renderDurations();
    loadSlots({preserveTime:true});
    return true;
  }

  async function init(){
    clearMsg();
    try{
      var cfg=await callApi('config',{},12000);
      if(!cfg || !cfg.services) throw new Error('config');
      state.cfg=cfg;
      var todayZurich=cfg.today||new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});
      if(todayZurich>OFFER_LAST_DAY) cfg.services=cfg.services.filter(function(s){return s.id!=='offre-du-mois';});
      $('service').disabled=false;
      if(shareToken) await openShare();
      renderServices();
      $('date').min=todayZurich; $('date').max=cfg.lastDate||''; $('birthDate').max=todayZurich;
      // No generic questionnaire URL: only a personal link returned by a confirmed booking.
      if(firebaseTransport && !cfg.onlineBookingEnabled && !state.share) throw new Error('closed');
      $('submit').disabled=false;
      uiChanged();
      setInterval(refreshSlotsSilently, SLOTS_REFRESH_MS);
      if(saved && saved.f){ SAVE_FIELDS.forEach(function(id){ var el=$(id); if(el && !el.value && saved.f[id]) el.value=saved.f[id]; }); }
      function saveForm(){
        if(booked) return;
        try{
          var q=new URLSearchParams(); if(state.service) q.set('service',state.service.id); if(state.minutes) q.set('minutes',String(state.minutes));
          if($('date').value && state.service){ q.set('date',$('date').value); if(state.time) q.set('heure',state.time); }
          var f={}; SAVE_FIELDS.forEach(function(id){ if($(id) && $(id).value) f[id]=$(id).value; });
          if(state.service || Object.keys(f).length) sessionStorage.setItem(SAVE_KEY, JSON.stringify({q:q.toString(), f:f}));
        }catch(e){}
      }
      ['input','change'].forEach(function(ev){ document.addEventListener(ev,function(){ setTimeout(saveForm,0); },true); });
      window.addEventListener('pagehide',saveForm); setInterval(saveForm,2000);
      document.addEventListener('visibilitychange',function(){ if(!document.hidden) refreshSlotsSilently(); });
      window.addEventListener('pageshow',refreshSlotsSilently);
      if(preselect && cfg.services.some(function(s){return s.id===preselect;}) && !resumeChoice()){ $('service').value=preselect; $('service').dispatchEvent(new Event('change')); }
      // Lien du e-mail du bon : ?bon=20261105 remplit le champ et applique la durée du bon.
      var bon=(params.get('bon')||'').replace(/\s+/g,'');
      // Lien personnel sécurisé (#bon=NUMÉRO-CODE) : prioritaire sur ?bon=.
      if(voucherLink) bon=voucherLink.number;
      if(firebaseTransport && /^\d{8}$/.test(bon)){ $('giftVoucher').value=bon; validateFirebaseVoucher(); }
      if(!firebaseTransport && /^\d{8}$/.test(bon)){ $('codeGift').value=bon; syncCodeGift(); checkVoucher(bon); }
      // Lien du bon (QR ou e-mail) : le panneau « J’ai un bon cadeau » s’ouvre seul, numéro rempli.
      if(bon && $('giftPanel') && $('giftPanel').hidden){ $('giftPanel').hidden=false; $('giftOpen').setAttribute('aria-expanded','true'); if($('giftNumber') && !$('giftNumber').value) $('giftNumber').value=bon; }
      // Lien des offres : ?code=GOOGLE30 remplit le code promotionnel.
      var codeParam=(params.get('code')||'').trim().toUpperCase();
      if((firebaseTransport || !bon) && /^[A-Z][A-Z0-9]{2,19}$/.test(codeParam)){ $('codeGift').value=codeParam; syncCodeGift(); }
    }catch(e){ $('service').innerHTML='<option>'+esc(t.connection)+'</option>'; showRetry(t.connection, init); $('submit').disabled=true; }
  }

  // Conditions générales : la case ne se coche qu'après lecture (comme le formulaire direct)
  (function(){
    var CGT={fr:{read:'J’accepte les conditions',close:'Fermer',note:''},

      en:{read:'I accept the terms',close:'Close',note:''}};

    var c=CGT[lang]||CGT.fr, box=$('accepted'); if(!box) return;
    var links=document.querySelectorAll('label[for="accepted"] a'), urls=Array.prototype.map.call(links,function(a){ return a.getAttribute('href').split('#')[0]; }).filter(function(u,i,all){ return all.indexOf(u)===i; }), url=urls[0]||'../conditions.html';
    var read=false, html=null, modal=null, last=null, target='';
    function build(){
      modal=document.createElement('div'); modal.className='cg-modal'; modal.hidden=true;
      modal.setAttribute('role','dialog'); modal.setAttribute('aria-modal','true'); modal.setAttribute('aria-label',c.read);
      modal.innerHTML='<div class="cg-box"><button type="button" class="cg-x" aria-label="'+esc(c.close)+'">×</button><div class="cg-scroll" tabindex="0" role="region" aria-label="'+esc(c.read)+'">'+
        (c.note?'<p class="cg-note">'+esc(c.note)+'</p>':'')+'<div class="cg-body"></div></div>'+
        '<button type="button" class="main cg-ok">'+esc(c.read)+'</button></div>';
      document.body.appendChild(modal);
      modal.querySelector('.cg-body').innerHTML=html;
      // Liens relatifs des conditions (ex. conditions-bons-cadeaux.html) : résolus depuis la page des conditions, pas depuis /reservation/ (404).
      Array.prototype.forEach.call(modal.querySelectorAll('.cg-body a[href]'),function(a){ var h=a.getAttribute('href'); if(h && !/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(h)) a.setAttribute('href', new URL(h, new URL(url, location.href)).href); a.target='_blank'; a.rel='noopener'; });
      modal.addEventListener('keydown',function(e){
        if(e.key!=='Tab') return;
        var first=modal.querySelector('.cg-x'), lastButton=modal.querySelector('.cg-ok');
        if(e.shiftKey && e.target===first){ e.preventDefault(); lastButton.focus(); }
        else if(!e.shiftKey && e.target===lastButton){ e.preventDefault(); first.focus(); }
      });
      modal.querySelector('.cg-x').onclick=close;
      modal.addEventListener('click',function(e){ if(e.target===modal) close(); });
      modal.querySelector('.cg-ok').onclick=function(){ read=true; box.checked=true; close(); clearMsg(); };
      document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!modal.hidden) close(); });
    }
    function close(){ modal.hidden=true; document.body.style.overflow=''; (last||box).focus(); }
    function open(){
      last=document.activeElement;
      if(html===null){
        Promise.all(urls.map(function(u){ return fetch(u,{cache:'no-cache'}).then(function(r){ if(!r.ok) throw 0; return r.text(); }); })).then(function(pages){
          html=pages.map(function(txt){
            var card=new DOMParser().parseFromString(txt,'text/html').querySelector('.card.cg');
            if(!card || !card.textContent.trim()) throw new Error('conditions');
            card.querySelectorAll('a.back,script').forEach(function(n){ n.remove(); });
            card.querySelectorAll('[id]').forEach(function(n){ n.setAttribute('data-part',n.id); n.removeAttribute('id'); });
            var h=card.querySelector('h1'); if(h){ var h2=document.createElement('h2'); h2.textContent=h.textContent; h.replaceWith(h2); }
            return card.innerHTML;
          }).join('<hr>');
          build(); open();
        }).catch(function(){ showMsg(lang==='en'?'Unable to load the terms. Please try again.':'Impossible de charger les conditions. Veuillez réessayer.'); });
        return;
      }
      modal.hidden=false; document.body.style.overflow='hidden'; var scroll=modal.querySelector('.cg-scroll');
      scroll.scrollTop=0; scroll.focus({preventScroll:true});
      // « Politique de confidentialité » : la fenêtre s'ouvre directement à cette partie.
      var part=target && modal.querySelector('[data-part="'+target+'"]'); if(part) scroll.scrollTop=part.getBoundingClientRect().top-scroll.getBoundingClientRect().top-12;
    }
    box.addEventListener('click',function(e){ if(box.checked&&!read){ e.preventDefault(); box.checked=false; target=''; open(); } });
    Array.prototype.forEach.call(links,function(a){ a.addEventListener('click',function(e){ e.preventDefault(); target=(a.getAttribute('href').split('#')[1]||''); open(); }); });
  })();

  init();
})();
