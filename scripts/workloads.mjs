const locales = ['ar-EG-u-nu-arab', 'th-TH-u-nu-thai', 'hi-IN-u-nu-deva', 'bn-BD-u-nu-beng',
  'fa-IR-u-nu-arabext', 'zh-CN-u-nu-hanidec', 'fr-CA', 'de-DE', 'he-IL', 'ja-JP', 'ta-IN', 'ko-KR',
  'uk-UA', 'pl-PL', 'it-IT', 'es-MX'];
const settings = { currency: 'KWD', tax: '8.875123', cash_increment: '0.005', locale: locales[0] };
const pack = { price: '999999999.999', size: '10x10x10x999x999999999.123456789oz', qty: 999999, deal: 'nth:999,17.123456' };
const offers = Array.from({ length: 20 }, (_, i) => ({
  ...pack, label: String(i).padStart(80, '米'), size: i % 2 ? pack.size : '999999x999999999 1/999999937sho_jp', qty: pack.qty - i,
}));
const query = new URLSearchParams(settings);
function fullBody(data) {
  const text = JSON.stringify(data);
  return text + ' '.repeat(102400 - new TextEncoder().encode(text).length);
}
const post = (path, data, label = '') => ({
  path: path + '?pretty=1', label, method: 'POST',
  init: { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: fullBody(data) },
});
const get = path => ({ path, method: 'GET' });
export const workloads = [
  get('/'), get('/llms.txt'), get('/openapi.json?pretty=1'), get('/v1/health?pretty=1'),
  ...['units','regions','locales','currencies'].map(name => get('/v1/' + name + '?pretty=1&locale=' + locales[0])),
  { ...get('/v1/currencies'), label: 'rotating locales', query: i => '?pretty=1&locale=' + locales[i % locales.length] },
  get('/v1/parse?pretty=1&text=10x10x10x999x999999998%201/999999937%20lb%201%201/999999929%20oz'),
  get('/v1/convert?pretty=1&value=999999999.123456789&from=sho_jp&to=fl_oz_uk&locale=' + locales[1]),
  get('/v1/deal?pretty=1&' + query + '&price=' + pack.price + '&deal=' + pack.deal + '&qty=' + pack.qty),
  get('/v1/shrink?pretty=1&' + query + '&old_price=0.005&old_size=' + pack.size + '&new_price=' + pack.price + '&new_size=0.000000001mg'),
  get('/v1/unit-price?pretty=1&per=grain&' + query + '&' + new URLSearchParams(pack)),
  get('/v1/compare?pretty=1&density=0.999999937&per=grain&' + query + '&' +
    new URLSearchParams(offers.map(o => ['offer', o.price + '@' + o.size]))),
  { ...get('/v1/compare?offer=0@1kg&offer=0@1.001kg&offer=0@1.002kg&need=22kg&pretty=1'), label: 'mixed search' },
  post('/v1/compare', locales.slice(0, 10).map((locale, i) => ({
    ...settings, locale, need: i ? '1kg' : '55kg',
    offers: ['1kg', '1.001kg'].map((size, j) => ({ ...offers[j], size })),
  })), '128 pack quantities'),
  post('/v1/unit-price', locales.slice(0, 12).map(locale => ({ ...pack, ...settings, locale, per: 'grain' })), '12 jobs'),
  post('/v1/compare', [{ ...settings, density: '0.999999937', offers }], '20 offers'),
  post('/v1/compare', locales.slice(0, 10).map(locale => ({ ...settings, locale, density: '0.999999937', offers: offers.slice(0, 2) })), '10 jobs'),
  { path: '/v1/compare', method: 'OPTIONS', init: { method: 'OPTIONS' } },
];

export async function runRequest(app, workload, i) {
  const path = workload.path + (workload.query?.(i) ?? '');
  const result = await app.request(path, workload.init);
  if (!result.ok) throw new Error(path + ' ' + result.status + ' ' + await result.text());
  return (await result.arrayBuffer()).byteLength;
}
