import { openapi } from "./openapi.ts";

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const examples: Record<string, string> = {
  "/": "curl \"$BASE/\"",
  "/openapi.json": "curl \"$BASE/openapi.json\"",
  "/llms.txt": "curl \"$BASE/llms.txt\"",
  "/v1/health": "curl \"$BASE/v1/health\"",
  "/v1/units": "curl \"$BASE/v1/units?dimension=volume\"",
  "/v1/parse": "curl --get \"$BASE/v1/parse\" --data-urlencode 'text=2 x 6 x 330 ml'",
  "/v1/unit-price": "curl \"$BASE/v1/unit-price?price=3&size=750g&currency=USD&per=lb\"",
  "/v1/compare": "curl --get \"$BASE/v1/compare\" --data-urlencode 'offer=3@750g' --data-urlencode 'offer=3.80@1kg'",
  "/v1/deal": "curl \"$BASE/v1/deal?price=2.5&deal=bxgy:2,1&qty=3\"",
  "/v1/convert": "curl \"$BASE/v1/convert?value=2&from=lb&to=kg\"",
  "/v1/shrink": "curl \"$BASE/v1/shrink?old_price=3&old_size=500g&new_price=3&new_size=450g\"",
};
const reference = Object.entries(openapi.paths).map(([path, entry]) => {
  const get = entry.get;
  const parameters = get.parameters.map(p => {
    const parameter = p as { name: string; required: boolean; description: string };
    return `<dt><code>${escape(parameter.name)}</code>${parameter.required ? " (required)" : ""}</dt><dd>${escape(parameter.description)}</dd>`;
  }).join("");
  return `<article><h3><code>GET ${path}</code></h3><p>${escape(get.summary)}</p><dl>${parameters}</dl><pre><code>${escape(examples[path])}</code></pre></article>`;
}).join("");

