from pathlib import Path
from zipfile import ZipFile
from PIL import Image, ImageDraw, ImageFont, ImageFilter

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "Brosur-Jasa-Website-Sekolah-Wawancellcomp-Revisi-2026.docx"
ASSETS = ROOT / "scripts" / ".school-brochure-assets"
ASSETS.mkdir(parents=True, exist_ok=True)

MARKAZ = ROOT / "Asset" / "img" / "projects" / "markaz-yatim.webp"
PORTAL = ROOT / "Asset" / "img" / "projects" / "portal-abm.webp"
PORTRAIT = ROOT / "Asset" / "img" / "sulistiawan.webp"

NAVY = "11243A"
INK = "243247"
GOLD = "DDAA50"
GREEN = "167C67"
BLUE = "1769AA"
RED = "B42318"
AMBER = "A15C00"
PALE = "F3F5F7"
PALE_GOLD = "FBF4E7"
PALE_GREEN = "EAF5F0"
PALE_BLUE = "EBF3F9"
PALE_RED = "FCEDEC"
MID = "657487"
WHITE = "FFFFFF"
RULE = "DEE4EA"
CONTENT_W = 6.85
STEP = 0


def font_path(name):
    p = Path("C:/Windows/Fonts") / name
    return p if p.exists() else Path("C:/Windows/Fonts/arial.ttf")


def make_hero():
    w, h = 1560, 770
    im = Image.new("RGB", (w, h), "#11243a")
    pix = im.load()
    left = (17, 36, 58)
    right = (22, 107, 92)
    for x in range(w):
        t = x / max(w-1, 1)
        c = tuple(round(left[i] * (1-t) + right[i] * t) for i in range(3))
        for y in range(h):
            pix[x, y] = c
    d = ImageDraw.Draw(im, "RGBA")
    d.ellipse((1115, -280, 1720, 330), fill=(221, 170, 80, 55))
    d.ellipse((1150, 470, 1600, 920), fill=(255, 255, 255, 16))
    school = Image.new("RGB", (670, 490), "#fbfaf6")
    sd = ImageDraw.Draw(school)
    fdir = Path("C:/Windows/Fonts")
    r = ImageFont.truetype(str(fdir / "segoeui.ttf"), 18)
    rb = ImageFont.truetype(str(fdir / "segoeuib.ttf"), 19)
    sm = ImageFont.truetype(str(fdir / "segoeui.ttf"), 14)
    xl = ImageFont.truetype(str(fdir / "segoeuib.ttf"), 32)
    sd.rectangle((0, 0, 670, 54), fill="#ffffff")
    sd.ellipse((27, 11, 61, 45), fill="#167c67")
    sd.text((35, 18), "S", fill="white", font=rb)
    sd.text((77, 12), "SEKOLAH HARAPAN", fill="#11243a", font=rb)
    sd.text((383, 20), "Profil   Akademik   Berita", fill="#526174", font=sm)
    sd.rectangle((0, 54, 670, 322), fill="#e7efe8")
    sd.rectangle((0, 250, 670, 322), fill="#1b6658")
    sd.text((38, 101), "TUMBUH BERSAMA,", fill="#167c67", font=rb)
    sd.text((38, 139), "MERAIH MASA DEPAN", fill="#11243a", font=xl)
    sd.text((39, 195), "Kenali sekolah, kegiatan, dan kabar terbaru kami.", fill="#526174", font=sm)
    sd.rounded_rectangle((38, 224, 232, 266), radius=8, fill="#ddaA50")
    sd.text((53, 235), "Informasi Pendaftaran", fill="#11243a", font=sm)
    sd.text((42, 279), "Profil sekolah      Program      Berita & kegiatan", fill="white", font=sm)
    sd.text((35, 346), "Informasi sekolah dalam satu tempat", fill="#11243a", font=rb)
    for i, (head, desc) in enumerate([
        ("Profil", "Visi, misi, dan fasilitas"),
        ("Akademik", "Program dan kegiatan"),
        ("Pendaftaran", "Cara mendaftar"),
    ]):
        x = 30 + i * 207
        sd.rounded_rectangle((x, 390, x+190, 466), radius=8, fill="#ffffff", outline="#e1e6e2")
        sd.text((x+14, 405), head, fill="#167c67", font=rb)
        sd.text((x+14, 438), desc, fill="#657487", font=sm)
    sd.text((29, 473), "KONSEP TAMPILAN — BUKAN WEBSITE SEKOLAH NYATA", fill="#657487", font=sm)
    # Soft shadow and inset browser card.
    shadow = Image.new("RGBA", (710, 530), (0, 0, 0, 0))
    shd = ImageDraw.Draw(shadow)
    shd.rounded_rectangle((20, 20, 690, 510), radius=18, fill=(0, 0, 0, 72))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    im.paste(shadow, (800, 115), shadow)
    im.paste(school, (830, 130))
    # Headline is painted last and remains distinct from the browser mockup.
    d = ImageDraw.Draw(im, "RGBA")
    label = ImageFont.truetype(str(fdir / "segoeuib.ttf"), 21)
    d.rounded_rectangle((77, 78, 340, 123), radius=18, fill=(255,255,255,24), outline=(255,255,255,48))
    d.text((98, 91), "LAYANAN DIGITAL SEKOLAH", font=label, fill="#f3cf86")
    title = ImageFont.truetype(str(fdir / "segoeuib.ttf"), 55)
    sub = ImageFont.truetype(str(fdir / "segoeui.ttf"), 24)
    d.text((77, 177), "Website sekolah,", font=title, fill="white")
    d.text((77, 243), "informasi jadi", font=title, fill="white")
    d.text((77, 307), "lebih dekat.", font=title, fill="#f3cf86")
    d.text((82, 409), "Profil • Program • Berita • PPDB", font=sub, fill="#e0e9ed")
    d.text((82, 454), "Desain responsif, pengelolaan jelas, siap berkembang.", font=ImageFont.truetype(str(fdir / "segoeui.ttf"), 18), fill="#cfdae0")
    d.rounded_rectangle((81, 528, 326, 586), radius=12, fill="#ddaA50")
    d.text((111, 545), "KONSULTASI GRATIS", font=ImageFont.truetype(str(fdir / "segoeuib.ttf"), 19), fill="#11243a")
    p = ASSETS / "school-hero.png"
    im.save(p)
    return p


