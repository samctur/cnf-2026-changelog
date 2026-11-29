// Generated from NutraPlanner's TypeScript source openData/files.ts (types removed, comments kept).
import { sameAtPublishedPrecision } from '../changelog/diff.js';
import { formatCsv } from '../csvText.js';
import { OGL_CANADA } from '../editions.js';
import { describeSkippedRow } from '../healthCanadaFiles.js';
/**
 * The attribution on every row of a comparison file, short: Health Canada's data under OGL–Canada 2.0 (with the link
 * the licence asks for), and the comparison NutraPlanner added to it (change classifications, statuses, counts and
 * differences) under CC BY 4.0, whose full statement and link are in the README and LICENSE.
 */
export const COMPARISON_ATTRIBUTION_CELL = `Health Canada, Canadian Nutrient File 2015 and 2026 (${OGL_CANADA.name.en} 2.0, ${OGL_CANADA.url.en}). Comparison by NutraPlanner (CC BY 4.0); not endorsed by Health Canada.`;
/** The tidy CNF 2026 tables hold Health Canada's data and nothing of NutraPlanner's, so only Health Canada's licence applies. */
export const CNF_2026_ATTRIBUTION_CELL = `Health Canada, Canadian Nutrient File 2026 (${OGL_CANADA.name.en} 2.0, ${OGL_CANADA.url.en}). Re-shaped by NutraPlanner, no values changed; not endorsed by Health Canada.`;
export const VALUE_CHANGES_FILE = 'cnf-2015-2026-value-changes.csv';
const ATTRIBUTION_COLUMN = (cell) => ({ name: 'attribution', description: `Source and licence, on every row: "${cell}"` });
function file(spec, rows) {
    return { ...spec, text: formatCsv(spec.columns.map((c) => c.name), rows) };
}
function groupNameEn(data, code) {
    return code === null ? null : (data.groups.get(code)?.nameEn ?? null);
}
// ── Changelog and crosswalks (on the site and in the repository) ──────────────────────────────────────────────────
const NAME_CHANGE_DOC = '"none", "minor" (only letter case, punctuation or spacing differ) or "wording".';
function changelogFile(before, after, diff) {
    const nameDetail = (f) => `English name: ${f.nameChangeEn}; French name: ${f.nameChangeFr}`;
    const rows = [];
    for (const f of diff.foods) {
        const b = f.before;
        const a = f.after;
        const names = [b?.nameEn, a?.nameEn, b?.nameFr, a?.nameFr];
        if (f.status === 'added')
            rows.push(['food_added', f.code, null, ...names, `CNF 2026 food group: ${groupNameEn(after, a.groupCode) ?? ''}`]);
        if (f.status === 'withdrawn')
            rows.push(['food_withdrawn', f.code, null, ...names, `CNF 2015 food group: ${groupNameEn(before, b.groupCode) ?? ''}`]);
        if (f.status === 'code_reused')
            rows.push(['food_code_reused', f.code, null, ...names, 'CNF 2026 gives this code to a different food: the 2015 food is withdrawn and the 2026 food is new']);
        if (f.status === 'renamed')
            rows.push(['food_renamed', f.code, null, ...names, nameDetail(f)]);
    }
    for (const n of diff.nutrients) {
        const b = n.before;
        const a = n.after;
        const names = [b?.nameEn, a?.nameEn, b?.nameFr, a?.nameFr];
        if (n.status === 'added')
            rows.push(['nutrient_added', null, n.code, ...names, `Unit ${a.unit}; CNF 2026 foods with a value: ${n.foodsAfter}`]);
        if (n.status === 'dropped')
            rows.push(['nutrient_dropped', null, n.code, ...names, `Unit ${b.unit}; CNF 2015 foods with a value: ${n.foodsBefore}`]);
    }
    return file({
        name: 'cnf-2015-2026-changelog.csv',
        title: 'Changelog',
        description: 'One row per change between CNF 2015 and CNF 2026: each food added, withdrawn, renamed or whose code now names a different food, and each nutrient added or dropped.',
        onSite: true,
        columns: [
            { name: 'change', description: 'food_added, food_withdrawn, food_code_reused, food_renamed, nutrient_added or nutrient_dropped.' },
            { name: 'food_code', description: 'CNF food code (2015 FoodCode = 2026 Food_Code); empty for a nutrient change.' },
            { name: 'nutrient_code', description: 'CNF nutrient code (2015 NutrientCode = 2026 Nutrient_Code); empty for a food change.' },
            { name: 'name_en_2015', description: 'English description (food) or name (nutrient) in CNF 2015.' },
            { name: 'name_en_2026', description: 'English description or name in CNF 2026.' },
            { name: 'name_fr_2015', description: 'French description or name in CNF 2015.' },
            { name: 'name_fr_2026', description: 'French description or name in CNF 2026.' },
            { name: 'detail', description: 'What changed, in words: the food group, the kind of rename, or the nutrient\'s unit and coverage.' },
            ATTRIBUTION_COLUMN(COMPARISON_ATTRIBUTION_CELL),
        ],
    }, rows.map((r) => [...r, COMPARISON_ATTRIBUTION_CELL]));
}
function foodCrosswalkFile(before, after, diff) {
    const nameChange = (f, c) => (f.status === 'renamed' || f.status === 'unchanged' ? c : null);
    return file({
        name: 'cnf-2015-2026-food-crosswalk.csv',
        title: 'Food crosswalk',
        description: 'Every food code in either edition, with its status, its 2015 FoodID, both editions\' names and food groups, and how many of its values changed.',
        onSite: true,
        columns: [
            { name: 'food_code', description: 'CNF food code. CNF 2026 numbers foods by the 2015 FoodCode, NOT the 2015 FoodID.' },
            { name: 'status', description: 'unchanged, renamed, withdrawn (not in CNF 2026), added (new in CNF 2026) or code_reused (CNF 2026 gives the code to a different food).' },
            { name: 'food_id_2015', description: 'The CNF 2015 FoodID. Differs from food_code for 1,112 foods: join 2015 data on this, 2026 data on food_code.' },
            { name: 'name_en_2015', description: 'English description in CNF 2015.' },
            { name: 'name_fr_2015', description: 'French description in CNF 2015.' },
            { name: 'name_en_2026', description: 'English description in CNF 2026.' },
            { name: 'name_fr_2026', description: 'French description in CNF 2026.' },
            { name: 'name_change_en', description: `For a food in both editions: ${NAME_CHANGE_DOC}` },
            { name: 'name_change_fr', description: `For a food in both editions: ${NAME_CHANGE_DOC}` },
            { name: 'food_group_2015', description: 'Health Canada\'s CNF food group in 2015 (English).' },
            { name: 'food_group_2026', description: 'Health Canada\'s CNF food group in 2026 (English).' },
            { name: 'usda_ndb_code_2026', description: 'The USDA NDB code CNF 2026 records for the food, when it has one.' },
            { name: 'nutrient_values_2015', description: 'Nutrient values the food has in CNF 2015.' },
            { name: 'nutrient_values_2026', description: 'Nutrient values the food has in CNF 2026.' },
            { name: 'values_compared', description: 'Values of nutrients both editions publish, present in both (same food only).' },
            { name: 'values_revised', description: 'Of those, values that differ at the precision CNF 2015 published.' },
            ATTRIBUTION_COLUMN(COMPARISON_ATTRIBUTION_CELL),
        ],
    }, diff.foods.map((f) => [
        f.code, f.status, f.before?.foodId2015 ?? null,
        f.before?.nameEn, f.before?.nameFr, f.after?.nameEn, f.after?.nameFr,
        nameChange(f, f.nameChangeEn), nameChange(f, f.nameChangeFr),
        f.before ? groupNameEn(before, f.before.groupCode) : null,
        f.after ? groupNameEn(after, f.after.groupCode) : null,
        f.after?.usdaNdbCode ?? null,
        f.before ? f.valuesBefore : null, f.after ? f.valuesAfter : null,
        f.status === 'renamed' || f.status === 'unchanged' ? f.valuesCompared : null,
        f.status === 'renamed' || f.status === 'unchanged' ? f.valuesRevised : null,
        COMPARISON_ATTRIBUTION_CELL,
    ]));
}
function nutrientCrosswalkFile(diff) {
    const stats = new Map(diff.nutrientStats.map((s) => [s.nutrientCode, s]));
    const row = (n) => {
        const s = stats.get(n.code);
        return [
            n.code, n.status, n.before?.nutrientId2015 ?? null,
            n.before?.symbol, n.after?.symbol, n.before?.nameEn, n.after?.nameEn, n.before?.nameFr, n.after?.nameFr,
            n.before?.unit, n.after?.unit, n.before?.decimals, n.after?.decimals,
            n.before ? n.foodsBefore : null, n.after ? n.foodsAfter : null,
            s?.compared ?? null, s?.revised ?? null, s?.revisedMaterially ?? null,
            s?.fromZero ?? null, s?.toZero ?? null, s?.revisedOnRewordedFoods ?? null,
            COMPARISON_ATTRIBUTION_CELL,
        ];
    };
    return file({
        name: 'cnf-2015-2026-nutrient-crosswalk.csv',
        title: 'Nutrient crosswalk',
        description: 'Every nutrient code in either edition: status, 2015 NutrientID, names, units, published decimals, coverage, and how many values were revised.',
        onSite: true,
        columns: [
            { name: 'nutrient_code', description: 'CNF nutrient code. CNF 2026 numbers nutrients by the 2015 NutrientCode, NOT the 2015 NutrientID.' },
            { name: 'status', description: 'in_both, added (new in CNF 2026) or dropped (not in CNF 2026).' },
            { name: 'nutrient_id_2015', description: 'The CNF 2015 NutrientID. Differs from nutrient_code for 51 nutrients (2015 id 862 is choline, code 421).' },
            { name: 'symbol_2015', description: 'Nutrient symbol in CNF 2015.' },
            { name: 'symbol_2026', description: 'Nutrient symbol in CNF 2026, as published (some fatty-acid symbols appear reformatted, e.g. 4:00 for 4:0).' },
            { name: 'name_en_2015', description: 'English name in CNF 2015.' },
            { name: 'name_en_2026', description: 'English name in CNF 2026.' },
            { name: 'name_fr_2015', description: 'French name in CNF 2015.' },
            { name: 'name_fr_2026', description: 'French name in CNF 2026.' },
            { name: 'unit_2015', description: 'Unit in CNF 2015 (g, mg, µg, IU, kcal, kJ, NE), per 100 g of food.' },
            { name: 'unit_2026', description: 'Unit in CNF 2026, same spelling.' },
            { name: 'decimals_2015', description: 'Decimal places CNF 2015 publishes the nutrient to.' },
            { name: 'decimals_2026', description: 'Decimal places CNF 2026 publishes the nutrient to.' },
            { name: 'foods_2015', description: 'Foods with a value for the nutrient in CNF 2015.' },
            { name: 'foods_2026', description: 'Foods with a value for the nutrient in CNF 2026.' },
            { name: 'values_compared', description: 'Foods in both editions with a value in both.' },
            { name: 'values_revised', description: 'Of those, values that differ at the precision CNF 2015 published.' },
            { name: 'values_revised_over_10pct', description: 'Of those, revisions of more than 10% of a non-zero 2015 value that are also more than one unit of its last published decimal and do not go to zero.' },
            { name: 'values_revised_from_zero', description: 'Of the revisions, those from a 2015 value of 0 (no percentage; never counted as over 10%).' },
            { name: 'values_revised_to_zero', description: 'Of the revisions, those to a 2026 value of 0 (never counted as over 10%).' },
            { name: 'values_revised_on_reworded_foods', description: 'Of the revisions, those on foods whose English name changed in wording; some of those renames re-specify the food, so the two values may not describe the same food.' },
            ATTRIBUTION_COLUMN(COMPARISON_ATTRIBUTION_CELL),
        ],
    }, diff.nutrients.map(row));
}
function valueChangesFile(before, after, diff) {
    const sorted = [...diff.values].sort((a, b) => a.foodCode - b.foodCode || a.nutrientCode - b.nutrientCode);
    return file({
        name: VALUE_CHANGES_FILE,
        title: 'Value changes',
        description: 'Every nutrient value that changed for a food in both editions: revised, newly published, or no longer published. Values are per 100 g, as Health Canada published them.',
        onSite: true,
        columns: [
            { name: 'food_code', description: 'CNF food code.' },
            { name: 'food_name_en_2026', description: 'English description in CNF 2026.' },
            { name: 'food_name_en_2015', description: 'English description in CNF 2015.' },
            { name: 'food_name_change_en', description: `How the English name changed: ${NAME_CHANGE_DOC} A "wording" change may re-specify the food (a home recipe that became a frozen entrée), so check both names before reading a revision as new data for the same food.` },
            { name: 'nutrient_code', description: 'CNF nutrient code.' },
            { name: 'nutrient_name_en', description: 'English nutrient name in CNF 2026.' },
            { name: 'unit', description: 'Unit per 100 g of food.' },
            { name: 'change', description: 'revised (both editions publish a value and they differ at the precision CNF 2015 published), new_value (CNF 2026 publishes a value CNF 2015 did not) or no_longer_published (CNF 2015 published a value CNF 2026 does not).' },
            { name: 'value_2015', description: 'CNF 2015 value per 100 g, as published.' },
            { name: 'value_2026', description: 'CNF 2026 value per 100 g, as published (trailing zeros removed).' },
            { name: 'difference', description: 'value_2026 − value_2015, exact (revised only). It carries the published digits; Health Canada notes that the number of decimal places does not reflect the accuracy of the data.' },
            { name: 'relative_difference_pct', description: 'difference ÷ value_2015 × 100, exact, rounded half up (away from zero) to one decimal; 0.0 when it rounds to zero, never -0.0 (revised, with a non-zero 2015 value, only).' },
            { name: 'over_10pct', description: 'yes when the revision is more than 10% of a non-zero 2015 value, more than one unit of its last published decimal, and not to zero; no otherwise (revised only).' },
            ATTRIBUTION_COLUMN(COMPARISON_ATTRIBUTION_CELL),
        ],
    }, sorted.map((v) => {
        const n = after.nutrients.get(v.nutrientCode) ?? before.nutrients.get(v.nutrientCode);
        return [
            v.foodCode, after.foods.get(v.foodCode).nameEn, before.foods.get(v.foodCode).nameEn, v.foodNameChangeEn,
            v.nutrientCode, n.nameEn, n.unit, v.kind, v.before, v.after, v.difference, v.relativePct,
            v.kind === 'revised' ? (v.material ? 'yes' : 'no') : null, COMPARISON_ATTRIBUTION_CELL,
        ];
    }));
}
// ── Tidy CNF 2026 tables (the repository only) ────────────────────────────────────────────────────────────────────
function foodsFile(after) {
    const foods = [...after.foods.values()].sort((a, b) => a.code - b.code);
    return file({
        name: 'cnf2026-foods.csv',
        title: 'CNF 2026 foods',
        description: 'Every CNF 2026 food, bilingual, with Health Canada\'s food group, alternate descriptions, USDA NDB code and comments joined in.',
        onSite: false,
        columns: [
            { name: 'food_code', description: 'CNF 2026 Food_Code.' },
            { name: 'name_en', description: 'Food_Description_EN.' },
            { name: 'name_fr', description: 'Food_Description_FR.' },
            { name: 'alternate_names_en', description: 'Alternate_Description_EN: other names and brand examples Health Canada lists.' },
            { name: 'alternate_names_fr', description: 'Alternate_Description_FR.' },
            { name: 'food_group_code', description: 'CNF_Food_Group_Code.' },
            { name: 'food_group_en', description: 'The food group\'s English name.' },
            { name: 'food_group_fr', description: 'The food group\'s French name.' },
            { name: 'usda_ndb_code', description: 'USDA_NDB_Code.' },
            { name: 'comment_en', description: 'Comment_EN.' },
            { name: 'comment_fr', description: 'Comment_FR.' },
            { name: 'scientific_name', description: 'ScientificName.' },
            { name: 'last_updated', description: 'Food_Last_Updated_Date.' },
            ATTRIBUTION_COLUMN(CNF_2026_ATTRIBUTION_CELL),
        ],
    }, foods.map((f) => {
        const g = f.groupCode === null ? undefined : after.groups.get(f.groupCode);
        return [
            f.code, f.nameEn, f.nameFr, f.alternateEn, f.alternateFr, f.groupCode, g?.nameEn, g?.nameFr, f.usdaNdbCode,
            f.commentEn, f.commentFr, f.scientificName, f.lastUpdated, CNF_2026_ATTRIBUTION_CELL,
        ];
    }));
}
function nutrientsFile(after) {
    const nutrients = [...after.nutrients.values()].sort((a, b) => a.code - b.code);
    return file({
        name: 'cnf2026-nutrients.csv',
        title: 'CNF 2026 nutrients',
        description: 'Every CNF 2026 nutrient, bilingual, with its unit and published decimals.',
        onSite: false,
        columns: [
            { name: 'nutrient_code', description: 'CNF 2026 Nutrient_Code.' },
            { name: 'symbol', description: 'Nutrient_Symbol, as published.' },
            { name: 'name_en', description: 'Nutrient_Name_EN.' },
            { name: 'name_fr', description: 'Nutrient_Name_FR.' },
            { name: 'unit', description: 'Unit per 100 g of food: g, mg, µg, IU, kcal, kJ or NE.' },
            { name: 'decimals', description: 'Nutrient_Decimals.' },
            { name: 'tagname', description: 'Tagname (INFOODS tag).' },
            ATTRIBUTION_COLUMN(CNF_2026_ATTRIBUTION_CELL),
        ],
    }, nutrients.map((n) => [n.code, n.symbol, n.nameEn, n.nameFr, n.unit, n.decimals, n.tagname, CNF_2026_ATTRIBUTION_CELL]));
}
function wideFile(after) {
    const nutrients = [...after.nutrients.values()].sort((a, b) => a.code - b.code);
    const foods = [...after.foods.values()].sort((a, b) => a.code - b.code);
    const column = (n) => `n${n.code}_${n.unit.replace('µ', 'u')}`;
    return file({
        name: 'cnf2026-nutrients-per-100g-wide.csv',
        title: 'CNF 2026 nutrient matrix',
        description: 'One row per CNF 2026 food and one column per nutrient: the value per 100 g, empty where Health Canada publishes none.',
        onSite: false,
        columns: [
            { name: 'food_code', description: 'CNF 2026 Food_Code.' },
            { name: 'name_en', description: 'Food_Description_EN.' },
            { name: 'name_fr', description: 'Food_Description_FR.' },
            ...nutrients.map((n) => ({ name: column(n), description: `${n.nameEn} (${n.unit} per 100 g), nutrient code ${n.code}.` })),
            ATTRIBUTION_COLUMN(CNF_2026_ATTRIBUTION_CELL),
        ],
    }, foods.map((f) => {
        const values = after.values.get(f.code);
        return [f.code, f.nameEn, f.nameFr, ...nutrients.map((n) => values?.get(n.code) ?? null), CNF_2026_ATTRIBUTION_CELL];
    }));
}
function measuresFile(after) {
    return file({
        name: 'cnf2026-household-measures.csv',
        title: 'CNF 2026 household measures',
        description: 'Health Canada\'s household measures for each CNF 2026 food (measure type 6), bilingual, with the grams one measure weighs.',
        onSite: false,
        columns: [
            { name: 'food_code', description: 'CNF 2026 Food_Code.' },
            { name: 'measure_code', description: 'Measure_Code.' },
            { name: 'measure_en', description: 'Measure_Description_and_Unit_EN, as published.' },
            { name: 'measure_fr', description: 'Measure_Description_and_Unit_FR, as published.' },
            { name: 'grams', description: 'Measure_Weight_Conversion: grams for ONE measure.' },
            ATTRIBUTION_COLUMN(CNF_2026_ATTRIBUTION_CELL),
        ],
    }, after.measures.map((m) => [m.foodCode, m.measureCode, m.nameEn, m.nameFr, m.grams, CNF_2026_ATTRIBUTION_CELL]));
}
/** Every open-data file, in the order the data dictionary lists them. */
export function buildOpenDataFiles(before, after, diff) {
    return [
        changelogFile(before, after, diff),
        foodCrosswalkFile(before, after, diff),
        nutrientCrosswalkFile(diff),
        valueChangesFile(before, after, diff),
        foodsFile(after),
        nutrientsFile(after),
        wideFile(after),
        measuresFile(after),
    ];
}
// ── Data notes ────────────────────────────────────────────────────────────────────────────────────────────────────
/**
 * What a CNF 2015 value row whose NutrientID is undefined would say if the id were read as a NutrientCode instead.
 * The comparison never reinterprets Health Canada's data: the row stays left out, and this only tells a reader what
 * the other reading would change (CNF 2015 row 25,585 gives NutrientID 328, which is vitamin D's NutrientCode).
 */
