/**
 * Certified-lab finder URLs actually opened (HTTP 200) for the Dec 2026
 * testing-near-me pass. Do not add a scraped “labs near you” directory.
 */

/** EPA drinking-water laboratory certification landing page. */
export const EPA_DW_LAB_CERT_URL = 'https://www.epa.gov/dwlabcert';

/** EPA list of state certification programs and certified-lab contacts. */
export const EPA_CERTIFIED_LAB_CONTACTS_URL =
  'https://www.epa.gov/dwlabcert/contact-information-certification-programs-and-certified-laboratories-drinking-water';

/** Maryland Department of the Environment Laboratory Certification Program. */
export const MDE_CERTIFIED_LABS_PAGE_URL =
  'https://mde.maryland.gov/programs/Water/water_supply/Pages/wsp-labcert.aspx';

/** EPA Consumer Confidence Report overview (cfpub.epa.gov/ccr returns 404). */
export const EPA_CCR_OVERVIEW_URL = 'https://www.epa.gov/ccr';

/** EPA public service-line inventory report (no PWSID query — that URL returns 400). */
export const EPA_SERVICE_LINE_INVENTORY_URL =
  'https://sdwis.epa.gov/ords/sfdw_pub/r/sfdw/sdwis_fed_reports_public/service-line-inventory';

/** USGS Water Science School hardness page (classification bands + 1975 national map caveats). */
export const USGS_HARDNESS_URL =
  'https://www.usgs.gov/special-topics/water-science-school/science/hardness-water';

export const MARYLAND_CERTIFIED_LAB = {
  href: MDE_CERTIFIED_LABS_PAGE_URL,
  label: 'Maryland certified drinking-water lab list (MDE)',
} as const;