HERO = make_hero()

def docx_image(path, name):
    converted = ASSETS / name
    with Image.open(path) as source:
        source.convert("RGB").save(converted, format="PNG")
    return converted


MARKAZ = docx_image(MARKAZ, "markaz-yatim.png")
PORTAL = docx_image(PORTAL, "portal-abm.png")


def shade(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    node = tc_pr.find(qn("w:shd"))
    if node is None:
        node = OxmlElement("w:shd")
        tc_pr.append(node)
    node.set(qn("w:fill"), fill)


def set_border(cell, **edges):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in("w:tcBorders")
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge, attrs in edges.items():
        qtag = qn("w:" + edge)
        node = borders.find(qtag)
        if node is None:
            node = OxmlElement("w:" + edge)
            borders.append(node)
        for key, value in attrs.items():
            node.set(qn("w:" + key), str(value))


def set_margins(cell, top=115, start=135, bottom=115, end=135):
    tc_pr = cell._tc.get_or_add_tcPr()
    mar = tc_pr.find(qn("w:tcMar"))
    if mar is None:
        mar = OxmlElement("w:tcMar")
        tc_pr.append(mar)
    for side, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        e = mar.find(qn("w:" + side))
        if e is None:
            e = OxmlElement("w:" + side)
            mar.append(e)
        e.set(qn("w:w"), str(value))
        e.set(qn("w:type"), "dxa")


def set_width(cell, inches):
    cell.width = Inches(inches)
    tc_pr = cell._tc.get_or_add_tcPr()
    w = tc_pr.find(qn("w:tcW"))
    if w is None:
        w = OxmlElement("w:tcW")
        tc_pr.append(w)
    w.set(qn("w:w"), str(round(inches * 1440)))
    w.set(qn("w:type"), "dxa")


def set_font(run, size=9, bold=False, color=INK, face="Aptos"):
    run.font.name = face
    run._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), face)
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = RGBColor.from_string(color)


def para_spacing(p, before=0, after=4, line=1.05):
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = line


doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(0.58)
sec.bottom_margin = Inches(0.58)
sec.left_margin = Inches(0.62)
sec.right_margin = Inches(0.62)
sec.header_distance = Inches(0.27)
sec.footer_distance = Inches(0.27)

normal = doc.styles["Normal"]
normal.font.name = "Aptos"
normal._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), "Aptos")
normal.font.size = Pt(9.2)
normal.font.color.rgb = RGBColor.from_string(INK)
normal.paragraph_format.space_after = Pt(4)
normal.paragraph_format.line_spacing = 1.05
for style_name, size, color, before, after in [
    ("Heading 1", 21, NAVY, 8, 7),
    ("Heading 2", 13, GREEN, 8, 4),
    ("Heading 3", 10.5, BLUE, 6, 3),
]:
    st = doc.styles[style_name]
    st.font.name = "Aptos Display" if style_name != "Heading 3" else "Aptos"
    st._element.get_or_add_rPr().rFonts.set(qn("w:eastAsia"), st.font.name)
    st.font.size = Pt(size)
    st.font.bold = True
    st.font.color.rgb = RGBColor.from_string(color)
    st.paragraph_format.space_before = Pt(before)
    st.paragraph_format.space_after = Pt(after)
    st.paragraph_format.keep_with_next = True


