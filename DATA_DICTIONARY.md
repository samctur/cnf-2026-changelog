# Data dictionary

All files are UTF-8 with a byte-order mark, comma-separated, one header row. Values are per 100 g of edible portion unless a column says otherwise.

## `cnf-2015-2026-changelog.csv`

Changelog. One row per change between CNF 2015 and CNF 2026: each food added, withdrawn, renamed or whose code now names a different food, and each nutrient added or dropped.

| Column | Description |
|---|---|
| `change` | food_added, food_withdrawn, food_code_reused, food_renamed, nutrient_added or nutrient_dropped. |
| `food_code` | CNF food code (2015 FoodCode = 2026 Food_Code); empty for a nutrient change. |
| `nutrient_code` | CNF nutrient code (2015 NutrientCode = 2026 Nutrient_Code); empty for a food change. |
| `name_en_2015` | English description (food) or name (nutrient) in CNF 2015. |
| `name_en_2026` | English description or name in CNF 2026. |
| `name_fr_2015` | French description or name in CNF 2015. |
| `name_fr_2026` | French description or name in CNF 2026. |
| `detail` | What changed, in words: the food group, the kind of rename, or the nutrient's unit and coverage. |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2015 and 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Comparison by NutraPlanner (CC BY 4.0); not endorsed by Health Canada." |

## `cnf-2015-2026-food-crosswalk.csv`

Food crosswalk. Every food code in either edition, with its status, its 2015 FoodID, both editions' names and food groups, and how many of its values changed.

| Column | Description |
|---|---|
| `food_code` | CNF food code. CNF 2026 numbers foods by the 2015 FoodCode, NOT the 2015 FoodID. |
| `status` | unchanged, renamed, withdrawn (not in CNF 2026), added (new in CNF 2026) or code_reused (CNF 2026 gives the code to a different food). |
| `food_id_2015` | The CNF 2015 FoodID. Differs from food_code for 1,112 foods: join 2015 data on this, 2026 data on food_code. |
| `name_en_2015` | English description in CNF 2015. |
| `name_fr_2015` | French description in CNF 2015. |
| `name_en_2026` | English description in CNF 2026. |
| `name_fr_2026` | French description in CNF 2026. |
| `name_change_en` | For a food in both editions: "none", "minor" (only letter case, punctuation or spacing differ) or "wording". |
| `name_change_fr` | For a food in both editions: "none", "minor" (only letter case, punctuation or spacing differ) or "wording". |
| `food_group_2015` | Health Canada's CNF food group in 2015 (English). |
| `food_group_2026` | Health Canada's CNF food group in 2026 (English). |
| `usda_ndb_code_2026` | The USDA NDB code CNF 2026 records for the food, when it has one. |
| `nutrient_values_2015` | Nutrient values the food has in CNF 2015. |
| `nutrient_values_2026` | Nutrient values the food has in CNF 2026. |
| `values_compared` | Values of nutrients both editions publish, present in both (same food only). |
| `values_revised` | Of those, values that differ at the precision CNF 2015 published. |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2015 and 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Comparison by NutraPlanner (CC BY 4.0); not endorsed by Health Canada." |

## `cnf-2015-2026-nutrient-crosswalk.csv`

Nutrient crosswalk. Every nutrient code in either edition: status, 2015 NutrientID, names, units, published decimals, coverage, and how many values were revised.

| Column | Description |
|---|---|
| `nutrient_code` | CNF nutrient code. CNF 2026 numbers nutrients by the 2015 NutrientCode, NOT the 2015 NutrientID. |
| `status` | in_both, added (new in CNF 2026) or dropped (not in CNF 2026). |
| `nutrient_id_2015` | The CNF 2015 NutrientID. Differs from nutrient_code for 51 nutrients (2015 id 862 is choline, code 421). |
| `symbol_2015` | Nutrient symbol in CNF 2015. |
| `symbol_2026` | Nutrient symbol in CNF 2026, as published (some fatty-acid symbols appear reformatted, e.g. 4:00 for 4:0). |
| `name_en_2015` | English name in CNF 2015. |
| `name_en_2026` | English name in CNF 2026. |
| `name_fr_2015` | French name in CNF 2015. |
| `name_fr_2026` | French name in CNF 2026. |
| `unit_2015` | Unit in CNF 2015 (g, mg, µg, IU, kcal, kJ, NE), per 100 g of food. |
| `unit_2026` | Unit in CNF 2026, same spelling. |
| `decimals_2015` | Decimal places CNF 2015 publishes the nutrient to. |
| `decimals_2026` | Decimal places CNF 2026 publishes the nutrient to. |
| `foods_2015` | Foods with a value for the nutrient in CNF 2015. |
| `foods_2026` | Foods with a value for the nutrient in CNF 2026. |
| `values_compared` | Foods in both editions with a value in both. |
| `values_revised` | Of those, values that differ at the precision CNF 2015 published. |
| `values_revised_over_10pct` | Of those, revisions of more than 10% of a non-zero 2015 value that are also more than one unit of its last published decimal and do not go to zero. |
| `values_revised_from_zero` | Of the revisions, those from a 2015 value of 0 (no percentage; never counted as over 10%). |
| `values_revised_to_zero` | Of the revisions, those to a 2026 value of 0 (never counted as over 10%). |
| `values_revised_on_reworded_foods` | Of the revisions, those on foods whose English name changed in wording; some of those renames re-specify the food, so the two values may not describe the same food. |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2015 and 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Comparison by NutraPlanner (CC BY 4.0); not endorsed by Health Canada." |

## `cnf-2015-2026-value-changes.csv`

Value changes. Every nutrient value that changed for a food in both editions: revised, newly published, or no longer published. Values are per 100 g, as Health Canada published them.

