import { writeFile } from 'node:fs/promises';
import { foundationPath, renderReview } from './lib.mjs';

await writeFile(foundationPath('master-tokens/Master-Token-List.md'), await renderReview(), 'utf8');
console.log('Updated docs/foundation/master-tokens/Master-Token-List.md from the master JSON collection.');
