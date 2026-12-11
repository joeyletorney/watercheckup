'use client';
import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { SiteTrustedFilterPicks } from '@/components/SiteTrustedFilterPicks';
import { CONTAMINANT_HUB_LINKS } from '@/lib/contaminant-hub-links';
import { getUcmrSnapshotLabel, getUtilityDataAsOfLine } from '@/lib/water-data-meta';

const HERO_IMAGE = '/watersplashingintoglass.jpg';
const HERO_ALT = 'Water splashing into a glass — drinking water contaminants guide';

const CONTAMINANTS = [
  {
    name: 'Lead', symbol: 'Pb', category: 'Heavy Metal', severity: 'critical',
    epaLimit: '15 ppb (action level)', healthGoal: 'Zero — no safe level',
    what: 'A toxic heavy metal that leaches into drinking water primarily from aging lead service lines, lead solder (common in homes built before 1986), and brass fixtures. Lead does not come from the water source itself — it enters the water after it leaves the treatment plant.',
    sources: ['Lead service lines connecting homes to the main water supply', 'Lead solder used in plumbing before 1986', 'Brass faucets and fixtures', 'Corroded indoor plumbing in older homes'],
    healthEffects: ['Irreversible brain and nervous system damage in children', 'Reduced IQ, learning disabilities, and behavioral problems', 'Kidney and cardiovascular damage in adults', 'Developmental delays and growth problems in infants', 'No safe level of exposure has ever been established'],
    removes: ['Reverse Osmosis — removes >99%', 'NSF/ANSI 53 certified carbon block filters', 'NSF/ANSI 58 certified RO systems', 'Distillation', 'Frizzlife SK99-NEW — IAPMO NSF/ANSI 42/53 carbon (confirm the live lead claim); Waterdrop G3P600 remains the NSF 58 RO top pick'],
    color: '#ef4444', icon: '☠️',
  },
  {
    name: 'PFAS', symbol: 'PFOA/PFOS', category: 'Forever Chemicals', severity: 'critical',
    epaLimit: '4 ppt (EPA 2024 rule)', healthGoal: '4 ppt (PFOA & PFOS individually)',
    what: 'Per- and polyfluoroalkyl substances (PFAS) are a group of over 12,000 man-made chemicals used in non-stick cookware coatings, firefighting foam (AFFF), food packaging, stain-resistant fabrics, and industrial processes. They earned the name "forever chemicals" because they don\'t break down in the environment or the human body.',
    sources: ['Military bases and airports using firefighting foam (AFFF)', 'Industrial facilities and chemical plants', 'Non-stick cookware and food packaging manufacturing', 'Landfills receiving PFAS-containing products', 'Agricultural use of PFAS-contaminated sludge as fertilizer'],
    healthEffects: ['Kidney and testicular cancer', 'Thyroid disease and hormone disruption', 'Immune system suppression (reduced vaccine effectiveness)', 'High cholesterol and cardiovascular disease', 'Developmental problems in children and infants', 'Liver damage'],
    removes: ['Reverse Osmosis — removes >99%', 'Granular Activated Carbon (GAC) — removes 60–90%', 'High-pressure membrane filtration', 'Waterdrop G3P600 & iSpring RCC7AK specifically tested for PFAS', 'Frizzlife PD1000-TAM4 — alternative tankless RO; tested to NSF/ANSI 42/53/58 methods, not an NSF 58 listing'],
    color: '#f97316', icon: '🧪',
  },
  {
    name: 'Chlorine', symbol: 'Cl₂', category: 'Disinfectant Byproduct', severity: 'moderate',
    epaLimit: '4 mg/L (4 ppm)', healthGoal: '4 mg/L',
    what: 'Chlorine is intentionally added to municipal water supplies as a disinfectant to kill bacteria, viruses, and other pathogens. While essential for public health, residual chlorine in tap water causes taste and odor issues and reacts with organic matter to form harmful disinfection byproducts (DBPs) like trihalomethanes (THMs).',
    sources: ['Water treatment plants (intentional disinfection)', 'Residual chlorine in distribution pipes', 'Reaction with naturally occurring organic matter in source water'],
    healthEffects: ['Strong taste and odor complaints', 'Skin and eye irritation (especially in showers)', 'Hair damage and dryness from shower exposure', 'Formation of THMs and HAAs (potential carcinogens) as byproducts', 'Respiratory irritation from chlorine vapor in hot showers'],
    removes: ['Activated Carbon filters — removes >95%', 'Reverse Osmosis', 'Whole-house carbon filters (Aquasana Rhino, iSpring WGB32B)', 'Frizzlife SK99-NEW under-sink carbon (IAPMO NSF/ANSI 42/53) — not a whole-house carbon tank', 'Shower filters (AquaBliss SF100, Aquasana AQ-4100)', 'Catalytic carbon for chloramine'],
    color: '#f59e0b', icon: '🔵',
  },
  {
    name: 'Chloramine', symbol: 'NH₂Cl', category: 'Disinfectant', severity: 'moderate',
    epaLimit: '4 mg/L (as Cl₂)', healthGoal: '4 mg/L',
    what: 'Chloramine is formed when public water systems add ammonia to chlorinated water as an alternative disinfectant. It\'s more stable than free chlorine and lasts longer in the distribution system, but it is significantly harder to remove with standard carbon filters and can cause respiratory issues when inhaled in shower steam.',
    sources: ['Municipal water treatment (secondary disinfection)', 'Formed when ammonia reacts with residual chlorine', 'Increasingly common as public water systems shift from chlorine to reduce THM formation'],
    healthEffects: ['Respiratory irritation when inhaled as steam', 'Skin rashes and eczema flare-ups', 'Eye and nose irritation', 'Harmful to fish and reptiles (cannot use chloramine water in aquariums)', 'Potentially harmful to dialysis patients'],
    removes: ['Catalytic Activated Carbon (required — standard carbon is not effective)', 'Reverse Osmosis', 'Whole-house catalytic carbon systems (Aquasana Rhino, iSpring WGB32B)', 'Vitamin C shower filters (partial)'],
    color: '#f59e0b', icon: '⚗️',
  },
  {
    name: 'Arsenic', symbol: 'As', category: 'Heavy Metal', severity: 'critical',
    epaLimit: '10 ppb (0.010 mg/L)', healthGoal: 'Zero (MCLG)',
    what: 'Arsenic is a naturally occurring metalloid found in rock and soil formations. It dissolves into groundwater through natural geological processes, and is also released through mining, smelting, and agricultural use of arsenic-based pesticides. It is colorless, odorless, and tasteless — undetectable without testing.',
    sources: ['Natural rock and soil weathering (especially in Western US)', 'Mining and smelting operations', 'Agricultural runoff (older pesticides)', 'Industrial waste and coal ash', 'Naturally high in parts of New England, Midwest, and Southwest'],
    healthEffects: ['Bladder, lung, and skin cancer (long-term exposure)', 'Cardiovascular disease', 'Neurological effects and cognitive impairment', 'Skin lesions and darkening', 'Diabetes and reproductive issues'],
    removes: ['Reverse Osmosis — removes >99%', 'Activated Alumina filters', 'Iron-based media (ferric oxide)', 'Distillation', 'NSF/ANSI 58 certified RO systems'],
    color: '#ef4444', icon: '⚠️',
  },
  {
    name: 'Nitrate', symbol: 'NO₃⁻', category: 'Agricultural Runoff', severity: 'high',
    epaLimit: '10 mg/L (10 ppm)', healthGoal: '10 mg/L',
    what: 'Nitrates are nitrogen-oxygen compounds that enter groundwater primarily from agricultural fertilizers and animal waste. They are a leading cause of water contamination in farming communities across the Midwest and Central US. Nitrates are particularly dangerous for infants under 6 months.',
    sources: ['Agricultural fertilizers and runoff', 'Animal feedlots and manure', 'Septic systems and sewage', 'Natural soil decomposition', 'Industrial waste'],
    healthEffects: ['Blue Baby Syndrome (methemoglobinemia) — life-threatening for infants under 6 months', 'Oxygen deprivation in the blood', 'Potential increased cancer risk with long-term exposure', 'Thyroid disease', 'Adverse pregnancy outcomes'],
    removes: ['Reverse Osmosis — removes >90%', 'Ion Exchange (anion resin)', 'Distillation', 'Note: Standard carbon filters do NOT remove nitrates'],
    color: '#f97316', icon: '🌾',
  },
  {
    name: 'Chromium-6', symbol: 'Cr(VI)', category: 'Industrial Pollutant', severity: 'critical',
    epaLimit: '0.1 mg/L (total chromium)', healthGoal: '0.02 mg/L (CA standard)',
    what: 'Hexavalent chromium (Chromium-6) is a toxic industrial chemical made famous by the Erin Brockovich case in Hinkley, CA. It enters water from industrial discharges, steel manufacturing, and natural geological deposits. The EPA\'s current standard covers total chromium and does not specifically regulate Cr(VI).',
    sources: ['Industrial discharges from steel, leather tanning, and chrome plating', 'Natural geological deposits', 'Coal ash and industrial waste', 'Improper disposal of industrial chemicals'],
    healthEffects: ['Lung, stomach, and nasal cancers', 'Liver and kidney damage', 'Reproductive and developmental harm', 'DNA damage', 'Immune system disruption'],
    removes: ['Reverse Osmosis — removes >95%', 'Strong base anion exchange resin', 'Coagulation and filtration', 'Note: Standard carbon filters are not effective'],
    color: '#ef4444', icon: '🏭',
  },
  {
    name: 'Fluoride', symbol: 'F⁻', category: 'Added Chemical', severity: 'low',
    epaLimit: '4 mg/L (MCL); 2 mg/L (secondary)', healthGoal: '0.7 mg/L (optimal for dental health)',
    what: 'Fluoride is intentionally added to public water supplies at low levels (0.7 mg/L) to prevent tooth decay. At this level it is considered safe. However, excessive fluoride from natural sources in some regions, or from multiple sources of exposure, can cause dental and skeletal fluorosis.',
    sources: ['Municipal water fluoridation (intentional, at 0.7 mg/L)', 'Natural geological deposits (some groundwater)', 'Industrial pollution (rare)'],
    healthEffects: ['At recommended levels: prevents tooth decay', 'Dental fluorosis (white spots/streaking on teeth) from excess exposure in children', 'Skeletal fluorosis (bone and joint damage) from very high long-term exposure', 'Emerging research on thyroid and neurological effects at elevated levels'],
    removes: ['Reverse Osmosis — removes >90%', 'Activated Alumina filters', 'Bone char filters', 'Distillation', 'Note: Standard carbon filters do NOT remove fluoride'],
    color: '#22d3ee', icon: '🦷',
  },
  {
    name: 'Trihalomethanes (THMs)', symbol: 'THMs', category: 'Disinfection Byproduct', severity: 'high',
    epaLimit: '80 ppb (total THMs)', healthGoal: 'As low as possible',
    what: 'Trihalomethanes form when chlorine used to disinfect water reacts with naturally occurring organic matter (decomposed plant material, algae). The four most common THMs are chloroform, bromodichloromethane, dibromochloromethane, and bromoform. They are absorbed through drinking, cooking, and inhalation of shower steam.',
    sources: ['Chemical reaction between chlorine disinfectant and organic matter in water', 'Warm water temperatures accelerate formation', 'Higher levels in surface water systems', 'Shower steam is a significant inhalation exposure route'],
    healthEffects: ['Increased risk of bladder cancer (long-term exposure)', 'Liver and kidney stress', 'Reproductive issues and miscarriage risk', 'Central nervous system effects', 'Greater exposure risk in hot showers than from drinking'],
    removes: ['Activated Carbon filters — highly effective', 'Reverse Osmosis', 'Whole-house carbon systems', 'Shower filters (reduce inhalation exposure significantly)'],
    color: '#f97316', icon: '🧬',
  },
  {
    name: 'Bacteria & E. coli', symbol: 'E. coli', category: 'Microbial', severity: 'critical',
    epaLimit: 'Zero — E. coli must be undetectable', healthGoal: 'Zero (MCLG)',
    what: 'Coliform bacteria, including E. coli, are indicators of fecal contamination in water. Their presence means sewage, animal waste, or other contamination may have entered the water supply. While most coliform bacteria are harmless, E. coli is specifically associated with human and animal feces and can cause serious illness.',
    sources: ['Sewage overflows and leaking septic systems', 'Animal waste runoff (agriculture)', 'Flooding of water infrastructure', 'Aging and cracked distribution pipes', 'Private wells without disinfection'],
    healthEffects: ['Severe gastrointestinal illness (cramps, diarrhea, vomiting)', 'Hemolytic uremic syndrome (HUS) from E. coli O157:H7 — can cause kidney failure', 'Particularly dangerous for elderly, children, and immunocompromised individuals', 'Waterborne disease outbreaks'],
    removes: ['Reverse Osmosis — removes bacteria', 'UV disinfection (most effective for microbial)', 'Ceramic filters with sub-micron pores', 'Boiling (emergency measure)', 'Note: Carbon filters alone do NOT reliably remove bacteria'],
    color: '#ef4444', icon: '🦠',
  },
  {
    name: 'Microplastics', symbol: 'MPs', category: 'Emerging Contaminant', severity: 'moderate',
    epaLimit: 'No EPA limit currently established', healthGoal: 'No established goal',
    what: 'Microplastics are tiny plastic particles less than 5mm in size. They come from the breakdown of larger plastic waste, synthetic fibers from laundry, cosmetic microbeads, and industrial processes. Studies have detected microplastics in tap water worldwide, including in major US cities.',
    sources: ['Breakdown of plastic waste in waterways', 'Synthetic clothing fibers from washing machines', 'Industrial discharge', 'Degradation of plastic pipes and packaging', 'Atmospheric deposition from air pollution'],
    healthEffects: ['Emerging research — long-term effects not yet fully understood', 'May carry toxic chemicals and heavy metals adsorbed to their surface', 'Potential endocrine disruption from plastic additives (phthalates, BPA)', 'Inflammatory responses in tissue', 'Recently found in human blood, lungs, and placentas'],
    removes: ['Reverse Osmosis — removes particles >0.0001 microns', 'Ultrafiltration membranes', 'NSF/ANSI 58 certified RO systems', 'Aquasana (specifically NSF 401 certified for microplastics)'],
    color: '#8b5cf6', icon: '🔬',
  },
  {
    name: 'Copper', symbol: 'Cu', category: 'Heavy Metal', severity: 'moderate',
    epaLimit: '1.3 mg/L (action level)', healthGoal: '1.3 mg/L',
    what: 'Copper enters drinking water primarily from corrosion of household copper plumbing pipes and fittings. It is most problematic in new plumbing (before a protective scale forms) and when water is acidic or low in mineral content (soft water), which is more corrosive to pipes.',
    sources: ['Corrosion of copper plumbing pipes in homes', 'Copper fittings and fixtures', 'More common with soft water or acidic water (low pH)', 'New plumbing installations before protective scale develops'],
    healthEffects: ['Gastrointestinal distress (nausea, vomiting, stomach cramps) at moderate levels', 'Liver and kidney damage from long-term high exposure', 'Wilson\'s disease worsening in genetically susceptible individuals', 'Metallic taste in water'],
    removes: ['Reverse Osmosis — removes >97%', 'NSF/ANSI 53 certified carbon block filters', 'Cation exchange (water softeners)', 'Distillation'],
    color: '#f59e0b', icon: '🪙',
  },
  {
    name: 'Radionuclides', symbol: 'U / Ra / α·β', category: 'Radioactive', severity: 'high',
    epaLimit: 'Combined Ra-226+228: 5 pCi/L; gross α: 15 pCi/L; uranium: 30 µg/L; β/photon: 4 mrem/yr',
    healthGoal: 'Zero where MCLG exists (varies by nuclide)',
    what: 'Radionuclides are unstable atoms that emit radiation as they decay. In drinking water the ones EPA regulates most often are uranium, combined radium-226 and radium-228, gross alpha activity, and certain beta/photon emitters. They usually come from natural rock and soil (especially in granite or phosphate regions), but can be concentrated by mining, milling, or oil and gas activity. You cannot taste, see, or smell them.',
    sources: ['Natural uranium and radium in bedrock and aquifers', 'Phosphate mining and fertilizer legacy areas', 'Oil and gas brine or produced-water pathways (regional)', 'Historical mill tailings or industrial releases (localized)', 'Some building materials and geology in the Southwest, Plains, and Northeast'],
    healthEffects: ['Increased lifetime cancer risk from long-term ingestion (primary concern)', 'Bone-seeking behavior for radium (skeletal dose)', 'Kidney stress from chemical toxicity of uranium (in addition to radiotoxicity)', 'Risk scales with concentration, exposure duration, and which nuclides are present'],
    removes: ['Reverse Osmosis — effective for uranium and many dissolved species', 'Ion exchange (specific resins for radium/uranium)', 'Specialized POU/POE systems designed for radionuclides', 'Distillation', 'Note: Standard pitcher carbon filters are not a reliable solution for radionuclides'],
    color: '#a855f7', icon: '☢️',
  },
  {
    name: 'Pesticides & herbicides', symbol: 'SOCs', category: 'Agricultural / industrial chemicals', severity: 'high',
    epaLimit: 'Per compound (e.g. atrazine 3 µg/L); many regulated under SDWA',
    healthGoal: 'Zero (MCLG) for several listed pesticides',
    what: 'This group includes synthetic organic chemicals used in farming, turf management, and pest control that can reach groundwater and surface water through runoff, spray drift, and leaching. EPA sets individual limits for specific pesticides (such as atrazine, 2,4-D, alachlor, and others) under the Safe Drinking Water Act. Presence depends heavily on land use, season, and your public water system’s source water.',
    sources: ['Agricultural runoff and field drainage', 'Lawn and golf-course applications', 'Spills, loading areas, and improper disposal', 'Leaching into shallow wells in agricultural regions', 'Surface water intakes downstream of farming or urban runoff'],
    healthEffects: ['Varies by compound — may include endocrine effects, liver/kidney stress, and long-term cancer risk for specific chemicals at high exposure', 'Chronic low-level mixture exposure is an active research area', 'Sensitive groups include infants, pregnant people, and those with liver disease'],
    removes: ['Reverse Osmosis — broad removal for many dissolved pesticides', 'NSF/ANSI 53 certified filters where certified for specific claims', 'Activated carbon (GAC) can reduce some pesticides; effectiveness is compound-specific', 'Distillation for many volatile and semi-volatile traces', 'Check NSF listings for the exact chemical you care about'],
    color: '#84cc16', icon: '🧴',
  },
  {
    name: 'Volatile organic compounds', symbol: 'VOCs', category: 'Solvents & fuel-related', severity: 'high',
    epaLimit: 'Per compound (e.g. benzene 5 µg/L; TCE 5 µg/L; PCE 5 µg/L; many others)',
    healthGoal: 'Zero (MCLG) for several VOCs',
    what: 'VOCs are carbon-based chemicals that evaporate easily at room temperature. In drinking water, common examples include benzene, trichloroethylene (TCE), tetrachloroethylene (PCE), vinyl chloride, and carbon tetrachloride. They usually enter water through industrial discharge, leaking underground storage tanks, landfills, or spills — not from normal chlorine disinfection (THMs are separate DBPs).',
    sources: ['Industrial solvents and degreasers', 'Leaking gas stations and underground storage tanks', 'Dry-cleaning chemicals (PCE)', 'Landfills and waste sites', 'Plumes migrating in groundwater toward wells or river intakes'],
    healthEffects: ['Liver, kidney, and nervous system injury (acute high doses)', 'Long-term cancer risk for benzene, TCE, vinyl chloride, and others at regulated levels', 'Some VOCs affect fetal development in animal studies', 'Showering can increase inhalation exposure for very volatile compounds'],
    removes: ['Reverse Osmosis — strong option for many VOCs', 'High-quality activated carbon (GAC or carbon block) — often very effective for VOCs', 'NSF/ANSI 53 certified systems with documented VOC reduction', 'Aeration (whole-house) can strip very volatile compounds in some cases', 'Distillation'],
    color: '#ec4899', icon: '💨',
  },
  {
    name: 'Cryptosporidium & Giardia', symbol: 'Cysts / oocysts', category: 'Microbial (protozoa)', severity: 'critical',
    epaLimit: 'Treatment technique — filtered systems must meet performance; no single “ppb” limit',
    healthGoal: 'Zero illness from waterborne pathogens (health-based goal)',
    what: 'These are microscopic parasites that form tough cysts (Giardia) or oocysts (Cryptosporidium) that survive in cold water. They cause gastrointestinal illness and are a major concern in surface-water supplies, especially after storms, agricultural runoff, or treatment upsets. Cryptosporidium is highly chlorine-resistant; preventing illness relies on filtration, disinfection with ozone/UV, or boiling, not chlorine alone.',
    sources: ['Human and animal fecal contamination of rivers and lakes', 'Sewage overflows and failing septic systems near wells or intakes', 'Agricultural runoff', 'Travel and daycare settings (person-to-person) — water is one exposure route', 'Private springs and surface-influenced wells without disinfection'],
    healthEffects: ['Profuse watery diarrhea (Cryptosporidium)', 'Gas, cramps, greasy diarrhea, and weight loss (Giardia)', 'Severe dehydration — risk highest for infants, elderly, and immunocompromised', 'Cryptosporidium can cause life-threatening illness in advanced HIV/AIDS (avoid any questionable water)'],
    removes: ['NSF/ANSI 53 or 58 certified filters with cyst reduction claims (absolute-rated ~1 µm or manufacturer-tested)', 'Reverse Osmosis — effective barrier', 'UV disinfection designed for microbiological inactivation (proper dose and flow)', 'Boiling for 1 minute (emergency or travel)', 'Note: Ordinary carbon-only pitchers are not a substitute for certified cyst reduction'],
    color: '#ef4444', icon: '🐛',
  },
];

