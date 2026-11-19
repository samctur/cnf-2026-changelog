// Generated from NutraPlanner's TypeScript source openData/rebuild.ts (types removed, comments kept).
/**
 * The open-data repository's rebuild: download Health Canada's files (or reuse a cached copy), check every sha256,
 * and write the data files and the data dictionary. Node only (file system, fetch, zlib). The repository's
 * `scripts/rebuild.js` calls {@link rebuildOpenData}; the files on nutraplanner.com are built by the same code and
 * must agree byte for byte.
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { diffEditions } from '../changelog/diff.js';
import { CNF_2015_FILES, CNF_2026_FILES, readCnf2015, readCnf2026 } from '../healthCanadaFiles.js';
import { buildOpenDataFiles, dataDictionaryMarkdown } from './files.js';
import { CNF_2015_SOURCE, CNF_2026_SOURCE } from './sources.js';
import { readZipEntries } from './zip.js';
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
/**
 * Health Canada's hosts, and the storage the Open Government Portal serves its downloads from (open.canada.ca
 * redirects each CSV there). A download that ends anywhere else, after redirects, is refused before it is read.
 */
const ALLOWED_HOSTS = ['www.canada.ca', 'open.canada.ca', 'opencanada.blob.core.windows.net'];
/** The largest file Health Canada publishes here is ~21 MB; anything far past that is not the file. */
const MAX_DOWNLOAD_BYTES = 64 * 1024 * 1024;
const DOWNLOAD_TIMEOUT_MS = 120_000;
/** The body, read with a byte cap so a wrong or hostile response cannot exhaust memory before the sha256 check. */
async function readCapped(response, url) {
    const declared = Number(response.headers.get('content-length') ?? '0');
    if (declared > MAX_DOWNLOAD_BYTES)
        throw new Error(`${url}: ${declared} bytes, more than the ${MAX_DOWNLOAD_BYTES} allowed`);
    if (!response.body)
        throw new Error(`${url}: empty response`);
    const chunks = [];
    let total = 0;
    for await (const chunk of response.body) {
        total += chunk.length;
        if (total > MAX_DOWNLOAD_BYTES)
            throw new Error(`${url}: more than ${MAX_DOWNLOAD_BYTES} bytes`);
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}
function verified(bytes, expected, what) {
    const actual = sha256(bytes);
    if (actual !== expected) {
        throw new Error(`${what}: sha256 ${actual}, expected ${expected}. Health Canada may have replaced the file; check it before rebuilding.`);
    }
    return bytes;
}
/** The file from the cache folder if it is there and matches, otherwise downloaded into it. */
async function fetchVerified(cacheDir, name, url, expected) {
    const cached = path.join(cacheDir, name);
    if (fs.existsSync(cached)) {
        const bytes = fs.readFileSync(cached);
        if (sha256(bytes) === expected)
            return bytes;
    }
    const response = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!response.ok)
        throw new Error(`${url}: HTTP ${response.status}`);
    const finalHost = new URL(response.url || url).hostname;
    if (!ALLOWED_HOSTS.includes(finalHost))
        throw new Error(`${url}: redirected to ${finalHost}, which is not Health Canada's`);
    const bytes = verified(await readCapped(response, url), expected, url);
    fs.mkdirSync(cacheDir, { recursive: true });
    fs.writeFileSync(cached, bytes);
    return bytes;
}
export async function rebuildOpenData(cacheDir, outDir, log = (line) => process.stdout.write(`${line}\n`)) {
    const bundle = await fetchVerified(cacheDir, CNF_2015_SOURCE.bundle.name, CNF_2015_SOURCE.bundle.url, CNF_2015_SOURCE.bundle.sha256);
    const entries = readZipEntries(bundle, CNF_2015_SOURCE.entries.map((e) => e.name));
    const win1252 = new TextDecoder('windows-1252');
    const files2015 = Object.fromEntries(CNF_2015_SOURCE.entries.map((e) => [
        e.name, win1252.decode(verified(entries.get(e.name), e.sha256, `${CNF_2015_SOURCE.bundle.name}/${e.name}`)),
    ]));
    if (CNF_2015_FILES.some((f) => !(f in files2015)))
        throw new Error('the 2015 source list is missing a file the reader needs');
    const utf8 = new TextDecoder('utf-8');
    const files2026 = {};
    for (const f of CNF_2026_SOURCE.files)
        files2026[f.name] = utf8.decode(await fetchVerified(cacheDir, f.name, f.url, f.sha256));
    if (CNF_2026_FILES.some((f) => !(f in files2026)))
        throw new Error('the 2026 source list is missing a file the reader needs');
    const before = readCnf2015(files2015);
    const after = readCnf2026(files2026);
    const files = buildOpenDataFiles(before, after, diffEditions(before, after));
    const dataDir = path.join(outDir, 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    for (const f of files) {
        fs.writeFileSync(path.join(dataDir, f.name), f.text);
        log(`data/${f.name}: ${(Buffer.byteLength(f.text) / 1e6).toFixed(2)} MB`);
    }
    fs.writeFileSync(path.join(outDir, 'DATA_DICTIONARY.md'), dataDictionaryMarkdown(files));
    log('DATA_DICTIONARY.md');
}
