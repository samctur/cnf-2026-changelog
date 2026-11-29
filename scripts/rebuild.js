/**
 * Rebuilds data/ and DATA_DICTIONARY.md from Health Canada's own files: downloads them into downloads/ (or reuses a
 * copy there; the 2015 bundle comes from its archived copy when canada.ca fails), checks each sha256 against
 * sources.json, and writes every output. Node 20.11 or later, no dependencies:
 *
 *   node scripts/rebuild.js
 */
import path from 'node:path';
import { rebuildOpenData } from '../src/openData/rebuild.js';

const root = path.resolve(import.meta.dirname, '..');
await rebuildOpenData(path.join(root, 'downloads'), root);
