#!/usr/bin/env python3
"""Prepare static PAC Money Explorer JSON from official FEC 2026 bulk files."""

from __future__ import annotations

import argparse
import csv
import json
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlretrieve

CYCLE = "2026"
CYCLE_LABEL = "2025-2026"
BASE_URL = "https://www.fec.gov/files/bulk-downloads/2026"
DICT_URL = "https://www.fec.gov/files/bulk-downloads/data_dictionaries"
DOWNLOADS = {
    "pas226.zip": f"{BASE_URL}/pas226.zip",
    "cm26.zip": f"{BASE_URL}/cm26.zip",
    "cn26.zip": f"{BASE_URL}/cn26.zip",
    "pas2_header_file.csv": f"{DICT_URL}/pas2_header_file.csv",
    "cm_header_file.csv": f"{DICT_URL}/cm_header_file.csv",
    "cn_header_file.csv": f"{DICT_URL}/cn_header_file.csv",
}

# Documented FEC committee types treated as PACs for this POC.
# N/Q are qualified and nonqualified PACs, including separate segregated funds.
# V/W are hybrid PACs with a non-contribution account.
PAC_TYPES = {"N", "Q", "V", "W"}
DIRECT_TYPES = {"24K"}
IE_TYPES = {"24E", "24A"}
TOP_PAC_LIMIT = 500
TOP_CANDIDATE_LIMIT = 250
CANDIDATE_EXPORT_LIMIT = None

TYPE_LABELS = {
    "N": "PAC - nonqualified",
    "Q": "PAC - qualified",
    "V": "Hybrid PAC - nonqualified",
    "W": "Hybrid PAC - qualified",
}
DSGN_LABELS = {
    "A": "Authorized by a candidate",
    "B": "Lobbyist/registrant PAC",
    "D": "Leadership PAC",
    "J": "Joint fundraiser",
    "P": "Principal campaign committee",
    "U": "Unauthorized",
}
ORG_LABELS = {
    "C": "Corporation",
    "L": "Labor organization",
    "M": "Membership organization",
    "T": "Trade association",
    "V": "Cooperative",
    "W": "Corporation without capital stock",
}
OFFICE_LABELS = {"H": "House", "S": "Senate", "P": "President"}


def read_header(path: Path) -> list[str]:
    with path.open(newline="", encoding="utf-8") as handle:
        return [item.strip() for item in next(csv.reader(handle)) if item.strip()]


def load_pipe(path: Path, header: list[str]) -> list[dict]:
    rows = []
    with path.open(encoding="utf-8", errors="replace") as handle:
        for line_no, line in enumerate(handle, 1):
            parts = line.rstrip("\n").split("|")
            if len(parts) != len(header):
                raise SystemExit(f"{path} line {line_no} has {len(parts)} columns, expected {len(header)}")
            rows.append(dict(zip(header, parts)))
    return rows


def parse_amount(value: str) -> float:
    return float(value) if value else 0.0


def parse_date(value: str) -> str | None:
    if not value or len(value) != 8 or not value.isdigit():
        return None
    return f"{value[4:]}-{value[0:2]}-{value[2:4]}"


def party_bucket(code: str) -> str:
    if code in {"DEM", "DFL"}:
        return "D"
    if code == "REP":
        return "R"
    return "other"


def download_sources(raw_dir: Path) -> None:
    raw_dir.mkdir(parents=True, exist_ok=True)
    for name, url in DOWNLOADS.items():
        dest = raw_dir / name
        if dest.exists() and dest.stat().st_size > 0:
            print(f"exists {dest}")
            continue
        print(f"download {url}")
        urlretrieve(url, dest)


def extract_zips(raw_dir: Path) -> dict[str, str]:
    stamps = {}
    for zip_name, member in (("pas226.zip", "itpas2.txt"), ("cm26.zip", "cm.txt"), ("cn26.zip", "cn.txt")):
        zip_path = raw_dir / zip_name
        with zipfile.ZipFile(zip_path) as archive:
            info = archive.getinfo(member)
            stamps[member] = datetime(*info.date_time).strftime("%Y-%m-%d")
            archive.extract(member, raw_dir)
    return stamps