export const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Compare pack prices per kilogram, litre or item, including multipacks and deals.">
<title>UnitPrice — compare the real cost of packs</title>
<style>
:root{color-scheme:light dark;--bg:#f5f6f8;--card:#fff;--text:#17232c;--muted:#4c5b68;--line:#cbd2d8;--accent:#175a78;--code:#edf1f5}
@media(prefers-color-scheme:dark){:root{--bg:#141b22;--card:#1d2731;--text:#eef3f7;--muted:#bfccd6;--line:#4e6070;--accent:#97d9fa;--code:#111b24}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,sans-serif}main,header,footer{max-width:960px;margin:auto;padding:1.5rem}header{padding-top:3rem}h1{font-size:clamp(2.5rem,7vw,4rem);letter-spacing:-.04em;margin:0}h2{font-size:1.6rem}h3{font-size:1.08rem}a{color:var(--accent)}nav{display:flex;gap:1rem;flex-wrap:wrap;margin:1.2rem 0}section{margin-bottom:2.5rem}form,article,.result{padding:1.5rem;border:1px solid var(--line);border-radius:10px;background:var(--card);margin:1rem 0}fieldset{border:1px solid var(--line);border-radius:6px;margin:0 0 1rem;padding:1rem}legend{font-weight:650}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}label{display:block;font-weight:600}input,button{font:inherit;padding:.7rem;border-radius:5px;border:1px solid var(--line);background:var(--card);color:var(--text)}input{width:100%;margin:.3rem 0 1rem}button{background:var(--text);color:var(--bg);font-weight:650;cursor:pointer}button:disabled{opacity:.6}a:focus-visible,input:focus-visible,button:focus-visible,summary:focus-visible{outline:3px solid var(--accent);outline-offset:3px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:var(--code);padding:1rem;border-radius:6px;font-size:.88rem}code{font-family:ui-monospace,monospace}dt{font-weight:650}dd{margin:0 0 .7rem}p{max-width:78ch}.note{color:var(--muted)}#answer{font-size:1.35rem;font-weight:650;margin:.25rem 0}footer{border-top:1px solid var(--line)}@media(max-width:520px){.grid{grid-template-columns:1fr}main,header,footer{padding:1rem}form,article,.result{padding:1rem}}
</style></head><body>
<header><p class="note">Free public shopping API · Version 1.0.0</p><h1>UnitPrice</h1><p>Enter the price and size of two or more packs and find out which one is really cheaper.</p><nav aria-label="Main"><a href="#demo">Try it</a><a href="#reference">Endpoint reference</a><a href="/openapi.json">OpenAPI</a><a href="https://github.com/nuttakulsv/unitprice">GitHub</a></nav></header>
<main><section id="demo"><h2>Which pack costs less?</h2><p>Use the same currency for both offers. A size can be <code>750g</code>, <code>6 x 330ml</code>, <code>24 rolls</code>, or another supported measure.</p>
<form id="demo-form"><div class="grid"><fieldset><legend>Offer A</legend><label for="price-a">Pack price</label><input id="price-a" name="priceA" value="3.00" inputmode="decimal" required maxlength="32"><label for="size-a">Pack size</label><input id="size-a" name="sizeA" value="750g" required maxlength="200"></fieldset><fieldset><legend>Offer B</legend><label for="price-b">Pack price</label><input id="price-b" name="priceB" value="3.80" inputmode="decimal" required maxlength="32"><label for="size-b">Pack size</label><input id="size-b" name="sizeB" value="1kg" required maxlength="200"></fieldset></div>
<div class="grid"><div><label for="currency">Currency code (optional)</label><input id="currency" name="currency" placeholder="USD" maxlength="3"></div><div><label for="locale">Number locale</label><input id="locale" name="locale" value="en" required maxlength="80"></div></div><button type="submit">Compare packs</button><noscript><p>The demo needs JavaScript. All documentation below works without it. Try the curl examples or open an endpoint directly.</p></noscript></form>
<div class="result" aria-live="polite" aria-atomic="true"><p id="answer">Submit two offers to see the answer.</p><details open><summary>Raw JSON response</summary><pre id="raw">No request sent yet.</pre></details></div></section>
<section><h2>How prices work</h2><p>Mass is shown per kg and per 100 g; volume per litre and per 100 ml; count per item; length per m; area per m². Use <code>per</code> for any unit in the same dimension. All currencies in one request must match. There are no exchange rates.</p><p>Exact decimal fractions are used internally. Basket totals round once, half up, to currency minor units: two digits by default, zero for JPY, three for KWD. Effective price per pack is the settled basket total divided by packs taken home. Calculations and rankings stay exact before response rounding. Percentages round half up to 2 decimals. Money uses currency minor digits, or up to 4 decimals for per-unit prices and 2 for pack amounts without currency. All JSON numbers, including quantities, unit factors and conversion results, have at most 10 significant digits; this cap takes priority for very large amounts. Conversion results preserve small values with significant digits. Exact factor strings and full monetary formatting remain available. Small positive prices can round to zero, and equal rounded prices can have different ranks.</p><p>A comparison uses dense ranks and an absolute tie tolerance of 0.000001 currency units per conventional unit (kg, litre, item, m or m²), scaled to the requested unit so ranks stay consistent. Savings compare the cheapest offer to the next strictly more expensive offer. <code>percent_above_cheapest</code> is null for a positive price compared with zero. With <code>density</code> in g/ml, mixed mass and volume compare per kg by default. Count never mixes with other dimensions. Generic count units assume the counted things are comparable; a pod and a sheet are both one item.</p><p>US liquid measures are used for <code>fl oz</code>, teaspoons, tablespoons and cups. Pints, quarts and gallons require US or UK explicitly. Ounces and pounds are avoirdupois. <code>1,500 kg</code> means 1.5 kg; thousands grouping is not accepted. No product facts or nutrition assumptions are inferred.</p></section>
<section id="reference"><h2>Complete endpoint reference</h2><p>Set the base URL once before copying the curl examples:</p><pre><code>BASE='https://unitprice.nuttakulsv.workers.dev'</code></pre><p>All endpoints support <code>OPTIONS</code> preflight. JSON responses use UTF-8. Pure results carry <code>Cache-Control: public, max-age=86400</code>; every response permits cross-origin access with <code>Access-Control-Allow-Origin: *</code>. Only the documented methods are supported.</p>${reference}
<article><h3><code>POST /v1/unit-price</code></h3><p>Send one JSON object using the GET fields above, or a top-level array of 1–100 such objects. Each object needs price and either size or quantity/unit, with optional count. Shared currency, locale and per may appear in the URL or each object, without repetition. A batch returns <code>{"results":[...]}</code>; a single object returns one pricing object.</p><pre><code>${escape(`curl "$BASE/v1/unit-price?currency=USD" -H 'Content-Type: application/json' \
  --data '[{"price":3,"size":"750g"},{"price":4,"size":"1kg"}]'`)}</code></pre></article>
<article><h3><code>POST /v1/compare</code></h3><p>Send <code>{"offers":[...]}</code>, or a top-level array of 1–100 comparison objects. Each comparison has 2–20 offers. Each offer supports price, size (or quantity/unit/count), an optional unique label of up to 80 characters, deal, and qty or min_qty. Labels default to A through T. Shared currency, locale, per and density may appear in the query or comparison object, without repetition. Batch responses use a results array.</p><pre><code>${escape(`curl "$BASE/v1/compare" -H 'Content-Type: application/json' \
  --data '{"currency":"USD","offers":[{"label":"Single","price":2.5,"size":"500g"},{"label":"Deal","price":2.5,"size":"500g","deal":"bxgy:2,1","min_qty":3}]}'`)}</code></pre></article></section>
<section><h2>Deals and quantities</h2><dl><dt><code>pct:20</code></dt><dd>20% off every pack.</dd><dt><code>off:1.50</code></dt><dd>1.50 off every pack. The discount cannot exceed the pack price.</dd><dt><code>bxgy:2,1</code></dt><dd>Buy two, get one free. At qty=2 pay for two; at qty=3 pay for two. Quantities include free packs; free packs follow paid packs in each repeating group.</dd><dt><code>multi:3,10</code></dt><dd>Three packs cost 10.00. Full groups use the bundle price, leftovers use the original price.</dd><dt><code>nth:2,50</code></dt><dd>Every second pack is 50% off. Incomplete groups use regular price.</dd></dl><p>qty defaults to 1. min_qty is an alias of qty on pricing and comparison offers. It means the number of packs actually taken home, not a minimum-spend condition. One deal per offer; deals cannot be stacked. No taxes, deposits, shipping or coupons are inferred.</p></section>
<section><h2>Errors, limits and fair use</h2><p>Errors are JSON with an error object containing code, message, and field when relevant. Status codes: 400 invalid input, 404 unknown route, 405 unsupported method, 413 oversized body, 422 incompatible dimensions. An invalid batch returns one error identifying the first failing job, without partial results.</p><pre><code>{"error":{"code":"UNKNOWN_UNIT","message":"Unknown or ambiguous unit. Use an id from /v1/units; specify US or UK for pints, quarts and gallons.","field":"unit"}}</code></pre><p>Limits: 100 KB (102400 bytes) per body, 16384 characters per URL, 200 characters per pack size, 2–20 offers per comparison, 1–100 jobs per batch, quantities and prices up to 1000000000. Decimal quantities allow nine places; prices and amount discounts allow currency minor digits. Multipack count and purchase qty are positive integers up to 1000000. Up to four multipack factors; buy/free/group arguments up to 1000. Density must be positive and at most 100000 g/ml. Use period decimals outside the pack parser. Unknown fields, duplicate scalar query parameters, negatives and non-finite numbers are rejected. Decimal strings do not accept exponents.</p><p>No application quota is imposed. Cloudflare free-tier capacity and abuse controls may limit availability. Cache repeat requests and avoid unnecessary polling. This API is for comparison; store checkout rules and final charges can differ.</p></section>
<section><h2>Privacy</h2><p>No account, key, cookies, tracking or request storage is used by the application. Requests are processed in memory. Cloudflare handles network requests and may retain operational logs under its policies. URLs can appear in browser history and intermediary caches; use POST for custom labels you prefer to keep out of URLs.</p></section>
<section><h2>Sources and licenses</h2><p>Metric definitions follow the <a href="https://www.bipm.org/en/publications/si-brochure">BIPM SI Brochure</a>. US customary, international avoirdupois and imperial conversion definitions follow <a href="https://www.nist.gov/pml/owm/nist-handbook-44-current-edition">NIST Handbook 44, Appendix C</a>. Conversion factors are exact decimal definitions, available as factor_exact in the units registry. Unit names and conversion definitions are factual data. Count groupings use pair=2, dozen=12 and score=20. Currency minor digits and locale formatting use the runtime’s Intl/Unicode CLDR data; no external service is called. Source code is licensed under MIT.</p></section>
</main><footer><a href="https://github.com/nuttakulsv/unitprice">Source and issues</a> · <a href="/openapi.json">OpenAPI 3.1</a> · <a href="/llms.txt">Text reference</a></footer>
<script>
const form = document.getElementById('demo-form');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  const answer = document.getElementById('answer');
  const raw = document.getElementById('raw');
  button.disabled = true;
  answer.textContent = 'Comparing…';
  const fields = new FormData(form);
  const params = new URLSearchParams();
  params.append('offer', fields.get('priceA') + '@' + fields.get('sizeA'));
  params.append('offer', fields.get('priceB') + '@' + fields.get('sizeB'));
  if (fields.get('currency')) params.set('currency', fields.get('currency'));
  params.set('locale', fields.get('locale'));
  try {
    const response = await fetch(location.origin + '/v1/compare?' + params);
    const data = await response.json();
    raw.textContent = JSON.stringify(data, null, 2);
    answer.textContent = response.ok ? data.verdict : data.error.message;
  } catch {
    answer.textContent = 'Could not reach the API. Please try again.';
    raw.textContent = 'No response received.';
  } finally { button.disabled = false; }
});
</script></body></html>`;
