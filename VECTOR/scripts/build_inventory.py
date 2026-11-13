import os, json, csv, hashlib, pathlib, re, datetime, sys
from collections import defaultdict, Counter

ROOT = pathlib.Path("VECTOR/source_library/originals")
INV = pathlib.Path("VECTOR/source_library/inventory")
INV.mkdir(parents=True, exist_ok=True)

def sha256_file(p):
    h=hashlib.sha256()
    with open(p,"rb") as f:
        for c in iter(lambda:f.read(65536),b""): h.update(c)
    return h.hexdigest()

def clean_subject(folder):
    s = re.sub(r"-\d{8}T\d{6}Z.*","",folder)
    return s.strip()

DOC_TYPE_KEYWORDS = [
    ("laboratory handout", ["lab", "laboratory", "cwiczen", "ćwiczen"]),
    ("lecture slides", ["slide", "presentation", "ppt"]),
    ("lecture notes", ["lecture", "wyklad", "wykład", "lec"]),
    ("test", ["test", "quiz", "exam", "midterm", "final", "egzamin", "kolokwium"]),
    ("exercise", ["exercise", "problem", "zadania", "zadanie"]),
    ("worked example", ["solution", "worked", "rozwiaz", "rozwiąz"]),
    ("technical reference", ["reference", "manual", "datasheet", "catalog"]),
    ("laboratory report", ["report", "sprawozdanie"]),
]

def guess_doc_type(name, text_sample):
    low = (name+" "+text_sample).lower()
    for label,kws in DOC_TYPE_KEYWORDS:
        if any(k in low for k in kws):
            return label
    return "other"

def detect_language(text):
    pl_chars = set("ąćęłńóśźżĄĆĘŁŃÓŚŹŻ")
    if any(c in pl_chars for c in text):
        return "pl (possible)"
    return "en (assumed)"

MATH_TOKENS = set("∑∫√∞≈≠≤≥±∂∇αβγδεζηθικλμνξπρστυφχψωΑΒΓΔΕΖΗΘΙΚΛΜΝΞΠΡΣΤΥΦΧΨΩ°²³")
def has_equations(text):
    score=0
    for t in MATH_TOKENS:
        if t in text: score+=1
    if re.search(r"[A-Za-z]\s*[\^_]\s*\d", text): score+=1
    if re.search(r"\\(frac|sum|int|sqrt)", text): score+=1
    if "=" in text and any(ch.isdigit() for ch in text): score+=1
    return score>=2

records=[]
errors=[]
allfiles=sorted(ROOT.rglob("*"))
total_files=sum(1 for p in allfiles if p.is_file())
done=0
for p in allfiles:
    if not p.is_file():
        continue
    done+=1
    rel = p.relative_to(ROOT)
    subject_folder = rel.parts[0] if rel.parts else ""
    subject = clean_subject(subject_folder)
    rec = {
        "document_id": None,
        "original_filename": p.name,
        "original_path": str(p).replace("\\","/"),
        "file_format": p.suffix.lower().lstrip(".") or "no_extension",
        "file_size_bytes": p.stat().st_size,
        "page_count": None,
        "likely_subject": subject,
        "subject_classification_confidence": "provisional (folder-based)",
        "document_type": None,
        "language": None,
        "digital_scanned_mixed": None,
        "presence_diagrams": None,
        "presence_equations": None,
        "presence_tables": None,
        "presence_laboratory_procedures": None,
        "presence_assessments": None,
        "extraction_status": "not_processed",
        "processing_errors": [],
        "duplicate_or_revision": None,
        "sha256": None,
    }
    rec["sha256"] = sha256_file(p)
    rec["document_id"] = "DOC-" + rec["sha256"][:12].upper()

    if p.suffix.lower()==".pdf":
        try:
            import fitz
            doc = fitz.open(str(p))
            rec["page_count"] = doc.page_count
            text_all=""
            scanned_pages=0
            total_images=0
            table_count=0
            for i,page in enumerate(doc):
                t = page.get_text() or ""
                text_all += t + "\n"
                if len(t.strip()) < 50:
                    scanned_pages += 1
                try:
                    total_images += len(page.get_images(full=True))
                except Exception:
                    pass
                try:
                    tabs = page.find_tables()
                    if tabs and tabs.tables:
                        table_count += len(tabs.tables)
                except Exception:
                    pass
            doc.close()
            if scanned_pages==0:
                cls="digital"
            elif scanned_pages==rec["page_count"]:
                cls="scanned"
            else:
                cls="mixed"
            rec["digital_scanned_mixed"]=cls
            rec["presence_tables"]= table_count>0
            rec["presence_diagrams"]= total_images>0
            rec["presence_equations"]= has_equations(text_all)
            lowname=p.name.lower()
            rec["presence_laboratory_procedures"]= any(k in (lowname+" "+text_all.lower()) for k in ["lab","laboratory","procedure","experiment","cwiczen","ćwiczen"])
            rec["presence_assessments"]= any(k in (lowname+" "+text_all.lower()) for k in ["test","quiz","exam","midterm","final","egzamin","kolokwium"])
            rec["document_type"]= guess_doc_type(p.name, text_all[:2000])
            rec["language"]= detect_language(text_all)
            if rec["page_count"]==0:
                rec["processing_errors"].append("zero pages")
            rec["_text_chars"]=len(text_all.strip())
            rec["_image_count"]=total_images
            rec["_table_count"]=table_count
            rec["_scanned_pages"]=scanned_pages
            print(f"[{done}/{total_files}] {p.name} pages={rec['page_count']} cls={cls}", file=sys.stderr, flush=True)
        except Exception as e:
            rec["processing_errors"].append(f"PDF open/extract error: {e}")
            rec["extraction_status"]="error"
            print(f"[{done}/{total_files}] ERROR {p.name}: {e}", file=sys.stderr, flush=True)
    else:
        rec["document_type"]= guess_doc_type(p.name, "")
        rec["language"]= "unknown"
        rec["digital_scanned_mixed"]= "n/a (non-pdf)"
        rec["presence_diagrams"]= p.suffix.lower() in (".jpg",".jpeg",".png")
        rec["presence_equations"]= False
        rec["presence_tables"]= p.suffix.lower() in (".xlsx",)
        rec["presence_laboratory_procedures"]= "lab" in p.name.lower()
        rec["presence_assessments"]= any(k in p.name.lower() for k in ["test","quiz","exam"])
        print(f"[{done}/{total_files}] NONPDF {p.name}", file=sys.stderr, flush=True)
    records.append(rec)

