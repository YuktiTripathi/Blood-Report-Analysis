"""Made-up reports in the layouts Indian labs and lab software really use. Column order, headings and wording differ. No real person is in them.
Each lab is a function that gives (pdf bytes, {biomarker: value}, {biomarker: (low, high)})."""
import io
from reportlab.pdfgen import canvas

# key, the names labs print, value, unit as printed, low, high
CBC = [("hb", ["Haemoglobin", "HEMOGLOBIN (HB)", "Hemoglobin (Hb)", "Hb"], "10.8", "g/dL", "12.0", "15.0"), ("rbc", ["RBC Count", "RED BLOOD CELL COUNT", "Total RBC Count", "Red Blood Cell Count (RBC)"], "4.61", "million/cumm", "3.80", "4.80"),
       ("hct", ["Packed Cell Volume (PCV)", "HEMATOCRIT(PCV)", "Hct", "PCV"], "35.2", "%", "36.0", "46.0"), ("mcv", ["MCV", "MEAN CORPUSCULAR VOLUME(MCV)", "Mean Corpuscular Volume (MCV)", "M.C.V."], "76.4", "fL", "83.0", "101.0"),
       ("mch", ["MCH", "MEAN CORPUSCULAR HEMOGLOBIN(MCH)", "Mean Corpuscular Hemoglobin (MCH)", "M.C.H."], "23.4", "pg", "27.0", "32.0"), ("mchc", ["MCHC", "MEAN CORP.HEMO.CONC(MCHC)", "Mean Corpuscular Hb Concentration (MCHC)", "M.C.H.C."], "30.7", "g/dL", "31.5", "34.5"),
       ("rdw", ["RDW-CV", "RED CELL DISTRIBUTION WIDTH (RDW-CV)", "RDW CV", "R.D.W. - CV"], "15.9", "%", "11.6", "14.0"), ("wbc", ["Total Leucocyte Count (TLC)", "TOTAL LEUCOCYTES COUNT (WBC)", "WBC Count", "Total WBC Count"], "7200", "/cumm", "4000", "10000"),
       ("neut", ["Neutrophils", "NEUTROPHILS", "Segmented Neutrophils", "Polymorphs"], "58", "%", "40", "80"), ("lymph", ["Lymphocytes", "LYMPHOCYTE", "Lymphocytes", "Lymphocytes"], "31", "%", "20", "40"), ("eos", ["Eosinophils", "EOSINOPHILS", "Eosinophils", "Eosinophils"], "4", "%", "1", "6"),
       ("mono", ["Monocytes", "MONOCYTES", "Monocytes", "Monocytes"], "7", "%", "2", "10"), ("baso", ["Basophils", "BASOPHILS", "Basophils", "Basophils"], "0", "%", "0", "1"), ("plt", ["Platelet Count", "PLATELET COUNT", "Platelets", "Platelet Count"], "268000", "/cumm", "150000", "410000")]
