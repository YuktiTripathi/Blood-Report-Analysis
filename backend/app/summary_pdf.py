"""A two page PDF to keep or show a doctor. Same checked results as the page, no new claims."""
import io
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, Spacer
from xml.sax.saxutils import escape
from .normalise import BY

INK, RED = colors.HexColor("#063533"), colors.HexColor("#cc203b"); B = ParagraphStyle("b", fontName="Helvetica", fontSize=10, leading=14, textColor=INK); H = ParagraphStyle("h", parent=B, fontName="Helvetica-Bold", fontSize=14, leading=20, spaceBefore=14, spaceAfter=6); T = ParagraphStyle("t", parent=H, fontSize=22, leading=28); S = ParagraphStyle("s", parent=B, fontSize=8.5, leading=11)
WORD = {"low": "Below range", "high": "Above range", "diff": "Not as expected", "in": "In range", "none": "No range printed", "check": "Not sure, please check"}
def rng(m): return "Several ranges" if m.get("many_ranges") else m["expected"] or "" if m["number"] is None else "" if m["lo"] is None and m["hi"] is None else f"Up to {m['hi']:g}" if m["lo"] is None else f"At least {m['lo']:g}" if m["hi"] is None else f"{m['lo']:g} to {m['hi']:g}"
def table(rows, name):
    P = lambda t, st=B: Paragraph(escape(str(t)), st); d = [[P(x, ParagraphStyle("x", parent=B, fontName="Helvetica-Bold")) for x in ("Test", "Your result", "Lab range", "Status")]] + [[P(name(m)), P(f"{m['value']} {m['unit']}".strip() or "Could not be read"), P(rng(m)), P(WORD[m["status"]])] for m in rows]
    t = Table(d, colWidths=[190, 110, 100, 115], repeatRows=1); t.setStyle(TableStyle([("LINEBELOW", (0, 0), (-1, -1), .4, colors.HexColor("#c9d8d6")), ("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 4), ("LEFTPADDING", (0, 0), (-1, -1), 2)])); return t
def make(r: dict) -> bytes:
    f = io.BytesIO(); nm = lambda m: BY[m["key"]]["name"]; off = [m for m in r["results"] if m["status"] in ("low", "high", "diff")]; chk = [m for m in r["results"] if m["status"] == "check"]; rest = [m for m in r["results"] if m["status"] in ("in", "none")]
    uo = [u for u in r["unknown"] if u["status"] in ("low", "high", "diff", "check")]; un = [u for u in r["unknown"] if u not in uo]
    E = [Paragraph("The BloodBoard", T), Paragraph(f"{len(r['results'])} results explained, {len(off)} outside the lab's range. Health education, not a diagnosis.", B)]
    if r["first"]: E += [Paragraph("Please show this to a doctor today", ParagraphStyle("r", parent=H, textColor=RED)), Paragraph(escape(", ".join(nm(m) + " " + m["value"] + " " + m["unit"] for m in r["results"] if m["key"] in r["first"])) + ". These are far outside the range. The limits used are a draft and not yet approved by a doctor.", B)]
    if off: E += [Paragraph("Outside the range", H), table(off, nm)]
    if chk: E += [Paragraph("Please check these on your report", H), Paragraph("We could not read these numbers with certainty.", B), Spacer(1, 4), table(chk, nm)]
    if uo: E += [Paragraph("Also outside range or not certain, without an explanation yet", H), table(uo, lambda u: u["printed_name"])]
    if rest: E += [Paragraph("Everything else", H), table(rest, nm)]
    if un: E += [Paragraph("Other tests on your report", H), table(un, lambda u: u["printed_name"])]
    E += [Spacer(1, 14), Paragraph("Ranges are the ones your lab printed. Compare with your original report before any decision. Explanations have not been signed off by a doctor yet.", S)]
    SimpleDocTemplate(f, pagesize=A4, leftMargin=40, rightMargin=40, topMargin=40, bottomMargin=40, title="The BloodBoard summary").build(E); return f.getvalue()
