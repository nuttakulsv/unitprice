# Contributing

Open an issue for a bug or a proposed feature. Include the request, actual response, and expected result. Remove private information first.

Keep changes focused on pack sizes, unit prices and shopping deals. Use built-in APIs and keep Hono as the only runtime dependency. Add tests for calculation changes and update the page, OpenAPI reference and README when behavior changes.

Before sending a pull request, run:

```sh
npm run typecheck
npx vitest run --maxWorkers=4
```

For conversion changes, cite an authoritative definition and test the exact factor. Contributions are licensed under the MIT license.

Unit ids are stable. Add aliases through the regional rules when a spelling has more than one meaning. Keep exact rational factors in the table and rounding at the response boundary. The curated locale list is shared by the page and API.

After changing response behavior, refresh examples from the local app and run the checks again:

```sh
node scripts/refresh-examples.mjs
```

Run `node scripts/refresh-examples.mjs` after editing inline scripts or styles to update the page security hashes. Check heavy requests with `node scripts/bench.mjs`.
