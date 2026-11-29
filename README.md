# Canadian Nutrient File 2015 to 2026: changelog, crosswalks and tidy bilingual tables (unofficial, by NutraPlanner)

Health Canada published the **Canadian Nutrient File (CNF) 2026** on 2026-05-14 as CSV files,
with no list of what changed since the 2015 edition ("files that track changes, additions, or deletions are not
provided in this edition", CNF 2026 users' guide). This repository is an unofficial reconstruction of that list,
rebuilt from Health Canada's own files by a script you can run, plus tidy bilingual CNF 2026 tables.

> Source: Canadian Nutrient File 2015 and 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada. Compared by NutraPlanner; not an official Health Canada product, and Health Canada does not endorse it.

Human-readable version: <https://nutraplanner.com/canadian-nutrient-file/2026-changes>

## What changed, in numbers

| | CNF 2015 | CNF 2026 |
|---|---:|---:|
| Foods | 5,690 | 5,993 |
| Nutrients | 152 | 173 |

- **415 foods new** in 2026 and **112 withdrawn**, counting code 3830, which CNF 2026 gives to a different food, as one of each.
- **1,457 foods renamed** under the same code (827 with new English wording, 225 with only case, punctuation or spacing changed in English, 405 with only the French name changed).
- **27 nutrients added** and **6 dropped** (starch; oxalic acid; total monosaccarides [sic]; total disaccharides; fatty acids, polyunsaturated, total omega n-3; fatty acids, polyunsaturated, total omega n-6).
- Of 503,942 values for the same food code and nutrient, 11,909 differ (6,886 by over 10%); 5,222 are on reworded foods, some now a different food. A revision is a new published number, not proof the food changed. Health Canada gives no reasons; causes can include new analyses, calculation factors (protein in some soy foods, such as roasted soybeans and soy flour, rose by exactly 6.25/5.71), new sources and reformulated brands.
- For foods in both editions, 9,436 values are newly published and 2,238 are no longer published.

Before changing a client's plan over a revision, compare both editions' names; for branded foods the current label
wins. An empty value is unpublished, never zero.

## Files

| File | What it holds |
|---|---|
| [`data/cnf-2015-2026-changelog.csv`](data/cnf-2015-2026-changelog.csv) | One row per change between CNF 2015 and CNF 2026: each food added, withdrawn, renamed or whose code now names a different food, and each nutrient added or dropped. |
| [`data/cnf-2015-2026-food-crosswalk.csv`](data/cnf-2015-2026-food-crosswalk.csv) | Every food code in either edition, with its status, its 2015 FoodID, both editions' names and food groups, and how many of its values changed. |
| [`data/cnf-2015-2026-nutrient-crosswalk.csv`](data/cnf-2015-2026-nutrient-crosswalk.csv) | Every nutrient code in either edition: status, 2015 NutrientID, names, units, published decimals, coverage, and how many values were revised. |
| [`data/cnf-2015-2026-value-changes.csv`](data/cnf-2015-2026-value-changes.csv) | Every nutrient value that changed for a food in both editions: revised, newly published, or no longer published. Values are per 100 g, as Health Canada published them. |
| [`data/cnf2026-foods.csv`](data/cnf2026-foods.csv) | Every CNF 2026 food, bilingual, with Health Canada's food group, alternate descriptions, USDA NDB code and comments joined in. |
| [`data/cnf2026-nutrients.csv`](data/cnf2026-nutrients.csv) | Every CNF 2026 nutrient, bilingual, with its unit and published decimals. |
| [`data/cnf2026-nutrients-per-100g-wide.csv`](data/cnf2026-nutrients-per-100g-wide.csv) | One row per CNF 2026 food and one column per nutrient: the value per 100 g, empty where Health Canada publishes none. |
| [`data/cnf2026-household-measures.csv`](data/cnf2026-household-measures.csv) | Health Canada's household measures for each CNF 2026 food (measure type 6), bilingual, with the grams one measure weighs. |

Every column is described in [DATA_DICTIONARY.md](DATA_DICTIONARY.md). All files are UTF-8 with a byte-order mark
(as Health Canada ships CNF 2026), comma-separated, with the source and licence on every row.

## Method

- Only Health Canada's CNF 2015 and CNF 2026 files are read; [sources.json](sources.json) lists each file's URL and sha256.
- Foods and nutrients are matched on their **code**. CNF 2026 numbers foods by the 2015 FoodCode, not the 2015 FoodID
  (they differ for 1,112 foods), and nutrients by the 2015 NutrientCode, not the NutrientID (they differ for
  51). The crosswalks give both.
- A value counts as **revised** only when the two figures differ by more than half a unit in the last decimal place,
  taken as the larger of the nutrient's NutrientDecimals and the 2015 figure's own decimal digits. CNF 2026 publishes
  more decimals (9.544150000 where 2015 had 9.54), and a finer figure is not a revision.
- "Revised by more than 10%" means a revision of more than 10% of a non-zero 2015 value that is also more than one unit
  of its last published decimal and does not go to zero.
- `relative_difference_pct` in `cnf-2015-2026-value-changes.csv` is computed exactly and rounded half up (away
  from zero) to one decimal place; a change that rounds to zero is 0.0, never -0.0.
- A rename is "minor" when only letter case, punctuation or spacing differ.
- Values are per 100 g of edible portion, exactly as published; nothing is recalculated.
- Data notes (also in [DATA_DICTIONARY.md](DATA_DICTIONARY.md)):
  - NUTRIENT AMOUNT.csv (CNF2015) row 25585: NutrientID 328 is not defined in NUTRIENT NAME.csv, left out. The row gives food 534 (Salad dressing, blue or roquefort cheese, commercial, regular) the value 0.1. 328 is the NutrientCode, not the NutrientID, of Vitamin D (D2 + D3) (NutrientID 339), and Health Canada's data is not reinterpreted here. So cnf-2015-2026-value-changes.csv lists the food's Vitamin D (D2 + D3) as new_value (0.1 µg in CNF 2026); read as nutrient code 328, it would be 0.1 µg in both editions, unchanged.
  - measure_weight_conversion.csv (CNF2026) row 6325: Measure_Code 1116 is not defined in measure_name.csv, left out.
  - 24 nutrient symbols changed beyond letter case in CNF 2026, mostly fatty-acid symbols reformatted as times ("4:0" became "4:00").

## Rebuild it yourself

Requires Node.js 20.11 or later; no packages to install.

```sh
node scripts/rebuild.js
```

The script downloads Health Canada's files into `downloads/`, refuses any whose sha256 differs from
[sources.json](sources.json), and rewrites `data/` and `DATA_DICTIONARY.md`. `git diff` should then show nothing.
If canada.ca does not serve the 2015 bundle, the script takes the Internet Archive's capture of the same URL, listed in
sources.json, and accepts it only with the same sha256.
The code is in [`src/`](src): `healthCanadaFiles.js` reads both editions, `changelog/diff.js` compares them and
`openData/files.js` writes the files. It is generated from NutraPlanner's TypeScript sources with the types removed
and every comment kept.

## Licence and attribution

In short: Health Canada's data: Open Government Licence – Canada 2.0. The comparison added to it (change classifications, statuses, counts and differences): CC BY 4.0. Code: MIT.

- **Health Canada's data** in `data/` (names, codes, food groups, measures and nutrient values): Open Government Licence – Canada 2.0
  (https://open.canada.ca/en/open-government-licence-canada), granted by Health Canada. Source: Canadian Nutrient File 2015 and 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada. Compared by NutraPlanner; not an official Health Canada product, and Health Canada does not endorse it. The `cnf2026-*` tables hold
  Health Canada's data only: Source: Canadian Nutrient File 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada. Compiled by NutraPlanner; not an official Health Canada product, and Health Canada does not endorse it.
- **NutraPlanner's additions** in `data/` (the change classifications and statuses, the counts and the computed
  differences): Creative Commons Attribution 4.0 International (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/), attribution "NutraPlanner".
- **Code** (`src/`, `scripts/`): MIT.

See [LICENSE](LICENSE). This is not an official Health Canada product, and nothing here suggests that Health Canada
endorses it or NutraPlanner. The CNF is a reference tool, not medical advice.

## Citation

Cite Health Canada's Canadian Nutrient File for the values, and this repository for the changelog and crosswalks
([CITATION.cff](CITATION.cff)). Data issues in the CNF itself go to Health Canada (cnf.users@hc-sc.gc.ca); issues in
this repository go to its [issue tracker](https://github.com/samctur/cnf-2026-changelog/issues).

Maintained by [NutraPlanner](https://nutraplanner.com).
