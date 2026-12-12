import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import app from '../src/index.ts';

const base = 'https://unitprice.nuttakul-sv.workers.dev';
const requests = {
  healthExample: '/v1/health',
  parseExample: '/v1/parse?text=6x330ml',
  dealExample: '/v1/deal?price=2.5&deal=bxgy:2,1&qty=3',
  unitsExample: '/v1/units?dimension=mass',
  convertExample: '/v1/convert?value=2&from=lb&to=kg',
  shrinkExample: '/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g',
  textExample: '/llms.txt',
};
async function capture(path, init) {
  const response = await app.request(base + path, init);
  if (!response.ok) throw new Error(await response.text());
  return response.headers.get('Content-Type')?.startsWith('application/json') ? response.json() : response.text();
}
const examples = {};
for (const [name, path] of Object.entries(requests)) examples[name] = await capture(path);
await writeFile(new URL('../src/openapi-examples.ts', import.meta.url), 'export const responseExamples: Record<string, unknown> = ' + JSON.stringify(examples, null, 2) + ';\n');
const readmeUrl = new URL('../README.md', import.meta.url);
let readme = await readFile(readmeUrl, 'utf8');
const matches = [...readme.matchAll(/curl "\$BASE([^"\n]+)"\n```\s+```json\n([\s\S]*?)\n```/g)];
for (const match of matches) {
  const response = await capture(match[1]);
  readme = readme.replace(match[0], match[0].replace(match[2], JSON.stringify(response, null, 2)));
}
const invalid = await app.request('/v1/unit-price?price=1&quantity=0&unit=g');
if (invalid.status !== 422) throw new Error('Expected a quantity validation error.');
readme = readme.replace(/(## Errors[\s\S]*?```json\n)[\s\S]*?(\n```)/, '$1' + JSON.stringify(await invalid.json(), null, 2) + '$2');
await writeFile(readmeUrl, readme);
console.log(`Refreshed ${Object.keys(examples).length} reference examples and ${matches.length} README responses.`);

const page = await capture('/');
const hashes = ['style', 'script'].map(tag => {
  const source = page.split('<' + tag + '>')[1].split('</' + tag + '>')[0];
  return 'sha256-' + createHash('sha256').update(source).digest('base64');
});
await writeFile(new URL('../src/page-hashes.ts', import.meta.url),
  `export const styleHash = "${hashes[0]}";\nexport const scriptHash = "${hashes[1]}";\n`);