const SEV_COLORS: Record<string, { bg: string; text: string; border: string; label: string }> = {
  critical: { bg: '#ef444415', text: '#ef4444', border: '#ef444430', label: 'Critical' },
  high:     { bg: '#f9731615', text: '#f97316', border: '#f9731630', label: 'High Risk' },
  moderate: { bg: '#f59e0b15', text: '#f59e0b', border: '#f59e0b30', label: 'Moderate' },
  low:      { bg: '#22d3ee15', text: '#22d3ee', border: '#22d3ee30', label: 'Low Risk' },
};

export default function ContaminantsPage() {
  const [open, setOpen] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const q = search.toLowerCase().trim();
  const filtered = CONTAMINANTS.filter(c =>
    !q ||
    c.name.toLowerCase().includes(q) ||
    c.category.toLowerCase().includes(q) ||
    c.symbol.toLowerCase().includes(q)
  );

  return (
    <div style={{ minHeight: '100vh', color: '#e2e8f0' }}>
      <style>{`
        .contam-hero {
          position: relative;
          width: 100%;
          height: 250px;
          overflow: hidden;
        }
        @media (min-width: 768px) {
          .contam-hero {
            height: 350px;
          }
        }
        .contam-intro-section {
          overflow: hidden;
        }
        .contam-intro-accent {
          display: block;
          width: 100%;
          max-width: 400px;
          height: auto;
          border-radius: 12px;
          margin: 0 0 16px;
          object-fit: cover;
        }
        @media (min-width: 768px) {
          .contam-intro-accent {
            float: right;
            width: 400px;
            max-width: 400px;
            margin: 0 0 16px 24px;
          }
        }
      `}</style>

      <SiteHeader variant="inner" showCta ctaLabel="Check My ZIP →" />

      <section className="contam-hero" aria-label="Water contaminants guide">
        <Image
          src={HERO_IMAGE}
          alt={HERO_ALT}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
          }}
          aria-hidden
        />
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            height: '100%',
            maxWidth: 960,
            margin: '0 auto',
            padding: '0 24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(26px, 5vw, 38px)',
              fontWeight: 900,
              color: '#f1f5f9',
              lineHeight: 1.15,
              margin: '0 0 12px',
              textShadow: '0 2px 12px rgba(0,0,0,0.4)',
            }}
          >
            Water Contaminants Guide
          </h1>
          <p
            style={{
              fontSize: 'clamp(15px, 2.5vw, 18px)',
              color: '#e2e8f0',
              lineHeight: 1.55,
              margin: 0,
              maxWidth: 560,
              textShadow: '0 1px 8px rgba(0,0,0,0.35)',
            }}
          >
            What&apos;s really in your drinking water — and what to do about it
          </p>
        </div>
      </section>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 20px 80px' }}>
        <div className="contam-intro-section" style={{ marginBottom: 64 }}>
          <Image
            src={HERO_IMAGE}
            alt={HERO_ALT}
            width={400}
            height={267}
            className="contam-intro-accent"
            style={{ objectFit: 'cover' }}
          />
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0891b2', letterSpacing: 3, marginBottom: 12 }}>EPA DATA · HEALTH RESEARCH · INDEPENDENT TESTING</div>
          <p style={{ fontSize: 17, color: '#cbd5e1', lineHeight: 1.8, margin: 0 }}>
            What each contaminant is, where it comes from, what it does to your body, and exactly what removes it — based on data from 5 EPA databases and independent health research.
          </p>
        </div>

        <section aria-labelledby="wc-contam-data-heading" style={{ marginBottom: 56 }}>
          <h2 id="wc-contam-data-heading" style={{ fontSize: 20, fontWeight: 800, color: '#f1f5f9', margin: '0 0 8px' }}>
            Nationwide monitoring data
          </h2>
          <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7, margin: '0 0 14px' }}>
            These pages use packaged EPA files — UCMR5 ({getUcmrSnapshotLabel()} EPA final dataset) and Lead and Copper
            Rule 90th percentiles. We skip chemicals we cannot back with that data. {getUtilityDataAsOfLine()}.
            Page updated Dec 2026.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
            {CONTAMINANT_HUB_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  display: 'block',
                  padding: '14px 16px',
                  background: '#0d2240',
                  border: '1px solid #1a3a5c',
                  borderRadius: 10,
                  textDecoration: 'none',
                }}
              >
                <div style={{ fontSize: 16, fontWeight: 800, color: '#67e8f9', marginBottom: 4 }}>{link.name}</div>
                <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>{link.blurb}</div>
              </Link>
            ))}
          </div>
        </section>

        <div style={{ textAlign: 'center', marginBottom: 72 }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search contaminants (e.g. Lead, PFAS, Chlorine...)"
            style={{ width: '100%', maxWidth: 460, padding: '14px 18px', background: '#0d2545', border: '1px solid #0f2d40', borderRadius: 10, color: '#f1f5f9', fontSize: 15, outline: 'none' }}
          />
        </div>

        <div style={{ fontSize: 13, color: '#94a3b8', marginBottom: 20 }}>Showing {filtered.length} of {CONTAMINANTS.length} contaminants</div>

        {filtered.map(c => {
          const sev = SEV_COLORS[c.severity];
          const isOpen = open === c.name;
          return (
            <div key={c.name} style={{ background: '#0d2240', border: '1px solid #0f2336', borderRadius: 14, marginBottom: 12, overflow: 'hidden', boxShadow: '0 2px 16px #00000044' }}>

              {/* Summary row — always visible */}
              <button
                onClick={() => setOpen(isOpen ? null : c.name)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
              >
                <span style={{ fontSize: 28, flexShrink: 0 }}>{c.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontSize: 18, fontWeight: 700, color: '#f1f5f9' }}>{c.name}</span>
                    <span style={{ fontSize: 13, color: '#cbd5e1' }}>{c.symbol}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: sev.bg, color: sev.text, border: `1px solid ${sev.border}` }}>{sev.label}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: '#cbd5e1' }}>{c.category}</span>
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>EPA Limit: <strong style={{ color: '#cbd5e1' }}>{c.epaLimit}</strong></span>
                  </div>
                  {/* Always-visible excerpt — indexed by search engines */}
                  <p style={{ margin: 0, fontSize: 13, color: '#a8b4c4', lineHeight: 1.5, maxWidth: 640 }}>{c.what.slice(0, 160)}{c.what.length > 160 ? '…' : ''}</p>
                </div>
                <span style={{ fontSize: 18, color: '#94a3b8', flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▾</span>
              </button>

              {/* Expanded detail */}
              {isOpen && (
                <div style={{ padding: '0 22px 24px', borderTop: '1px solid #0f2336' }}>
                  <div style={{ paddingTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>

                    <Section title="What Is It?" color={c.color}>
                      <p style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.75 }}>{c.what}</p>
                    </Section>

                    <Section title="Where Does It Come From?" color={c.color}>
                      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {c.sources.map(s => <li key={s} style={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.6 }}>{s}</li>)}
                      </ul>
                    </Section>

                    <Section title="Health Effects" color="#ef4444">
                      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {c.healthEffects.map(h => <li key={h} style={{ fontSize: 14, color: '#fca5a5', lineHeight: 1.6 }}>{h}</li>)}
                      </ul>
                    </Section>

                    <Section title="What Removes It?" color="#22d3ee">
                      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {c.removes.map(r => <li key={r} style={{ fontSize: 14, color: '#67e8f9', lineHeight: 1.6 }}>{r}</li>)}
                      </ul>
                    </Section>
                  </div>

                  <div style={{ marginTop: 18, padding: '12px 16px', background: '#091825', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <span style={{ fontSize: 13, color: '#cbd5e1' }}>Health goal (MCLG): <strong style={{ color: '#cbd5e1' }}>{c.healthGoal}</strong></span>
                    <Link href="/" style={{ padding: '8px 18px', background: 'linear-gradient(135deg,#0891b2,#06b6d4)', borderRadius: 7, color: '#fff', fontSize: 13, fontWeight: 700 }}>
                      Check My Water for {c.name} →
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SiteTrustedFilterPicks />
    </div>
  );
}

function Section({ title, color, children }: { title: string; color: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#091825', borderRadius: 10, padding: '14px 16px' }}>
      <div style={{ fontSize: 13, fontWeight: 700, color, letterSpacing: 1, marginBottom: 10, textTransform: 'uppercase' }}>{title}</div>
      {children}
    </div>
  );
}
