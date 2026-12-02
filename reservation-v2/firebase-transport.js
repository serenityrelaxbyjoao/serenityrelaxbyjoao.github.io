(function () {
  'use strict';

  // This preview only writes to the local Firebase emulator.
  var emulator = 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/';
  var endpoints = { config: 'getBookingConfig', availability: 'getAvailability', book: 'createBookingV2' };
  var messages = {
    fr: ['Code promo ou recommandation (facultatif)', 'La réservation de test est indisponible.', 'Contactez le cabinet pour réserver avec un bon cadeau.', 'Je souhaite recevoir les offres et actualités de Serenity & Relax by João (facultatif).'],
    pt: ['Código promocional ou recomendação (opcional)', 'A reserva de teste está indisponível.', 'Contacte o gabinete para reservar com um vale-presente.', 'Quero receber ofertas e novidades da Serenity & Relax by João (opcional).'],
    en: ['Promo code or referral (optional)', 'Test booking is unavailable.', 'Contact the practice to book with a gift voucher.', 'I would like to receive offers and news from Serenity & Relax by João (optional).'],
    es: ['Código promocional o recomendación (opcional)', 'La reserva de prueba no está disponible.', 'Contacte con el centro para reservar con un bono regalo.', 'Deseo recibir ofertas y novedades de Serenity & Relax by João (opcional).'],
    it: ['Codice promozionale o segnalazione (facoltativo)', 'La prenotazione di prova non è disponibile.', 'Contatti lo studio per prenotare con un buono regalo.', 'Desidero ricevere offerte e novità di Serenity & Relax by João (facoltativo).'],
    de: ['Aktionscode oder Empfehlung (optional)', 'Die Testbuchung ist nicht verfügbar.', 'Für eine Buchung mit Gutschein kontaktieren Sie bitte die Praxis.', 'Ich möchte Angebote und Neuigkeiten von Serenity & Relax by João erhalten (optional).']
  };

  window.serenityBookingV2 = {
    translations: Object.fromEntries(Object.entries(messages).map(function (entry) {
      var m = entry[1];
      return [entry[0], { codeLabel: m[0], connection: m[1], voucherUnavailable: m[2], marketingOk: m[3] }];
    })),
    call: async function (action, payload, timeoutMs) {
      if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) || !Object.hasOwn(endpoints, action)) {
        throw new Error('Booking test API unavailable');
      }
      var options = { method: action === 'config' ? 'GET' : 'POST', credentials: 'omit', cache: 'no-store',
        referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(timeoutMs || 12000) };
      if (options.method === 'POST') {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(payload || {});
      }
      var response = await fetch(emulator + endpoints[action], options);
      return response.json();
    }
  };
}());