def page_number(p):
    r = p.add_run()
    start = OxmlElement("w:fldChar")
    start.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = " PAGE "
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    r._r.extend([start, instr, end])
    set_font(r, 8, color=MID)


header = sec.header.paragraphs[0]
r = header.add_run("WAWANCELLCOMP  /  LAYANAN WEBSITE SEKOLAH")
set_font(r, 8, True, GREEN)
para_spacing(header, after=2)
footer = sec.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
r = footer.add_run("PENAWARAN LAYANAN  •  2026  |  ")
set_font(r, 7.5, color=MID)
page_number(footer)


def text(value, bold=False, color=INK, size=9.2, after=4, align=None):
    p = doc.add_paragraph()
    if align is not None:
        p.alignment = align
    r = p.add_run(value)
    set_font(r, size, bold, color)
    para_spacing(p, after=after)
    return p


def heading(value, level=1):
    global STEP
    if level == 2:
        STEP = 0
    return doc.add_paragraph(value, style=f"Heading {level}")


def bullet(value, size=8.8):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.18)
    p.paragraph_format.first_line_indent = Inches(-0.13)
    para_spacing(p, after=2, line=1.02)
    r = p.add_run("•  " + value)
    set_font(r, size)
    return p


def numbered(value, size=8.8):
    global STEP
    STEP += 1
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Inches(0.28)
    p.paragraph_format.first_line_indent = Inches(-0.25)
    para_spacing(p, after=3, line=1.02)
    r = p.add_run(f"{STEP:02d}  ")
    set_font(r, size, True, GREEN)
    r = p.add_run(value)
    set_font(r, size)
    return p


def callout(title, body, kind="tip"):
    configs = {
        "tip": (BLUE, PALE_BLUE, "CATATAN"),
        "warning": (RED, PALE_RED, "PERHATIAN"),
        "value": (GREEN, PALE_GREEN, "NILAI TAMBAH"),
        "gold": (AMBER, PALE_GOLD, "PENTING"),
        "dark": (NAVY, PALE, "INFORMASI"),
    }
    accent, fill, marker = configs[kind]
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    c = t.cell(0, 0)
    set_width(c, CONTENT_W)
    shade(c, fill)
    set_margins(c, 105, 165, 105, 150)
    set_border(c,
               left={"val": "single", "sz": "20", "color": accent},
               top={"val": "single", "sz": "4", "color": fill},
               right={"val": "single", "sz": "4", "color": fill},
               bottom={"val": "single", "sz": "4", "color": fill})
    p = c.paragraphs[0]
    para_spacing(p, after=2)
    r = p.add_run(f"{marker}   {title}")
    set_font(r, 8.6, True, accent)
    p = c.add_paragraph()
    para_spacing(p, after=0, line=1.03)
    r = p.add_run(body)
    set_font(r, 8.7)
    doc.add_paragraph().paragraph_format.space_after = Pt(0)


def table(headers, rows, widths=None, fs=8.0, first_bold=True):
    t = doc.add_table(rows=1, cols=len(headers))
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    if widths is None:
        widths = [CONTENT_W / len(headers)] * len(headers)
    else:
        factor = CONTENT_W / sum(widths)
        widths = [v * factor for v in widths]
    for i, label in enumerate(headers):
        c = t.rows[0].cells[i]
        set_width(c, widths[i])
        set_margins(c, 90, 100, 90, 100)
        shade(c, NAVY)
        p = c.paragraphs[0]
        para_spacing(p, after=0)
        r = p.add_run(label)
        set_font(r, fs, True, WHITE)
    tr_pr = t.rows[0]._tr.get_or_add_trPr()
    repeat = OxmlElement("w:tblHeader")
    repeat.set(qn("w:val"), "true")
    tr_pr.append(repeat)
    for ri, row in enumerate(rows):
        cells = t.add_row().cells
        for ci, value in enumerate(row):
            c = cells[ci]
            set_width(c, widths[ci])
            set_margins(c, 65, 100, 65, 100)
            shade(c, WHITE if ri % 2 == 0 else PALE)
            set_border(c,
                       left={"val": "single", "sz": "3", "color": RULE},
                       right={"val": "single", "sz": "3", "color": RULE},
                       bottom={"val": "single", "sz": "4", "color": RULE})
            c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            p = c.paragraphs[0]
            para_spacing(p, after=0, line=1.01)
            r = p.add_run(str(value))
            set_font(r, fs, (ci == 0 and first_bold))
    doc.add_paragraph().paragraph_format.space_after = Pt(0)
    return t