byhash=defaultdict(list)
for r in records:
    byhash[r["sha256"]].append(r["document_id"])
dup_groups={h:ids for h,ids in byhash.items() if len(ids)>1}

bystem=defaultdict(list)
for r in records:
    stem = re.sub(r"\s*\(\d+\)\s*","", r["original_filename"])
    bystem[stem.lower()].append(r["document_id"])
rev_groups={s:ids for s,ids in bystem.items() if len(ids)>1}

for r in records:
    tags=[]
    if len(byhash[r["sha256"]])>1:
        tags.append("exact_duplicate")
    stem = re.sub(r"\s*\(\d+\)\s*","", r["original_filename"])
    if len(bystem[stem.lower()])>1:
        tags.append("possible_revision_or_duplicate_name")
    r["duplicate_or_revision"]= "; ".join(tags) if tags else "none_detected"

for r in records:
    for k in [k for k in r if k.startswith("_")]:
        del r[k]

csv_path = INV/"document_inventory.csv"
fieldnames = list(records[0].keys())
with open(csv_path,"w",newline="",encoding="utf-8") as f:
    w=csv.DictWriter(f,fieldnames=fieldnames)
    w.writeheader()
    for r in records:
        w.writerow(r)

with open(INV/"document_inventory.json","w",encoding="utf-8") as f:
    json.dump(records,f,indent=2,ensure_ascii=False)

subj=defaultdict(lambda: {"documents":0,"pages":0,"scanned":0,"digital":0,"mixed":0})
for r in records:
    s=subj[r["likely_subject"]]
    s["documents"]+=1
    if r["page_count"]: s["pages"]+=r["page_count"]
    cls=r["digital_scanned_mixed"]
    if cls in ("scanned","digital","mixed"):
        s[cls]+=1
with open(INV/"subject_distribution.json","w",encoding="utf-8") as f:
    json.dump({k:dict(v) for k,v in subj.items()},f,indent=2,ensure_ascii=False)

exc=[{"document_id":r["document_id"],"filename":r["original_filename"],"errors":r["processing_errors"]} for r in records if r["processing_errors"]]
with open(INV/"processing_exceptions.json","w",encoding="utf-8") as f:
    json.dump(exc,f,indent=2,ensure_ascii=False)

dupcand={"exact_duplicate_groups":{h:ids for h,ids in dup_groups.items()},"name_based_groups":{s:ids for s,ids in rev_groups.items()}}
with open(INV/"duplicate_candidates.json","w",encoding="utf-8") as f:
    json.dump(dupcand,f,indent=2,ensure_ascii=False)

summary={
  "generated_at": datetime.datetime.utcnow().isoformat()+"Z",
  "total_documents": len(records),
  "total_pages": sum((r["page_count"] or 0) for r in records),
  "documents_per_subject": {k: v["documents"] for k,v in subj.items()},
  "documents_per_type": {},
  "scanned_vs_digital": {
     "scanned": sum(1 for r in records if r["digital_scanned_mixed"]=="scanned"),
     "digital": sum(1 for r in records if r["digital_scanned_mixed"]=="digital"),
     "mixed": sum(1 for r in records if r["digital_scanned_mixed"]=="mixed"),
     "non_pdf": sum(1 for r in records if r["digital_scanned_mixed"]=="n/a (non-pdf)"),
  },
  "diagrams": sum(1 for r in records if r["presence_diagrams"]),
  "equations": sum(1 for r in records if r["presence_equations"]),
  "tables": sum(1 for r in records if r["presence_tables"]),
  "laboratory": sum(1 for r in records if r["presence_laboratory_procedures"]),
  "assessments": sum(1 for r in records if r["presence_assessments"]),
  "problematic": len(exc),
  "exact_duplicate_groups": len(dup_groups),
}
summary["documents_per_type"]=dict(Counter(r["document_type"] for r in records))
with open(INV/"inventory_summary.json","w",encoding="utf-8") as f:
    json.dump(summary,f,indent=2,ensure_ascii=False)
print(json.dumps(summary,indent=2))
PY