BIO = [("fbs", ["Glucose Fasting", "FASTING BLOOD SUGAR(GLUCOSE)", "Fasting Blood Sugar", "Blood Glucose Fasting"], "96", "mg/dL", "70", "100"), ("urea", ["Urea", "UREA (CALCULATED)", "Blood Urea", "S. Urea"], "24", "mg/dL", "15", "40"),
       ("creat", ["Creatinine", "CREATININE - SERUM", "Serum Creatinine", "S. Creatinine"], "0.74", "mg/dL", "0.55", "1.02"), ("ua", ["Uric Acid", "URIC ACID", "Serum Uric Acid", "S. Uric Acid"], "4.9", "mg/dL", "2.6", "6.0"), ("bilt", ["Bilirubin Total", "BILIRUBIN - TOTAL", "Total Bilirubin", "S. Bilirubin (Total)"], "0.71", "mg/dL", "0.30", "1.20"),
       ("bild", ["Bilirubin Direct", "BILIRUBIN -DIRECT", "Direct Bilirubin", "S. Bilirubin (Direct)"], "0.18", "mg/dL", None, "0.30"), ("ast", ["SGOT (AST)", "ASPARTATE AMINOTRANSFERASE (SGOT )", "Aspartate Transaminase (AST/SGOT)", "S.G.O.T."], "29", "U/L", "5", "35"), ("alt", ["SGPT (ALT)", "ALANINE TRANSAMINASE (SGPT)", "Alanine Transaminase (ALT/SGPT)", "S.G.P.T."], "44", "U/L", "5", "35"),
       ("alp", ["Alkaline Phosphatase", "ALKALINE PHOSPHATASE", "Alkaline Phosphatase (ALP)", "S. Alkaline Phosphatase"], "88", "U/L", "35", "104"), ("tp", ["Total Protein", "PROTEIN - TOTAL", "Protein Total", "Total Proteins"], "7.2", "g/dL", "6.4", "8.3"), ("alb", ["Albumin", "ALBUMIN - SERUM", "Serum Albumin", "S. Albumin"], "4.3", "g/dL", "3.5", "5.2"),
       ("tc", ["Total Cholesterol", "TOTAL CHOLESTEROL", "Cholesterol Total", "S. Cholesterol"], "212", "mg/dL", None, "200"), ("tg", ["Triglycerides", "TRIGLYCERIDES", "Serum Triglycerides", "S. Triglycerides"], "138", "mg/dL", None, "150"), ("hdl", ["HDL Cholesterol", "HDL CHOLESTEROL - DIRECT", "Cholesterol HDL", "H.D.L. Cholesterol"], "46", "mg/dL", "40", "60"),
       ("ldl", ["LDL Cholesterol", "LDL CHOLESTEROL - DIRECT", "Cholesterol LDL", "L.D.L. Cholesterol"], "141", "mg/dL", None, "100"), ("na", ["Sodium", "SODIUM", "Serum Sodium", "S. Sodium"], "139", "mmol/L", "136", "145"), ("k", ["Potassium", "POTASSIUM", "Serum Potassium", "S. Potassium"], "4.3", "mmol/L", "3.5", "5.1")]
IMM = [("tsh", ["TSH", "TSH - ULTRASENSITIVE", "Thyroid Stimulating Hormone (TSH)", "T.S.H."], "5.82", "µIU/mL", "0.35", "4.94"), ("t3", ["T3 Total", "TOTAL TRIIODOTHYRONINE (T3)", "Triiodothyronine Total (T3)", "T3"], "1.12", "ng/mL", "0.60", "1.81"), ("t4", ["T4 Total", "TOTAL THYROXINE (T4)", "Thyroxine Total (T4)", "T4"], "8.1", "µg/dL", "4.5", "12.0"),
       ("b12", ["Vitamin B12", "VITAMIN B-12", "Vitamin B12 Level", "Vit. B12"], "162", "pg/mL", "211", "911"), ("vitd", ["Vitamin D (25-OH)", "25-OH VITAMIN D (TOTAL)", "25 Hydroxy Vitamin D", "Vit. D (25-OH)"], "18.4", "ng/mL", "30", "100"), ("ferritin", ["Ferritin", "FERRITIN", "Serum Ferritin", "S. Ferritin"], "9.2", "ng/mL", "10", "291")]
ALL = CBC + BIO + IMM; WHO = ["Name : TEST PERSON", "Age/Sex : 40 Years / Female", "Collected : 01/12/2026 08:10", "Ref. By : SELF"]
rng = lambda lo, hi, dash=" - ": f"{lo}{dash}{hi}" if lo else f"< {hi}"
def truth(rows, no_range=()): return {r[0]: r[2] for r in rows}, {r[0]: (float(r[4]) if r[4] else None, float(r[5])) for r in rows if r[0] not in no_range}

class Page:
    def __init__(s, size=9, gap=15): s.f = io.BytesIO(); s.c = canvas.Canvas(s.f, pagesize=(595, 842)); s.size, s.gap, s.y = size, gap, 800; s.head = None
    def new(s): s.c.showPage(); s.y = 800; [s.line((40, w)) for w in WHO]; s.head and s.line(*s.head, bold=True)
    def line(s, *cells, bold=False, size=None, gap=None):
        s.c.setFont("Helvetica-Bold" if bold else "Helvetica", size or s.size); [s.c.drawString(x, s.y, t) for x, t in cells if t]; s.y -= gap or s.gap
    def room(s, n=1):
        if s.y < 50 + n * s.gap: s.new()
    def done(s): s.c.setFont("Helvetica", 7); s.c.drawString(40, 24, "Lab address: 12, First Floor, MG Road, Bengaluru 560001  Phone 080 4000 1234"); s.c.save(); return s.f.getvalue()
