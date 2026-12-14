// SL default, EN toggle. Usage: t('pay') or t('expiredAgo', '12 min').
export const i18n = $state({ lang: localStorage.getItem('kcr:lang') || 'sl' });

export function toggleLang() {
  i18n.lang = i18n.lang === 'sl' ? 'en' : 'sl';
  localStorage.setItem('kcr:lang', i18n.lang);
  document.documentElement.lang = i18n.lang;
}

const dict = {
  sl: {
    // scan
    scanHint: 'Usmerite kamero v QR kodo na parkirnem listku',
    startCamera: 'Vklopi kamero',
    stopCamera: 'Izklopi kamero',
    switchCamera: 'Zamenjaj kamero',
    cameraWhy: 'Kamero uporabimo samo za branje QR kode na parkirnem listku.',
    cameraError: 'Kamera je blokirana. Dovolite dostop do kamere v nastavitvah brskalnika (ikona ključavnice ob naslovu), nato osvežite stran.',
    invalidQr: 'To ni veljaven parkirni listek.',
    demoTicket: 'Demo listek',
    testQrs: 'Testne QR kode',
    // meter
    title: 'Parkomat',
    remaining: 'Imate še:',
    from: 'od',
    to: 'do',
    extendQ: 'Za koliko podaljšate?',
    pay: (price) => `Plačaj ${price}`,
    expiredAgo: (d) => `Parkirnina je potekla pred ${d}`,
    expired: 'Parkirnina je potekla',
    scanNew: 'Skeniraj nov listek',
    invalidTicket: 'Neveljaven parkirni listek.',
    switchLang: 'Switch to English',
    // checkout
    checkoutTitle: 'Plačilo',
    extension: 'Podaljšanje',
    newEnd: 'Nov konec',
    total: 'Skupaj',
    cardNumber: 'Številka kartice',
    expiry: 'Veljavnost (MM/LL)',
    cvc: 'CVC',
    cardHolder: 'Ime na kartici',
    payNow: (price) => `Plačaj ${price}`,
    processing: 'Obdelava …',
    cardInvalid: 'Preverite podatke kartice.',
    expiredDuringCheckout: 'Parkirnina je medtem potekla – plačilo zavrnjeno.',
    cancel: 'Prekliči',
    // success
    successTitle: 'Plačilo uspešno',
    successBody: (time) => `Parkirnina je podaljšana do ${time}.`,
    backToMeter: 'Nazaj na parkomat',
    // qr generator
    genTitle: 'Testne QR kode',
    genLive: 'Živa koda: zdaj → +30 min',
    genLiveHint: 'Vsako skeniranje ustvari nov listek, ki se začne zdaj.',
    genFixed: 'Listek s fiksnim časom',
    genStart: 'Začetek',
    genEnd: 'Konec',
    generate: 'Ustvari',
    openLink: 'Odpri povezavo',
    back: 'Nazaj',
  },
  en: {
    scanHint: 'Point the camera at the QR code on your parking ticket',
    startCamera: 'Start camera',
    stopCamera: 'Stop camera',
    switchCamera: 'Switch camera',
    cameraWhy: 'We only use the camera to read the QR code on your parking ticket.',
    cameraError: 'Camera is blocked. Allow camera access in your browser settings (lock icon next to the address bar), then reload the page.',
    invalidQr: 'This is not a valid parking ticket.',
    demoTicket: 'Demo ticket',
    testQrs: 'Test QR codes',
    title: 'Parking meter',
    remaining: 'Time left:',
    from: 'from',
    to: 'until',
    extendQ: 'How long to extend?',
    pay: (price) => `Pay ${price}`,
    expiredAgo: (d) => `Ticket expired ${d} ago`,
    expired: 'Ticket expired',
    scanNew: 'Scan new ticket',
    invalidTicket: 'Invalid parking ticket.',
    switchLang: 'Preklopi v slovenščino',
    checkoutTitle: 'Payment',
    extension: 'Extension',
    newEnd: 'New end',
    total: 'Total',
    cardNumber: 'Card number',
    expiry: 'Expiry (MM/YY)',
    cvc: 'CVC',
    cardHolder: 'Name on card',
    payNow: (price) => `Pay ${price}`,
    processing: 'Processing …',
    cardInvalid: 'Please check your card details.',
    expiredDuringCheckout: 'The ticket expired in the meantime – payment refused.',
    cancel: 'Cancel',
    successTitle: 'Payment successful',
    successBody: (time) => `Parking extended until ${time}.`,
    backToMeter: 'Back to meter',
    genTitle: 'Test QR codes',
    genLive: 'Live code: now → +30 min',
    genLiveHint: 'Every scan creates a new ticket starting now.',
    genFixed: 'Fixed-time ticket',
    genStart: 'Start',
    genEnd: 'End',
    generate: 'Generate',
    openLink: 'Open link',
    back: 'Back',
  },
};

export function t(key, ...args) {
  const v = dict[i18n.lang][key] ?? key;
  return typeof v === 'function' ? v(...args) : v;
}
