# Contributing

Open an issue for a bug or a proposed feature. Include the request, actual response, and expected result. Remove private information first.

Keep changes focused on pack sizes, unit prices and shopping deals. Use built-in APIs and keep Hono as the only runtime dependency. Add tests for calculation changes and update the page, OpenAPI reference and README when behavior changes.

Before sending a pull request, run:

```sh
npm run typecheck
npx vitest run --maxWorkers=4
```

For conversion changes, cite an authoritative definition and test the exact factor. Contributions are licensed under the MIT license.
