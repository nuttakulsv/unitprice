const clean = value => String(value).replace(/[\r\n\u2028\u2029]+/g, ' ');
const base = (process.env.UNITPRICE_BASE_URL ?? 'https://unitprice.nuttakul-sv.workers.dev').replace(/\/$/, '');

try {
  const response = await fetch(base + '/v1/compare', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currency: 'USD',
      offers: [
        { label: 'Small', price: 3, size: '750g' },
        { label: 'Large', price: 3.8, size: '1kg' },
      ],
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Unexpected HTTP response ' + response.status);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message ?? `HTTP ${response.status}`);
  console.log(clean(data.verdict));
  console.log(JSON.stringify(data, null, 2));
} catch (error) {
  console.error(clean(error.message));
  process.exitCode = 1;
}
