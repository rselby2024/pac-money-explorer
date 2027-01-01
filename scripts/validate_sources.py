#!/usr/bin/env python3
"""Validate downloaded FEC bulk files against the official header files."""

from __future__ import annotations

import argparse
import csv
from pathlib import Path

EXPECTED = {
    "pas2": [
        "CMTE_ID",
        "AMNDT_IND",
        "RPT_TP",
        "TRANSACTION_PGI",
        "IMAGE_NUM",
        "TRANSACTION_TP",
        "ENTITY_TP",
        "NAME",
        "CITY",
        "STATE",
        "ZIP_CODE",
        "EMPLOYER",
        "OCCUPATION",
        "TRANSACTION_DT",
        "TRANSACTION_AMT",
        "OTHER_ID",
        "CAND_ID",
        "TRAN_ID",
        "FILE_NUM",
        "MEMO_CD",
        "MEMO_TEXT",
        "SUB_ID",
    ],
    "cm": [
        "CMTE_ID",
        "CMTE_NM",
        "TRES_NM",
        "CMTE_ST1",
        "CMTE_ST2",
        "CMTE_CITY",
        "CMTE_ST",
        "CMTE_ZIP",
        "CMTE_DSGN",
        "CMTE_TP",
        "CMTE_PTY_AFFILIATION",
        "CMTE_FILING_FREQ",
        "ORG_TP",
        "CONNECTED_ORG_NM",
        "CAND_ID",
    ],
    "cn": [
        "CAND_ID",
        "CAND_NAME",
        "CAND_PTY_AFFILIATION",
        "CAND_ELECTION_YR",
        "CAND_OFFICE_ST",
        "CAND_OFFICE",
        "CAND_OFFICE_DISTRICT",
        "CAND_ICI",
        "CAND_STATUS",
        "CAND_PCC",
        "CAND_ST1",
        "CAND_ST2",
        "CAND_CITY",
        "CAND_ST",
        "CAND_ZIP",
    ],
}


def read_header(path: Path) -> list[str]:
    with path.open(newline="", encoding="utf-8") as handle:
        row = next(csv.reader(handle))
    return [item.strip() for item in row if item.strip()]


def inspect_data(path: Path, expected_cols: int) -> dict:
    rows = 0
    bad = 0
    with path.open(encoding="utf-8", errors="replace") as handle:
        for line in handle:
            rows += 1
            cols = line.rstrip("\n").split("|")
            if len(cols) != expected_cols:
                bad += 1
    return {"rows": rows, "bad_rows": bad, "columns": expected_cols}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--raw-dir", default="data/raw")
    args = parser.parse_args()
    raw = Path(args.raw_dir)

    files = {
        "pas2": (raw / "pas2_header_file.csv", raw / "itpas2.txt"),
        "cm": (raw / "cm_header_file.csv", raw / "cm.txt"),
        "cn": (raw / "cn_header_file.csv", raw / "cn.txt"),
    }

    for key, (header_path, data_path) in files.items():
        header = read_header(header_path)
        if header != EXPECTED[key]:
            raise SystemExit(f"{key} header mismatch:\n{header}\n!=\n{EXPECTED[key]}")
        stats = inspect_data(data_path, len(header))
        if stats["bad_rows"]:
            raise SystemExit(f"{key} has {stats['bad_rows']} rows with unexpected column counts")
        print(f"{key}: {stats['rows']} rows, {stats['columns']} columns, header OK")


if __name__ == "__main__":
    main()
