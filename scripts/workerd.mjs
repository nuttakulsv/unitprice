import app from './index.js';
import { workloads, runRequest } from './workloads.mjs';

export default {
  async test() {
    console.log('Local workerd elapsed ms/request, including response consumption');
    for (const workload of workloads) {
      const start = performance.now();
      await runRequest(app, workload, 0);
      const first = performance.now() - start;
      const readings = [];
      for (let i = 1; i <= 100; i++) {
        const before = performance.now();
        await runRequest(app, workload, i);
        readings.push(performance.now() - before);
        // Each live request runs in a separate event. Yield outside the timed span.
        if (i % 10 === 0) await scheduler.wait(0);
      }
      readings.sort((a, b) => a - b);
      const name = [workload.method, workload.path.split('?')[0], workload.label].join(' ');
      const mean = readings.reduce((sum, n) => sum + n, 0) / readings.length;
      console.log(name.padEnd(42), 'first', first, 'mean', mean.toFixed(2), 'p95', readings[94], 'p99', readings[98]);
    }
    const spec = await (await app.request('/openapi.json')).json();
    for (const [key, example] of Object.entries(spec['x-example-requests'])) {
      const [method, path] = key.split(' ');
      const expected = spec.paths[path][method.toLowerCase()].responses['200'].content['application/json']?.example;
      if (!expected) continue;
      const init = example.body && {
        method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(example.body),
      };
      const actual = await app.request(example.path, init);
      if (JSON.stringify(await actual.json()) !== JSON.stringify(expected)) throw new Error('Example mismatch: ' + key);
    }
  },
};
