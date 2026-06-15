import { readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MastraPlugin } from '@mastra/temporal/worker';

type ActivityBinding = {
  exportName: string;
  stepId: string;
};

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mastraOutputDir = path.join(repoRoot, 'node_modules', '.mastra');
const bindingsPath = path.join(mastraOutputDir, 'activity-bindings.json');

async function prebuild(label: string, entryFile: string) {
  await rm(mastraOutputDir, { recursive: true, force: true });

  const plugin = new MastraPlugin();
  const workerOptions = await plugin.prebuild({
    entryFile: path.join(repoRoot, entryFile),
    projectRoot: repoRoot,
  });

  const bindings = JSON.parse(await readFile(bindingsPath, 'utf8')) as ActivityBinding[];
  const activityNames = Object.keys(workerOptions.activities);

  console.log(`${label}`);
  console.log(`  activity-bindings.json: ${JSON.stringify(bindings)}`);
  console.log(`  WorkerOptions.activities keys: ${JSON.stringify(activityNames)}`);
  console.log('');

  return { bindings, activityNames };
}

const factory = await prebuild('factory-created step', 'src/factory-workflow.ts');
const topLevel = await prebuild('top-level createStep', 'src/top-level-workflow.ts');

if (topLevel.bindings.length !== 1 || !topLevel.activityNames.includes('echo')) {
  throw new Error('Control case failed: top-level createStep should register one echo activity.');
}

if (factory.bindings.length === 0 && factory.activityNames.length === 0) {
  console.log('BUG REPRODUCED: factory-created step registered zero Temporal activities.');
  process.exitCode = 1;
} else {
  console.log('Factory-created step registered activities. The bug may be fixed in this dependency set.');
}
