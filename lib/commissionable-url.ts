/** Turn a product CTA into a WaterCheckup affiliate URL. Evidence/support links stay as-is. */

import { amazonDpUrl, withAmazonAssociateTag } from '@/lib/amazon-affiliate';
import { wrapFrizzlifeUrl } from '@/lib/frizzlife-links';
import { wrapKindWaterUrl } from '@/lib/kind-water-links';
import { tapScoreUrl } from '@/lib/simplelab-links';
import { appendWaterdropRef } from '@/lib/waterdrop-buy';

function hostnameOf(href: string): string | null {
  try {
    return new URL(href).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

function amazonForNonProgramShop(url: URL): string | undefined {
  const host = url.hostname.replace(/^www\./, '').toLowerCase();
  const path = url.pathname.toLowerCase();

  if (host === 'aquatru.com' || host === 'shop.aquatruwater.com') {
    if (/shower/.test(path)) return amazonDpUrl('B0FLHFTGYD');
    if (/pds|\.pdf|support|help/.test(path)) return undefined;
    return amazonDpUrl('B0CQS3HQ8F');
  }
  if (host === 'zerowater.com' || host === 'shop.culligan.com') return amazonDpUrl('B0DWTTYTQN');
  if (host === 'epicwaterfilters.com') return amazonDpUrl('B076S1W5QY');
  if (host === 'aquasana.com') {
    if (/pds|\.pdf|performance.data|support|help|demandware\.static/.test(path)) return undefined;
    if (/under-sink|claryum/.test(path)) return amazonDpUrl('B0FN9Y9JSP');
    return amazonDpUrl('B0C4G2NNNK');
  }
  if (host === 'pur.com') {
    if (/faucet/.test(path)) return amazonDpUrl('B009V9K6BY');
    return amazonDpUrl('B09LKTLVNR');
  }
  if (host === 'brita.com') {
    if (/support|performance-data/.test(path)) return undefined;
    if (/faucet/.test(path)) return amazonDpUrl('B00006IV0P');
    return amazonDpUrl('B01N30IDMJ');
  }
  if (host === 'expresswater.com') return amazonDpUrl('B01LFMTYBM');
  if (host === 'ispringwatersystems.com' || host === '123filter.com') {
    if (/wcfm|iron|sulfur/.test(path)) return amazonDpUrl('B08TMZYYQY');
    return amazonDpUrl('B008GNRMYK');
  }
  if (host === 'sonaki.com') return amazonDpUrl('B01BLO3FAU');
  if (host === 'hquatech.com') return amazonDpUrl('B01N2YMU3O');
  if (host === 'flecksystems.com') return amazonDpUrl('B07CM1GFQ4');
  if (host === 'aquasureusa.com') return amazonDpUrl('B07Q6JQH8Q');
  if (host === 'aquabliss.com') return amazonDpUrl('B01MUBU0YC');
  return undefined;
}

const PROGRAM_OR_AMAZON = /amazon\.com$|waterdropfilter\.com$|frizzlife\.com$|kindwater\.com$|mytapscore\.com$|awin1\.com$|watercheckup\.com$/i;

/** True when the click earns Amazon, Waterdrop, FrizzLife, Kind Water, or Tap Score commission. */
export function isCommissionableHref(href: string): boolean {
  const host = hostnameOf(href);
  if (!host) return false;
  if (host === 'amazon.com') {
    try {
      return new URL(href).searchParams.get('tag') === 'watercheckup-20';
    } catch {
      return false;
    }
  }
  if (host === 'waterdropfilter.com') {
    try {
      return new URL(href).searchParams.get('ref') === 'anbyjkqb';
    } catch {
      return false;
    }
  }
  if (host === 'awin1.com') {
    try {
      const u = new URL(href);
      const mid = u.searchParams.get('awinmid');
      const aff = u.searchParams.get('awinaffid');
      return aff === '2847509' && (mid === '92253' || mid === '117015' || mid === '123784');
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Rewrite a buy/shop URL so the click is commissionable.
 * Leaves certification PDFs, support articles, and first-party pages unchanged.
 */
export function commissionableUrl(href: string | undefined | null): string {
  if (!href) return href ?? '';
  if (href.startsWith('/') || href.startsWith('#')) return href;

  let tagged = withAmazonAssociateTag(href);
  tagged = appendWaterdropRef(tagged);
  tagged = wrapFrizzlifeUrl(tagged);
  tagged = wrapKindWaterUrl(tagged);
  tagged = tapScoreUrl(tagged);

  try {
    const url = new URL(tagged);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (PROGRAM_OR_AMAZON.test(host)) return tagged;
    const amazon = amazonForNonProgramShop(url);
    if (amazon) return amazon;
  } catch {
    return tagged;
  }
  return tagged;
}
