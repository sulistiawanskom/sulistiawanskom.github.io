import json
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor


FIELD_LABELS = {
    "en": [
        ("challenge", "Challenge"),
        ("approach", "Approach"),
        ("outcome", "Value & Impact"),
    ],
    "id": [
        ("challenge", "Tantangan"),
        ("approach", "Pendekatan"),
        ("outcome", "Nilai & Dampak"),
    ],
}
PROJECT_KINDS = {
    "production": "Production",
    "internal": "Internal",
    "concept": "Concept",
    "interactiveDemo": "Interactive demo",
}
PROJECT_KINDS_ID = {
    "production": "Produksi",
    "internal": "Internal",
    "concept": "Konsep",
    "interactiveDemo": "Demo interaktif",
}


def add_case_fields(document, case_study, language):
    for key, label in FIELD_LABELS[language]:
        paragraph = document.add_paragraph()
        paragraph.paragraph_format.space_before = Pt(7)
        paragraph.paragraph_format.space_after = Pt(3)
        heading = paragraph.add_run(label.upper())
        heading.bold = True
        heading.font.size = Pt(9)
        heading.font.color.rgb = RGBColor(161, 119, 46)
        content = document.add_paragraph(case_study[key])
        content.paragraph_format.space_after = Pt(6)
        content.paragraph_format.line_spacing = 1.12


def create_document(input_path, output_path):
    projects = json.loads(Path(input_path).read_text(encoding="utf-8"))
    document = Document()
    section = document.sections[0]
    section.top_margin = Inches(0.7)
    section.bottom_margin = Inches(0.7)
    section.left_margin = Inches(0.82)
    section.right_margin = Inches(0.82)

    normal = document.styles["Normal"]
    normal.font.name = "Aptos"
    normal.font.size = Pt(10)
    normal.font.color.rgb = RGBColor(55, 59, 66)
    document.styles["Title"].font.name = "Aptos Display"
    document.styles["Title"].font.size = Pt(32)
    document.styles["Title"].font.color.rgb = RGBColor(25, 34, 54)
    for style_name in ("Heading 1", "Heading 2"):
        document.styles[style_name].font.name = "Aptos Display"
        document.styles[style_name].font.color.rgb = RGBColor(25, 34, 54)

    header = section.header.paragraphs[0]
    header.text = "SULISTIAWAN  /  PORTFOLIO CASE STUDIES"
    header.style = document.styles["Caption"]
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    footer.add_run("EDITABLE COPY  ·  ")
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn

    page_number = OxmlElement("w:fldSimple")
    page_number.set(qn("w:instr"), "PAGE")
    footer._p.append(page_number)

    cover = document.add_paragraph()
    cover.paragraph_format.space_before = Inches(1.4)
    cover.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title = cover.add_run("Portfolio Case Studies")
    title.bold = True
    title.font.name = "Aptos Display"
    title.font.size = Pt(32)
    title.font.color.rgb = RGBColor(25, 34, 54)

    subtitle = document.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle.paragraph_format.space_before = Pt(8)
    subtitle_run = subtitle.add_run("Challenge  ·  Approach  ·  Value & Impact")
    subtitle_run.font.size = Pt(15)
    subtitle_run.font.color.rgb = RGBColor(161, 119, 46)

    introduction = document.add_paragraph()
    introduction.alignment = WD_ALIGN_PARAGRAPH.CENTER
    introduction.paragraph_format.space_before = Inches(0.35)
    introduction.add_run(
        "An editable English–Bahasa Indonesia archive of all "
        f"{len(projects)} portfolio project case studies."
    )
    document.add_page_break()

    for index, project in enumerate(projects, start=1):
        if index > 1:
            document.add_page_break()

        heading = document.add_heading(
            f"{index:02d}. {project['titleEn']}", level=1
        )
        heading.paragraph_format.space_after = Pt(4)
        metadata = document.add_paragraph()
        metadata.paragraph_format.space_after = Pt(10)
        metadata_parts = [
            project["categoryEn"],
            PROJECT_KINDS[project["kind"]],
        ]
        if project["year"]:
            metadata_parts.append(project["year"])
        metadata_run = metadata.add_run("  ·  ".join(metadata_parts))
        metadata_run.font.size = Pt(8)
        metadata_run.font.color.rgb = RGBColor(101, 109, 119)

        english_heading = document.add_heading("English", level=2)
        english_heading.paragraph_format.space_after = Pt(2)
        add_case_fields(document, project["english"], "en")

        indonesian_heading = document.add_heading("Bahasa Indonesia", level=2)
        indonesian_heading.paragraph_format.space_before = Pt(10)
        indonesian_heading.paragraph_format.space_after = Pt(2)
        id_metadata = document.add_paragraph()
        id_metadata.paragraph_format.space_after = Pt(3)
        id_metadata_run = id_metadata.add_run(
            f"JUDUL ASLI  /  {project['title']}  ·  "
            f"{PROJECT_KINDS_ID[project['kind']]}"
        )
        id_metadata_run.font.size = Pt(8)
        id_metadata_run.font.color.rgb = RGBColor(101, 109, 119)
        add_case_fields(document, project["indonesian"], "id")

    document.core_properties.title = "Portfolio Case Studies — English & Bahasa Indonesia"
    document.core_properties.subject = (
        "Editable challenge, approach, and value and impact narratives for all projects"
    )
    document.core_properties.author = "Sulistiawan"
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    document.save(output_path)
    print(f"Created {output_path} ({len(projects)} projects, bilingual).")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: create-case-study-docx.py INPUT.json OUTPUT.docx")
    create_document(sys.argv[1], sys.argv[2])
