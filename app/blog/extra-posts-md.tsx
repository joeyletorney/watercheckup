import React from 'react';
import Link from 'next/link';
import type { Post } from './post-types';
import { blogPostDateFields } from '@/lib/blog-post-dates';
import { GetWaterTestedHere } from '@/components/GetWaterTestedHere';
import {
  ANNAPOLIS_CCR_URL,
  ANNE_ARUNDEL_CCR_URL,
  ANNE_ARUNDEL_WELLS_URL,
  CHESTERTOWN_CCR_URL,
  MDE_CERTIFIED_LABS_PAGE_URL,
  MDH_WELL_WATER_FEES_URL,
  UMD_EXTENSION_WATER_TESTING_URL,
} from '@/lib/city-water-testing';

const h2Style: React.CSSProperties = { fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: '56px 0 18px', lineHeight: 1.3 };
const h3Style: React.CSSProperties = { fontSize: 18, fontWeight: 700, color: '#e2e8f0', margin: '40px 0 14px' };
const pStyle: React.CSSProperties = { margin: '0 0 20px', color: '#cbd5e1', lineHeight: 1.85 };
const strongStyle: React.CSSProperties = { color: '#e2e8f0', fontWeight: 700 };
const calloutStyle: React.CSSProperties = { margin: '40px 0', padding: '18px 22px', background: '#0d2240', border: '1px solid #1a3a5c', borderRadius: 10, fontSize: 15, color: '#cbd5e1', lineHeight: 1.75 };
const linkStyle: React.CSSProperties = { color: '#22d3ee', fontWeight: 600, textDecoration: 'none' };

function Guide({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} style={linkStyle}>
      {children}
    </Link>
  );
}

const SLUG = 'water-testing-annapolis-anne-arundel-chestertown-md';