def image(path, width=6.7, caption=None):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(1)
    p.add_run().add_picture(str(path), width=Inches(width))
    if caption:
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para_spacing(p, after=5)
        r = p.add_run(caption)
        set_font(r, 7.3, color=MID)


def link(p, label, url, color=BLUE):
    rel_id = p.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True)
    h = OxmlElement("w:hyperlink")
    h.set(qn("r:id"), rel_id)
    run = OxmlElement("w:r")
    props = OxmlElement("w:rPr")
    c = OxmlElement("w:color")
    c.set(qn("w:val"), color)
    props.append(c)
    u = OxmlElement("w:u")
    u.set(qn("w:val"), "single")
    props.append(u)
    run.append(props)
    t = OxmlElement("w:t")
    t.text = label
    run.append(t)
    h.append(run)
    p._p.append(h)


def page_chapter(num, title, lead=None):
    global STEP
    STEP = 0
    doc.add_page_break()
    p = doc.add_paragraph(style="Heading 1")
    r = p.add_run(f"{num:02d}  ")
    set_font(r, 20, True, GREEN)
    r = p.add_run(title)
    set_font(r, 20, True, NAVY)
    para_spacing(p, after=6)
    if lead:
        text(lead, color=MID, size=9.2, after=6)


def price_card(plan, price, tag, body, features, color=GREEN):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    t.autofit = False
    c = t.cell(0, 0)
    set_width(c, 2.18)
    set_margins(c, 125, 145, 115, 145)
    shade(c, NAVY if plan == "PPDB DIGITAL" else PALE)
    accent = GOLD if plan == "PPDB DIGITAL" else color
    txt = WHITE if plan == "PPDB DIGITAL" else INK
    set_border(c,
               top={"val": "single", "sz": "18", "color": accent},
               left={"val": "single", "sz": "5", "color": RULE},
               right={"val": "single", "sz": "5", "color": RULE},
               bottom={"val": "single", "sz": "5", "color": RULE})
    p = c.paragraphs[0]
    para_spacing(p, after=4)
    r = p.add_run(tag.upper())
    set_font(r, 7, True, accent)
    p = c.add_paragraph()
    para_spacing(p, after=3)
    r = p.add_run(plan)
    set_font(r, 11, True, txt)
    p = c.add_paragraph()
    para_spacing(p, after=4)
    r = p.add_run(price)
    set_font(r, 19, True, accent)
    p = c.add_paragraph()
    para_spacing(p, after=5, line=1.04)
    r = p.add_run(body)
    set_font(r, 7.9, color=txt)
    for item in features:
        p = c.add_paragraph()
        para_spacing(p, after=2, line=1.02)
        r = p.add_run("✓ ")
        set_font(r, 8, True, accent)
        r = p.add_run(item)
        set_font(r, 7.5, color=txt)
    return t


# PAGE 1: cover
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(1)
para_spacing(p, after=5)
r = p.add_run("WAWANCELLCOMP   /   SOLUSI DIGITAL PENDIDIKAN")
set_font(r, 8.2, True, GREEN)
image(HERO, 6.95)
text("BROSUR LAYANAN  •  EDISI 2026", bold=True, color=GOLD, size=9, after=3)
text("Website sekolah yang informatif,\nterpercaya, dan mudah diakses.", bold=True, color=NAVY, size=22, after=7)
text("Bangun kehadiran digital sekolah untuk membantu orang tua menemukan profil, program, berita, dan informasi pendaftaran dalam satu tempat.", size=10.4, color=MID, after=8)
callout("Penawaran untuk sekolah & madrasah",
        "Paket mulai Rp2.900.000. Pilih profil digital, website informasi dengan CMS, atau portal PPDB online sesuai kebutuhan lembaga.",
        "value")
text("DESAIN RESPONSIF   •   DOMAIN MILIK SEKOLAH   •   PENGERJAAN TERUKUR", bold=True, color=GREEN, size=8.2, after=3)
text("Disusun untuk sekolah, madrasah, yayasan pendidikan, dan lembaga kursus.", color=MID, size=8.5)

# PAGE 2: value and features
page_chapter(1, "Sekolah Anda layak ditemukan")
text("Saat orang tua mencari sekolah, informasi yang jelas membantu mereka mengambil langkah berikutnya. Website resmi menyatukan informasi yang sebelumnya tersebar di media sosial, pesan, dan dokumen.", size=10.1)
callout("Bukan sekadar “punya website”",
        "Website yang terstruktur membantu sekolah menunjukkan identitas, membagikan kabar resmi, menjawab pertanyaan berulang, dan memberi jalur kontak yang mudah.",
        "value")
