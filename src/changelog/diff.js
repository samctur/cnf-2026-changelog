// Generated from NutraPlanner's TypeScript source changelog/diff.ts (types removed, comments kept).
/**
 * Codes CNF 2026 gives to a different food than CNF 2015 did, found by reading every renamed food whose name or
 * nutrient profile moved: a wording edit, a re-specification of the same food or new analytical data is not a reuse.
 */
export const CNF_2015_2026_REUSED_CODES = [
    { code: 3830, was: 'Cookie, molasses', now: 'Cookie, animal shaped, soft, all flavours, commercial' },
];
/** "Revised by more than 10%": a relative change larger than this (exactly 1/10), on a non-zero old value. */
export const MATERIAL_RELATIVE_CHANGE = 0.1;
const MATERIAL_DENOMINATOR = 10n;
// ── Names ─────────────────────────────────────────────────────────────────────────────────────────────────────────
/** Letters and digits only, lower case, accents kept: what is left when case, punctuation and spacing are ignored. */
const skeleton = (s) => s.toLocaleLowerCase('en-CA').replace(/[^\p{L}\p{N}]+/gu, '');
/** none: identical text; minor: only case, punctuation or spacing differ; wording: the words differ. */
export function classifyNameChange(before, after) {
    if (before === after)
        return 'none';
    return skeleton(before) === skeleton(after) ? 'minor' : 'wording';
}
// ── Exact decimal arithmetic ──────────────────────────────────────────────────────────────────────────────────────
const fractionDigits = (v) => (v.split('.')[1] ?? '').length;
function scaled(v, scale) {
    const neg = v.startsWith('-');
    const [w, f = ''] = v.replace(/^-/, '').split('.');
    const n = BigInt(w + f.padEnd(scale, '0'));
    return neg ? -n : n;
}
function unscaled(n, scale) {
    const neg = n < 0n;
    const digits = (neg ? -n : n).toString().padStart(scale + 1, '0');
    let out = scale === 0 ? digits : `${digits.slice(0, -scale)}.${digits.slice(-scale)}`;
    if (out.includes('.'))
        out = out.replace(/0+$/, '').replace(/\.$/, '');
    return out === '0' ? '0' : (neg ? '-' : '') + out;
}
/**
 * Material: both values non-zero, |after − before| more than MATERIAL_RELATIVE_CHANGE of |before|, and more than one
 * unit in the last decimal place `before` was published to. Exact (scaled integers), so a change of exactly 10% is
 * never counted by a floating-point accident.
 */
export function isMaterialRevision(before, after, decimals) {
    const precision = Math.max(decimals, fractionDigits(before));
    const scale = Math.max(precision, fractionDigits(after), fractionDigits(before));
    const b = scaled(before, scale);
    const a = scaled(after, scale);
    if (b === 0n || a === 0n)
        return false;
    const delta = a > b ? a - b : b - a;
    const magnitude = b < 0n ? -b : b;
    return MATERIAL_DENOMINATOR * delta > magnitude && delta > 10n ** BigInt(scale - precision);
}
/** after − before, exact. */
export function decimalDifference(before, after) {
    const scale = Math.max(fractionDigits(before), fractionDigits(after));
    return unscaled(scaled(after, scale) - scaled(before, scale), scale);
}
/** Decimal places the relative difference is published to. */
export const RELATIVE_PCT_DECIMALS = 1;
/**
 * (after − before) ÷ before × 100 as text with {@link RELATIVE_PCT_DECIMALS} decimals, rounded half up (a tie goes away
 * from zero: 6.75 → 6.8, −6.75 → −6.8); null when `before` is zero. Exact (scaled integers): floating point would
 * round some exact ties down. A change that rounds to zero is "0.0", never "-0.0".
 */
export function relativeDifferencePct(before, after) {
    const scale = Math.max(fractionDigits(before), fractionDigits(after));
    const b = scaled(before, scale);
    if (b === 0n)
        return null;
    const delta = scaled(after, scale) - b;
    const unit = 10n ** BigInt(RELATIVE_PCT_DECIMALS);
    const numerator = delta * 100n * unit;
    const negative = (numerator < 0n) !== (b < 0n);
    const n = numerator < 0n ? -numerator : numerator;
    const d = b < 0n ? -b : b;
    // Units of 10^-RELATIVE_PCT_DECIMALS percent, rounded half up on the magnitude: floor(n/d + 1/2).
    const rounded = (2n * n + d) / (2n * d);
    const text = `${rounded / unit}.${(rounded % unit).toString().padStart(RELATIVE_PCT_DECIMALS, '0')}`;
    return negative && rounded !== 0n ? `-${text}` : text;
}
/**
 * True when `after` rounds to `before` at the precision `before` was published to: at least `decimals` places (the
 * old edition's published decimals for the nutrient), or more if the old figure itself carries more. Inclusive at
 * exactly half a unit, so either rounding convention (half-up or half-even) reads as unchanged.
 */
