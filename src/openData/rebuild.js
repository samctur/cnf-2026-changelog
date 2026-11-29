// Generated from NutraPlanner's TypeScript source openData/rebuild.ts (types removed, comments kept).
/**
 * The open-data repository's rebuild: download Health Canada's files (or reuse a cached copy; for the 2015 bundle, an
 * archived copy when canada.ca fails), check every sha256, and write the data files and the data dictionary. Node
 * only (file system, fetch, zlib). The repository's `scripts/rebuild.js` calls {@link rebuildOpenData}; the files on
 * nutraplanner.com are built by the same code and must agree byte for byte.
 */
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { diffEditions } from '../changelog/diff.js';
import { CNF_2015_FILES, CNF_2026_FILES, readCnf2015, readCnf2026 } from '../healthCanadaFiles.js';
import { buildOpenDataFiles, dataDictionaryMarkdown, dataNotes } from './files.js';
import { CNF_2015_SOURCE, CNF_2026_SOURCE } from './sources.js';
import { readZipEntries } from './zip.js';
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
/**
 * Health Canada's hosts, and the storage the Open Government Portal serves its downloads from (open.canada.ca
 * redirects each CSV there). A download from them that ends anywhere else, after redirects, is refused before it is read.
 */
const HEALTH_CANADA_HOSTS = ['www.canada.ca', 'open.canada.ca', 'opencanada.blob.core.windows.net'];
/** The Internet Archive, which serves the archived copies sources.ts lists as fallbacks; it may only redirect to itself. */
const ARCHIVE_HOST = 'web.archive.org';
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
/** One download, refused unless it stays on its own hosts, fits the byte cap and has the expected sha256. */
async function download(url, expected) {
    const archived = new URL(url).hostname === ARCHIVE_HOST;
    const response = await fetch(url, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) }).catch((e) => {
        throw new Error(`${url}: ${e instanceof Error ? e.message : String(e)}`);
    });
    if (!response.ok)
        throw new Error(`${url}: HTTP ${response.status}`);
    const finalHost = new URL(response.url || url).hostname;
    if (archived ? finalHost !== ARCHIVE_HOST : !HEALTH_CANADA_HOSTS.includes(finalHost)) {
        throw new Error(`${url}: redirected to ${finalHost}, which is not ${archived ? ARCHIVE_HOST : 'Health Canada\'s'}`);
    }
    return verified(await readCapped(response, url), expected, url);
}
/**
 * The file from the cache folder if it is there and matches, otherwise downloaded into it from the first of `urls`
 * that delivers the expected bytes (Health Canada's URL first, then any archived copy).
 */
async function fetchVerified(cacheDir, name, urls, expected, log) {
    const cached = path.join(cacheDir, name);
    if (fs.existsSync(cached)) {
        const bytes = fs.readFileSync(cached);
        if (sha256(bytes) === expected)
            return bytes;
    }
    const failures = [];
    for (const url of urls) {
        try {
            const bytes = await download(url, expected);
            if (failures.length > 0)
                log(`${name}: ${failures.join('; ')}; used ${url}, which has the same sha256`);
            fs.mkdirSync(cacheDir, { recursive: true });
            fs.writeFileSync(cached, bytes);
            return bytes;
        }
        catch (e) {
            failures.push(e instanceof Error ? e.message : String(e));
        }
    }
    throw new Error(failures.join('; then '));
}
export async function rebuildOpenData(cacheDir, outDir, log = (line) => process.stdout.write(`${line}\n`)) {
    const { bundle: source, bundleFallbackUrls } = CNF_2015_SOURCE;
    const bundle = await fetchVerified(cacheDir, source.name, [source.url, ...bundleFallbackUrls], source.sha256, log);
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
        files2026[f.name] = utf8.decode(await fetchVerified(cacheDir, f.name, [f.url], f.sha256, log));
    if (CNF_2026_FILES.some((f) => !(f in files2026)))
        throw new Error('the 2026 source list is missing a file the reader needs');
    const before = readCnf2015(files2015);
    const after = readCnf2026(files2026);
    const diff = diffEditions(before, after);
    const files = buildOpenDataFiles(before, after, diff);
    const dataDir = path.join(outDir, 'data');
    fs.mkdirSync(dataDir, { recursive: true });
    for (const f of files) {
        fs.writeFileSync(path.join(dataDir, f.name), f.text);
        log(`data/${f.name}: ${(Buffer.byteLength(f.text) / 1e6).toFixed(2)} MB`);
    }
    fs.writeFileSync(path.join(outDir, 'DATA_DICTIONARY.md'), dataDictionaryMarkdown(files, dataNotes(before, after, diff)));
    log('DATA_DICTIONARY.md');
}
