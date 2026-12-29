import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules/@tensorpass/aiconnect-elements/dist');
const to = join(root, 'assets/vendor/aiconnect');
const files = [
  'aiconnect-loader.js',
  'aiconnect-elements.js',
  'aiconnect-mcp.js',
  'aiconnect-callback.js',
];

await mkdir(to, { recursive: true });
for (const file of files) {
  await copyFile(join(from, file), join(to, file));
}
console.log(`Copied ${files.length} AI Connect files to assets/vendor/aiconnect`);
