// Generated from NutraPlanner's TypeScript source openData/zip.ts (types removed, comments kept).
/**
 * Reads named entries out of a ZIP archive held in memory (Node only: it inflates with zlib). Enough for Health
 * Canada's CNF 2015 bundle, which the open-data rebuild downloads: stored or deflated entries, no encryption, no
 * ZIP64. Anything else is refused by name rather than read wrongly.
 */
import zlib from 'zlib';
const END_OF_CENTRAL_DIRECTORY = 0x06054b50;
const CENTRAL_FILE_HEADER = 0x02014b50;
const LOCAL_FILE_HEADER = 0x04034b50;
const STORED = 0;
const DEFLATED = 8;
/** The end record is 22 bytes plus a comment of up to 65,535. */
const MAX_END_SEARCH = 22 + 0xffff;
/** No entry this reader is used for inflates past ~17 MB; a far larger one is refused rather than inflated. */
const MAX_ENTRY_BYTES = 64 * 1024 * 1024;
function findEndOfCentralDirectory(zip) {
    for (let i = zip.length - 22; i >= Math.max(0, zip.length - MAX_END_SEARCH); i--) {
        if (zip.readUInt32LE(i) === END_OF_CENTRAL_DIRECTORY)
            return i;
    }
    throw new Error('not a ZIP archive (no end-of-central-directory record)');
}
/** The entries named in `names`, as bytes. Throws if one is missing or uses a feature this reader does not support. */
export function readZipEntries(zip, names) {
    const end = findEndOfCentralDirectory(zip);
    const count = zip.readUInt16LE(end + 10);
    let at = zip.readUInt32LE(end + 16);
    const wanted = new Set(names);
    const out = new Map();
    for (let i = 0; i < count; i++) {
        if (zip.readUInt32LE(at) !== CENTRAL_FILE_HEADER)
            throw new Error(`ZIP central directory entry ${i} is malformed`);
        const flags = zip.readUInt16LE(at + 8);
        const method = zip.readUInt16LE(at + 10);
        const compressedSize = zip.readUInt32LE(at + 20);
        const nameLength = zip.readUInt16LE(at + 28);
        const extraLength = zip.readUInt16LE(at + 30);
        const commentLength = zip.readUInt16LE(at + 32);
        const localOffset = zip.readUInt32LE(at + 42);
        const name = zip.toString('latin1', at + 46, at + 46 + nameLength);
        at += 46 + nameLength + extraLength + commentLength;
        if (!wanted.has(name))
            continue;
        if (flags & 0x1)
            throw new Error(`${name}: encrypted ZIP entries are not supported`);
        if (compressedSize === 0xffffffff || localOffset === 0xffffffff)
            throw new Error(`${name}: ZIP64 entries are not supported`);
        if (zip.readUInt32LE(localOffset) !== LOCAL_FILE_HEADER)
            throw new Error(`${name}: local header is malformed`);
        const dataStart = localOffset + 30 + zip.readUInt16LE(localOffset + 26) + zip.readUInt16LE(localOffset + 28);
        const data = zip.subarray(dataStart, dataStart + compressedSize);
        if (method === STORED)
            out.set(name, Buffer.from(data));
        else if (method === DEFLATED)
            out.set(name, zlib.inflateRawSync(data, { maxOutputLength: MAX_ENTRY_BYTES }));
        else
            throw new Error(`${name}: compression method ${method} is not supported`);
    }
    const missing = names.filter((n) => !out.has(n));
    if (missing.length)
        throw new Error(`not in the ZIP archive: ${missing.join(', ')}`);
    return out;
}