heading("Informasi yang bisa ditampilkan", 2)
table(["HALAMAN", "ISI YANG DISARANKAN"], [
    ["Beranda", "Sambutan, keunggulan, agenda penting, dan tombol kontak."],
    ["Profil", "Sejarah, visi-misi, identitas, akreditasi (jika disetujui), serta fasilitas."],
    ["Program", "Jenjang, kegiatan belajar, ekstrakurikuler, dan layanan."],
    ["Berita", "Pengumuman resmi, kegiatan, prestasi, dan agenda."],
    ["Pendaftaran", "Syarat, jadwal, alur, biaya resmi, serta tombol/form PPDB."],
    ["Kontak", "Alamat, peta, telepon/WhatsApp, email, dan jam layanan."],
], [1.35, 5.5], 8.3)
heading("Manfaat untuk sekolah", 2)
for item in [
    "Satu alamat resmi untuk dicantumkan di brosur, spanduk, media sosial, dan pesan.",
    "Orang tua dapat menemukan informasi dasar kapan saja melalui ponsel maupun komputer.",
    "Identitas lembaga dan program belajar tersaji dengan tampilan yang konsisten.",
    "Informasi pendaftaran dapat diarahkan ke formulir atau kontak yang tepat.",
]:
    bullet(item)
callout("Dirancang untuk identitas sekolah Anda",
        "Susunan halaman, prioritas informasi, warna, dan gaya visual disesuaikan dengan identitas sekolah. Materi dan persetujuan konten tetap berasal dari pihak sekolah.",
        "tip")

# PAGE 3: packages
page_chapter(2, "Pilih paket sesuai kebutuhan")
text("Harga pengembangan satu kali. Paket berikut adalah harga penawaran awal untuk ruang lingkup yang tertulis; kebutuhan khusus akan dihitung bersama sebelum pekerjaan dimulai.", size=9.1)
cards = doc.add_table(rows=1, cols=3)
cards.alignment = WD_TABLE_ALIGNMENT.CENTER
cards.autofit = False
plans = [
    ("PROFIL SEKOLAH", "Rp3,5 jt", "TERIMA BERES TAHUN PERTAMA",
     "Website resmi sekolah dengan informasi inti yang mudah diperbarui.",
     ["Hingga 5 halaman responsif", "Edit teks & foto halaman mandiri", "Profil, program & kontak", "WhatsApp, peta & SEO dasar", "Domain + hosting standar tahun pertama", "Panduan admin & 2 putaran revisi"]),
    ("INFORMASI SEKOLAH", "Rp6,5 jt", "PALING POPULER",
     "Pusat informasi sekolah yang dapat dikelola admin.",
     ["Hingga 10 halaman; semua fitur Profil", "CMS berita, agenda & galeri", "Direktori guru dan staf", "Pusat unduhan dokumen PDF", "Form kontak & pelatihan admin", "Domain + hosting standar tahun pertama", "3 putaran revisi"]),
    ("PPDB DIGITAL", "Rp11,9 jt", "ALUR PENDAFTARAN TERPADU",
     "Membantu panitia mengelola pendaftaran dan mengurangi pekerjaan berulang.",
     ["Semua fitur Informasi", "Dashboard admin & status pendaftar", "Nomor dan bukti pendaftaran PDF", "Upload serta verifikasi berkas", "Notifikasi WA via gateway pihak ketiga*", "Domain + hosting standar tahun pertama", "4 putaran revisi"]),
]
for i, plan in enumerate(plans):
    c = cards.rows[0].cells[i]
    c.width = Inches(2.28)
    # Copy a consistently designed price card into this comparison column.
    tag, price, badge, desc, feats = plan
    bg = NAVY if i == 2 else (PALE_GREEN if i == 1 else PALE)
    accent = GOLD if i == 2 else (GREEN if i == 1 else BLUE)
    c.text = ""
    set_margins(c, 125, 130, 105, 130)
    shade(c, bg)
    set_border(c,
               top={"val": "single", "sz": "18", "color": accent},
               left={"val": "single", "sz": "5", "color": RULE},
               right={"val": "single", "sz": "5", "color": RULE},
               bottom={"val": "single", "sz": "5", "color": RULE})
    base_color = WHITE if i == 2 else INK
    p = c.paragraphs[0]
    para_spacing(p, after=4)
    r = p.add_run(badge)
    set_font(r, 6.8, True, accent)
    p = c.add_paragraph()
    para_spacing(p, after=3)
    r = p.add_run(tag)
    set_font(r, 9.0, True, base_color)
    p = c.add_paragraph()
    para_spacing(p, after=3)
    r = p.add_run(price)
    set_font(r, 17.5, True, accent)
    p = c.add_paragraph()
    para_spacing(p, after=5, line=1.02)
    r = p.add_run(desc)
    set_font(r, 7.4, color=base_color)
    for feat in feats:
        p = c.add_paragraph()
        para_spacing(p, after=2, line=1.0)
        r = p.add_run("✓ ")
        set_font(r, 7.5, True, accent)
        r = p.add_run(feat)
        set_font(r, 7.1, color=base_color)
