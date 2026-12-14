'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import type { StateRankingRowSerializable } from '@/lib/water-rankings';

type SortKey = 'worstFirst' | 'rank' | 'state' | 'grade' | 'atRisk' | 'safe' | 'worst';

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'worstFirst', label: 'Worst first' },
  { key: 'rank', label: 'Best rank' },
  { key: 'state', label: 'State' },
  { key: 'grade', label: 'Grade' },
  { key: 'atRisk', label: 'Cities at risk' },
  { key: 'safe', label: 'No UCMR5 flag' },
  { key: 'worst', label: 'Worst contaminant' },
];

function defaultDir(key: SortKey): number {
  return key === 'atRisk' || key === 'safe' || key === 'worstFirst' ? -1 : 1;
}

const thBase: CSSProperties = {
  padding: '12px 10px',
  color: '#cbd5e1',
  fontWeight: 800,
  fontSize: 13,
  letterSpacing: 0.8,
  borderBottom: '1px solid #1a3a5c',
  textAlign: 'left',
  cursor: 'pointer',
  userSelect: 'none',
  whiteSpace: 'nowrap',
};

function compare(a: StateRankingRowSerializable, b: StateRankingRowSerializable, key: SortKey, dir: number): number {
  let va: string | number;
  let vb: string | number;
  switch (key) {
    case 'worstFirst':
      va = a.totalCities === 0 ? Number.NEGATIVE_INFINITY : a.pctAtRisk;
      vb = b.totalCities === 0 ? Number.NEGATIVE_INFINITY : b.pctAtRisk;
      break;
    case 'rank':
      va = a.rank;
      vb = b.rank;
      break;
    case 'state':
      va = a.stateName;
      vb = b.stateName;
      break;
    case 'grade': {
      const order = (g: string) => {
        if (g === '—') return -1;
        const m: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, F: 4 };
        return m[g] ?? 99;
      };
      va = order(a.grade);
      vb = order(b.grade);
      break;
    }
    case 'atRisk':
      va = a.citiesAtRisk;
      vb = b.citiesAtRisk;
      break;
    case 'safe':
      va = a.citiesSafe;
      vb = b.citiesSafe;
      break;
    case 'worst':
      va = a.worstContaminant;
      vb = b.worstContaminant;
      break;
    default:
      return 0;
  }
  if (typeof va === 'number' && typeof vb === 'number') {
    if (va !== vb) return dir * (va - vb);
    return a.stateName.localeCompare(b.stateName);
  }
  const s = String(va).localeCompare(String(vb));
  if (s !== 0) return dir * s;
  return a.rank - b.rank;
}

export function RankingsTable({ rows }: { rows: StateRankingRowSerializable[] }) {
  const [sortKey, setSortKey] = useState<SortKey>('worstFirst');
  const [sortDir, setSortDir] = useState(-1);

  const sorted = useMemo(() => {
    const out = [...rows];
    out.sort((a, b) => compare(a, b, sortKey, sortDir));
    return out;
  }, [rows, sortKey, sortDir]);

  function header(label: string, key: SortKey) {
    const active = sortKey === key;
    return (
      <th
        style={{ ...thBase, color: active ? '#67e8f9' : '#cbd5e1' }}
        onClick={() => {
          if (sortKey === key) setSortDir((d) => -d);
          else {
            setSortKey(key);
            setSortDir(defaultDir(key));
          }
        }}
      >
        {label}
        {active ? (sortDir > 0 ? ' ▲' : ' ▼') : ''}
      </th>
    );
  }

  return (
    <div className="wc-rankings-wrap">
    <div className="wc-rankings-sort">
      <label htmlFor="wc-rankings-sort-key">Sort by</label>
      <select
        id="wc-rankings-sort-key"
        value={sortKey}
        onChange={(event) => {
          const key = event.target.value as SortKey;
          setSortKey(key);
          setSortDir(defaultDir(key));
        }}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.key} value={option.key}>
            {option.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        className="wc-rankings-sort-dir"
        onClick={() => setSortDir((dir) => -dir)}
        aria-label={sortDir > 0 ? 'Sort descending' : 'Sort ascending'}
      >
        {sortDir > 0 ? 'Ascending' : 'Descending'}
      </button>
    </div>
    <div className="wc-rankings-table-scroll" style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #1a3a5c' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: '#071828' }}>
            {header('RANK', 'rank')}
            {header('STATE', 'state')}
            {header('GRADE', 'grade')}
            {header('CITIES AT RISK', 'atRisk')}
            {header('NO UCMR5 FLAG*', 'safe')}
            {header('WORST CONTAMINANT', 'worst')}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.stateAbbr} style={{ borderBottom: '1px solid #0f2336' }}>
              <td style={{ padding: '11px 10px', color: '#cbd5e1', fontWeight: 700 }}>{r.rank}</td>
              <td style={{ padding: '11px 10px' }}>
                {r.totalCities > 0 ? (
                  <Link prefetch href={`/water/state/${r.stateSlug}`} style={{ color: '#f1f5f9', fontWeight: 700, textDecoration: 'none' }}>
                    {r.stateName}
                  </Link>
                ) : (
                  <span style={{ color: '#a8b4c4' }}>{r.stateName}</span>
                )}
                <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 2 }}>
                  {r.totalCities > 0 ? `${r.totalCities} tracked` : 'No city data'}
                </div>
              </td>
              <td style={{ padding: '11px 10px' }}>
                <span style={{ fontWeight: 900, color: r.gradeColor, fontSize: 15 }}>{r.grade}</span>
                {r.totalCities > 0 && (
                  <span style={{ fontSize: 13, color: '#a8b4c4', marginLeft: 6 }}>({r.pctAtRisk}% at risk)</span>
                )}
              </td>
              <td style={{ padding: '11px 10px', color: r.citiesAtRisk > 0 ? '#f87171' : '#a8b4c4' }}>{r.citiesAtRisk}</td>
              <td style={{ padding: '11px 10px', color: '#67e8f9' }}>{r.citiesSafe}</td>
              <td style={{ padding: '11px 10px', color: '#cbd5e1', fontSize: 13 }}>{r.worstContaminant}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <ul className="wc-rankings-cards">
      {sorted.map((r) => (
        <li key={`card-${r.stateAbbr}`}>
          {r.totalCities > 0 ? (
            <Link prefetch href={`/water/state/${r.stateSlug}`} className="wc-rankings-card">
              <span className="wc-rankings-card-rank">#{r.rank}</span>
              <span className="wc-rankings-card-name">{r.stateName}</span>
              <span className="wc-rankings-card-grade" style={{ color: r.gradeColor }}>Grade {r.grade}</span>
              <span className="wc-rankings-card-meta">
                {r.citiesAtRisk} at risk · {r.citiesSafe} with no UCMR5 flag · {r.worstContaminant}
              </span>
            </Link>
          ) : (
            <div className="wc-rankings-card wc-rankings-card--muted">
              <span className="wc-rankings-card-rank">#{r.rank}</span>
              <span className="wc-rankings-card-name">{r.stateName}</span>
              <span className="wc-rankings-card-meta">No city data yet</span>
            </div>
          )}
        </li>
      ))}
    </ul>
    </div>
  );
}
