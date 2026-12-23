"""Made-up reports, drawn the way different labs lay them out. No real person is in them."""
import io
from reportlab.pdfgen import canvas
import pypdfium2

def pdf(rows, cols, head=None, size=9, top=780, gap=16, extra=()):
    f = io.BytesIO(); c = canvas.Canvas(f, pagesize=(595, 842)); c.setFont("Helvetica", size); y = top
    for t in ("Patient Name : TEST PERSON     Age/Gender : 40 Years / Female", "Lab No : 1234567   Collected : 01/12/2026", *extra): c.drawString(40, y, t); y -= gap
    if head: c.setFont("Helvetica-Bold", size); [c.drawString(x, y, h) for x, h in zip(cols, head) if h]; c.setFont("Helvetica", size); y -= gap
    for r in rows:
        if y < 50: c.showPage(); c.setFont("Helvetica", size); y = top
        if isinstance(r, str): c.setFont("Helvetica-Bold", size); c.drawString(40, y, r); c.setFont("Helvetica", size)
        else: [c.drawString(x, y, v) for x, v in zip(cols, r) if v]
        y -= gap
    c.drawString(40, 30, "Address: No 12, 1st Floor, Bengaluru 560095"); c.save(); return f.getvalue()

def picture(data, dpi=200):
    d = pypdfium2.PdfDocument(data); f = io.BytesIO(); d[0].render(scale=dpi / 72).to_pil().save(f, "PNG"); return f.getvalue()
