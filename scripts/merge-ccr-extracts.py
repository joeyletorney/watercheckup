#!/usr/bin/env python3
"""Normalize CCR extracts into data/ccr-data.json. Run from repo root."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SYSTEMS = json.loads((ROOT / "data/ccr-systems.json").read_text())
EXTRACT_DIR = Path("/tmp/ccr-extract")

DASHES = str.maketrans({"\u2013": "-", "\u2014": "-", "\u2212": "-"})

ID_MAP = {
    "lead_90th": "lead",
    "copper_90th": "copper",
    "ph": "ph",
    "pH": "ph",
    "tthm": "tthm",
    "haa5": "haa5",
    "hardness_gpg": "hardness_gpg",
    "chloramine": "chloramine",
    "monochloramine": "chloramine",
    "chlorine": "chlorine",
    "gross_alpha": "gross_alpha",
    "combined_radium": "radium",
    "radium_226": "radium_226",
    "radium_228": "radium_228",
    "pfas6": "pfas6",
}

DISPLAY_NAME = {
    "hardness": "Hardness",
    "hardness_gpg": "Hardness",
    "ph": "pH",
    "sodium": "Sodium",
    "fluoride": "Fluoride",
    "chlorine": "Chlorine residual",
    "chloramine": "Chloramine residual",
    "nitrate": "Nitrate",
    "nitrite": "Nitrite",
    "arsenic": "Arsenic",
    "barium": "Barium",
    "tthm": "Total trihalomethanes (TTHM)",
    "haa5": "Haloacetic acids (HAA5)",
    "lead": "Lead (90th percentile)",
    "copper": "Copper (90th percentile)",
    "pfas6": "PFAS6",
    "pfoa": "PFOA",
    "pfos": "PFOS",
    "pfba": "PFBA",
    "pfbs": "PFBS",
    "pfhxa": "PFHxA",
    "pfpea": "PFPeA",
    "radium": "Radium",
    "radium_226": "Radium-226",
    "radium_228": "Radium-228",
    "uranium": "Uranium",
    "manganese": "Manganese",
    "gross_alpha": "Gross alpha",
    "perchlorate": "Perchlorate",
    "bromate": "Bromate",
    "chlorite": "Chlorite",
    "chlorine_dioxide": "Chlorine dioxide",
    "toc": "Total organic carbon",
    "turbidity": "Turbidity",
    "aluminum": "Aluminum",
    "chloride": "Chloride",
    "tds": "Total dissolved solids",
    "zinc": "Zinc",
    "sulfate": "Sulfate",
    "alpha": "Gross alpha",
}

ORDER = [
    "lead", "copper", "hardness", "ph", "sodium", "fluoride", "chlorine", "chloramine",
    "nitrate", "nitrite", "arsenic", "barium", "tthm", "haa5", "pfas6", "pfoa", "pfos",
    "pfba", "pfbs", "pfhxa", "pfpea", "radium", "radium_226", "radium_228", "uranium",
    "manganese", "gross_alpha", "perchlorate", "bromate", "chlorite", "chlorine_dioxide",
    "toc", "turbidity", "aluminum", "chloride", "tds", "zinc", "sulfate",
]


def clean(s):
    if s is None:
        return None
    if isinstance(s, (int, float)) and not isinstance(s, bool):
        if s == int(s) and abs(s) >= 1:
            return str(int(s)) if float(s).is_integer() and abs(s) >= 10 else (str(int(s)) if float(s).is_integer() else str(s))
        text = ("%g" % s)
        return text
    text = str(s).translate(DASHES).strip()
    text = re.sub(r"\s+", " ", text)
    return text or None


def fmt_num(v):
    if v is None or v == "":
        return None
    if isinstance(v, str):
        return clean(v)
    if isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        if v != v:  # NaN
            return None
        if float(v).is_integer() and abs(v) >= 1:
            return str(int(v)) if abs(v) >= 10 else ("%g" % v)
        return ("%g" % v)
    return clean(v)


def norm_id(raw):
    s = str(raw or "").strip()
    if s in ID_MAP:
        return ID_MAP[s]
    key = s.lower().replace(" ", "_")
    if key in ID_MAP:
        return ID_MAP[key]
    if key in DISPLAY_NAME:
        return key
    if "lead" in key and "90" in key:
        return "lead"
    if "copper" in key and "90" in key:
        return "copper"
    if key in ("ph",):
        return "ph"
    return key or "other"


def nit_unit(unit, name=""):
    u = clean(unit) or ""
    n = (name or "").lower()
    if re.search(r"as n|nitrogen", u, re.I) or "nitrogen" in n:
        if "mg" in u.lower() or "ppm" in u.lower() or not u:
            return "mg/L as N"
    if u.lower() in ("ppm", "mg/l", "mg/l caco3"):
        return u.replace("MG/L", "mg/L").replace("mg/l", "mg/L")
    return u


def analyte(a: dict) -> dict | None:
    aid = norm_id(a.get("id") or a.get("name"))
    if aid in ("hardness_gpg",):
        # folded into hardness display later
        pass
    name = DISPLAY_NAME.get(aid) or clean(a.get("name")) or aid
    value = fmt_num(a.get("value"))
    if not value and a.get("range"):
        value = clean(a.get("range"))
    if not value:
        return None
    unit = nit_unit(a.get("unit"), name if aid != "nitrate" else "nitrate nitrogen")
    if aid == "nitrate" and unit in ("ppm", "mg/L", "mg/l", ""):
        unit = "mg/L as N"
    if aid == "nitrite" and unit in ("ppm", "mg/L", "mg/l", ""):
        unit = "mg/L as N"
    reported = clean(a.get("reportedAs") or a.get("qualifier"))
    if aid in ("lead", "copper"):
        reported = reported or "90th percentile"
        if "90" not in name.lower():
            name = DISPLAY_NAME[aid]
    out = {
        "id": aid,
        "name": name,
        "value": value,
        "unit": unit,
    }
    if reported:
        out["reportedAs"] = reported
    rng = clean(a.get("range"))
    if rng:
        out["range"] = rng
    mcl = fmt_num(a.get("mcl"))
    if mcl:
        out["mcl"] = mcl
    lab = clean(a.get("mclLabel"))
    if lab:
        out["mclLabel"] = lab
    if a.get("sitesOverAL") is not None and a.get("sitesOverAL") != "":
        try:
            out["sitesOverAL"] = int(a["sitesOverAL"])
        except (TypeError, ValueError):
            pass
    if a.get("sitesSampled") is not None and a.get("sitesSampled") != "":
        try:
            out["sitesSampled"] = int(a["sitesSampled"])
        except (TypeError, ValueError):
            pass
    sy = a.get("sampleYear")
    if sy:
        out["sampleYear"] = int(sy) if str(sy).isdigit() else clean(sy)
    return out


def fold_hardness(analytes: list[dict]) -> list[dict]:
    gpg = next((a for a in analytes if a["id"] == "hardness_gpg"), None)
    hard = next((a for a in analytes if a["id"] == "hardness"), None)
    if gpg and hard:
        extra = f"{gpg['value']} {gpg['unit']}"
        if "grain" not in (hard.get("unit") or "").lower():
            hard["also"] = extra
        analytes = [a for a in analytes if a["id"] != "hardness_gpg"]
    elif gpg and not hard:
        gpg["id"] = "hardness"
        gpg["name"] = "Hardness"
        analytes = analytes
    return analytes


def sort_analytes(analytes: list[dict]) -> list[dict]:
    rank = {k: i for i, k in enumerate(ORDER)}
    seen = set()
    out = []
    for a in sorted(analytes, key=lambda x: (rank.get(x["id"], 200), x["name"])):
        key = (a["id"], a.get("value"), a.get("unit"))
        if key in seen:
            continue
        seen.add(key)
        out.append(a)
    return out


def lists_for(pwsid: str) -> list[str]:
    out = []
    if any(u["pwsid"] == pwsid for u in SYSTEMS["usTop50"]):
        out.append("us-top50")
    if any(u["pwsid"] == pwsid for u in SYSTEMS["maTop50"]):
        out.append("ma-top50")
    return out


def system_name(pwsid: str) -> str:
    for row in SYSTEMS["usTop50"] + SYSTEMS["maTop50"]:
        if row["pwsid"] == pwsid:
            return row["name"]
    return pwsid


def rec(pwsid, name, year, url, label, analytes, notes=None, wholesale=None, local_url=None):
    cleaned_notes = [clean(n) for n in (notes or []) if n]
    cleaned_notes = [n for n in cleaned_notes if n]
    # never keep the word violation in user-facing notes unless we must; strip it
    safe_notes = []
    for n in cleaned_notes:
        if re.search(r"\bviolat", n, re.I):
            n = re.sub(r"(?i)\bno violations?\b", "all listed results were below the limits in the report", n)
            n = re.sub(r"(?i)violation\??", "result vs limit", n)
        safe_notes.append(n)
    body = {
        "pwsid": pwsid,
        "name": name or system_name(pwsid),
        "lists": lists_for(pwsid),
        "reportYear": int(year or 2025),
        "sourceUrl": url,
        "sourceLabel": clean(label) or f"{year} water quality report",
        "extractedAt": "2026-12-14",
        "analytes": sort_analytes(fold_hardness([a for a in (analyte(x) for x in analytes) if a])),
    }
    if wholesale:
        body["wholesaleFrom"] = wholesale
    if local_url:
        body["localReportUrl"] = local_url
    if safe_notes:
        body["notes"] = safe_notes
    return body


def load_extract(path: Path) -> dict:
    if not path.exists():
        return {}
    data = json.loads(path.read_text())
    return data.get("records") or {}


def mwra_source_analytes():
    return [
        {"id": "barium", "name": "Barium", "reportedAs": "average", "value": "0.008", "unit": "ppm", "range": "0.007-0.009", "mcl": "2", "mclLabel": "MCL"},
        {"id": "fluoride", "name": "Fluoride", "reportedAs": "average", "value": "0.71", "unit": "ppm", "range": "0.4-0.8", "mcl": "4", "mclLabel": "MCL"},
        {"id": "nitrite", "name": "Nitrite", "reportedAs": "average", "value": "0.005", "unit": "mg/L as N", "range": "ND-0.005", "mcl": "1", "mclLabel": "MCL"},
        {"id": "nitrate", "name": "Nitrate", "reportedAs": "highest", "value": "0.64", "unit": "mg/L as N", "range": "0.01-0.64", "mcl": "10", "mclLabel": "MCL"},
        {"id": "radium_226", "name": "Radium-226", "reportedAs": "single", "value": "0.82", "unit": "pCi/L", "mcl": "5", "mclLabel": "MCL", "sampleYear": 2023},
        {"id": "haa5", "name": "HAA5", "reportedAs": "average", "value": "15.8", "unit": "ppb", "range": "2.5-23.2", "mcl": "60", "mclLabel": "MCL"},
        {"id": "tthm", "name": "TTHM", "reportedAs": "average", "value": "16.1", "unit": "ppb", "range": "2.8-35.3", "mcl": "80", "mclLabel": "MCL"},
        {"id": "chloramine", "name": "Monochloramine", "reportedAs": "average", "value": "1.99", "unit": "ppm", "range": "0.02-3.7", "mcl": "4", "mclLabel": "MRDL"},
        {"id": "sodium", "name": "Sodium", "reportedAs": "highest", "value": "35.6", "unit": "mg/L"},
        {"id": "pfas6", "name": "PFAS", "reportedAs": "as stated in the report", "value": "trace amounts", "unit": "ppt", "mcl": "20", "mclLabel": "Massachusetts PFAS6"},
    ]


MWRA_URL = "https://www.mwra.com/your-water-system/drinking-water-quality/annual-water-quality-test-results-main/2025full"
MWRA_NOTE = "MWRA's 2025 report covers this community. Treated source-water numbers are MWRA's. Lead and copper are from the town's own tap sampling."

# Local LCR from MWRA 2025 community letters (verified from the published report).
MWRA_LOCAL = {
    "MA3010000": {  # Arlington
        "lead": {"value": "2.79", "unit": "ppb", "range": "0.152-3.76", "mcl": "15", "sitesOverAL": 0, "sitesSampled": 20},
        "copper": {"value": "104", "unit": "ppb", "range": "19.7-126", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
    "MA3035000": {  # Boston
        "lead": {"value": "22.5", "unit": "ppb", "range": "0.675-203", "mcl": "15", "sitesOverAL": 4, "sitesSampled": 33},
        "copper": {"value": "79.1", "unit": "ppb", "range": "2.3-132", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 33},
        "sourceUrl": "https://www.bwsc.org/sites/default/files/2026-06/Boston.pdf",
        "note": "Boston Water and Sewer Commission letter in the MWRA 2025 report. Lead 90th percentile 22.5 ppb, above the 15 ppb action level (4 of 33 sampled homes).",
    },
    "MA3046000": {  # Brookline
        "lead": {"value": "1.29", "unit": "ppb", "range": "0.104-5.58", "mcl": "15", "sitesOverAL": 0, "sitesSampled": 20},
        "copper": {"value": "120", "unit": "ppb", "range": "7.32-165", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
    "MA3093000": {  # Everett
        "lead": {"value": "5.67", "unit": "ppb", "range": "0.075-874", "mcl": "15", "sitesOverAL": 1, "sitesSampled": 20},
        "copper": {"value": "62.3", "unit": "ppb", "range": "3.63-105", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
    "MA3100000": {  # Framingham
        "lead": {"value": "1.6", "unit": "ppb", "range": "0.253-4.23", "mcl": "15", "sitesOverAL": 0, "sitesSampled": 20},
        "copper": {"value": "78.7", "unit": "ppb", "range": "4.16-88.6", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
    "MA3165000": {  # Malden, most recent (fall 2025)
        "lead": {"value": "17.9", "unit": "ppb", "range": "0.075-24.4", "mcl": "15", "sitesOverAL": 3, "sitesSampled": 20},
        "copper": {"value": "119", "unit": "ppb", "range": "22.2-152", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
        "note": "Malden fall 2025 90th percentile for lead was 17.9 ppb, above the 15 ppb action level (3 of 20 homes). Spring 2025 lead 90th percentile was 8.4 ppb (1 of 20 homes).",
    },
    "MA3176000": {  # Medford
        "lead": {"value": "15.5", "unit": "ppb", "range": "<0.075-21.8", "mcl": "15", "sitesOverAL": 3, "sitesSampled": 20},
        "copper": {"value": "64.1", "unit": "ppb", "range": "5.91-116", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
        "note": "Medford 2025 lead 90th percentile was 15.5 ppb, above the 15 ppb action level (3 of 20 homes).",
    },
    "MA3207000": {  # Newton
        "lead": {"value": "1.72", "unit": "ppb", "range": "ND-2.39", "mcl": "15", "sitesOverAL": 0, "sitesSampled": 23},
        "copper": {"value": "37.6", "unit": "ppb", "range": "7.76-98.3", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 23},
    },
    "MA3243000": {  # Quincy
        "lead": {"value": "8.74", "unit": "ppb", "range": "0.075-11", "mcl": "15", "sitesOverAL": 0, "sitesSampled": 20},
        "copper": {"value": "72.7", "unit": "ppb", "range": "1.49-140", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
    "MA3248000": {  # Revere (90ths stated in letter; range not printed)
        "lead": {"value": "8.05", "unit": "ppb", "mcl": "15"},
        "copper": {"value": "75.6", "unit": "ppb", "mcl": "1300"},
    },
    "MA3274000": {  # Somerville
        "lead": {"value": "3.92", "unit": "ppb", "range": "0.113-142", "mcl": "15", "sitesOverAL": 1, "sitesSampled": 20},
        "copper": {"value": "83.8", "unit": "ppb", "range": "7.7-102", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
    "MA3308000": {  # Waltham
        "lead": {"value": "1.92", "unit": "ppb", "range": "0.075-2.27", "mcl": "15", "sitesOverAL": 0, "sitesSampled": 20},
        "copper": {"value": "94.6", "unit": "ppb", "range": "6.34-98.5", "mcl": "1300", "sitesOverAL": 0, "sitesSampled": 20},
    },
}


def lcr_analytes(block: dict) -> list[dict]:
    out = []
    for aid in ("lead", "copper"):
        row = block.get(aid)
        if not row:
            continue
        a = {
            "id": aid,
            "name": DISPLAY_NAME[aid],
            "reportedAs": "90th percentile",
            "value": row["value"],
            "unit": row["unit"],
            "mcl": row["mcl"],
            "mclLabel": "AL",
        }
        if row.get("range"):
            a["range"] = row["range"]
        if "sitesOverAL" in row:
            a["sitesOverAL"] = row["sitesOverAL"]
        if "sitesSampled" in row:
            a["sitesSampled"] = row["sitesSampled"]
        out.append(a)
    return out


def main():
    by = {}
    missing = []

    for fname in ("us-batch1.json", "us-batch2.json", "ma-local.json"):
        raw = load_extract(EXTRACT_DIR / fname)
        for pwsid, row in raw.items():
            pwsid = pwsid.strip().upper()
            ans = row.get("analytes") or []
            if not ans:
                missing.append({"pwsid": pwsid, "name": row.get("name"), "reason": (row.get("notes") or ["no numeric table extracted"])[0]})
                continue
            notes = list(row.get("notes") or [])
            # drop OCR/process notes that mention violation only if we can
            by[pwsid] = rec(
                pwsid,
                row.get("name") or system_name(pwsid),
                row.get("reportYear") or 2025,
                row.get("sourceUrl"),
                row.get("sourceLabel"),
                ans,
                notes=notes,
            )

    # MWRA wholesale
    by["MA6000000"] = rec(
        "MA6000000",
        "MWRA",
        2025,
        MWRA_URL,
        "MWRA 2025 drinking water test results (fully supplied communities)",
        mwra_source_analytes() + [
            {"id": "lead", "name": "Lead", "reportedAs": "90th percentile", "value": "5.96", "unit": "ppb", "range": "ND-874", "mcl": "15", "mclLabel": "AL", "sitesOverAL": 18, "sitesSampled": 594},
            {"id": "copper", "name": "Copper", "reportedAs": "90th percentile", "value": "96.6", "unit": "ppb", "range": "0.66-251", "mcl": "1300", "mclLabel": "AL", "sitesOverAL": 0, "sitesSampled": 594},
        ],
        notes=["System-wide lead and copper are MWRA's pooled tap samples (594 homes). Member cities also publish their own tap results."],
    )

    for pwsid, block in MWRA_LOCAL.items():
        notes = [MWRA_NOTE]
        if block.get("note"):
            notes.append(block["note"])
        local_url = block.get("sourceUrl") if block.get("sourceUrl") else None
        url = MWRA_URL
        existing = by.get(pwsid)
        source_ans = mwra_source_analytes()
        local = lcr_analytes(block)
        # If a local extract already has source chemistry, keep those and overlay local LCR
        if existing and existing.get("analytes"):
            kept = [a for a in existing["analytes"] if a["id"] not in ("lead", "copper")]
            merged_ans = kept + local if local else existing["analytes"]
            existing["analytes"] = sort_analytes(merged_ans)
            existing["wholesaleFrom"] = "MA6000000"
            existing.setdefault("notes", [])
            for n in notes:
                if n not in existing["notes"]:
                    existing["notes"].append(n)
            existing["sourceUrl"] = url
            if local_url:
                existing["localReportUrl"] = local_url
            by[pwsid] = existing
        else:
            by[pwsid] = rec(
                pwsid,
                system_name(pwsid),
                2025,
                url,
                "MWRA 2025 water quality report with community letter",
                source_ans + local,
                notes=notes,
                wholesale="MA6000000",
                local_url=local_url,
            )

    # Drop empty leftover Peabody if still empty
    if by.get("MA3229000") and not by["MA3229000"].get("analytes"):
        missing.append({"pwsid": "MA3229000", "name": by["MA3229000"]["name"], "reason": "Peabody 2025 letter states LCR 90ths were below action levels but does not print the numbers."})
        del by["MA3229000"]

    selected = {u["pwsid"] for u in SYSTEMS["usTop50"] + SYSTEMS["maTop50"]}
    have = set(by)
    not_found = sorted(selected - have)

    # attach lists
    for pwsid, row in by.items():
        row["lists"] = lists_for(pwsid) or row.get("lists") or []

    payload = {
        "extractedAt": "2026-12-14",
        "note": "Values are copied from each utility's latest Consumer Confidence Report. Missing fields were not in that report. Units are as printed; nitrate is labeled mg/L as N when the MCL is 10.",
        "recordCount": len(by),
        "byPwsid": dict(sorted(by.items())),
        "missingCcr": [
            *[{"pwsid": p, "name": system_name(p), "reason": "No official 2025 CCR table obtained"} for p in not_found],
        ],
    }

    out = ROOT / "data/ccr-data.json"
    out.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    print("wrote", out, "records", len(by), "missing", len(payload["missingCcr"]))
    # field coverage
    counts = {}
    for row in by.values():
        ids = {a["id"] for a in row["analytes"]}
        for i in ids:
            counts[i] = counts.get(i, 0) + 1
    print("coverage", json.dumps(dict(sorted(counts.items(), key=lambda kv: -kv[1])), indent=2))
    print("missing", payload["missingCcr"])


if __name__ == "__main__":
    main()