export const EXTRA_POSTS_MD: Record<string, Post> = {
  [SLUG]: {
    title: 'Water Testing in Annapolis, Anne Arundel & Chestertown',
    excerpt:
      'How to get water tested in Annapolis, Anne Arundel County, and Chestertown, MD: city vs well, MDE labs, and mail-in kits. We do not sell tests.',
    seo: {
      title: 'Water Testing in Annapolis, Anne Arundel & Chestertown',
      description:
        'How to get water tested in Annapolis, Anne Arundel County, and Chestertown, MD: city vs well, MDE labs, and mail-in kits. We do not sell tests.',
      canonical: `https://watercheckup.com/blog/${SLUG}`,
    },
    ...blogPostDateFields(SLUG, '2026-12-04'),
    readTime: '11 min read',
    badge: 'Testing',
    badgeColor: '#2dd4bf',
    topPicks: [],
    faq: [
      {
        q: 'Where can I get water testing in Annapolis, MD?',
        a: 'If you pay a City of Annapolis water bill, start with the free ZIP-code snapshot on this site and the city’s 2025 Water Quality Report. For a kitchen-tap result, use a laboratory on the Maryland Department of the Environment certified drinking-water lab list. The city’s 2025 report points lead questions to the Water Plant Superintendent at 410-260-3433. WaterCheckup is not a lab and does not sell tests.',
      },
      {
        q: 'Is Annapolis city water from wells?',
        a: 'Yes. The City of Annapolis 2025 Water Quality Report says the public supply is drawn from eight wells drilled into confined aquifers. That is still municipal water: the city treats and monitors it. A private household well in Anne Arundel County is a different supply and needs its own certified-lab tests.',
      },
      {
        q: 'Where can I get city water testing in Anne Arundel County?',
        a: 'Confirm the supplier with a ZIP-code lookup first. Anne Arundel County Department of Public Works publishes drinking-water quality reports for county-served customers. Maryland City is a named community system in federal records — not every county address is on that system. For a household tap sample, use an MDE-certified lab. WaterCheckup does not sell tests.',
      },
      {
        q: 'What Chestertown MD water testing company should I use?',
        a: 'WaterCheckup is not a testing company. Use a laboratory on the Maryland Department of the Environment certified drinking-water lab list, and confirm it is certified for the analytes you need. The Town of Chestertown 2025 Consumer Confidence Report says residents concerned about lead can contact Chestertown at 410-778-0500.',
      },
      {
        q: 'Do private wells in Anne Arundel County need different tests than city water?',
        a: 'Yes. Public systems publish a Consumer Confidence Report; private wells do not. University of Maryland Extension recommends bacteria and nitrate at least yearly on wells, plus a broader panel every few years or after flooding, a new well, or a change in taste or color. New wells need a Certificate of Potability through the county Health Department.',
      },
    ],
    content: (
      <>
        <GetWaterTestedHere variant="city" page={`blog-${SLUG}`} maryland headingLevel="h2" />
        <div style={calloutStyle}>
          <strong style={strongStyle}>Short answer. </strong>
          Annapolis, Anne Arundel County, and Chestertown are not one water system. City of Annapolis customers are on treated municipal groundwater. Other Anne Arundel addresses may be on county or community water, or on a private well. Chestertown town water is a public groundwater system. A Consumer Confidence Report is not a test of your kitchen faucet. Use a Maryland-certified lab — or a mail-in panel that uses drinking-water methods — when you need an address-level result. WaterCheckup is not a lab and does not sell tests.
        </div>
        <p style={pStyle}>
          This guide uses only the utilities, contacts, and lab programs already documented in Maryland’s public reports. If a lab or fee is not on those pages, it is not named here.
        </p>

        <h2 style={h2Style}>Who supplies tap water in these three places</h2>
        <h3 style={h3Style}>Annapolis (City of Annapolis)</h3>
        <p style={pStyle}>
          The{' '}
          <a href={ANNAPOLIS_CCR_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            City of Annapolis 2025 Annual Water Quality Report
          </a>{' '}
          says the public supply is drawn from eight wells drilled into confined aquifers. If you pay a city water bill, that is municipal water — treated and monitored by the city — not a backyard well. The same report is a system-wide summary. It is not a sample from your faucet. If you have questions about lead or other water quality issues, the report directs residents to the City of Annapolis Water Plant Superintendent at 410-260-3433. Ask the city whether a household sample is available and what it costs; this site does not quote a municipal fee.
        </p>
        <p style={pStyle}>
          Private household wells are a different supply. They are common in parts of Anne Arundel County outside city service. EPA municipal monitoring and the city CCR do not cover those wells.
        </p>
        <p style={pStyle}>
          Utility snapshot:{' '}
          <Guide href="/utilities/md/annapolis">Annapolis public water system report</Guide>
          . ZIP-code snapshot:{' '}
          <Guide href="/results/21401">21401 supplier report</Guide>
          .
        </p>

        <h3 style={h3Style}>Anne Arundel County (including Maryland City)</h3>
        <p style={pStyle}>
          City water testing in Anne Arundel County depends on which public water system serves the address.{' '}
          <a href={ANNE_ARUNDEL_CCR_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Anne Arundel County Department of Public Works publishes drinking-water quality reports
          </a>{' '}
          for county-served customers and can mail a copy via DPW Customer Relations at (410) 222-7582. Maryland City is a named community system in the federal inventory — confirm your PWSID with a ZIP-code lookup rather than assuming one county-wide grade.
        </p>
        <p style={pStyle}>
          Private wells are common in parts of Anne Arundel County. The{' '}
          <a href={ANNE_ARUNDEL_WELLS_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Anne Arundel County Health Department well and septic page
          </a>{' '}
          covers well permits and Certificates of Potability for new wells. Routine homeowner testing of an existing well goes through Maryland-certified laboratories. This site does not claim the county offers a free household kit for existing taps unless the Health Department confirms it when you call (410) 222-7193.
        </p>
        <p style={pStyle}>
          Utility snapshot:{' '}
          <Guide href="/utilities/md/maryland-city-anne-arundel-co">Maryland City–Anne Arundel Co. report</Guide>
          . ZIP-code snapshot:{' '}
          <Guide href="/results/20724">20724 supplier report</Guide>
          .
        </p>

        <h3 style={h3Style}>Chestertown (Town of Chestertown)</h3>
        <p style={pStyle}>
          Searches for a Chestertown MD water testing company usually want a certified laboratory — not a filter retailer. The{' '}
          <a href={CHESTERTOWN_CCR_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Town of Chestertown 2025 Consumer Confidence Report
          </a>{' '}
          is the system-wide summary. Federal records list the town supply as groundwater; that is still municipal water. The 2025 CCR states that if you are concerned about lead in your water and wish to have it tested, contact Chestertown at 410-778-0500. Ask the town whether a household sample is available and what it costs. The same report says a service-line inventory was submitted to MDE and is available upon request at that number.
        </p>
        <p style={pStyle}>
          Private wells outside town service are not in the town CCR.
        </p>
        <p style={pStyle}>
          Utility snapshot:{' '}
          <Guide href="/utilities/md/town-of-chestertown">Town of Chestertown report</Guide>
          . ZIP-code snapshot:{' '}
          <Guide href="/results/21620">21620 supplier report</Guide>
          .
        </p>

        <h2 style={h2Style}>How to get a certified test in Maryland</h2>
        <p style={pStyle}>
          For results you can use in real-estate, medical, or treatment decisions, use a laboratory certified by the{' '}
          <a href={MDE_CERTIFIED_LABS_PAGE_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Maryland Department of the Environment Laboratory Certification Program
          </a>
          . Certification is test-specific: a lab approved for bacteria is not automatically approved for PFAS. Confirm the lab accepts private samples and is certified for the analytes you need. This site does not name a “best” local lab because that list changes.
        </p>
        <p style={pStyle}>
          The{' '}
          <a href={MDH_WELL_WATER_FEES_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            Maryland Department of Health well-water lab page
          </a>{' '}
          publishes state-lab fees as a public lower bound. Commercial laboratories on the MDE list set their own prices. Confirm current prices and bottle instructions with the lab before you sample.
        </p>
        <p style={pStyle}>
          University of Maryland Extension’s{' '}
          <a href={UMD_EXTENSION_WATER_TESTING_URL} target="_blank" rel="noopener noreferrer" style={linkStyle}>
            water testing guidance
          </a>{' '}
          recommends total coliform, E. coli, and nitrate at least yearly on private wells, plus a broader panel initially or every few years, and after flooding, a new well, or a change in taste or color.
        </p>
        <p style={pStyle}>
          Mail-in kits are an option when you want a broader metals or PFAS panel and a lab that uses drinking-water methods. They are not a substitute for a Maryland-certified chain of custody when a contract or health decision requires one. See{' '}
          <Guide href="/blog/how-to-test-your-tap-water-mail-in-labs-explained">
            water testing near me: certified lab or mail-in kit
          </Guide>
          .
        </p>

        <h2 style={h2Style}>What to test for</h2>
        <p style={pStyle}>
          <strong style={strongStyle}>On city or town water: </strong>
          lead and copper (first-draw after water sits overnight, especially in pre-1986 plumbing), PFAS if you want address-level confirmation beyond utility monitoring, and hardness if scale or soap-scum is the complaint. Hardness is a comfort and appliance issue, not a toxicity test.
        </p>
        <p style={pStyle}>
          <strong style={strongStyle}>On a private well: </strong>
          bacteria and nitrate at least yearly, plus a broader panel — lead, copper, pH, hardness, and any local-concern metals — every few years or after flooding, a new well, or a change in taste or color. Match any filter to those documented results.
        </p>

        <h2 style={h2Style}>Related Maryland pages</h2>
        <p style={pStyle}>
          <Guide href="/water/state/maryland">Maryland tap water hub</Guide>
          {' · '}
          <Guide href="/water/baltimore">Baltimore water testing</Guide>
          {' · '}
          <Guide href="/water/gaithersburg">Gaithersburg well vs city testing</Guide>
          {' · '}
          <Guide href="/well">Private well testing guide</Guide>
        </p>
      </>
    ),
  },
};
