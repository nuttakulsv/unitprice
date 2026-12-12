import { workloads, runRequest } from './workloads.mjs';

// Account for Node's lazy Fetch initialization separately from endpoint CPU.
const init = performance.now();
void new Request('https://example.test/');
console.log(`Fetch initialization ${(performance.now() - init).toFixed(2)} ms`);
const start = performance.now();
const { default: app } = await import('../src/index.ts');
const samples = 100;
console.log(`Node ${process.version}, module load ${(performance.now() - start).toFixed(2)} ms. In-process, no network or rate binding.`);
console.log(`First and warm thread CPU ms/request (${samples} samples), including response consumption.`);
console.log('Request'.padEnd(42), '  first    mean     p95     p99   bytes');
let peakHeap = 0;
for (const workload of workloads) {
  const readings = [];
  let bytes = 0;
  for (let i = 0; i <= samples; i++) {
    const before = process.threadCpuUsage();
    bytes = Math.max(bytes, await runRequest(app, workload, i));
    const { user, system } = process.threadCpuUsage(before);
    readings.push((user + system) / 1000);
    peakHeap = Math.max(peakHeap, process.memoryUsage().heapUsed);
    await new Promise(resolve => setImmediate(resolve));
  }
  const first = readings.shift();
  readings.sort((a, b) => a - b);
  const name = [workload.method, workload.path.split('?')[0], workload.label].join(' ');
  const stats = [first, readings.reduce((sum, n) => sum + n, 0) / samples, readings[94], readings[98]];
  console.log(name.padEnd(42), stats.map(n => n.toFixed(3).padStart(7)).join(' '), String(bytes).padStart(7));
}
console.log(`Sampled JS heap peak ${(peakHeap / 1048576).toFixed(1)} MiB. Process peak RSS ${(process.resourceUsage().maxRSS / 1024).toFixed(1)} MiB. Node measurements are local estimates.`);
