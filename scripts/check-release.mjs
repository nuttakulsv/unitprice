import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const local = process.argv.includes('--local');
const base = 'https://unitprice.nuttakul-sv.workers.dev';
const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const request = local ? (await import('../src/index.ts')).default.request : fetch;

async function check(path, status = 200, init = {}) {
  const response = await request(base + path, {
    ...init, headers: { Origin: 'https://example.org', ...init.headers }, signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, status, path);
  assert.equal(response.headers.get('access-control-allow-origin'), '*', path);
  return response;
}

if (!local) {
  const source = await fetch('https://raw.githubusercontent.com/nuttakulsv/unitprice/HEAD/package.json', {
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(source.status, 200, 'Anonymous source access');
  assert.equal((await source.json()).version, version, 'Published source version');
}
assert.match(await (await check('/')).text(), /Endpoint reference/);
assert.match(await (await check('/llms.txt')).text(), /GET \/v1\/compare/);
assert.equal((await (await check('/v1/health')).json()).version, version);
assert.equal((await check('/v1/parse', 400)).headers.get('cache-control'), 'no-store');
const preflight = await check('/v1/compare', 204, {
  method: 'OPTIONS', headers: { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'Content-Type' },
});
assert.match(preflight.headers.get('access-control-allow-methods'), /POST/);
const spec = await (await check('/openapi.json')).json();
assert.equal(spec.info.version, version);
for (const [key, example] of Object.entries(spec['x-example-requests'])) {
  const [method, path] = key.split(' ');
  const expected = spec.paths[path][method.toLowerCase()].responses['200'].content['application/json']?.example;
  if (!expected) continue;
  const init = method === 'POST' ? {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(example.body),
  } : {};
  const response = await check(example.path, 200, init);
  assert.deepEqual(await response.json(), expected, key);
}
const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
for (const [, path, expected] of readme.matchAll(/curl "\$BASE([^"\n]+)"\n```\s+```json\n([\s\S]*?)\n```/g)) {
  const response = await check(path);
  assert.deepEqual(await response.json(), JSON.parse(expected), path);
}
console.log(`UnitPrice ${version} passed ${local ? 'local checks (public access skipped)' : 'anonymous release checks'}.`);
