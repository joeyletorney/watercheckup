/**
 * One-off selection of the 50 largest US community systems and 50 largest MA
 * community systems from data/utilities.json. Prints JSON to stdout.
 */
import fs from 'node:fs';
import path from 'node:path';

const src = path.join(process.cwd(), 'data/utilities.json');
const payload = JSON.parse(fs.readFileSync(src, 'utf8'));

const EXCLUDE_PWSIDS = new Set([
  'CA1907037', // GRIFFITH PARK
  'CA2000756', // ROP CENTER
  'IL0041483', // ROY'S BLOOMINGDALE TAVERN
  'NY3330032', // NEW YORK STATE FAIR
  'IL0039214', // OVALTINE PRODUCTS
]);

const NON_COMMUNITY_NAME =
  /\b(school|church|chapel|temple|synagogue|mosque|gas station|gasoline|fuel|trailer|mobile home|\bmhp\b|manufactured home|campground|rv park|\brvs?\b|golf|cafe|caf[eé]|restaurant|diner|mart\b|store\b|hotel|motel|inn\b|lodge|daycare|day care|child care|childcare|preschool|pre-school|elementary|high school|middle school|university of|college of|\bkoa\b|truck stop|plaza|casino|strip mall|shopping (center|mall|plaza)|\bmall\b|convenience|rest area|rest stop|cinema|theater|theatre|marina|country club|service station|truckstop|tavern|fairgrounds?|state fair|amusement|zoo\b|park concession|rop center|ovaltine|griffith park)\b/i;

const MUNICIPAL_NAME =
  /\b(city of|town of|village of|borough of|township of|county of|city water|town water|municipal|public utilities|water (department|dept\.?|works|district|authority|utility|utilities|supply|bureau|and sewer)|department of water|water services|mwra|wssc)\b/i;

function pwsidState(pwsid) {
  const id = String(pwsid || '').trim().toUpperCase();
  if (id.startsWith('UTAH')) return 'UT';
  return id.slice(0, 2);
}

function looksCommunity(u) {
  const id = String(u.pwsid || '').trim().toUpperCase();
  if (!id || EXCLUDE_PWSIDS.has(id)) return false;
  const pop = Number(u.populationServed) || 0;
  if (pop < 500) return false;
  const name = String(u.name || '');
  if (MUNICIPAL_NAME.test(name)) return true;
  if (NON_COMMUNITY_NAME.test(name)) return false;
  // Numeric state codes (tribal/territory leftovers) that are not USPS states.
  const st = pwsidState(id);
  if (!/^[A-Z]{2}$/.test(st) || ['AS', 'GU', 'MP', 'PR', 'VI', 'NN'].includes(st)) return false;
  return true;
}

/** Keep one row per known duplicate family (largest pop wins). */
const DEDUPE_GROUPS = [
  ['MD0150005', 'MD0000030', 'MD0000027', 'MD0002489'], // WSSC
  ['MD0300002', 'MD0030002'], // Baltimore city variants
  ['PA1510001', 'PA1510026', 'PA1090035'], // Philadelphia
  ['NY7003493', 'NY7003494', 'NY7003496', 'NY7003501'], // NYC / Croton
  ['CA1910067', 'CA1910066'], // LADWP variants if present
];

const DEDUPE_TO_CANON = new Map();
for (const group of DEDUPE_GROUPS) {
  const canon = group[0];
  for (const id of group.slice(1)) DEDUPE_TO_CANON.set(id, canon);
}

function nameKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(the|city of|town of|village of|borough of|department of|water|works|dept|department|and|sewer|commission|authority|district|utility|utilities|services|system|municipal)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const community = payload.utilities.filter(looksCommunity);

function pickTop(list, limit, extraKeep = []) {
  const sorted = [...list].sort((a, b) => (b.populationServed || 0) - (a.populationServed || 0));
  const byCanon = new Map();
  for (const u of sorted) {
    const id = u.pwsid.trim().toUpperCase();
    const canon = DEDUPE_TO_CANON.get(id) || id;
    const prev = byCanon.get(canon);
    if (!prev || (u.populationServed || 0) > (prev.populationServed || 0)) {
      byCanon.set(canon, { ...u, pwsid: canon === id ? id : prev && prev.pwsid === canon ? canon : id, _canon: canon, _aliases: prev?._aliases ? [...prev._aliases, id] : [id] });
    } else {
      prev._aliases.push(id);
    }
  }
  // Second pass: same-name near-duplicates (Baltimore, Philadelphia, etc.)
  const byName = new Map();
  const nameOrdered = [...byCanon.values()].sort((a, b) => (b.populationServed || 0) - (a.populationServed || 0));
  for (const u of nameOrdered) {
    const key = nameKey(u.name);
    if (!key) {
      byName.set(u.pwsid, u);
      continue;
    }
    const prev = byName.get(key);
    if (!prev) {
      byName.set(key, u);
      continue;
    }
    // Only collapse when both look like the same city system and pops are close or one is a suffix duplicate.
    const sameState = pwsidState(prev.pwsid) === pwsidState(u.pwsid);
    if (sameState) {
      prev._aliases.push(u.pwsid);
      continue;
    }
    byName.set(`${key}:${u.pwsid}`, u);
  }
  const unique = [...byName.values()].sort((a, b) => (b.populationServed || 0) - (a.populationServed || 0));
  const picked = unique.slice(0, limit);
  for (const id of extraKeep) {
    if (picked.some((u) => u.pwsid === id)) continue;
    const row = unique.find((u) => u.pwsid === id) || community.find((u) => u.pwsid.trim().toUpperCase() === id);
    if (row) picked.push({ ...row, pwsid: id, _canon: id, _aliases: [id] });
  }
  return picked;
}

const us = pickTop(community, 50);
const ma = pickTop(
  community.filter((u) => pwsidState(u.pwsid) === 'MA'),
  50,
  ['MA4336000'],
);

function slim(u, list) {
  return {
    pwsid: u.pwsid.trim().toUpperCase(),
    name: u.name,
    state: pwsidState(u.pwsid),
    populationServed: u.populationServed,
    citiesServed: u.citiesServed,
    primarySource: u.primarySource,
    slug: u.slug,
    list,
    aliases: [...new Set((u._aliases || []).filter((id) => id !== u.pwsid.trim().toUpperCase()))],
  };
}

const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  usTop50: us.map((u) => slim(u, 'us-top50')),
  maTop50: ma.map((u) => slim(u, 'ma-top50')),
};

console.log(JSON.stringify(out, null, 2));
console.error('US', us.length, 'MA', ma.length);
console.error('US names:');
for (const u of us) console.error(`${u.pwsid}\t${u.populationServed}\t${u.name}`);
console.error('\nMA names:');
for (const u of ma) console.error(`${u.pwsid}\t${u.populationServed}\t${u.name}`);
