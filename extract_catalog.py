"""Extract product rows from the supplied workbook without third-party packages."""

import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "data" / "products.xlsx"
OUTPUT = ROOT / "public" / "catalog.json"
NS = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
ROLES = ["cleanser", "serum", "day", "night", "spf"]
CATEGORIES = ["budget", "medium", "premium"]


def cell_value(cell, strings):
    value = cell.find("m:v", NS)
    if value is not None:
        return strings[int(value.text)] if cell.attrib.get("t") == "s" else value.text
    return "".join(item.text or "" for item in cell.findall(".//m:t", NS))


with ZipFile(SOURCE) as archive:
    shared = ET.fromstring(archive.read("xl/sharedStrings.xml"))
    strings = [
        "".join(item.text or "" for item in entry.findall(".//m:t", NS))
        for entry in shared.findall("m:si", NS)
    ]
    sheet = ET.fromstring(archive.read("xl/worksheets/sheet1.xml"))
    rows = {}
    for row in sheet.findall(".//m:sheetData/m:row", NS):
        rows[int(row.attrib["r"])] = {
            re.match(r"[A-Z]+", cell.attrib["r"]).group(): cell_value(cell, strings).strip()
            for cell in row.findall("m:c", NS)
        }

catalog = {}
for start in [1, 22, 43, 64, 85, 106]:
    need = rows[start]["A"]
    catalog[need] = {}
    for offset, role in enumerate(ROLES):
        base = start + 1 + offset * 4
        catalog[need][role] = {}
        for column, category in zip("CDE", CATEGORIES):
            catalog[need][role][category] = {
                "name": rows[base].get(column, ""),
                "description": rows[base + 1].get(column, ""),
                "url": rows[base + 2].get(column, ""),
                "price": rows[base + 3].get(column, ""),
            }

catalog["anti-age"] = {}
for column, category in zip("CDE", CATEGORIES):
    catalog["anti-age"][category] = {
        "name": rows[128].get(column, ""),
        "description": rows[129].get(column, ""),
        "url": rows[130].get(column, ""),
        "price": rows[131].get(column, ""),
    }

OUTPUT.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
for need, roles in catalog.items():
    entries = roles.values() if need == "anti-age" else (
        item for variants in roles.values() for item in variants.values()
    )
    for item in entries:
        missing = [key for key, value in item.items() if not value]
        if missing:
            print(f"Missing {missing}: {item['name']}")
print(f"Wrote {OUTPUT}")
