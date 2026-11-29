// Generated from NutraPlanner's TypeScript source openData/sources.ts (types removed, comments kept).
export const CNF_2015_SOURCE = {
    page: 'https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/nutrient-data/canadian-nutrient-file-2015-download-files.html',
    bundle: {
        name: 'cnf-fcen-csv.zip',
        url: 'https://www.canada.ca/content/dam/hc-sc/migration/hc-sc/fn-an/alt_formats/zip/nutrition/fiche-nutri-data/cnf-fcen-csv.zip',
        sha256: 'fb77503d88186844cc2c27b39432d755505f97a789c97fc5973a30d0cd4b0367',
    },
    /**
     * Copies of the same bundle, tried in order when the canada.ca download fails: the Internet Archive's capture of
     * that URL (`id_` serves the original bytes, not the archive's replay page). The bundle's sha256 above still decides.
     */
    bundleFallbackUrls: [
        'https://web.archive.org/web/20240924110500id_/https://www.canada.ca/content/dam/hc-sc/migration/hc-sc/fn-an/alt_formats/zip/nutrition/fiche-nutri-data/cnf-fcen-csv.zip',
    ],
    /** The bundle's entries the rebuild reads, with their own sha256. */
    entries: [
        { name: 'FOOD NAME.csv', sha256: '92e87e352cf37860379ad24fc9dfcf429346cc9c79613578626938a2da70f559' },
        { name: 'FOOD GROUP.csv', sha256: '912f43c5a56bedef56fcfd57109ff7ee082fc99e797f580920b85fa2a807a1ed' },
        { name: 'NUTRIENT NAME.csv', sha256: '899d0e7156c670c181b2a600ecd71de7338819c58b61bd559e45f1eedab8aeb4' },
        { name: 'NUTRIENT AMOUNT.csv', sha256: '646b3aa2fe4cb9ad89ab835c3d03fcd321345780355896ed400e87eb9f448b41' },
    ],
};
const CNF_2026_DATASET = 'https://open.canada.ca/data/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource';
export const CNF_2026_SOURCE = {
    page: 'https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109',
    files: [
        { name: 'food_name.csv', url: `${CNF_2026_DATASET}/e1ffee62-58cb-4e3e-b359-115c658388ad/download/food_name.csv`, sha256: 'ee75a3208e8b79ee523ec5adffcf149f3f21806ac5d9942a9449077efe414c6c' },
        { name: 'cnf_food_group.csv', url: `${CNF_2026_DATASET}/adc5b26e-14ea-4697-b208-bbb311955c81/download/cnf_food_group.csv`, sha256: '468e10d666551f90c37ab8e8e149dbbc7a76fc0215f74530b8d43fd1eacfe4bb' },
        { name: 'nutrient_name.csv', url: `${CNF_2026_DATASET}/e0aca283-16b5-4eba-a54a-4994490a3262/download/nutrient_name.csv`, sha256: '708a942fc8a6a4913b106cd964f4f3b116845ec72942a936477241be8889f785' },
        { name: 'nutrient_amount.csv', url: `${CNF_2026_DATASET}/0ff718fc-1133-4154-80c5-3d619e6c63be/download/nutrient_amount.csv`, sha256: 'c53803c72faadbdec9750ccaa1fc9a9cfd8732e0c784d2a66c62cd27d09b22d2' },
        { name: 'measure_name.csv', url: `${CNF_2026_DATASET}/104adbc9-f4cc-40b1-9aaa-08290648e24b/download/measure_name.csv`, sha256: '429cf2e8d4bbd2b732a6e9acf35427ce6d3b4e9447aabaf86b427c48833b112f' },
        { name: 'measure_weight_conversion.csv', url: `${CNF_2026_DATASET}/bb76d816-3ac0-4749-8c4b-f0dbfd0fac76/download/measure_weight_conversion.csv`, sha256: '9d41fac4ba1471fddd25ea7e51a8352aec66de4f3c88802b0a2e02a85ebc3e6f' },
    ],
};