function readAsNutrientCode(before, after, diff, s) {
    if (s.kind !== 'unknown_reference' || s.field !== 'NutrientID' || s.foodCode === undefined || s.amount === undefined)
        return null;
    const nutrient = before.nutrients.get(Number(s.value));
    const food = before.foods.get(s.foodCode);
    if (!nutrient || !food)
        return null;
    const name = (after.nutrients.get(nutrient.code) ?? nutrient).nameEn;
    const foodId = food.foodId2015 !== null && food.foodId2015 !== food.code ? `FoodID ${food.foodId2015}, ` : '';
    const lines = [
        `The row gives food ${food.code} (${foodId}${food.nameEn}) the value ${s.amount}.`,
        `${s.value} is the NutrientCode, not the NutrientID, of ${name} (NutrientID ${nutrient.nutrientId2015}), and Health Canada's data is not reinterpreted here.`,
    ];
    const listed = diff.values.find((v) => v.foodCode === food.code && v.nutrientCode === nutrient.code);
    if (listed?.kind === 'new_value' && listed.after !== null) {
        const unit = nutrient.unit;
        const reading = s.amount === listed.after
            ? `${s.amount} ${unit} in both editions, unchanged`
            : `${s.amount} ${unit} in CNF 2015 and ${listed.after} ${unit} in CNF 2026, ${sameAtPublishedPrecision(s.amount, listed.after, nutrient.decimals) ? 'unchanged at the precision 2015 published' : 'a revision'}`;
        lines.push(`So ${VALUE_CHANGES_FILE} lists the food's ${name} as new_value (${listed.after} ${unit} in CNF 2026); read as nutrient code ${nutrient.code}, it would be ${reading}.`);
    }
    return lines.join(' ');
}
/**
 * One line per Health Canada row the comparison leaves out, with the reason (the README and the data dictionary carry
 * them; the rebuild writes the same lines).
 */