| Column | Description |
|---|---|
| `food_code` | CNF food code. |
| `food_name_en_2026` | English description in CNF 2026. |
| `food_name_en_2015` | English description in CNF 2015. |
| `food_name_change_en` | How the English name changed: "none", "minor" (only letter case, punctuation or spacing differ) or "wording". A "wording" change may re-specify the food (a home recipe that became a frozen entrée), so check both names before reading a revision as new data for the same food. |
| `nutrient_code` | CNF nutrient code. |
| `nutrient_name_en` | English nutrient name in CNF 2026. |
| `unit` | Unit per 100 g of food. |
| `change` | revised (both editions publish a value and they differ at the precision CNF 2015 published), new_value (CNF 2026 publishes a value CNF 2015 did not) or no_longer_published (CNF 2015 published a value CNF 2026 does not). |
| `value_2015` | CNF 2015 value per 100 g, as published. |
| `value_2026` | CNF 2026 value per 100 g, as published (trailing zeros removed). |
| `difference` | value_2026 − value_2015, exact (revised only). It carries the published digits; Health Canada notes that the number of decimal places does not reflect the accuracy of the data. |
| `relative_difference_pct` | difference ÷ value_2015 × 100, exact, rounded half up (away from zero) to one decimal; 0.0 when it rounds to zero, never -0.0 (revised, with a non-zero 2015 value, only). |
| `over_10pct` | yes when the revision is more than 10% of a non-zero 2015 value, more than one unit of its last published decimal, and not to zero; no otherwise (revised only). |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2015 and 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Comparison by NutraPlanner (CC BY 4.0); not endorsed by Health Canada." |

## `cnf2026-foods.csv`

CNF 2026 foods. Every CNF 2026 food, bilingual, with Health Canada's food group, alternate descriptions, USDA NDB code and comments joined in.

| Column | Description |
|---|---|
| `food_code` | CNF 2026 Food_Code. |
| `name_en` | Food_Description_EN. |
| `name_fr` | Food_Description_FR. |
| `alternate_names_en` | Alternate_Description_EN: other names and brand examples Health Canada lists. |
| `alternate_names_fr` | Alternate_Description_FR. |
| `food_group_code` | CNF_Food_Group_Code. |
| `food_group_en` | The food group's English name. |
| `food_group_fr` | The food group's French name. |
| `usda_ndb_code` | USDA_NDB_Code. |
| `comment_en` | Comment_EN. |
| `comment_fr` | Comment_FR. |
| `scientific_name` | ScientificName. |
| `last_updated` | Food_Last_Updated_Date. |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Re-shaped by NutraPlanner, no values changed; not endorsed by Health Canada." |

## `cnf2026-nutrients.csv`

CNF 2026 nutrients. Every CNF 2026 nutrient, bilingual, with its unit and published decimals.

| Column | Description |
|---|---|
| `nutrient_code` | CNF 2026 Nutrient_Code. |
| `symbol` | Nutrient_Symbol, as published. |
| `name_en` | Nutrient_Name_EN. |
| `name_fr` | Nutrient_Name_FR. |
| `unit` | Unit per 100 g of food: g, mg, µg, IU, kcal, kJ or NE. |
| `decimals` | Nutrient_Decimals. |
| `tagname` | Tagname (INFOODS tag). |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Re-shaped by NutraPlanner, no values changed; not endorsed by Health Canada." |

## `cnf2026-nutrients-per-100g-wide.csv`

CNF 2026 nutrient matrix. One row per CNF 2026 food and one column per nutrient: the value per 100 g, empty where Health Canada publishes none.

| Column | Description |
|---|---|
| `food_code` | CNF 2026 Food_Code. |
| `name_en` | Food_Description_EN. |
| `name_fr` | Food_Description_FR. |
| `n<code>_<unit>` (173 columns) | One per nutrient: the value per 100 g for nutrient <code>, in <unit> (`ug` = µg). Names are in `cnf2026-nutrients.csv`. |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Re-shaped by NutraPlanner, no values changed; not endorsed by Health Canada." |

## `cnf2026-household-measures.csv`

CNF 2026 household measures. Health Canada's household measures for each CNF 2026 food (measure type 6), bilingual, with the grams one measure weighs.

| Column | Description |
|---|---|
| `food_code` | CNF 2026 Food_Code. |
| `measure_code` | Measure_Code. |
| `measure_en` | Measure_Description_and_Unit_EN, as published. |
| `measure_fr` | Measure_Description_and_Unit_FR, as published. |
| `grams` | Measure_Weight_Conversion: grams for ONE measure. |
| `attribution` | Source and licence, on every row: "Health Canada, Canadian Nutrient File 2026 (Open Government Licence – Canada 2.0, https://open.canada.ca/en/open-government-licence-canada). Re-shaped by NutraPlanner, no values changed; not endorsed by Health Canada." |

## Data notes

Rows of Health Canada's files that no file above includes, and why:

- NUTRIENT AMOUNT.csv (CNF2015) row 25585: NutrientID 328 is not defined in NUTRIENT NAME.csv, left out. The row gives food 534 (Salad dressing, blue or roquefort cheese, commercial, regular) the value 0.1. 328 is the NutrientCode, not the NutrientID, of Vitamin D (D2 + D3) (NutrientID 339), and Health Canada's data is not reinterpreted here. So cnf-2015-2026-value-changes.csv lists the food's Vitamin D (D2 + D3) as new_value (0.1 µg in CNF 2026); read as nutrient code 328, it would be 0.1 µg in both editions, unchanged.
- measure_weight_conversion.csv (CNF2026) row 6325: Measure_Code 1116 is not defined in measure_name.csv, left out.
