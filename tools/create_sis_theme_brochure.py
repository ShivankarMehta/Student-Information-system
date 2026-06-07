from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUT = Path("brochures/CampusOS_SIS_Theme_Brochure.docx")

INK = "16201D"
TEAL = "147C76"
GOLD = "F2C553"
CORAL = "D86B4B"
BLUE = "315C9C"
GREEN = "357B41"
VIOLET = "75529B"
SOFT = "F5F7F2"
PALE_TEAL = "EAF1EC"
LINE = "DCE3DC"
MUTED = "65716C"
WHITE = "FFFFFF"


def rgb(value):
    return RGBColor.from_string(value)


def font(run, size=10.5, color=INK, bold=False, italic=False):
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    run.font.size = Pt(size)
    run.font.color.rgb = rgb(color)
    run.bold = bold
    run.italic = italic


def add_run(paragraph, text, size=10.5, color=INK, bold=False, italic=False):
    run = paragraph.add_run(text)
    font(run, size, color, bold, italic)
    return run


def add_para(doc, text="", size=10.5, color=INK, bold=False, italic=False, align=None, before=0, after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.12
    if align is not None:
        p.alignment = align
    add_run(p, text, size, color, bold, italic)
    return p


def cell_fill(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def cell_border(cell, color=LINE, size="8"):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.find(qn("w:tcBorders"))
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        node = borders.find(qn(f"w:{edge}"))
        if node is None:
            node = OxmlElement(f"w:{edge}")
            borders.append(node)
        node.set(qn("w:val"), "single")
        node.set(qn("w:sz"), size)
        node.set(qn("w:color"), color)


def cell_margins(cell, top=120, start=140, bottom=120, end=140):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.find(qn("w:tcMar"))
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for side, value in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{side}"))
        if node is None:
            node = OxmlElement(f"w:{side}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def table_width(table, widths):
    table.autofit = False
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.find(qn("w:tblW"))
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(sum(widths)))
    tbl_w.set(qn("w:type"), "dxa")

    grid = table._tbl.tblGrid
    if grid is None:
        grid = OxmlElement("w:tblGrid")
        table._tbl.insert(0, grid)
    for child in list(grid):
        grid.remove(child)
    for width in widths:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(width))
        grid.append(col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            cell.width = Inches(widths[idx] / 1440)
            tc_pr = cell._tc.get_or_add_tcPr()
            tc_w = tc_pr.find(qn("w:tcW"))
            if tc_w is None:
                tc_w = OxmlElement("w:tcW")
                tc_pr.append(tc_w)
            tc_w.set(qn("w:w"), str(widths[idx]))
            tc_w.set(qn("w:type"), "dxa")


def clear(cell):
    p = cell.paragraphs[0]
    p.clear()
    return p


def card(cell, title, body, accent=TEAL, fill=WHITE):
    cell_fill(cell, fill)
    cell_border(cell, LINE)
    cell_margins(cell, top=150, start=170, bottom=150, end=170)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    p = clear(cell)
    p.paragraph_format.space_after = Pt(4)
    add_run(p, title, size=12, color=accent, bold=True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.line_spacing = 1.12
    p2.paragraph_format.space_after = Pt(0)
    add_run(p2, body, size=9.4, color=MUTED)


def dark_card(cell, title, body, accent=GOLD):
    cell_fill(cell, INK)
    cell_border(cell, INK)
    cell_margins(cell, top=180, start=180, bottom=180, end=180)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    p = clear(cell)
    add_run(p, title, size=15, color=accent, bold=True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    p2.paragraph_format.line_spacing = 1.15
    add_run(p2, body, size=10.5, color=WHITE)


def heading(doc, text, level=1):
    if level == 1:
        return add_para(doc, text, size=18, color=TEAL, bold=True, before=12, after=8)
    return add_para(doc, text, size=13.5, color=BLUE, bold=True, before=9, after=5)


def setup(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(0.78)
    section.bottom_margin = Inches(0.78)
    section.left_margin = Inches(0.82)
    section.right_margin = Inches(0.82)
    section.header_distance = Inches(0.35)
    section.footer_distance = Inches(0.35)

    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(10.5)


def add_footer(section):
    p = section.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.clear()
    add_run(p, "CampusOS SIS | Complete school management platform", size=8.5, color=MUTED)


def cover(doc):
    add_footer(doc.sections[0])
    band = doc.add_table(rows=1, cols=1)
    table_width(band, [9900])
    dark_card(
        band.rows[0].cells[0],
        "CampusOS SIS",
        "A complete School Information System for admissions, student records, fees, attendance, academics, payroll, transport, library, communication and leadership analytics.",
    )

    add_para(doc, "Complete School Management, Designed Around Real School Workflows", size=25, color=INK, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, before=18, after=4)
    add_para(doc, "Sales brochure and feature overview", size=12.5, color=MUTED, align=WD_ALIGN_PARAGRAPH.CENTER, after=16)

    table = doc.add_table(rows=1, cols=4)
    table_width(table, [2475, 2475, 2475, 2475])
    for cell, item in zip(
        table.rows[0].cells,
        [
            ("SIS", "Student master data", TEAL),
            ("ERP", "Fees and finance", BLUE),
            ("Mobile", "Parent and staff portals", CORAL),
            ("Secure", "RBAC and audit logs", GREEN),
        ],
    ):
        title, body, accent = item
        card(cell, title, body, accent, PALE_TEAL)

    add_para(doc, "", after=8)
    hero = doc.add_table(rows=1, cols=2)
    table_width(hero, [4950, 4950])
    dark_card(hero.rows[0].cells[0], "One dashboard for the principal", "Live view of income, expenses, surplus, attendance risk, admissions pipeline and department-level approvals.")
    card(hero.rows[0].cells[1], "Simple enough for one admin", "Supabase/PostgreSQL-ready backend, role-based pages, and clean operational screens that match school departments.", TEAL, SOFT)


def modules_page(doc):
    doc.add_section(WD_SECTION.NEW_PAGE)
    add_footer(doc.sections[-1])
    heading(doc, "Theme-based SIS feature suite", 1)
    add_para(doc, "The system is organized as department-specific menus. Each page is designed differently based on the function so staff immediately recognize the work area.", size=11.2, color=INK, after=10)

    modules = [
        ("Student SIS", "Student profile workspace with guardian, health, document and certificate panels.", TEAL),
        ("Admissions CRM", "Application funnel with documents, interviews, status tracking and enrollment handoff.", BLUE),
        ("Fees & Tuition", "Billing ledger for invoices, reminders, receipts, concessions and arrears.", GOLD),
        ("Attendance", "Mobile-style class grid for present, absent, late and leave status.", CORAL),
        ("Academics & LMS", "Lesson, homework, resource and quiz cards for teachers and students.", VIOLET),
        ("Exams & Reports", "Marks-entry and report-card workspace with subject grades and analytics.", GREEN),
        ("Timetable", "Weekly schedule grid with rooms, periods, substitutions and conflicts.", BLUE),
        ("HR & Payroll", "Salary calculation panel for staff attendance, leaves, deductions and payslips.", TEAL),
        ("Transport", "Route map with vehicle, driver, pickup and delay logs.", CORAL),
        ("Library", "Catalog cards for issue-return, reservations, overdue reminders and fines.", VIOLET),
        ("Security", "Audit console for permissions, backup health, SSO and data controls.", GREEN),
        ("Communication", "Targeted notice center for SMS, email, PTM and emergency broadcasts.", GOLD),
    ]
    table = doc.add_table(rows=4, cols=3)
    table_width(table, [3300, 3300, 3300])
    for cell, (title, body, accent) in zip([c for row in table.rows for c in row.cells], modules):
        card(cell, title, body, accent)


def sales_page(doc):
    doc.add_section(WD_SECTION.NEW_PAGE)
    add_footer(doc.sections[-1])
    heading(doc, "Sales story for school owners and principals", 1)
    add_para(doc, "CampusOS should be positioned as an operational upgrade: fewer registers, fewer manual reminders, faster parent communication and better leadership visibility.", size=11.2, color=INK)

    table = doc.add_table(rows=2, cols=2)
    table_width(table, [4950, 4950])
    cells = [c for row in table.rows for c in row.cells]
    entries = [
        ("Pain point", "Manual fee follow-up, scattered admissions files, attendance registers, spreadsheet payroll and delayed reports.", CORAL),
        ("CampusOS answer", "Connected SIS modules with live dashboards, API backend, Supabase database and role-based portals.", TEAL),
        ("Buyer benefit", "The principal sees real-time school health while departments complete daily work faster.", BLUE),
        ("Implementation pitch", "Start with Admissions, Student SIS, Fees and Attendance; add LMS, Payroll, Transport and Finance next.", GREEN),
    ]
    for cell, (title, body, accent) in zip(cells, entries):
        card(cell, title, body, accent, SOFT)

    heading(doc, "Demo flow", 2)
    flow = doc.add_table(rows=1, cols=5)
    table_width(flow, [1980, 1980, 1980, 1980, 1980])
    for cell, text in zip(flow.rows[0].cells, ["Homepage", "Feature pages", "Login roles", "Admin portal", "Backend"]):
        card(cell, text, "Show the screen and explain the business value.", TEAL if text != "Backend" else GOLD)

    heading(doc, "Call to action", 2)
    cta = doc.add_table(rows=1, cols=1)
    table_width(cta, [9900])
    dark_card(cta.rows[0].cells[0], "Book a 30-minute CampusOS SIS demo", "Recommended next step: show the principal the live dashboard, then open Student SIS, Fees, Attendance and Admin Portal to demonstrate immediate daily value.")


def build():
    OUT.parent.mkdir(exist_ok=True)
    doc = Document()
    setup(doc)
    cover(doc)
    modules_page(doc)
    sales_page(doc)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build()
