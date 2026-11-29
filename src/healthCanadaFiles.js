// Generated from NutraPlanner's TypeScript source healthCanadaFiles.ts (types removed, comments kept).
/**
 * Health Canada's Canadian Nutrient File, read from its own CSV files into one shape per edition. Pure: the caller
 * decodes the files (2015 is Windows-1252, 2026 is UTF-8 with a byte-order mark) and passes their text by file name.
 *
 * Editions are matched on CODES, never on ids: CNF 2026 numbers foods by the 2015
 * FoodCode (not the 2015 FoodID, which differs for 1,112 foods) and nutrients by the 2015 NutrientCode (not the
 * NutrientID, which differs for 51). Everything here is keyed by code; the 2015 FoodID is kept as a crosswalk column.
 *
 * The input is Health Canada's files and nothing else; the output is Health Canada's data, re-shaped.
 */
import { csvRecords, decimal, integer, requiredInteger } from './csvText.js';
/** The skip in English words (the README and the data dictionary; the page translates `kind`). */
export function describeSkippedRow(s) {
    switch (s.kind) {
        case 'unknown_reference': return `${s.field} ${s.value} is not defined in ${s.reference}`;
        case 'empty_value': return 'the value is empty';
        case 'duplicate_value': return 'a second value for the same food and nutrient';
    }
}
const unknownRef = (file, row, field, value, reference) => ({ file, row, kind: 'unknown_reference', field, value: String(value), reference });
/** The files each edition is read from (Health Canada's own names). */
export const CNF_2015_FILES = ['FOOD NAME.csv', 'FOOD GROUP.csv', 'NUTRIENT NAME.csv', 'NUTRIENT AMOUNT.csv'];
export const CNF_2026_FILES = [
    'food_name.csv', 'cnf_food_group.csv', 'nutrient_name.csv', 'nutrient_amount.csv', 'measure_name.csv', 'measure_weight_conversion.csv',
];
/** Both editions' unit spellings → one. */
const UNITS = {
    g: 'g', Gram: 'g',
    mg: 'mg', Milligram: 'mg',
    'µg': 'µg', Microgram: 'µg',
    IU: 'IU', 'International Unit': 'IU',
    kCal: 'kcal', kilocalorie: 'kcal',
    kJ: 'kJ', kilojoule: 'kJ',
    NE: 'NE', 'Niacin Equivalents': 'NE',
};
/** CNF 2026 measure type of a household measure (3 is refuse, 9 is yield). */
const HOUSEHOLD_MEASURE_TYPE = 6;
const orNull = (value) => {
    const v = (value ?? '').trim();
    return v === '' ? null : v;
};
function unit(value, where) {
    const u = UNITS[value.trim()];
    if (!u)
        throw new Error(`${where}: unknown unit ${JSON.stringify(value)}`);
    return u;
}
function keyedOnce(rows, key, what) {
    const out = new Map();
    for (const row of rows) {
        const k = key(row);
        if (out.has(k))
            throw new Error(`${what}: duplicate code ${k}`);
        out.set(k, row);
    }
    return out;
}
function addValue(values, food, nutrient, value) {
    const forFood = values.get(food) ?? new Map();
    if (forFood.has(nutrient))
        return false;
    forFood.set(nutrient, value);
    values.set(food, forFood);
    return true;
}
/** CNF 2015, from its Windows-1252 files (decoded by the caller). */
export function readCnf2015(files) {
    const skipped = [];
    const groupRows = csvRecords(files['FOOD GROUP.csv'], 'FOOD GROUP.csv');
    const groupCodeById = new Map();
    const groups = keyedOnce(groupRows.map((r, i) => {
        const w = `FOOD GROUP.csv row ${i + 2}`;
        groupCodeById.set(requiredInteger(r.FoodGroupID, w), requiredInteger(r.FoodGroupCode, w));
        return { code: requiredInteger(r.FoodGroupCode, w), nameEn: r.FoodGroupName.trim(), nameFr: r.FoodGroupNameF.trim() };
    }), (g) => g.code, 'FOOD GROUP.csv');
    const codeByFoodId = new Map();
    const foods = keyedOnce(csvRecords(files['FOOD NAME.csv'], 'FOOD NAME.csv').map((r, i) => {
        const w = `FOOD NAME.csv row ${i + 2}`;
        const foodId = requiredInteger(r.FoodID, w);
        const code = requiredInteger(r.FoodCode, w);
        codeByFoodId.set(foodId, code);
        const groupId = integer(r.FoodGroupID, w);
        return {
            code, foodId2015: foodId, nameEn: r.FoodDescription.trim(), nameFr: r.FoodDescriptionF.trim(),
            groupCode: groupId === null ? null : (groupCodeById.get(groupId) ?? null),
            alternateEn: null, alternateFr: null, usdaNdbCode: null, commentEn: null, commentFr: null,
            scientificName: orNull(r.ScientificName), lastUpdated: orNull(r.FoodDateOfEntry),
        };
    }), (f) => f.code, 'FOOD NAME.csv');
    const codeByNutrientId = new Map();
    const nutrients = keyedOnce(csvRecords(files['NUTRIENT NAME.csv'], 'NUTRIENT NAME.csv').map((r, i) => {
        const w = `NUTRIENT NAME.csv row ${i + 2}`;
        const code = requiredInteger(r.NutrientCode, w);
        const nutrientId = requiredInteger(r.NutrientID, w);
        codeByNutrientId.set(nutrientId, code);
        return {
            code, nutrientId2015: nutrientId, symbol: r.NutrientSymbol.trim(), unit: unit(r.NutrientUnit, w), nameEn: r.NutrientName.trim(),
            nameFr: r.NutrientNameF.trim(), decimals: requiredInteger(r.NutrientDecimals, w), tagname: orNull(r.Tagname),
        };
    }), (n) => n.code, 'NUTRIENT NAME.csv');
    const values = new Map();
    csvRecords(files['NUTRIENT AMOUNT.csv'], 'NUTRIENT AMOUNT.csv').forEach((r, i) => {
        const row = i + 2;
        const w = `NUTRIENT AMOUNT.csv row ${row}`;
        const food = codeByFoodId.get(requiredInteger(r.FoodID, w));
        const nutrientId = requiredInteger(r.NutrientID, w);
        const nutrient = codeByNutrientId.get(nutrientId);
        const value = decimal(r.NutrientValue, w);
        if (food === undefined) {
            skipped.push(unknownRef('NUTRIENT AMOUNT.csv', row, 'FoodID', r.FoodID.trim(), 'FOOD NAME.csv'));
            return;
        }
        if (nutrient === undefined) {
            skipped.push({ ...unknownRef('NUTRIENT AMOUNT.csv', row, 'NutrientID', nutrientId, 'NUTRIENT NAME.csv'), foodCode: food, ...(value === null ? {} : { amount: value }) });
            return;
        }
        if (value === null) {
            skipped.push({ file: 'NUTRIENT AMOUNT.csv', row, kind: 'empty_value' });
            return;
        }
        if (!addValue(values, food, nutrient, value))
            skipped.push({ file: 'NUTRIENT AMOUNT.csv', row, kind: 'duplicate_value' });
    });
    return { edition: 'CNF2015', foods, nutrients, groups, values, measures: [], skipped };
}
/** CNF 2026, from its UTF-8 files (decoded by the caller). */
export function readCnf2026(files) {
    const skipped = [];
    const groups = keyedOnce(csvRecords(files['cnf_food_group.csv'], 'cnf_food_group.csv').map((r, i) => ({
        code: requiredInteger(r.CNF_Food_Group_Code, `cnf_food_group.csv row ${i + 2}`),
        nameEn: r.CNF_Food_Group_Description_EN.trim(),
        nameFr: r.CNF_Food_Group_Description_FR.trim(),
    })), (g) => g.code, 'cnf_food_group.csv');
    const foods = keyedOnce(csvRecords(files['food_name.csv'], 'food_name.csv').map((r, i) => {
        const w = `food_name.csv row ${i + 2}`;
        return {
            code: requiredInteger(r.Food_Code, w), foodId2015: null,
            nameEn: r.Food_Description_EN.trim(), nameFr: r.Food_Description_FR.trim(),
            groupCode: integer(r.CNF_Food_Group_Code, w),
            alternateEn: orNull(r.Alternate_Description_EN), alternateFr: orNull(r.Alternate_Description_FR),
            usdaNdbCode: orNull(r.USDA_NDB_Code), commentEn: orNull(r.Comment_EN), commentFr: orNull(r.Comment_FR),
            scientificName: orNull(r.ScientificName), lastUpdated: orNull(r.Food_Last_Updated_Date),
        };
    }), (f) => f.code, 'food_name.csv');
    const nutrients = keyedOnce(csvRecords(files['nutrient_name.csv'], 'nutrient_name.csv').map((r, i) => {
        const w = `nutrient_name.csv row ${i + 2}`;
        return {
            code: requiredInteger(r.Nutrient_Code, w), nutrientId2015: null, symbol: r.Nutrient_Symbol.trim(), unit: unit(r.Nutrient_Unit, w),
            nameEn: r.Nutrient_Name_EN.trim(), nameFr: r.Nutrient_Name_FR.trim(),
            decimals: requiredInteger(r.Nutrient_Decimals, w), tagname: orNull(r.Tagname),
        };
    }), (n) => n.code, 'nutrient_name.csv');
    const values = new Map();
    csvRecords(files['nutrient_amount.csv'], 'nutrient_amount.csv').forEach((r, i) => {
        const row = i + 2;
        const w = `nutrient_amount.csv row ${row}`;
        const food = requiredInteger(r.Food_Code, w);
        const nutrient = requiredInteger(r.Nutrient_Code, w);
        const value = decimal(r.Nutrient_Amount, w);
        if (!foods.has(food)) {
            skipped.push(unknownRef('nutrient_amount.csv', row, 'Food_Code', food, 'food_name.csv'));
            return;
        }
        if (!nutrients.has(nutrient)) {
            skipped.push({ ...unknownRef('nutrient_amount.csv', row, 'Nutrient_Code', nutrient, 'nutrient_name.csv'), foodCode: food, ...(value === null ? {} : { amount: value }) });
            return;
        }
        if (value === null) {
            skipped.push({ file: 'nutrient_amount.csv', row, kind: 'empty_value' });
            return;
        }
        if (!addValue(values, food, nutrient, value))
            skipped.push({ file: 'nutrient_amount.csv', row, kind: 'duplicate_value' });
    });
    const measureNames = keyedOnce(csvRecords(files['measure_name.csv'], 'measure_name.csv').map((r, i) => ({
        code: requiredInteger(r.Measure_Code, `measure_name.csv row ${i + 2}`),
        nameEn: r.Measure_Description_and_Unit_EN.trim(),
        nameFr: r.Measure_Description_and_Unit_FR.trim(),
    })), (m) => m.code, 'measure_name.csv');
    const measures = [];
    csvRecords(files['measure_weight_conversion.csv'], 'measure_weight_conversion.csv').forEach((r, i) => {
        const row = i + 2;
        const w = `measure_weight_conversion.csv row ${row}`;
        if (requiredInteger(r.Measure_Type_Code, w) !== HOUSEHOLD_MEASURE_TYPE)
            return;
        const foodCode = requiredInteger(r.Food_Code, w);
        const measureCode = requiredInteger(r.Measure_Code, w);
        const name = measureNames.get(measureCode);
        const grams = decimal(r.Measure_Weight_Conversion, w);
        if (!foods.has(foodCode)) {
            skipped.push(unknownRef('measure_weight_conversion.csv', row, 'Food_Code', foodCode, 'food_name.csv'));
            return;
        }
        if (!name) {
            skipped.push(unknownRef('measure_weight_conversion.csv', row, 'Measure_Code', measureCode, 'measure_name.csv'));
            return;
        }
        if (grams === null) {
            skipped.push({ file: 'measure_weight_conversion.csv', row, kind: 'empty_value' });
            return;
        }
        measures.push({ foodCode, measureCode, nameEn: name.nameEn, nameFr: name.nameFr, grams });
    });
    measures.sort((a, b) => a.foodCode - b.foodCode || a.measureCode - b.measureCode);
    return { edition: 'CNF2026', foods, nutrients, groups, values, measures, skipped };
}
