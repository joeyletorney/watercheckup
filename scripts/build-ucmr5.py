#!/usr/bin/env python3
"""Rebuild lib/ucmr5.json from EPA's UCMR5_All.txt.

Source zip: https://www.epa.gov/system/files/other-files/2023-08/ucmr5-occurrence-data.zip
Detected = AnalyticalResultsSign '='.
PFAS peaks stored in ppt (µg/L × 1000). Lithium stored in µg/L.
Sampled = every PWSID with any UCMR5 result, including non-detects.
Over a 2024 limit = strictly greater than 4 ppt PFOA/PFOS or 10 ppt PFHxS/PFNA/HFPO-DA.
"""

from __future__ import annotations

import argparse
import csv
import json
from collections import defaultdict
from datetime import datetime
from pathlib import Path

LIMITS_PPT = {
    "PFOA": 4.0,
    "PFOS": 4.0,
    "PFNA": 10.0,
    "PFHxS": 10.0,
    "HFPO-DA": 10.0,
}

PFAS_COMPOUNDS = {
    "11Cl-PF3OUdS",
    "4:2 FTS",
    "6:2 FTS",
    "8:2 FTS",
    "9Cl-PF3ONS",
    "ADONA",
    "HFPO-DA",
    "NEtFOSAA",
    "NFDHA",
    "NMeFOSAA",
    "PFEESA",
    "PFBA",
    "PFBS",
    "PFDA",
    "PFDoA",
    "PFHpA",
    "PFHpS",
    "PFHxA",
    "PFHxS",
    "PFMBA",
    "PFMPA",
    "PFNA",
    "PFOA",
    "PFOS",
    "PFPeA",
    "PFPeS",
    "PFTA",
    "PFTrDA",
    "PFUnA",
}

USPS = {
    "AL", "AK", "AZ", "AR", "AS", "CA", "CO", "CT", "DE", "DC", "FL", "GA", "GU",
    "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD", "MA", "MI", "MN",
    "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY", "NC", "ND", "MP", "OH",
    "OK", "OR", "PA", "PR", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VI", "VA",
    "WA", "WV", "WI", "WY",
}


def ppt_from_ugl(value: str) -> float:
    return round(float(value) * 1000.0 + 1e-12, 1)


