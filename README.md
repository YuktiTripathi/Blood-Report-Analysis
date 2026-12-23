# Blood Report Analysis

Upload a lab report and get **The BloodBoard**: every result on one page, explained in plain words. Built for reports from any Indian lab.

**Status: test version.** No doctor has approved the explanations or the "see a doctor first" limits. Do not use it with real customers yet.

## How a report is read

```
PDF or photo
  1. Read          text pages give exact words, picture pages go to Tesseract. Every word keeps its position.
  2. Rows          name, value, unit, range, flag, section and page, exactly as printed. Never through markdown.
  3. Normalise     match the name to one of 119 biomarkers, convert units for our checks, pick the lab's own range
  4. Rules         low or high, related results, sums that must agree, "see a doctor first"
  5. MedGemma      answers questions, using checked results and the medical library only
  6. Check         every model answer is checked before it is shown. If it fails, the written answer is used
  7. BloodBoard    the page, a PDF summary, and questions about the report
```

## What keeps the data right

| Risk | What we do |
|---|---|
| A lab uses another name | Exact match after tidying. A near match is only a suggestion for a person |
| RBC in blood or in urine | Section, sample type and unit decide together |
| Another unit | Converted for the checks. The page shows the lab's own number |
| A unit we do not know | The result is marked `unit_unknown` and listed in `not_safety_checked`. It is never treated as safe |
| Ranges by sex, age or cycle day | Sex comes from the report. For the rest we do not choose |
| A scanned number is hard to read | Several separate looks must agree, or a sum must prove it. Otherwise we ask, and keep it out until then |
| A test we do not explain | Shown just as the lab printed it |

## Run it

Needs Python 3.11 or newer and Tesseract (`apt install tesseract-ocr` or `brew install tesseract`).

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

Open http://localhost:8000

### Connect MedGemma 2 E4B (optional)

```bash
ollama pull medgemma2:e4b
MEDGEMMA_URL=http://localhost:11434 uvicorn app.main:app
```

Without it, answers come from written rules and the medical library. The model never reads the file, never decides low or high, and never gets the person's name. Read its [terms of use](https://ollama.com/library/medgemma2:e4b) before launch. The connection is tested with a stand-in, not yet with the real model.

## Teach it a new lab name

```bash
python -m app.names                                   # names we saw and did not know
python -m app.names add "vitamin b 12 level" b12      # a person approves the match
```

## Where things are

| Path | What it holds |
|---|---|
| `backend/app/read.py`, `rows.py` | Steps 1 and 2 |
| `backend/app/normalise.py` | Step 3 |
| `backend/app/rules.py` | Step 4 |
| `backend/app/explain.py` | Steps 5 and 6 |
| `backend/app/data/registry.json` | 119 biomarkers: canonical ID, names, unit, believable limits |
| `backend/app/data/doctor_first.json` | Draft urgent limits. **A doctor must approve these** |
| `backend/app/data/library.json` | Explanations, from the CURA medical library 2.3 |
| `web/` | The BloodBoard |

## Tests

```bash
cd backend && pytest
```

Two real reports (Tata 1mg, and a scanned Dr Lal PathLabs report) are compared value by value. They hold names, so they are **not in this repo**. Set `REAL_REPORTS` to a folder with `tata_1mg.pdf` and `dr_lal.pdf` to run those two tests. **Never commit a real report.**

## Privacy

The uploaded file is not stored by our code once it is read. Results, and small pictures of rows we need to ask about, are kept for 24 hours (`REPORT_HOURS`) behind a random link. The list of unknown names holds no values.

## Before launch

- [ ] A doctor approves `doctor_first.json` and the explanations
- [ ] About 10 reports each from the main labs, checked by hand
- [ ] MedGemma answers tested with real questions
- [ ] Login, payment, rate limits, encrypted storage and a consent screen
- [ ] IDs for five biomarkers that have none yet: average glucose, ferritin, CK, LDH, total IgE
