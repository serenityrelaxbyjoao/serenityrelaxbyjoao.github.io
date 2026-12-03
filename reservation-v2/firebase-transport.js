(function () {
  'use strict';

  // This preview only writes to the local Firebase emulator.
  var emulator = 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/';
  var endpoints = { config: 'getBookingConfig', availability: 'getAvailability', book: 'createBookingV2', voucher: 'checkBookingVoucherV2' };
  var messages = {
    fr: ['Code promo ou recommandation (facultatif)', 'La réservation de test est indisponible.', 'Contactez le cabinet pour réserver avec un bon cadeau.', 'Je souhaite recevoir les offres et actualités de Serenity & Relax by João (facultatif).'],
    pt: ['Código promocional ou recomendação (opcional)', 'A reserva de teste está indisponível.', 'Contacte o gabinete para reservar com um vale-presente.', 'Quero receber ofertas e novidades da Serenity & Relax by João (opcional).'],
    en: ['Promo code or referral (optional)', 'Test booking is unavailable.', 'Contact the practice to book with a gift voucher.', 'I would like to receive offers and news from Serenity & Relax by João (optional).'],
    es: ['Código promocional o recomendación (opcional)', 'La reserva de prueba no está disponible.', 'Contacte con el centro para reservar con un bono regalo.', 'Deseo recibir ofertas y novedades de Serenity & Relax by João (opcional).'],
    it: ['Codice promozionale o segnalazione (facoltativo)', 'La prenotazione di prova non è disponibile.', 'Contatti lo studio per prenotare con un buono regalo.', 'Desidero ricevere offerte e novità di Serenity & Relax by João (facoltativo).'],
    de: ['Aktionscode oder Empfehlung (optional)', 'Die Testbuchung ist nicht verfügbar.', 'Für eine Buchung mit Gutschein kontaktieren Sie bitte die Praxis.', 'Ich möchte Angebote und Neuigkeiten von Serenity & Relax by João erhalten (optional).']
  };

  var vouchers = {
    fr: ['À payer au cabinet', 'Ce bon cadeau a expiré.', 'Ce bon cadeau a été annulé.', 'Choisissez un soin de la durée indiquée sur le bon.'],
    pt: ['A pagar no gabinete', 'Este vale-presente expirou.', 'Este vale-presente foi cancelado.', 'Escolha um serviço com a duração indicada no vale.'],
    en: ['Payable at the practice', 'This gift voucher has expired.', 'This gift voucher has been cancelled.', 'Choose a service that matches the voucher duration.'],
    es: ['A pagar en el centro', 'Este bono regalo ha caducado.', 'Este bono regalo se ha cancelado.', 'Elija un servicio que coincida con la duración del bono.'],
    it: ['Da pagare in studio', 'Questo buono regalo è scaduto.', 'Questo buono regalo è stato annullato.', 'Scelga un trattamento della durata indicata sul buono.'],
    de: ['In der Praxis zu bezahlen', 'Dieser Gutschein ist abgelaufen.', 'Dieser Gutschein wurde storniert.', 'Wählen Sie eine Behandlung mit der Dauer des Gutscheins.']
  };

  window.serenityBookingV2 = {
    voucherMessages: vouchers,
    voucherExclusive: {
      fr: 'Le bon cadeau et le code promo ne sont pas cumulables.',
      pt: 'O vale-presente e o código promocional não são acumuláveis.',
      en: 'A gift voucher and promo code cannot be combined.',
      es: 'El bono regalo y el código promocional no son acumulables.',
      it: 'Il buono regalo e il codice promozionale non sono cumulabili.',
      de: 'Gutschein und Aktionscode sind nicht kombinierbar.'
    },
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