export function dataNotes(before, after, diff) {
    const note = (data, s) => {
        const reading = data === before ? readAsNutrientCode(before, after, diff, s) : null;
        return `${s.file} (${data.edition}) row ${s.row}: ${describeSkippedRow(s)}, left out.${reading ? ` ${reading}` : ''}`;
    };
    return [...before.skipped.map((s) => note(before, s)), ...after.skipped.map((s) => note(after, s))];
}
/**
 * The data dictionary: one section per file, one row per column (the wide matrix's nutrient columns are summarised),
 * then the data notes.
 */
export function dataDictionaryMarkdown(files, notes) {
    const lines = ['# Data dictionary', '', 'All files are UTF-8 with a byte-order mark, comma-separated, one header row. Values are per 100 g of edible portion unless a column says otherwise.', ''];
    const cell = (s) => s.replace(/\|/g, '\\|');
    for (const f of files) {
        lines.push(`## \`${f.name}\``, '', `${f.title}. ${f.description}`, '', '| Column | Description |', '|---|---|');
        const nutrientColumns = f.columns.filter((c) => /^n\d+_/.test(c.name));
        for (const c of f.columns) {
            if (/^n\d+_/.test(c.name) && c !== nutrientColumns[0])
                continue;
            if (c === nutrientColumns[0]) {
                lines.push(`| \`n<code>_<unit>\` (${nutrientColumns.length} columns) | One per nutrient: the value per 100 g for nutrient <code>, in <unit> (\`ug\` = µg). Names are in \`cnf2026-nutrients.csv\`. |`);
                continue;
            }
            lines.push(`| \`${c.name}\` | ${cell(c.description)} |`);
        }
        lines.push('');
    }
    if (notes.length > 0) {
        lines.push('## Data notes', '', 'Rows of Health Canada\'s files that no file above includes, and why:', '', ...notes.map((n) => `- ${n}`), '');
    }
    return `${lines.join('\n').trimEnd()}\n`;
}