doc.add_paragraph().paragraph_format.space_after = Pt(0)
callout("Harga transparan",
        "Harga adalah penawaran indikatif untuk ruang lingkup di atas. Domain dan hosting standar tahun pertama termasuk; biaya perpanjangan mulai tahun berikutnya serta layanan pihak ketiga (misalnya WhatsApp gateway atau kapasitas penyimpanan tambahan) mengikuti tagihan penyedia. Kami juga membantu mendampingi penyiapan berkas pendaftaran domain .sch.id resmi; persetujuan tetap mengikuti persyaratan registrasi.",
        "gold")
callout("Pembayaran bertahap tersedia",
        "Agar lebih ringan bagi anggaran sekolah, tersedia opsi 3 termin: 30% saat mulai, 35% setelah desain disetujui, dan 35% sebelum publikasi. Jadwal pembayaran dapat disepakati bersama dalam proposal.",
        "tip")

# PAGE 4: comparison and add-ons
page_chapter(3, "Apa yang termasuk?")
table(["FITUR", "PROFIL", "INFORMASI", "PPDB"], [
    ["Desain responsif & SSL/HTTPS", "✓", "✓", "✓"],
    ["Halaman profil & program", "✓", "✓", "✓"],
    ["WhatsApp, peta & kontak", "✓", "✓", "✓"],
    ["SEO dasar & favicon", "✓", "✓", "✓"],
    ["Edit mandiri teks/foto halaman", "✓", "✓", "✓"],
    ["CMS berita, agenda & galeri", "—", "✓", "✓"],
    ["Direktori guru & pusat unduhan", "—", "✓", "✓"],
    ["Panduan/pelatihan admin", "Panduan", "1 sesi", "2 sesi"],
    ["Dashboard dan status pendaftar", "—", "—", "✓"],
    ["Bukti PDF & verifikasi berkas", "—", "—", "✓"],
    ["Notifikasi WhatsApp gateway*", "—", "—", "Integrasi"],
    ["Domain + hosting standar tahun pertama", "✓", "✓", "✓"],
    ["Putaran revisi desain", "2", "3", "4"],
    ["Masa garansi bug", "30 hari", "30 hari", "30 hari"],
], [2.9, 1.1, 1.4, 1.45], 7.2)
heading("Layanan tambahan (opsional)", 2)
table(["TAMBAHAN", "HARGA MULAI", "CATATAN"], [
    ["Halaman tambahan", "Rp250.000/hal.", "Konten disediakan sekolah."],
    ["Input berita awal", "Rp350.000/10 berita", "Teks/foto final dari sekolah."],
    ["Migrasi konten situs lama", "Rp750.000", "Harga mengikuti jumlah dan kondisi konten."],
    ["Paket maintenance ringan", "Rp350.000/bulan", "Update rutin, backup terjadwal, bantuan teknis hingga 2 jam/bulan."],
    ["Maintenance prioritas", "Rp650.000/bulan", "Bantuan hingga 5 jam/bulan; pekerjaan di luar kuota dihitung terpisah."],
    ["Fitur di luar paket", "Penawaran khusus", "Misalnya pembayaran, integrasi sistem akademik, multi-role, atau API."],
], [2.0, 1.55, 3.3], 7.6)
callout("Perpanjangan dan integrasi",
        "Domain dan hosting standar tahun pertama sudah termasuk di setiap paket. Kami dampingi sekolah menyiapkan berkas pendaftaran domain .sch.id; persetujuan mengikuti persyaratan registrar. Perpanjangan tahunan, email bisnis, layanan WhatsApp/OTP, dan penyimpanan tambahan mengikuti tarif provider. Akun domain disarankan atas nama sekolah.",
        "tip")

# PAGE 5: workflow and terms
page_chapter(4, "Alur kerja yang jelas")
table(["TAHAP", "APA YANG DILAKUKAN", "ESTIMASI"], [
    ["1. Konsultasi", "Bahas tujuan, pengguna, paket, dan prioritas.", "1 hari kerja"],
    ["2. Brief & materi", "Kumpulkan logo, teks, foto, kontak, dan konten.", "Dari pihak sekolah"],
    ["3. Struktur & desain", "Susun halaman dan contoh tampilan untuk disetujui.", "2–4 hari kerja"],
    ["4. Pengembangan", "Bangun halaman, fitur paket, dan versi mobile.", "3–10 hari kerja"],
    ["5. Review & revisi", "Sekolah menguji konten dan mengirim revisi terarah.", "2–4 hari kerja"],
    ["6. Uji & publikasi", "Periksa tautan/tampilan, sambungkan domain, lalu publish.", "1–2 hari kerja"],
], [1.25, 4.35, 1.25], 7.6)
callout("Perkiraan waktu pengerjaan",
        "Paket Profil: sekitar 7–10 hari kerja. Paket Informasi: 10–15 hari kerja. Paket PPDB Digital: 15–25 hari kerja. Jadwal mulai dihitung setelah materi utama tersedia.",
        "tip")
