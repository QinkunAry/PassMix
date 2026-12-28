import { resolve } from 'node:path';
import { refreshSnapshots } from './snapshots.js';

try {
  const config = resolve(process.argv[2] || 'sources/india-switzerland-netherlands/config.json');
  const data = resolve(process.argv[3] || 'data');
  const result = await refreshSnapshots(config, data);
  console.log(`${result.updated ? 'Published' : 'Kept'} snapshot ${result.version}.`);
  if (result.pruned.length) console.log(`Removed expired archive versions: ${result.pruned.join(', ')}.`);
} catch (error) {
  console.error(`Data update failed: ${error.message}`);
  process.exitCode = 1;
}