def parse_date(value: str) -> datetime | None:
    value = (value or "").strip()
    if not value:
        return None
    for fmt in ("%m/%d/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            continue
    return None


def compact_record(pfas_max: dict[str, float], lithium: float | None) -> list:
    compounds = []
    for name, ppt in sorted(pfas_max.items(), key=lambda item: (-item[1], item[0])):
        limit = LIMITS_PPT.get(name)
        has = 1 if limit is not None else 0
        above = 1 if limit is not None and ppt > limit else 0
        compounds.append([name, ppt, has, above])
    max_ppt = max((ppt for _, ppt, _, _ in compounds), default=0)
    violations = sum(1 for _, _, _, above in compounds if above == 1)
    rec: list = [max_ppt, violations, compounds]
    if lithium is not None:
        rec.append(lithium)
    return rec


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True, help="Path to UCMR5_All.txt")
    parser.add_argument("--output", required=True, help="Path to lib/ucmr5.json")
    args = parser.parse_args()

    sampled: set[str] = set()
    pfas_max: dict[str, dict[str, float]] = defaultdict(dict)
    lithium_max: dict[str, float] = {}
    min_date: datetime | None = None
    max_date: datetime | None = None
    rows = 0

    with open(args.input, "r", encoding="utf-8", errors="replace", newline="") as handle:
        reader = csv.DictReader(handle, delimiter="\t")
        for row in reader:
            rows += 1
            pwsid = (row.get("PWSID") or "").strip().upper()
            if not pwsid:
                continue
            sampled.add(pwsid)
            collected = parse_date(row.get("CollectionDate") or "")
            if collected:
                if min_date is None or collected < min_date:
                    min_date = collected
                if max_date is None or collected > max_date:
                    max_date = collected
            if (row.get("AnalyticalResultsSign") or "").strip() != "=":
                continue
            raw = (row.get("AnalyticalResultValue") or "").strip()
            if not raw:
                continue
            contaminant = (row.get("Contaminant") or "").strip()
            if contaminant == "lithium":
                value = float(raw)
                prev = lithium_max.get(pwsid)
                if prev is None or value > prev:
                    lithium_max[pwsid] = value
                continue
            if contaminant not in PFAS_COMPOUNDS:
                continue
            ppt = ppt_from_ugl(raw)
            prev = pfas_max[pwsid].get(contaminant)
            if prev is None or ppt > prev:
                pfas_max[pwsid][contaminant] = ppt

    packaged = {}
    for pwsid in sorted(sampled):
        packaged[pwsid] = compact_record(pfas_max.get(pwsid, {}), lithium_max.get(pwsid))

    output = Path(args.output)
    output.write_text(json.dumps(packaged, separators=(",", ":"), ensure_ascii=True), encoding="utf-8")

    def is_over(pwsid: str) -> bool:
        return any(
            name in LIMITS_PPT and ppt > LIMITS_PPT[name]
            for name, ppt in pfas_max.get(pwsid, {}).items()
        )

    def pfoa_or_pfos_over(pwsid: str) -> bool:
        peaks = pfas_max.get(pwsid, {})
        return peaks.get("PFOA", 0) > 4 or peaks.get("PFOS", 0) > 4

    any_detect = {p for p in sampled if p in pfas_max or p in lithium_max}
    pfas_detect = {p for p in sampled if p in pfas_max}
    over = {p for p in sampled if is_over(p)}
    pfoa_pfos = {p for p in sampled if pfoa_or_pfos_over(p)}
    ma = {p for p in sampled if p.startswith("MA")}
    ma_over = {p for p in ma if p in over}

    sampled_by_prefix: dict[str, int] = defaultdict(int)
    over_by_prefix: dict[str, int] = defaultdict(int)
    for pwsid in sampled:
        sampled_by_prefix[pwsid[:2]] += 1
        if pwsid in over:
            over_by_prefix[pwsid[:2]] += 1

    qualifying = [
        (code, sampled_by_prefix[code], over_by_prefix.get(code, 0))
        for code in sampled_by_prefix
        if sampled_by_prefix[code] >= 20
    ]
    usps_qualifying = [row for row in qualifying if row[0] in USPS]
    ranked = sorted(
        qualifying,
        key=lambda row: (
            -(round(1000 * row[2] / row[1]) / 10 if row[1] else 0),
            -row[2],
            row[0],
        ),
    )

    south = {
        "MA4171000": packaged.get("MA4171000"),
        "MA4082000": packaged.get("MA4082000"),
        "MA4122000": packaged.get("MA4122000"),
        "MA4001000": packaged.get("MA4001000"),
    }

    print(f"rows={rows}")
    print(f"sampled={len(sampled)}")
    print(f"any_detected={len(any_detect)}")
    print(f"pfas_detected={len(pfas_detect)}")
    print(f"over_limit={len(over)}")
    print(f"pfoa_or_pfos_over4={len(pfoa_pfos)}")
    print(f"pfoa_over4={sum(1 for p in sampled if pfas_max.get(p, {}).get('PFOA', 0) > 4)}")
    print(f"pfos_over4={sum(1 for p in sampled if pfas_max.get(p, {}).get('PFOS', 0) > 4)}")
    print(f"ma_sampled={len(ma)}")
    print(f"ma_over={len(ma_over)}")
    print(f"national_pct={100 * len(over) / len(sampled):.1f}")
    print(f"ma_pct={100 * len(ma_over) / len(ma):.1f}")
    print(f"collection={min_date.date() if min_date else None}..{max_date.date() if max_date else None}")
    print(f"qualifying_prefixes={len(qualifying)}")
    print(f"usps_qualifying={len(usps_qualifying)}")
    print("top_share", [
        (code, sampled_n, over_n, round(1000 * over_n / sampled_n) / 10)
        for code, sampled_n, over_n in ranked[:8]
    ])
    print("south_shore", json.dumps(south))
    print(f"wrote {output} ({output.stat().st_size} bytes, {len(packaged)} systems)")


if __name__ == "__main__":
    main()
