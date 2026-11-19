// Generated from NutraPlanner's TypeScript source csvText.ts (types removed, comments kept).
/**
 * CSV text in and out for the Canadian Nutrient File's own files. Pure: no file system, so the same code runs in the
 * app and in the public open-data repository.
 */
/** RFC 4180: quoted fields, doubled quotes, commas and newlines inside quotes. Returns the header and the rows. */
export function parseCsv(text) {
    const body = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    const out = [];
    let row = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < body.length; i++) {
        const ch = body[i];
        if (quoted) {
            if (ch === '"') {
                if (body[i + 1] === '"') {
                    field += '"';
                    i++;
                }
                else
                    quoted = false;
            }
            else
                field += ch;
            continue;
        }
        if (ch === '"')
            quoted = true;
        else if (ch === ',') {
            row.push(field);
            field = '';
        }
        else if (ch === '\n' || ch === '\r') {
            if (ch === '\r' && body[i + 1] === '\n')
                i++;
            row.push(field);
            field = '';
            if (row.length > 1 || row[0] !== '')
                out.push(row);
            row = [];
        }
        else
            field += ch;
    }
    if (field !== '' || row.length > 0) {
        row.push(field);
        out.push(row);
    }
    const [header, ...rows] = out;
    return { header: header.map((h) => h.trim()), rows };
}
/**
 * Rows as records. Health Canada's 2015 files carry trailing empty columns on some rows (an Excel export), so extra
 * EMPTY fields are tolerated; a missing field, or an extra field with content, is an error.
 */
export function csvRecords(text, file) {
    const { header, rows } = parseCsv(text);
    return rows.map((cells, i) => {
        const extra = cells.slice(header.length);
        if (cells.length < header.length || extra.some((c) => c.trim() !== '')) {
            throw new Error(`${file} row ${i + 2}: ${cells.length} fields, header has ${header.length}`);
        }
        return Object.fromEntries(header.map((h, j) => [h, cells[j]]));
    });
}
const DECIMAL = /^-?\d+(\.\d+)?$/;
const INTEGER = /^-?\d+$/;
/** A CSV decimal as canonical SQL numeric text ("9.544150000" → "9.54415", "0.0000" → "0"); '' → null. */
export function decimal(value, where) {
    const v = value.trim();
    if (v === '')
        return null;
    if (!DECIMAL.test(v))
        throw new Error(`${where}: not a decimal: ${JSON.stringify(value)}`);
    let [whole, frac = ''] = v.split('.');
    frac = frac.replace(/0+$/, '');
    const neg = whole.startsWith('-');
    whole = whole.replace(/^-/, '').replace(/^0+(?=\d)/, '');
    const out = frac ? `${whole}.${frac}` : whole;
    return out === '0' ? '0' : (neg ? '-' : '') + out;
}
/** A CSV integer; '' → null. */
export function integer(value, where) {
    const v = value.trim();
    if (v === '')
        return null;
    if (!INTEGER.test(v))
        throw new Error(`${where}: not an integer: ${JSON.stringify(value)}`);
    return Number(v);
}
/** Like {@link integer}, for a field that must be present. */
export function requiredInteger(value, where) {
    const n = integer(value, where);
    if (n === null)
        throw new Error(`${where}: empty`);
    return n;
}
const BYTE_ORDER_MARK = '﻿';
function csvField(cell) {
    if (cell === null || cell === undefined)
        return '';
    const s = String(cell);
    return /[",\r\n]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
}
/**
 * A CSV file as Health Canada ships CNF 2026: UTF-8 with a byte-order mark (Excel then reads the French accents
 * correctly), LF line ends, a header row, and quotes only where a field needs them.
 */
export function formatCsv(header, rows) {
    const lines = [header.map(csvField).join(',')];
    for (const row of rows) {
        if (row.length !== header.length)
            throw new Error(`CSV row has ${row.length} fields, header has ${header.length}`);
        lines.push(row.map(csvField).join(','));
    }
    return `${BYTE_ORDER_MARK}${lines.join('\n')}\n`;
}