def write_json(path: Path, payload) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, separators=(",", ":"), ensure_ascii=True)
    path.write_text(text, encoding="utf-8")
    return path.stat().st_size


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--raw-dir", default="data/raw")
    parser.add_argument("--out-dir", default="public/data")
    parser.add_argument("--skip-download", action="store_true")
    args = parser.parse_args()

    raw_dir = Path(args.raw_dir)
    out_dir = Path(args.out_dir)
    if not args.skip_download:
        download_sources(raw_dir)
    stamps = extract_zips(raw_dir)

    pas2 = load_pipe(raw_dir / "itpas2.txt", read_header(raw_dir / "pas2_header_file.csv"))
    committees = {row["CMTE_ID"]: row for row in load_pipe(raw_dir / "cm.txt", read_header(raw_dir / "cm_header_file.csv"))}
    candidates = {row["CAND_ID"]: row for row in load_pipe(raw_dir / "cn.txt", read_header(raw_dir / "cn_header_file.csv"))}

    excluded = Counter()
    included_direct = []
    included_ie = []

    for row in pas2:
        committee = committees.get(row["CMTE_ID"])
        if not committee:
            excluded["missing_committee"] += 1
            continue
        if committee["CMTE_TP"] not in PAC_TYPES:
            excluded[f"committee_type_{committee['CMTE_TP'] or 'blank'}"] += 1
            continue
        tx_type = row["TRANSACTION_TP"]
        if tx_type in DIRECT_TYPES:
            included_direct.append(row)
        elif tx_type in IE_TYPES:
            included_ie.append(row)
        else:
            excluded[f"transaction_type_{tx_type or 'blank'}"] += 1

    memo_direct = [row for row in included_direct if row["MEMO_CD"] == "X"]
    scored_direct = [row for row in included_direct if row["MEMO_CD"] != "X"]

    pac_totals = defaultdict(float)
    pac_recipients = defaultdict(set)
    pac_party = defaultdict(lambda: Counter())
    pac_tx_count = Counter()
    for row in scored_direct:
        amount = parse_amount(row["TRANSACTION_AMT"])
        pac_id = row["CMTE_ID"]
        pac_totals[pac_id] += amount
        pac_tx_count[pac_id] += 1
        if row["CAND_ID"]:
            pac_recipients[pac_id].add(row["CAND_ID"])
            cand = candidates.get(row["CAND_ID"])
            pac_party[pac_id][party_bucket(cand["CAND_PTY_AFFILIATION"] if cand else "")] += amount

    ranked_pacs = sorted(pac_totals.items(), key=lambda item: item[1], reverse=True)
    top_pac_ids = [pac_id for pac_id, _ in ranked_pacs[:TOP_PAC_LIMIT]]
    top_pac_set = set(top_pac_ids)

    top_direct = [row for row in scored_direct if row["CMTE_ID"] in top_pac_set]
    top_ie = [row for row in included_ie if row["CMTE_ID"] in top_pac_set and row["MEMO_CD"] != "X"]

    cand_totals = defaultdict(float)
    cand_pacs = defaultdict(set)
    state_totals = defaultdict(lambda: {"total": 0.0, "transactions": 0, "candidates": set(), "pacs": set()})
    monthly = Counter()
    party_split = Counter()
    missing_candidate = 0
    missing_date = 0
    negative_count = 0
    negative_sum = 0.0

    for row in top_direct:
        amount = parse_amount(row["TRANSACTION_AMT"])
        if amount < 0:
            negative_count += 1
            negative_sum += amount
        date = parse_date(row["TRANSACTION_DT"])
        if date:
            monthly[date[:7]] += amount
        else:
            missing_date += 1
        cand_id = row["CAND_ID"]
        if not cand_id or cand_id not in candidates:
            missing_candidate += 1
            party_split["other"] += amount
            continue
        cand = candidates[cand_id]
        cand_totals[cand_id] += amount
        cand_pacs[cand_id].add(row["CMTE_ID"])
        bucket = party_bucket(cand["CAND_PTY_AFFILIATION"])
        party_split[bucket] += amount
        state = cand["CAND_OFFICE_ST"] or "UNK"
        state_totals[state]["total"] += amount
        state_totals[state]["transactions"] += 1
        state_totals[state]["candidates"].add(cand_id)
        state_totals[state]["pacs"].add(row["CMTE_ID"])

    pacs = []
    for pac_id in top_pac_ids:
        committee = committees[pac_id]
        recipients = []
        recip_totals = defaultdict(float)
        for row in top_direct:
            if row["CMTE_ID"] == pac_id and row["CAND_ID"]:
                recip_totals[row["CAND_ID"]] += parse_amount(row["TRANSACTION_AMT"])
        for cand_id, total in sorted(recip_totals.items(), key=lambda item: item[1], reverse=True)[:8]:
            cand = candidates.get(cand_id, {})
            recipients.append(
                {
                    "id": cand_id,
                    "name": cand.get("CAND_NAME") or cand_id,
                    "party": cand.get("CAND_PTY_AFFILIATION") or "",
                    "office": cand.get("CAND_OFFICE") or "",
                    "state": cand.get("CAND_OFFICE_ST") or "",
                    "total": round(total, 2),
                }
            )
        ie_for = sum(parse_amount(row["TRANSACTION_AMT"]) for row in top_ie if row["CMTE_ID"] == pac_id and row["TRANSACTION_TP"] == "24E")
        ie_against = sum(parse_amount(row["TRANSACTION_AMT"]) for row in top_ie if row["CMTE_ID"] == pac_id and row["TRANSACTION_TP"] == "24A")
        pacs.append(
            {
                "id": pac_id,
                "name": committee["CMTE_NM"],
                "type": committee["CMTE_TP"],
                "typeLabel": TYPE_LABELS.get(committee["CMTE_TP"], committee["CMTE_TP"]),
                "designation": committee["CMTE_DSGN"],
                "designationLabel": DSGN_LABELS.get(committee["CMTE_DSGN"], committee["CMTE_DSGN"] or "Unreported"),
                "orgType": committee["ORG_TP"],
                "orgTypeLabel": ORG_LABELS.get(committee["ORG_TP"], committee["ORG_TP"] or ""),
                "connectedOrg": committee["CONNECTED_ORG_NM"],
                "total": round(pac_totals[pac_id], 2),
                "recipientCount": len(pac_recipients[pac_id]),
                "transactionCount": pac_tx_count[pac_id],
                "partySplit": {
                    "D": round(pac_party[pac_id]["D"], 2),
                    "R": round(pac_party[pac_id]["R"], 2),
                    "other": round(pac_party[pac_id]["other"], 2),
                },
                "ieSupport": round(ie_for, 2),
                "ieOppose": round(ie_against, 2),
                "topRecipients": recipients,
                "fecUrl": f"https://www.fec.gov/data/committee/{pac_id}/",
            }
        )

    ranked_cands = sorted(cand_totals.items(), key=lambda item: item[1], reverse=True)
    candidate_rows = []
    export_cands = ranked_cands if CANDIDATE_EXPORT_LIMIT is None else ranked_cands[:CANDIDATE_EXPORT_LIMIT]
    for cand_id, total in export_cands:
        cand = candidates[cand_id]
        top_pacs = []
        pac_for_cand = defaultdict(float)
        for row in top_direct:
            if row["CAND_ID"] == cand_id:
                pac_for_cand[row["CMTE_ID"]] += parse_amount(row["TRANSACTION_AMT"])
        for pac_id, pac_total in sorted(pac_for_cand.items(), key=lambda item: item[1], reverse=True)[:8]:
            top_pacs.append({"id": pac_id, "name": committees[pac_id]["CMTE_NM"], "total": round(pac_total, 2)})
        candidate_rows.append(
            {
                "id": cand_id,
                "name": cand["CAND_NAME"],
                "party": cand["CAND_PTY_AFFILIATION"],
                "office": cand["CAND_OFFICE"],
                "officeLabel": OFFICE_LABELS.get(cand["CAND_OFFICE"], cand["CAND_OFFICE"]),
                "state": cand["CAND_OFFICE_ST"],
                "district": cand["CAND_OFFICE_DISTRICT"],
                "total": round(total, 2),
                "pacCount": len(cand_pacs[cand_id]),
                "topPacs": top_pacs,
                "fecUrl": f"https://www.fec.gov/data/candidate/{cand_id}/",
            }
        )

    transactions = []
    for row in top_direct:
        cand = candidates.get(row["CAND_ID"], {})
        committee = committees[row["CMTE_ID"]]
        transactions.append(
            [
                parse_date(row["TRANSACTION_DT"]),
                row["CMTE_ID"],
                row["CAND_ID"],
                round(parse_amount(row["TRANSACTION_AMT"]), 2),
                row["TRANSACTION_TP"],
                row["SUB_ID"],
            ]
        )

    ie_support = sum(parse_amount(row["TRANSACTION_AMT"]) for row in top_ie if row["TRANSACTION_TP"] == "24E")
    ie_oppose = sum(parse_amount(row["TRANSACTION_AMT"]) for row in top_ie if row["TRANSACTION_TP"] == "24A")
    included_total = sum(parse_amount(row["TRANSACTION_AMT"]) for row in top_direct)
    prep_date = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    fec_file_date = stamps.get("itpas2.txt")

    summary = {
        "cycle": CYCLE,
        "cycleLabel": CYCLE_LABEL,
        "coverage": (
            f"{CYCLE_LABEL} cycle, direct PAC contributions to candidates, "
            f"top {TOP_PAC_LIMIT} PACs, FEC PAS2 file dated {fec_file_date}"
        ),
        "coverageNote": (
            "Totals describe only the included subset. They are not complete national PAC totals "
            "and they exclude party committees, candidate committees, Super PACs, and PACs outside the top 500."
        ),
        "fecFiles": {
            "pas2": {"name": "pas226.zip", "member": "itpas2.txt", "fileDate": stamps.get("itpas2.txt")},
            "committeeMaster": {"name": "cm26.zip", "member": "cm.txt", "fileDate": stamps.get("cm.txt")},
            "candidateMaster": {"name": "cn26.zip", "member": "cn.txt", "fileDate": stamps.get("cn.txt")},
        },
        "preparedAt": prep_date,
        "filters": {
            "pacTypes": sorted(PAC_TYPES),
            "directTransactionTypes": sorted(DIRECT_TYPES),
            "independentExpenditureTypes": sorted(IE_TYPES),
            "memoItemsExcludedFromTotals": True,
            "negativeAmountsIncluded": True,
            "topPacLimit": TOP_PAC_LIMIT,
        },
        "metrics": {
            "directTotal": round(included_total, 2),
            "pacCount": len(top_pac_ids),
            "candidateCount": len(cand_totals),
            "transactionCount": len(top_direct),
            "ieSupportTotal": round(ie_support, 2),
            "ieOpposeTotal": round(ie_oppose, 2),
            "ieTransactionCount": len(top_ie),
            "partySplit": {
                "D": round(party_split["D"], 2),
                "R": round(party_split["R"], 2),
                "other": round(party_split["other"], 2),
            },
        },
        "monthly": [{"month": month, "total": round(monthly[month], 2)} for month in sorted(monthly)],
        "quality": {
            "sourcePas2Rows": len(pas2),
            "directRowsBeforeTopPacCut": len(scored_direct),
            "memoDirectRowsExcluded": len(memo_direct),
            "negativeDirectRows": negative_count,
            "negativeDirectSum": round(negative_sum, 2),
            "missingCandidateJoins": missing_candidate,
            "missingDates": missing_date,
            "excluded": dict(excluded),
        },
    }

    states = [
        {
            "state": state,
            "total": round(values["total"], 2),
            "transactions": values["transactions"],
            "candidateCount": len(values["candidates"]),
            "pacCount": len(values["pacs"]),
            "metric": "Direct contributions from the included top 500 PACs, mapped by candidate office state",
        }
        for state, values in sorted(state_totals.items())
    ]

    sizes = {
        "summary.json": write_json(out_dir / "summary.json", summary),
        "pacs.json": write_json(out_dir / "pacs.json", pacs),
        "candidates.json": write_json(out_dir / "candidates.json", candidate_rows),
        "transactions.json": write_json(
            out_dir / "transactions.json",
            {
                "fields": [
                    "date",
                    "pacId",
                    "candidateId",
                    "amount",
                    "transactionType",
                    "subId",
                ],
                "note": "PAC and candidate names are joined in the browser from pacs.json and candidates.json.",
                "rows": transactions,
            },
        ),
        "states.json": write_json(out_dir / "states.json", states),
        "manifest.json": write_json(
            out_dir / "manifest.json",
            {
                "cycle": CYCLE,
                "preparedAt": prep_date,
                "fecFileDate": fec_file_date,
                "files": [
                    "summary.json",
                    "pacs.json",
                    "candidates.json",
                    "transactions.json",
                    "states.json",
                ],
            },
        ),
    }

    print(json.dumps({"sizes": sizes, "metrics": summary["metrics"], "quality": summary["quality"]}, indent=2))


if __name__ == "__main__":
    main()
