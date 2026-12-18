/*
 * Numéro de téléphone du formulaire de réservation : accepte les formats nationaux et internationaux
 * (079 123 45 67, +41 79 123 45 67, 0041 79 123 45 67, +41 (0)79…, 41 79…, tirets, points, espaces
 * insécables et caractères invisibles ajoutés par le remplissage automatique de l'iPhone ou d'Android)
 * et renvoie l'indicatif + le numéro national, sans indicatif en double.
 * Le serveur (createBookingV2) reçoit toujours { phoneDial: '+41', phoneNumber: '791234567' }.
 */
(function (root) {
  'use strict';

  // Indicatifs pays UIT (libphonenumber-js) : aucun n'est le préfixe d'un autre.
  var CODES = ('1 7 20 27 30 31 32 33 34 36 39 40 41 43 44 45 46 47 48 49 51 52 53 54 55 56 57 58 60 61 62 63 64 65 66 81 82 84 86 90 91 92 93 94 95 98 ' +
    '211 212 213 216 218 220 221 222 223 224 225 226 227 228 229 230 231 232 233 234 235 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251 252 ' +
    '253 254 255 256 257 258 260 261 262 263 264 265 266 267 268 269 290 291 297 298 299 350 351 352 353 354 355 356 357 358 359 370 371 372 373 374 375 376 ' +
    '377 378 380 381 382 383 385 386 387 389 420 421 423 500 501 502 503 504 505 506 507 508 509 590 591 592 593 594 595 596 597 598 599 670 672 673 674 675 ' +
    '676 677 678 679 680 681 682 683 685 686 687 688 689 690 691 692 850 852 853 855 856 880 886 960 961 962 963 964 965 966 967 968 970 971 972 973 974 975 ' +
    '976 977 992 993 994 995 996 998').split(' ');
  var CODE_SET = {};
  CODES.forEach(function (c) { CODE_SET[c] = true; });

  // Pays dont le numéro national (sans le 0 initial) a toujours la même longueur.
  var FIXED = { '41': 9, '33': 9, '351': 9, '34': 9, '1': 10 };
  // Le 0 qui suit l'indicatif fait partie du numéro en Italie (et à Saint-Marin / au Vatican).
  var KEEP_ZERO = { '39': true, '378': true };

  function countryOf(digits) {
    for (var n = 1; n <= 3; n++) if (CODE_SET[digits.slice(0, n)]) return digits.slice(0, n);
    return '';
  }

  function cleanDial(dial) {
    var d = String(dial == null ? '' : dial).replace(/[\s\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '');
    if (/^00/.test(d)) d = '+' + d.slice(2);
    if (/^\d/.test(d)) d = '+' + d;
    return d;
  }

  function nationalOf(cc, national) {
    return KEEP_ZERO[cc] ? national : national.replace(/^0/, '');
  }

  /**
   * normalize('+41', '+33 6 12 34 56 78') → { ok:true, dial:'+33', national:'612345678', e164:'+33612345678' }
   * En cas d'erreur : { ok:false, reason:'empty'|'chars'|'dial'|'country'|'twice'|'length', cc? }
   */
  function normalize(dial, raw) {
    var value = String(raw == null ? '' : raw)
      // caractères invisibles (copie depuis Contacts, sens d'écriture), puis séparateurs et tirets typographiques
      .replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
      .replace(/\uFF0B/g, '+')
      .replace(/[\s().\/\-\u2010-\u2015\u2212]/g, '');
    if (!value) return { ok: false, reason: 'empty' };
    if (/^00/.test(value)) value = '+' + value.slice(2);
    if (!/^\+?\d[\d+]*$/.test(value)) return { ok: false, reason: 'chars' };

    var cc, national;
    if (value.charAt(0) === '+') {
      // Indicatif écrit dans le numéro : il prime sur la liste (remplissage automatique, numéro collé).
      cc = countryOf(value.slice(1));
      if (!cc) return { ok: false, reason: 'country' };
      national = value.slice(1 + cc.length);
    } else {
      var d = cleanDial(dial);
      if (!/^\+[1-9]\d{0,3}$/.test(d)) return { ok: false, reason: 'dial' };
      cc = d.slice(1);
      national = value;
    }
    // Indicatif répété (+41 +41…, +41 0041…, 0041 41…, « 41 79… » avec +41 choisi) : retiré, jamais en double.
    // Sans « + » ni « 00 », il n'est retiré que si le numéro est trop long pour ce pays (longueur fixe connue).
    var len = FIXED[cc];
    for (var i = 0; i < 3; i++) {
      if (national.indexOf('+' + cc) === 0) national = national.slice(1 + cc.length);
      else if (national.indexOf('00' + cc) === 0 && (!len || nationalOf(cc, national).length > len)) national = national.slice(2 + cc.length);
      else if (len && national.indexOf(cc) === 0 && nationalOf(cc, national).length > len &&
               nationalOf(cc, national.slice(cc.length)).length >= len) national = national.slice(cc.length);
      else break;
    }
    var other = /^(\+|00)(\d+)/.exec(national);
    if (other && countryOf(other[2])) return { ok: false, reason: 'twice', cc: cc, other: countryOf(other[2]) };
    if (!/^\d+$/.test(national)) return { ok: false, reason: 'chars' };
    national = nationalOf(cc, national);
    var total = cc.length + national.length;
    if (!/[1-9]/.test(national) || national.length < 6 || total < 8 || total > 15 ||
        (FIXED[cc] && national.length !== FIXED[cc]) || (FIXED[cc] && national.charAt(0) === '0')) {
      return { ok: false, reason: 'length', cc: cc };
    }
    return { ok: true, dial: '+' + cc, national: national, e164: '+' + cc + national };
  }

  var NAMES = {
    fr: { '41': ['suisse', '079 123 45 67 ou +41 79 123 45 67'], '33': ['français', '06 12 34 56 78 ou +33 6 12 34 56 78'],
      '351': ['portugais', '912 345 678 ou +351 912 345 678'], '34': ['espagnol', '612 34 56 78 ou +34 612 34 56 78'],
      '1': ['nord-américain', '(555) 123-4567 ou +1 555 123 4567'] },
    en: { '41': ['Swiss', '079 123 45 67 or +41 79 123 45 67'], '33': ['French', '06 12 34 56 78 or +33 6 12 34 56 78'],
      '351': ['Portuguese', '912 345 678 or +351 912 345 678'], '34': ['Spanish', '612 34 56 78 or +34 612 34 56 78'],
      '1': ['North American', '(555) 123-4567 or +1 555 123 4567'] }
  };

  function message(result, lang) {
    var en = lang === 'en';
    var known = result.cc && NAMES[en ? 'en' : 'fr'][result.cc];
    switch (result.reason) {
      case 'empty': return en ? 'Enter your phone number.' : 'Indiquez votre numéro de téléphone.';
      case 'chars': return en
        ? 'The phone number can only contain digits (spaces, dashes and a leading + are fine).'
        : 'Le numéro de téléphone ne peut contenir que des chiffres (espaces, tirets et « + » au début acceptés).';
      case 'dial': return en
        ? 'Enter the country code of your phone, for example +971.'
        : 'Indiquez l’indicatif du pays de votre téléphone, par exemple +971.';
      case 'twice': return en
        ? 'The number contains two different country codes (+' + result.cc + ' and +' + result.other + '). Keep only one.'
        : 'Le numéro contient deux indicatifs différents (+' + result.cc + ' et +' + result.other + '). Gardez-en un seul.';
      case 'country': return en
        ? 'The country code at the start of the number was not recognised. Check it, for example +41 79 123 45 67.'
        : 'L’indicatif au début du numéro n’est pas reconnu. Vérifiez-le, par exemple +41 79 123 45 67.';
      default:
        if (known) return en
          ? 'This ' + known[0] + ' number seems incomplete or too long: it has ' + FIXED[result.cc] + ' digits after +' + result.cc + ' (e.g. ' + known[1] + ').'
          : 'Ce numéro ' + known[0] + ' semble incomplet ou trop long : il compte ' + FIXED[result.cc] + ' chiffres après +' + result.cc + ' (ex. ' + known[1] + ').';
        return en
          ? 'This phone number seems incomplete or too long. Check the country code and the number (e.g. +41 79 123 45 67 or +33 6 12 34 56 78).'
          : 'Ce numéro semble incomplet ou trop long. Vérifiez l’indicatif et le numéro (ex. +41 79 123 45 67 ou +33 6 12 34 56 78).';
    }
  }

  var api = { normalize: normalize, message: message, countryOf: countryOf };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SerenityPhone = api;
}(typeof window !== 'undefined' ? window : this));