heading("Rencana kerja yang disepakati", 2)
text("Sebelum pengerjaan, sekolah menerima proposal berisi ruang lingkup fitur, materi, jadwal, biaya, termin pembayaran, revisi, dan dukungan. Dengan begitu, kedua pihak memiliki acuan yang jelas.", size=9.0)

# PAGE 6: portfolio proof
page_chapter(5, "Pengalaman proyek digital lembaga")
text("Berikut cuplikan layar proyek informasi dan portal lembaga yang pernah dikerjakan sebagai gambaran pendekatan visual.", size=9.1)
image(MARKAZ, width=6.5,
      caption="Studi proyek: situs informasi Yayasan Markaz Yatim Duafa Qurani.")
table(["STUDI PROYEK", "CONTOH YANG DITAMPILKAN"], [
    ["Yayasan Markaz Yatim Duafa Qurani", "Profil lembaga, program, kegiatan, berita, penerimaan, dan informasi publik."],
    ["Portal Yayasan & MTS ABM", "Cuplikan halaman masuk portal lembaga."],
], [2.1, 4.75], 7.7)
image(PORTAL, width=5.0,
      caption="Studi proyek: portal lembaga SISFO ABM dan MTS ABM.")
callout("Konsultasikan kebutuhan sekolah",
        "Setiap proyek disesuaikan dengan identitas serta kebutuhan sekolah. Hubungi Wawancellcomp untuk membahas paket yang paling sesuai.",
        "tip")

# PAGE 7: school content, privacy, ownership
page_chapter(6, "Yang perlu disiapkan sekolah")
table(["BAHAN", "PANDUAN SINGKAT"], [
    ["Logo & identitas", "Logo resolusi baik, warna, nama resmi, jenjang, dan alamat."],
    ["Profil lembaga", "Sejarah singkat, visi-misi, kepala sekolah, dan fasilitas."],
    ["Program pendidikan", "Jenjang, kegiatan, ekstrakurikuler, prestasi yang boleh dipublikasikan."],
    ["Foto", "Foto yang layak publikasi dan izin dari pihak yang berwenang."],
    ["Berita & jadwal", "Konten aktual, tanggal, lokasi, narahubung, dan persetujuan publikasi."],
    ["PPDB", "Jadwal, syarat, alur, biaya resmi, kontak, serta kebijakan data."],
    ["Domain & akun", "Nama domain yang diinginkan dan PIC berwenang dari sekolah."],
], [1.65, 5.2], 8.0)
heading("Data siswa dan privasi", 2)
callout("Perlindungan data anak",
        "Kami membantu menata akses panitia dan alur berkas PPDB. Sekolah menyiapkan persetujuan publikasi, tujuan pengumpulan data, serta kebijakan penyimpanan dan penghapusan. Data siswa ditangani melalui kanal dan akses yang disepakati.",
        "warning")
heading("Kepemilikan setelah proyek", 2)
for item in [
    "Domain dan akun provider dianjurkan terdaftar atas nama sekolah.",
    "Sekolah menerima akses admin yang disepakati serta panduan penggunaan.",
    "Materi yang diberikan sekolah tetap milik/pengelolaan sekolah; komponen pihak ketiga mengikuti lisensinya.",
    "Kredensial diserahkan lewat cara yang aman dan tidak dicantumkan di dokumen publik.",
]:
    bullet(item)
callout("Situs resmi bukan pengganti kanal resmi lain",
        "Informasi penting seperti biaya pendidikan, hasil seleksi, atau kebijakan perlu dikonfirmasi oleh pihak sekolah sebelum tayang. Website menampilkan informasi yang disediakan dan disetujui sekolah.",
        "gold")

# PAGE 8: closing and contact
page_chapter(7, "Mari hadirkan website resmi sekolah")
text("Mulai dari kebutuhan paling penting. Konsultasi awal membantu memilih paket, menata halaman, dan memperkirakan biaya tanpa kewajiban untuk langsung memesan.", size=10.2)
contact = doc.add_table(rows=1, cols=2)
contact.alignment = WD_TABLE_ALIGNMENT.CENTER
contact.autofit = False
left, right = contact.rows[0].cells
set_width(left, 4.25)
set_width(right, 2.6)
for c in (left, right):
    set_margins(c, 190, 190, 180, 190)
    set_border(c,
               top={"val": "single", "sz": "12", "color": GREEN},
               left={"val": "single", "sz": "5", "color": RULE},
               right={"val": "single", "sz": "5", "color": RULE},
               bottom={"val": "single", "sz": "5", "color": RULE})
