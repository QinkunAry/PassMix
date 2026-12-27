import { copyFile, mkdir, mkdtemp, readdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isSnapshotRetained } from '../src/share.js';
import { listVersions, readLatest, readManifest, readSnapshot, writeSnapshot } from './snapshots.js';

export async function buildSite(sourceRoot, outputDirectory, now = new Date()) {
  const dataDirectory = join(sourceRoot, 'data');
  const current = await readLatest(dataDirectory);
  const versions = await listVersions(dataDirectory);
  if (!versions.includes(current)) throw new Error(`current snapshot directory is missing: ${current}`);
  const snapshots = [];
  for (const version of versions) {
    const manifest = await readManifest(dataDirectory, version);
    if (isSnapshotRetained(manifest, current, now)) snapshots.push(await readSnapshot(dataDirectory, version));
  }

  const modules = await readdir(join(sourceRoot, 'src'), { withFileTypes: true });
  await mkdir(outputDirectory, { recursive: true });
  if ((await readdir(outputDirectory)).length !== 0) throw new Error('site output directory must be empty');
  const srcOutput = join(outputDirectory, 'src');
  const dataOutput = join(outputDirectory, 'data');
  await mkdir(srcOutput);
  await mkdir(join(dataOutput, 'snapshots'), { recursive: true });
  for (const file of ['index.html', 'styles.css']) {
    await copyFile(join(sourceRoot, file), join(outputDirectory, file));
  }
  for (const module of modules) {
    if (module.isFile() && module.name.endsWith('.js')) await copyFile(join(sourceRoot, 'src', module.name), join(srcOutput, module.name));
  }
  for (const snapshot of snapshots) {
    const destination = join(dataOutput, 'snapshots', snapshot.manifest.version);
    await mkdir(destination);
    await writeSnapshot(destination, snapshot);
  }
  await writeFile(join(dataOutput, 'latest.json'), `${JSON.stringify({ version: current }, null, 2)}\n`, { flag: 'wx' });
  return { current, versions: snapshots.map(({ manifest }) => manifest.version) };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const output = process.argv[2] ? resolve(process.argv[2]) : await mkdtemp(join(tmpdir(), 'passmix-site-'));
    const result = await buildSite(process.cwd(), output);
    console.log(`Built ${output} with snapshot ${result.current} and ${result.versions.length} retained version(s).`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
