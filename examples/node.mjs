const base = (process.env.UNITPRICE_BASE_URL ?? 'https://unitprice.nuttakulsv.workers.dev').replace(/\/$/, '');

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
  const data = await response.json();
  if (!response.ok) throw new Error(data.error.message);
  console.log(data.verdict);
  console.log(JSON.stringify(data, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