shade(left, NAVY)
shade(right, PALE_GREEN)
p = left.paragraphs[0]
para_spacing(p, after=4)
r = p.add_run("WAWANCELLCOMP")
set_font(r, 11, True, GOLD)
p = left.add_paragraph()
para_spacing(p, after=8)
r = p.add_run("Sulistiawan, S.Kom.\nWeb Developer")
set_font(r, 11, True, WHITE)
p = left.add_paragraph()
para_spacing(p, after=5)
r = p.add_run("WhatsApp  ")
set_font(r, 8.6, True, "8BD5A6")
r = p.add_run("+62 852-6180-4096")
set_font(r, 9.5, True, WHITE)
p = left.add_paragraph()
para_spacing(p, after=5)
r = p.add_run("Email  ")
set_font(r, 8.6, True, "8BD5A6")
r = p.add_run("Wawancellcomp@gmail.com")
set_font(r, 9.1, color=WHITE)
p = left.add_paragraph()
para_spacing(p, after=0)
r = p.add_run("Contoh karya  ")
set_font(r, 8.6, True, "8BD5A6")
r = p.add_run("Cuplikan pada halaman portofolio")
set_font(r, 8.6, color=WHITE)
p = right.paragraphs[0]
para_spacing(p, after=5)
r = p.add_run("KONSULTASI")
set_font(r, 9, True, GREEN)
p = right.add_paragraph()
para_spacing(p, after=4, line=1.08)
r = p.add_run("Ceritakan kebutuhan sekolah. Kami bantu pilih paket yang paling sesuai.")
set_font(r, 9.4, True, NAVY)
p = right.add_paragraph()
para_spacing(p, after=0)
link(p, "Chat WhatsApp ↗", "https://wa.me/6285261804096", GREEN)
doc.add_paragraph().paragraph_format.space_after = Pt(0)
heading("Contoh pesan untuk mulai konsultasi", 2)
example = doc.add_table(rows=1, cols=1)
example.alignment = WD_TABLE_ALIGNMENT.CENTER
c = example.cell(0, 0)
set_width(c, CONTENT_W)
set_margins(c, 125, 160, 125, 160)
shade(c, PALE)
set_border(c,
           left={"val": "single", "sz": "10", "color": GOLD},
           top={"val": "single", "sz": "4", "color": RULE},
           right={"val": "single", "sz": "4", "color": RULE},
           bottom={"val": "single", "sz": "4", "color": RULE})
p = c.paragraphs[0]
para_spacing(p, after=0)
r = p.add_run("“Halo, kami dari [nama sekolah] di [kota]. Kami membutuhkan website untuk [profil/berita/PPDB]. Target tayang [waktu]. Mohon rekomendasi paket dan rincian biaya.”")
set_font(r, 9.0, color=INK)
heading("Ringkasan penawaran", 2)
table(["KOMPONEN", "KETERANGAN"], [
    ["Paket pengembangan", "Profil Rp3,5 jt • Informasi Rp6,5 jt • PPDB Digital Rp11,9 jt (penawaran indikatif)."],
    ["Domain/hosting", "Domain dan hosting standar tahun pertama termasuk; perpanjangan tahunan mengikuti tarif penyedia."],
    ["Layanan pihak ketiga", "WhatsApp gateway dan kapasitas tambahan mengikuti provider serta penggunaan."],
    ["Jadwal", "Sekitar 7–25 hari kerja setelah materi dan persetujuan tersedia."],
    ["Pembayaran & dukungan", "Termin, revisi, dan masa dukungan disesuaikan dengan proposal."],
    ["Penawaran", "Harga indikatif edisi 2026; rincian final disepakati bersama."],
], [1.75, 5.1], 8.0)
callout("Terima kasih",
        "Website yang baik dimulai dari informasi yang benar dan tujuan yang jelas. Wawancellcomp siap membantu sekolah menyusun kehadiran digital yang mudah dipahami, dikelola, dan dikembangkan.",
        "value")


doc.core_properties.title = "Brosur Jasa Pembuatan Website Sekolah — Wawancellcomp"
doc.core_properties.subject = "Majalah brosur penawaran website sekolah dengan harga paket"
doc.core_properties.author = "Wawancellcomp — Sulistiawan, S.Kom."
doc.core_properties.keywords = "Website sekolah, PPDB, brosur, Wawancellcomp, harga paket"

for t in doc.tables:
    for row in t.rows:
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))

doc.save(OUT)
with ZipFile(OUT) as z:
    bad = z.testzip()
    if bad:
        raise RuntimeError(f"Corrupt DOCX member: {bad}")
print(f"Created {OUT} ({OUT.stat().st_size} bytes)")