export function sameAtPublishedPrecision(before, after, decimals) {
    const precision = Math.max(decimals, fractionDigits(before));
    const scale = Math.max(precision + 1, fractionDigits(after), fractionDigits(before));
    let delta = scaled(after, scale) - scaled(before, scale);
    if (delta < 0n)
        delta = -delta;
    // |delta| ≤ ½ · 10^-precision  ⇔  2·|delta| ≤ 10^(scale − precision) at this scale.
    return 2n * delta <= 10n ** BigInt(scale - precision);
}
// ── Diff ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const valueCount = (data, code) => data.values.get(code)?.size ?? 0;
function emptyStats(nutrientCode) {
    return { nutrientCode, compared: 0, revised: 0, up: 0, down: 0, revisedMaterially: 0, fromZero: 0, toZero: 0, revisedOnRewordedFoods: 0, newValues: 0, noLongerPublished: 0 };
}
/**
 * Compare two editions. `reusedCodes` are codes the new edition gives to a different food (defaults to the CNF
 * 2015 → 2026 list). Output is sorted by code so the files built from it are byte-stable.
 */
export function diffEditions(before, after, reusedCodes = CNF_2015_2026_REUSED_CODES.map((r) => r.code)) {
    const reused = new Set(reusedCodes);
    for (const code of reused) {
        if (!before.foods.has(code) || !after.foods.has(code))
            throw new Error(`reused code ${code} is not in both editions`);
    }
    // Nutrients first: values are only compared for nutrients both editions publish in the same unit.
    const nutrientCodes = [...new Set([...before.nutrients.keys(), ...after.nutrients.keys()])].sort((a, b) => a - b);
    const foodsWithNutrient = (data) => {
        const counts = new Map();
        for (const forFood of data.values.values())
            for (const n of forFood.keys())
                counts.set(n, (counts.get(n) ?? 0) + 1);
        return counts;
    };
    const countBefore = foodsWithNutrient(before);
    const countAfter = foodsWithNutrient(after);
    const nutrients = nutrientCodes.map((code) => {
        const b = before.nutrients.get(code) ?? null;
        const a = after.nutrients.get(code) ?? null;
        return {
            code,
            status: b && a ? 'in_both' : a ? 'added' : 'dropped',
            before: b,
            after: a,
            unitChanged: !!(b && a && b.unit !== a.unit),
            foodsBefore: countBefore.get(code) ?? 0,
            foodsAfter: countAfter.get(code) ?? 0,
        };
    });
    const comparable = new Map(nutrients.filter((n) => n.status === 'in_both' && !n.unitChanged).map((n) => [n.code, n.before]));
    const stats = new Map([...comparable.keys()].map((code) => [code, emptyStats(code)]));
    const foodCodes = [...new Set([...before.foods.keys(), ...after.foods.keys()])].sort((a, b) => a - b);
    const foods = [];
    const values = [];
    for (const code of foodCodes) {
        const b = before.foods.get(code) ?? null;
        const a = after.foods.get(code) ?? null;
        const base = { code, before: b, after: a, valuesBefore: valueCount(before, code), valuesAfter: valueCount(after, code) };
        if (!b || !a || reused.has(code)) {
            const status = !b ? 'added' : !a ? 'withdrawn' : 'code_reused';
            foods.push({ ...base, status, nameChangeEn: 'none', nameChangeFr: 'none', groupChanged: false, valuesCompared: 0, valuesRevised: 0 });
            continue;
        }
        const nameChangeEn = classifyNameChange(b.nameEn, a.nameEn);
        const nameChangeFr = classifyNameChange(b.nameFr, a.nameFr);
        const oldValues = before.values.get(code) ?? new Map();
        const newValues = after.values.get(code) ?? new Map();
        let compared = 0;
        let revised = 0;
        for (const [nutrientCode, nutrient] of comparable) {
            const s = stats.get(nutrientCode);
            const v0 = oldValues.get(nutrientCode) ?? null;
            const v1 = newValues.get(nutrientCode) ?? null;
            if (v0 === null && v1 === null)
                continue;
            if (v0 === null || v1 === null) {
                const kind = v0 === null ? 'new_value' : 'no_longer_published';
                if (kind === 'new_value')
                    s.newValues++;
                else
                    s.noLongerPublished++;
                values.push({ foodCode: code, nutrientCode, kind, before: v0, after: v1, difference: null, relativePct: null, material: false, foodNameChangeEn: nameChangeEn });
                continue;
            }
            compared++;
            s.compared++;
            if (sameAtPublishedPrecision(v0, v1, nutrient.decimals))
                continue;
            revised++;
            s.revised++;
            const n0 = Number(v0);
            const n1 = Number(v1);
            if (n1 > n0)
                s.up++;
            else
                s.down++;
            const material = isMaterialRevision(v0, v1, nutrient.decimals);
            if (material)
                s.revisedMaterially++;
            if (n0 === 0)
                s.fromZero++;
            if (n1 === 0)
                s.toZero++;
            if (nameChangeEn === 'wording')
                s.revisedOnRewordedFoods++;
            values.push({
                foodCode: code, nutrientCode, kind: 'revised', before: v0, after: v1, difference: decimalDifference(v0, v1),
                relativePct: relativeDifferencePct(v0, v1), material,
                foodNameChangeEn: nameChangeEn,
            });
        }
        const renamed = nameChangeEn !== 'none' || nameChangeFr !== 'none';
        foods.push({
            ...base,
            status: renamed ? 'renamed' : 'unchanged',
            nameChangeEn,
            nameChangeFr,
            groupChanged: b.groupCode !== a.groupCode,
            valuesCompared: compared,
            valuesRevised: revised,
        });
    }
    return { foods, nutrients, values, nutrientStats: [...stats.values()] };
}
