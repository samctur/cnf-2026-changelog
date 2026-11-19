// Generated from NutraPlanner's TypeScript source editions.ts (types removed, comments kept).
/**
 * The two Canadian Nutrient File editions NutraPlanner publishes about, and the attribution every public surface that
 * shows their data carries (pages, CSV files, API responses, the open-data repository).
 *
 * The Open Government Licence – Canada asks for the attribution statement and forbids suggesting official status or
 * endorsement; Health Canada's copyright guidelines (CNF 2026 users' guide) also ask that values are not modified and
 * that the CNF is understood as a reference tool, not medical advice. Keep every public sentence about the CNF inside
 * those lines: NutraPlanner republishes and compares Health Canada's data, it never speaks for Health Canada.
 */
export const CNF_EDITIONS = {
    CNF2015: {
        code: 'CNF2015',
        year: 2015,
        title: { en: 'Canadian Nutrient File, 2015', fr: 'Fichier canadien sur les éléments nutritifs, 2015' },
        publishedOn: '2016-06-03',
        datasetUrl: {
            en: 'https://open.canada.ca/data/en/dataset/089885f9-ed53-44e6-854a-14d21a1ec2e0',
            fr: 'https://ouvert.canada.ca/data/fr/dataset/089885f9-ed53-44e6-854a-14d21a1ec2e0',
        },
    },
    CNF2026: {
        code: 'CNF2026',
        year: 2026,
        title: { en: 'Canadian Nutrient File, 2026', fr: 'Fichier canadien sur les éléments nutritifs, 2026' },
        publishedOn: '2026-05-14',
        datasetUrl: {
            en: 'https://open.canada.ca/data/en/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109',
            fr: 'https://ouvert.canada.ca/data/fr/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109',
        },
    },
};
/** The CNF 2026 users' guide, which says the edition ships no change files ("files that track changes … are not provided"). */
export const CNF_2026_USERS_GUIDE_URL = {
    en: 'https://open.canada.ca/data/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/86483321-6c76-4a5f-9061-04b9a0a48a8d/download/canadian-nutrient-file_users-guide_2026.pdf',
    fr: 'https://open.canada.ca/data/dataset/1b6139bd-ed7e-4043-bc28-ff00e10f3109/resource/ef889187-1012-45f9-8d37-55481bc61890/download/fichier-canadien-sur-les-elements-nutritifs_guide-de-lutilisateur-2026_may-19.pdf',
};
export const OGL_CANADA = {
    name: { en: 'Open Government Licence – Canada', fr: 'Licence du gouvernement ouvert – Canada' },
    url: { en: 'https://open.canada.ca/en/open-government-licence-canada', fr: 'https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada' },
    /** SPDX identifier (used in CITATION.cff, .zenodo.json and the Dataset JSON-LD). */
    spdx: 'OGL-Canada-2.0',
};
/**
 * The attribution line. OGL-Canada's own wording ("Contains information licensed under the Open Government Licence –
 * Canada"), the publisher and the edition, and the licence's no-endorsement condition in plain words.
 */
export const CNF_ATTRIBUTION = {
    en: 'Source: Canadian Nutrient File 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada. Compiled by NutraPlanner; not an official Health Canada product, and Health Canada does not endorse it.',
    fr: 'Source : Fichier canadien sur les éléments nutritifs 2026, Santé Canada. Contient des informations visées par la Licence du gouvernement ouvert – Canada. Compilé par NutraPlanner; ce n’est pas un produit officiel de Santé Canada, et Santé Canada ne l’approuve pas.',
};
/** The same attribution for a page or file that compares the two editions. */
export const CNF_COMPARISON_ATTRIBUTION = {
    en: 'Source: Canadian Nutrient File 2015 and 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada. Compared by NutraPlanner; not an official Health Canada product, and Health Canada does not endorse it.',
    fr: 'Source : Fichier canadien sur les éléments nutritifs 2015 et 2026, Santé Canada. Contient des informations visées par la Licence du gouvernement ouvert – Canada. Comparaison réalisée par NutraPlanner; ce n’est pas un produit officiel de Santé Canada, et Santé Canada ne l’approuve pas.',
};