def start(head=None, **k):
    p = Page(**k); [p.line((40, w)) for w in WHO]; p.head = head
    if head: p.line(*head, bold=True)
    return p

def technology_then_range_below(n=1):
    """Thyrocare style: most tests have a page heading with no range. The range comes under the test, after the words Bio. Ref. Interval."""
    p = start([(40, "TEST NAME"), (270, "TECHNOLOGY"), (400, "VALUE"), (480, "UNITS")])
    for k, names, v, u, lo, hi in IMM + BIO[:4]:
        p.room(8); p.line((40, names[n]), (270, "C.L.I.A" if k in ("tsh", "t3", "t4", "b12", "vitd", "ferritin") else "PHOTOMETRY"), (400, v), (480, u)); p.line((40, "Bio. Ref. Interval. :-"))
        if k == "vitd": [p.line((40, t)) for t in ("DEFICIENCY : <20 ng/ml || INSUFFICIENCY : 20-<30 ng/ml", "SUFFICIENCY : 30-100 ng/ml || TOXICITY : >100 ng/ml")]
        elif k == "creat": p.line((40, "Male : 0.72 - 1.18")); p.line((40, "Female : 0.55 - 1.02"))
        else: p.line((40, rng(lo, hi)))
        p.line((40, "Clinical Significance:")); p.line((40, "Levels may change with age, food and some medicines. Please correlate with clinical conditions."))
    p.head = [(40, "TEST NAME"), (270, "TECHNOLOGY"), (400, "VALUE"), (460, "UNITS"), (520, "NORMAL RANGE")]; p.new()
    for k, names, v, u, lo, hi in BIO[4:]: p.room(); p.line((40, names[n]), (270, "PHOTOMETRY"), (400, v), (460, u), (520, rng(lo, hi, "-")))
    p.head = [(40, "TEST NAME"), (260, "METHODOLOGY"), (360, "VALUE"), (420, "UNITS"), (490, "Bio. Ref. Interval.")]; p.new()
    for k, names, v, u, lo, hi in CBC: p.room(); p.line((40, names[n]), (260, "Calculated"), (360, v), (420, u), (490, rng(lo, hi, "-")))
    return p.done(), *truth(ALL)
def result_flag_range_unit(n=0):
    p = start([(40, "TEST DESCRIPTION"), (230, "RESULT"), (300, "FLAG"), (350, "REF. RANGE"), (470, "UNIT")])
    for k, names, v, u, lo, hi in ALL: p.room(); p.line((40, names[n]), (230, v), (300, "L" if lo and float(v) < float(lo) else "H" if float(v) > float(hi) else ""), (350, rng(lo, hi)), (470, u))
    return p.done(), *truth(ALL)
def arrows_and_both_sexes(n=2):
    p = start([(40, "Test Name"), (260, "Results"), (330, "Units"), (420, "Reference Range")])
    for k, names, v, u, lo, hi in ALL:
        p.room(2); p.line((40, names[n]), (250, "*" if lo and float(v) < float(lo) else ""), (262, v), (330, u), (420, f"Male: {float(lo) + 1:g} - {float(hi) + 1:g}" if k in ("hb", "rbc", "hct", "creat") else rng(lo, hi)))
        if k in ("hb", "rbc", "hct", "creat"): p.line((420, f"Female: {lo} - {hi}"))
    return p.done(), *truth(ALL)
def observed_value_method_below(n=2):
    """Metropolis and Redcliffe style: the method is printed in small letters under each test."""
    p = start([(40, "Investigation"), (250, "Observed Value"), (350, "Unit"), (420, "Biological Reference Interval")])
    for k, names, v, u, lo, hi in ALL: p.room(2); p.line((40, names[n]), (262, v), (350, u), (420, rng(lo, hi)), gap=10); p.line((40, "(Serum, Spectrophotometry)"), size=6)
    return p.done(), *truth(ALL)
