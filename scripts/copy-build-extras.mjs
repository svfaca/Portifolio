import { cp, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

await mkdir(join(dist, 'assets/vendor'), { recursive: true });
await cp(join(root, 'assets/vendor/aiconnect'), join(dist, 'assets/vendor/aiconnect'), { recursive: true });
await mkdir(join(dist, '.well-known'), { recursive: true });
await cp(join(root, '.well-known/ai-catalog.json'), join(dist, '.well-known/ai-catalog.json'));
