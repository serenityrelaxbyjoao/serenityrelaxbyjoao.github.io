(function () {
  'use strict';

  // Local pages talk to the emulator; the published domain talks to the production functions
  // (which stay closed until BOOKING_V2_ENABLED=true). Any other host is refused.
  var emulator = 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/';
  var production = 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/';
  function apiBase(host) {
    if (/^(localhost|127\.0\.0\.1)$/.test(host)) return emulator;
    if (/^(www\.)?serenityrelaxbyjoao\.ch$/.test(host)) return production;
    return null;
  }
  var endpoints = { config: 'getBookingConfig', availability: 'getAvailability', book: 'createBookingV2', voucher: 'checkBookingVoucherV2', shared: 'getSharedSlot', hold: 'holdBookingSlot' };
  var messages = {
    fr: ['Code promo ou recommandation (facultatif)', 'La réservation est momentanément indisponible. Contactez-moi sur WhatsApp.', 'Contactez le cabinet pour réserver avec un bon cadeau.', 'Je souhaite recevoir les offres et actualités de Serenity & Relax by João (facultatif).'],

    en: ['Promo code or referral (optional)', 'Booking is temporarily unavailable. Please message me on WhatsApp.', 'Contact the practice to book with a gift voucher.', 'I would like to receive offers and news from Serenity & Relax by João (optional).'],

  };

  var vouchers = {
    fr: ['À payer au cabinet', 'Ce bon cadeau a expiré.', 'Ce bon cadeau a été annulé.', 'Choisissez un soin de la durée indiquée sur le bon.'],

    en: ['Payable at the practice', 'This gift voucher has expired.', 'This gift voucher has been cancelled.', 'Choose a service that matches the voucher duration.'],

  };

  window.serenityBookingV2 = {
    voucherMessages: vouchers,
    voucherExclusive: {
      fr: 'Le bon cadeau et le code promo ne sont pas cumulables.',

      en: 'A gift voucher and promo code cannot be combined.',

    },
    translations: Object.fromEntries(Object.entries(messages).map(function (entry) {
      var m = entry[1];
      return [entry[0], { codeLabel: m[0], connection: m[1], voucherUnavailable: m[2], marketingOk: m[3] }];
    })),
    call: async function (action, payload, timeoutMs) {
      var base = apiBase(location.hostname);
      if (!base || !Object.prototype.hasOwnProperty.call(endpoints, action)) {
        throw new Error('Booking API unavailable');
      }
      // AbortSignal.timeout absent des navigateurs avant 2022 : repli par AbortController.
      var signal;
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        signal = AbortSignal.timeout(timeoutMs || 12000);
      } else if (typeof AbortController !== 'undefined') {
        var controller = new AbortController();
        setTimeout(function () { controller.abort(); }, timeoutMs || 12000);
        signal = controller.signal;
      }
      var options = { method: action === 'config' ? 'GET' : 'POST', credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer' };
      if (signal) options.signal = signal;
      if (options.method === 'POST') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(payload || {});
      }
      var response = await fetch(base + endpoints[action], options);
      return response.json();
    }
  };
}());
