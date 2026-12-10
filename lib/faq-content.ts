import { SITE_UCMR5_PFAS_SYSTEM_COUNT } from '@/lib/site-stats';

export const FAQ_PAGE_URL = 'https://watercheckup.com/faq';

export type FaqItem = {
  q: string;
  a: string;
  links?: { href: string; label: string }[];
};

export type FaqSection = {
  category: string;
  items: FaqItem[];
};

export const FAQ_SECTIONS: FaqSection[] = [
  {
    category: 'Understanding Your Water',
    items: [
      {
        q: 'Is my tap water safe to drink?',
        a: 'Most U.S. tap water meets EPA legal standards — but "meeting standards" is not the same as being free of contaminants. EPA limits are set based on what\'s technically and economically feasible to achieve, not always what\'s safest for health. The EPA\'s own Maximum Contaminant Level Goals (MCLGs), which represent the health-ideal level, are often zero for the same contaminants that have a non-zero legal limit. Independent organizations like the Environmental Working Group (EWG) regularly find contaminants in compliant tap water at levels above what independent health scientists consider safe. Enter your ZIP code on our home page to see exactly what EPA data shows for your water system.',
      },
      {
        q: 'What is TDS and does it matter?',
        a: 'TDS stands for Total Dissolved Solids — it measures everything dissolved in your water, including minerals (calcium, magnesium, sodium), salts, and metals. A high TDS reading alone does not mean your water is unsafe — most TDS is made up of healthy minerals. However, TDS can include harmful contaminants like lead, arsenic, or nitrates. A TDS meter is a useful screening tool, but it cannot tell you what specific contaminants are present. For that, you need water testing or an EPA water quality report. The EPA secondary standard for TDS is 500 mg/L for aesthetic reasons (taste, odor).',
      },
      {
        q: 'How do I read my water quality report (Consumer Confidence Report)?',
        a: 'Every public water system in the U.S. must publish an annual Consumer Confidence Report (CCR) by July 1st each year. You can request it from your public water system or find it online. Key things to look for: (1) Any contaminants that exceed EPA action levels or MCLs — these are flagged violations. (2) Contaminants that are close to (but don\'t exceed) limits — these are still concerning. (3) The difference between the MCL (legal limit) and the MCLG (health goal) — a wide gap indicates a known health risk. (4) Detection of PFAS, lead, or nitrates — even at compliant levels, these warrant filtration. Our site pulls this EPA data automatically when you enter your ZIP code.',
      },
      {
        q: 'What is the difference between the MCL and the MCLG?',
        a: 'The MCLG (Maximum Contaminant Level Goal) is what the EPA considers safe for health with no margin of risk — it is set purely on health science. The MCL (Maximum Contaminant Level) is the enforceable legal limit — it is set based on what\'s achievable with the best available technology at a reasonable cost. For many of the most dangerous contaminants — including lead, arsenic, PFAS, and chromium-6 — the MCLG is zero, meaning no safe level exists. But the legal MCL allows detectable amounts because removing them completely is difficult. This gap is why filtering your water even when it "passes" EPA standards makes sense.',
      },
      {
        q: 'Why does my tap water smell or taste like chlorine?',
        a: 'Public water systems add chlorine or chloramine to disinfect water as it travels through pipes — a small residual keeps bacteria from growing in the distribution system. A strong bleach-like smell usually means more disinfectant is present (often after maintenance, line flushing, or summer algae control). It does not automatically mean your water is unsafe, but it can irritate skin and lungs in the shower and affect taste. Carbon filters and shower filters reduce chlorine and chloramine at the tap; your Consumer Confidence Report lists which disinfectant your system uses.',
      },
      {
        q: 'What is chloramine, and how is it different from chlorine?',
        a: 'Chloramine is chlorine combined with ammonia. Many large systems switched to chloramine because it lasts longer in long distribution mains and produces fewer regulated disinfection byproducts than free chlorine in some cases. Chloramine is harder to remove than chlorine — standard carbon needs longer contact time or catalytic carbon. If your public water system uses chloramine, check filter labels for chloramine reduction claims and NSF certification where applicable.',
      },
      {
        q: 'What are disinfection byproducts (THMs and HAAs)?',
        a: 'When chlorine or chloramine reacts with natural organic matter in water, it forms disinfection byproducts (DBPs), including trihalomethanes (THMs) and haloacetic acids (HAAs). Long-term exposure to high levels is linked to cancer risk in epidemiological studies. EPA regulates total THMs and HAAs as group limits. Carbon filtration and RO reduce many DBPs. Your CCR lists DBP results — they often matter more than the chlorine taste alone.',
      },
    ],
  },
  {
    category: 'Choosing a Filter',
    items: [
      {
        q: 'Does reverse osmosis remove PFAS?',
        a: 'Yes. Reverse osmosis systems with a listed PFOA/PFOS reduction claim under NSF/ANSI 58 or NSF/ANSI 53 reduce PFAS at the drinking tap. NSF/ANSI 58 alone is the reverse-osmosis standard; it does not automatically certify PFAS reduction. Check the listing and replace prefilters and the membrane on schedule.',
        links: [{ href: '/does-reverse-osmosis-remove-pfas', label: 'Does reverse osmosis remove PFAS?' }],
      },
      {
        q: 'What is the difference between a carbon filter and a reverse osmosis (RO) system?',
        a: 'Carbon filters (activated carbon or carbon block) work by adsorption — contaminants stick to the surface of the carbon as water flows through. They are excellent at removing chlorine, chloramine, VOCs, taste, odor, and some heavy metals. However, they cannot remove nitrates, fluoride, most PFAS, TDS, or dissolved minerals. Reverse Osmosis (RO) forces water through a semi-permeable membrane with pores so small (0.0001 microns) that only water molecules pass through. RO removes 95–99%+ of virtually all dissolved contaminants including lead, arsenic, nitrates, fluoride, PFAS, TDS, bacteria, and more. RO systems are the gold standard for comprehensive drinking water purification.',
      },
      {
        q: 'Do I need a whole-house filter or an under-sink filter?',
        a: 'It depends on your goals. An under-sink RO system provides the purest possible water at your kitchen tap for drinking and cooking — it is the most comprehensive solution for what you consume. A whole-house system (also called a Point of Entry or POE system) treats all the water entering your home — every tap, shower, washing machine, and appliance. Whole-house systems are ideal if you have chlorine, chloramine, sediment, or iron issues affecting your appliances, plumbing, skin, and hair throughout the house. The best setup is both: a whole-house carbon filter for general protection + an under-sink RO for drinking water.',
      },
      {
        q: 'Do shower filters really work? Is filtering shower water important?',
        a: 'Yes — and it is often overlooked. A 10-minute hot shower can expose you to more chlorine (through inhalation of steam) than drinking 8 glasses of water from the same supply. Chlorine and chloramine vaporize easily in hot water and are absorbed through the lungs and skin. Studies have linked long-term inhalation of chlorinated shower steam to respiratory issues and an increased risk of bladder cancer. Shower filters remove 70–95% of chlorine and chloramine, resulting in softer skin, less hair damage, reduced respiratory irritation, and better air quality in your bathroom. They are especially important for people with sensitive skin, eczema, asthma, or young children.',
      },
      {
        q: 'What is a quick-change (encapsulated) filter and why is it better?',
        a: 'Traditional filter housings require you to unscrew a large plastic housing by hand (or with a wrench), pull out the old filter cartridge, and insert a new one — often a messy, frustrating process. Quick-change or encapsulated filters are all-in-one sealed cartridges that twist or click in and out in seconds, with no mess, no contact with the old filter, and no risk of cross-contamination. Brands like Waterdrop, Aquasana, and some iSpring models use this design. On our site, products marked with the ⚡ Quick-Change badge use this superior filter replacement method.',
      },
      {
        q: 'How often should I change my water filter?',
        a: 'It depends on the filter type and your water quality: Pitcher filters (Brita, PUR, ZeroWater): every 2–3 months or per manufacturer guidelines. Under-sink RO pre/post-carbon filters: every 6–12 months. RO membranes: every 2–3 years with normal use. Whole-house carbon filters: every 6 months to 6 years depending on the system (many premium units advertise 5–10 year media life — check your model). Shower filters: every 6 months or 10,000–15,000 gallons. If you notice a change in taste, odor, or your TDS reading rises significantly, change the filter sooner. Always follow the manufacturer schedule — an overdue filter can actually begin releasing contaminants back into the water.',
      },
      {
        q: 'What does NSF or WQA certification mean on a filter?',
        a: 'NSF International (now often referenced as NSF/ANSI standards) and the Water Quality Association (WQA) are independent bodies that test whether treatment devices actually meet published standards for structural integrity and contaminant reduction. A label that only says "NSF-style" or "tested to NSF" is not the same as official certification — look for a specific standard number (e.g., 42, 53, 58, 401) and verify on the NSF or WQA database when in doubt. Certification ties marketing claims to repeatable lab results.',
      },
      {
        q: 'I rent my home — can I still use a good water filter?',
        a: 'Yes. Pitchers, countertop RO units, and faucet-mounted filters usually need no permanent plumbing changes. Traditional under-sink RO may require drilling and T-valves; some landlords allow it with approval, and others prefer removable options. Document any installation in writing if you alter plumbing. For drinking and cooking, a countertop or pitcher certified for your concerns (lead, PFAS, etc.) is often the best no-permission path.',
      },
      {
        q: 'Do UV (ultraviolet) purifiers remove lead, PFAS, or nitrates?',
        a: 'UV is excellent at inactivating bacteria, viruses, and some cysts — it is not a chemical removal technology. It does not remove dissolved metals, PFAS, nitrates, hardness, or chlorine. UV is often paired with sediment and carbon prefilters, and sometimes with RO, in well-water or rainwater systems. Match the technology to the contaminant: for lead, PFAS, or nitrates, rely on certified carbon, RO, or other media designed for those pollutants.',
      },
    ],
  },
  {
    category: 'Specific Contaminants',
    items: [
      {
        q: 'What is PFAS and why is it so dangerous?',
        a: 'PFAS (Per- and Polyfluoroalkyl Substances) are a group of over 12,000 man-made chemicals used in non-stick cookware (Teflon), firefighting foam, food packaging, stain-resistant fabrics, and industrial processes since the 1940s. They are called "forever chemicals" because the carbon-fluorine bond — one of the strongest in chemistry — never breaks down in the environment or the human body. PFAS accumulate in your body over time. Health effects include kidney and testicular cancer, thyroid disruption, immune suppression (including reduced vaccine effectiveness), high cholesterol, and developmental problems in children. In 2024, the EPA set the first-ever enforceable limit for PFAS in drinking water at 4 parts per trillion. Standard carbon pitcher filters do NOT effectively remove PFAS — you need a reverse osmosis system or a specifically PFAS-certified activated carbon system.',
      },
      {
        q: 'Do I need to worry about lead in my water if I live in a newer home?',
        a: 'Possibly, yes. The 1986 Safe Drinking Water Act banned lead solder and reduced lead content in plumbing materials — but "lead-free" under federal law still allows up to 8% lead in faucets and fixtures (revised to 0.25% in 2014 under the Reduction of Lead in Drinking Water Act). Additionally, lead service lines — the pipes connecting your home to the main water supply — can still be made of lead in many cities, regardless of when your home was built. Chicago, for example, has over 400,000 lead service lines still in use. The only way to know is to check your local public water system\'s lead service line map or get your water tested. Lead is colorless, odorless, and tasteless — impossible to detect without a test.',
      },
      {
        q: 'Can filters remove fluoride?',
        a: 'Standard activated carbon filters (like Brita and most pitchers) do NOT remove fluoride. To remove fluoride you need: Reverse Osmosis (removes 90–95%), Activated Alumina filters (removes 90%+), Bone char carbon filters, or Distillation. If fluoride removal is your goal, an RO system is the most practical and effective solution. The EPA\'s MCL for fluoride is 4 mg/L, while the optimal level added by public water systems is 0.7 mg/L. Most concerns about fluoride involve long-term overconsumption from multiple sources (water + supplements + dental products) particularly in children whose teeth are developing.',
      },
      {
        q: 'Is bottled water safer than tap water?',
        a: 'Not necessarily — and often no. Bottled water is regulated by the FDA, not the EPA, and FDA standards are actually less strict in some areas. About 25–45% of bottled water is simply filtered tap water (including some major brands). Bottled water is not required to disclose its contaminant testing results to consumers, while public water systems must publish annual Consumer Confidence Reports. Additionally, plastic bottles can leach BPA and phthalates into the water, particularly when stored in heat. A certified home filter system provides water that is equal to or better than most bottled water at a fraction of the cost — typically $0.10–$0.25 per gallon vs. $1–$3 per gallon for bottled.',
      },
      {
        q: 'What are nitrates, and who is most at risk?',
        a: 'Nitrates (NO₃) often enter groundwater from fertilizer, septic systems, and animal agriculture. The EPA MCL is 10 mg/L as nitrogen — primarily to protect infants under six months, who can develop methemoglobinemia ("blue baby syndrome"), which impairs oxygen carrying in blood. Pregnant women and people with certain health conditions should also take nitrate seriously. Boiling does not remove nitrates — it can concentrate them. Reverse osmosis, ion exchange, and distillation are standard treatment approaches.',
      },
      {
        q: 'What is chromium-6, and how do I reduce it?',
        a: 'Chromium-6 (hexavalent chromium) is a toxic form of chromium associated with industrial pollution and some natural geology — it gained attention from the Erin Brockovich case. The EPA regulates total chromium in drinking water; California previously set a separate public health goal for chromium-6 that influenced public awareness. Not all carbon filters remove chromium-6 reliably; reverse osmosis is the most common residential approach for reducing dissolved hexavalent chromium. Check your water report for total chromium detections and use certified equipment if levels concern you.',
      },
    ],
  },
  {
    category: 'Our Data & Methodology',
    items: [
      {
        q: 'Why does EWG flag contaminants that WaterCheckup shows as within EPA limits?',
        a: "EWG's Tap Water Database compares utility-reported averages to EWG's own health guidelines. WaterCheckup reports EPA legal limits and monitoring records. A result can exceed an EWG guideline while remaining at or below the EPA legal limit. Neither site is a test of your kitchen tap.",
        links: [{ href: '/watercheckup-vs-ewg', label: 'WaterCheckup vs EWG explainer' }],
      },
      {
        q: 'Where does WaterCheckup\'s data come from?',
        a: `WaterCheckup pulls from six authoritative data sources — five from the EPA and one from the Environmental Working Group (EWG). (1) EPA Violation Records — live violation history and system data for 150,000+ community water systems via the EPA Envirofacts API. (2) EPA PFAS Testing Data — federal PFAS monitoring results from 2023–2025 covering ${SITE_UCMR5_PFAS_SYSTEM_COUNT} water systems, the most comprehensive PFAS dataset ever collected. (3) EPA Enforcement History — inspection records, formal actions, and penalty data from the EPA enforcement database. (4) EPA Lead Tap Sampling — actual measured lead levels at the tap from EPA Lead & Copper Rule testing. (5) EPA Lead Pipe Inventory — federal lead service line inventory data, which all US public water systems were required to publish as of October 2024. (6) EWG Health Guidelines — the Environmental Working Group\'s independent health benchmarks, which are stricter than EPA legal limits and used to flag contaminants that are legal but still a concern. Your ZIP code is matched to your specific water system and all available data is combined into a single free report.`,
      },
      {
        q: 'How is the Water Safety Score calculated?',
        a: 'The Water Safety Score (0–88) blends EPA violation history, PFAS UCMR5 detections, hardness, and contaminants above health guidelines — not legal compliance alone. City and ZIP lookups use the same formula, so you see one grade everywhere. Scores in the A range (~80+) reflect relatively clean profiles; the B–C range flags hardness, PFAS, or metals worth filtering; D and below indicate stacked risks or MCL violations. A higher score still does not mean you should skip filtration — it means fewer documented concerns in the federal data we show, not contaminant-free water at your tap.',
        links: [{ href: '/methodology', label: 'Full data sources & scoring methodology' }],
      },
      {
        q: 'Why is the highest score 88, not 100?',
        a: 'We cap the scale at 88 because no public water system is "perfect" in real-world use. Even excellent utilities add chlorine or chloramine, form disinfection byproducts, and may show trace detections in federal monitoring. The score also reflects your public water system — not what happens inside your home. Water can pick up lead, copper, or sediment from service lines and building plumbing on the way to your faucet, which annual utility reports cannot fully predict. Reserving the top of the scale avoids implying that an 88/88 report means you never need a filter or home testing.',
      },
      {
        q: 'What is the UCMR, and why does it show up in my report?',
        a: 'The Unregulated Contaminant Monitoring Rule (UCMR) is an EPA program that requires large and representative sets of public water systems to test for contaminants not yet fully regulated — so officials can decide if future rules are needed. UCMR data is why you sometimes see PFAS, chromium-6, or other "emerging" contaminants in reports before they become enforceable standards. A detection in UCMR does not always mean a violation; it means the substance was found at measurable levels during the monitoring cycle.',
      },
      {
        q: 'Is WaterCheckup affiliated with the EPA or my public water system?',
        a: 'No. WaterCheckup is an independent consumer tool. We aggregate publicly available EPA and other third-party datasets to make them easier to read; we do not speak for the EPA, your state regulator, or your water provider. Always confirm critical decisions (health, pregnancy, infants, legal compliance) with your public water system, a certified lab, or a licensed professional. Official enforcement and billing questions belong to your water system directly.',
      },
      {
        q: 'How do I compare the best tap water by city?',
        a: 'Use the rankings table to compare best tap water by city and by state (it defaults to best rank first). The worst-cities list ranks the lowest Water Safety Scores among tracked metros. Both use EPA monitoring and our city profiles — not a test of your kitchen faucet.',
        links: [
          { href: '/rankings', label: 'Best tap water by city rankings' },
          { href: '/worst-cities', label: 'Worst drinking water by city' },
        ],
      },
      {
        q: 'Where can I get well water testing in Gaithersburg, MD?',
        a: 'Most in-town Gaithersburg addresses are on WSSC city water, not a private well. If you are on a well, use a Maryland Department of the Environment certified drinking-water lab and test bacteria and nitrate at least yearly. Montgomery County DPS (240-777-0311) handles well permits; it does not replace homeowner testing. The Gaithersburg city page walks through well vs municipal testing.',
        links: [{ href: '/water/gaithersburg', label: 'Gaithersburg well vs city water testing' }],
      },
      {
        q: 'Why is Parkersburg, WV in PFAS discussions?',
        a: 'Parkersburg Utility Board (PWSID WV3305407) is in the Ohio River PFOA corridor associated with DuPont’s Washington Works plant. Nearby Lubeck PSD is a separate supplier — do not mix their results. The city report is a historical EPA snapshot, not a current tap test.',
        links: [{ href: '/water/parkersburg', label: 'Parkersburg tap water report' }],
      },
    ],
  },
];

/** Flat list for FAQPage JSON-LD */
export function faqSchemaEntities(): { name: string; text: string }[] {
  return FAQ_SECTIONS.flatMap((section) =>
    section.items.map((item) => ({
      name: item.q,
      text: item.links?.length
        ? `${item.a} More: https://watercheckup.com${item.links[0].href}`
        : item.a,
    }))
  );
}