def results_range_units_low_word(n=1):
    """Agilus style: Low or High is a word between the result and the range, and METHOD is on the next line."""
    p = start([(40, "Test Report Status"), (160, "Final"), (270, "Results"), (360, "Biological Reference Interval"), (510, "Units")])
    for k, names, v, u, lo, hi in ALL: p.room(2); p.line((40, names[n]), (270, v), (315, "Low" if lo and float(v) < float(lo) else "High" if float(v) > float(hi) else ""), (370, rng(lo, hi)), (510, u), gap=10); p.line((40, "METHOD : SPECTROPHOTOMETRY"), size=6)
    return p.done(), *truth(ALL)
def reference_before_result(n=0):
    p = start([(40, "Test Name"), (230, "Biological Ref. Int."), (350, "Result"), (430, "Unit")])
    for k, names, v, u, lo, hi in ALL: p.room(); p.line((40, names[n]), (230, rng(lo, hi)), (350, v), (430, u))
    return p.done(), *truth(ALL)
def small_lab_word_file(n=3):
    """A small lab: no heading, a colon after each name, short names, the range in brackets."""
    p = start(size=10)
    for k, names, v, u, lo, hi in ALL: p.room(); p.line((60, names[n]), (230, ":"), (245, f"{v} {u}"), (380, f"( {rng(lo, hi)} )"))
    return p.done(), *truth(ALL)
def serial_numbers(n=0):
    p = start([(30, "S.No"), (70, "Parameters"), (260, "Observed"), (340, "Units"), (430, "Normal Value")])
    for i, (k, names, v, u, lo, hi) in enumerate(ALL): p.room(); p.line((34, str(i + 1)), (70, names[n]), (260, v), (340, u), (430, rng(lo, hi)))
    return p.done(), *truth(ALL)
def heading_on_two_lines(n=0):
    p = start(); p.line((40, "Test"), (260, "Patient's"), (430, "Biological"), bold=True, gap=10); p.line((260, "Result"), (340, "Unit"), (430, "Reference"), bold=True, gap=18)
    for k, names, v, u, lo, hi in ALL: p.room(); p.line((40, names[n]), (260, v), (340, u), (430, rng(lo, hi)))
    return p.done(), *truth(ALL)
def two_tables_side_by_side(n=0):
    p = start(size=7); p.line((30, "Test"), (125, "Result"), (160, "Unit"), (215, "Range"), (310, "Test"), (405, "Result"), (440, "Unit"), (500, "Range"), bold=True); R = BIO + IMM
    for i, a in enumerate(CBC):
        cells = []
        for x, r in ((30, a), (310, R[i])): cells += [(x, r[1][0]), (x + 95, r[2]), (x + 130, r[3]), (x + 185, rng(r[4], r[5]))]
        p.line(*cells)
    return p.done(), *truth(CBC + R[:len(CBC)])
def cards(n=0):
    """App reports: the name, a big value under it, then the range in words."""
    p = start()
    for i in range(0, len(ALL), 2):
        pair = ALL[i:i + 2]; p.room(6)
        p.line(*[(50 + 270 * j, r[1][n]) for j, r in enumerate(pair)]); p.line(*[(50 + 270 * j, f"{r[2]} {r[3]}") for j, r in enumerate(pair)], size=14, gap=18); p.line(*[(50 + 270 * j, f"Normal range: {rng(r[4], r[5])} {r[3]}") for j, r in enumerate(pair)], gap=26)
    return p.done(), *truth(ALL)
def older_results_beside(n=0):
    """Max style: this result and two older ones, each under its date."""
    p = start([(40, "Test Name"), (210, "Result"), (265, "Unit"), (340, "Bio Ref Interval"), (440, "12/06/25"), (510, "03/01/25")])
    for k, names, v, u, lo, hi in ALL: p.room(); p.line((40, names[n]), (210, v), (265, u), (340, rng(lo, hi)), (440, f"{float(v) * 1.07:.1f}"), (510, f"{float(v) * .94:.1f}"))
    return p.done(), *truth(ALL)
def no_ranges_printed(n=2):
    p = start([(40, "Test"), (260, "Result")])
    for k, names, v, u, lo, hi in ALL: p.room(); p.line((40, names[n]), (260, f"{v} {u}"))
    return p.done(), truth(ALL)[0], {}
LABS = [technology_then_range_below, result_flag_range_unit, arrows_and_both_sexes, observed_value_method_below, results_range_units_low_word, reference_before_result, small_lab_word_file, serial_numbers, heading_on_two_lines, two_tables_side_by_side, cards, older_results_beside, no_ranges_printed]
