from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUT = Path("brochures/CampusOS_SIS_Sales_Brochure.docx")

NAVY = "16201D"
TEAL = "147C76"
GOLD = "F2C553"
CORAL = "D86B4B"
BLUE = "315C9C"
GREEN = "357B41"
VIOLET = "75529B"
SOFT = "F5F7F2"
LINE = "DCE3DC"
MUTED = "65716C"
WHITE = "FFFFFF"


def rgb(hex_color):
    return RGBColor.from_string(hex_color)


def set_cell_fill(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_border(cell, color=LINE, size="8"):
    tc_pr = cell._tc.get_or_add_tcPr()
    borders = tc_pr.find(qn("w:tcBorders"))
    if borders is None:
        borders = OxmlElement("w:tcBorders")
        tc_pr.append(borders)
    for edge in ("top", "left", "bottom", "right"):
        element = borders.find(qn(f"w:{edge}"))
        if element is None:
            element = OxmlElement(f"w:{edge}")
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:color"), color)


def set_cell_margins(cell, top=120, start=140, bottom=120, end=140):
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


def set_table_width(table, widths):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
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


def paragraph_border_bottom(paragraph, color=TEAL, size="12", space="6"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = p_bdr.find(qn("w:bottom"))
    if bottom is None:
        bottom = OxmlElement("w:bottom")
        p_bdr.append(bottom)
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), space)
    bottom.set(qn("w:color"), color)


def add_text(paragraph, text, size=11, color=NAVY, bold=False, italic=False):
    run = paragraph.add_run(text)
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    run.font.size = Pt(size)
    run.font.color.rgb = rgb(color)
    run.bold = bold
    run.italic = italic
    return run


def add_para(doc, text="", size=11, color=NAVY, bold=False, italic=False, align=None, before=0, after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.1
    if align is not None:
        p.alignment = align
    add_text(p, text, size=size, color=color, bold=bold, italic=italic)
    return p


def add_heading(doc, text, level=1):
    size = {1: 18, 2: 14, 3: 12}[level]
    color = {1: TEAL, 2: BLUE, 3: NAVY}[level]
    before = {1: 14, 2: 10, 3: 6}[level]
    after = {1: 8, 2: 5, 3: 4}[level]
    p = add_para(doc, text, size=size, color=color, bold=True, before=before, after=after)
    return p


def clear_para(cell):
    p = cell.paragraphs[0]
    p.clear()
    return p


def add_cell_text(cell, title, body=None, accent=TEAL):
    set_cell_fill(cell, WHITE)
    set_cell_border(cell)
    set_cell_margins(cell)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    p = clear_para(cell)
    p.paragraph_format.space_after = Pt(3)
    add_text(p, title, size=11.5, color=accent, bold=True)
    if body:
        p2 = cell.add_paragraph()
        p2.paragraph_format.space_after = Pt(0)
        p2.paragraph_format.line_spacing = 1.1
        add_text(p2, body, size=9.3, color=MUTED)


def add_metric_strip(doc, metrics):
    table = doc.add_table(rows=1, cols=len(metrics))
    set_table_width(table, [2340] * len(metrics))
    for cell, (value, label, color) in zip(table.rows[0].cells, metrics):
        set_cell_fill(cell, color)
        set_cell_border(cell, color)
        set_cell_margins(cell, top=150, bottom=150)
        p = clear_para(cell)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        add_text(p, value, size=16, color=WHITE, bold=True)
        p2 = cell.add_paragraph()
        p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p2.paragraph_format.space_after = Pt(0)
        add_text(p2, label, size=8.5, color=WHITE, bold=True)
    return table


def add_bullet(doc, text):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.line_spacing = 1.1
    add_text(p, text, size=10.5, color=NAVY)


def add_cover(doc):
    section = doc.sections[0]
    section.header.paragraphs[0].text = ""
    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_text(footer, "CampusOS SIS Sales Brochure", size=8.5, color=MUTED)

    add_para(doc, "CampusOS", size=12, color=TEAL, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=12)
    add_para(doc, "Complete School Information System", size=29, color=NAVY, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER, after=4)
    add_para(
        doc,
        "Admissions, student records, fees, attendance, academics, payroll, transport, library, communication and analytics in one connected platform.",
        size=13,
        color=MUTED,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        after=20,
    )
    add_metric_strip(
        doc,
        [
            ("16+", "core modules", TEAL),
            ("5", "role portals", BLUE),
            ("1", "principal dashboard", GREEN),
            ("24/7", "cloud-ready access", VIOLET),
        ],
    )
    add_para(doc, "", after=12)

    table = doc.add_table(rows=1, cols=2)
    set_table_width(table, [4680, 4680])
    left, right = table.rows[0].cells
    set_cell_fill(left, NAVY)
    set_cell_fill(right, SOFT)
    for cell in (left, right):
        set_cell_border(cell, LINE)
        set_cell_margins(cell, top=260, start=220, bottom=260, end=220)
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

    p = clear_para(left)
    add_text(p, "The promise", size=18, color=GOLD, bold=True)
    p2 = left.add_paragraph()
    add_text(
        p2,
        "Replace registers, spreadsheets and scattered communication with a single source of truth for school operations.",
        size=12,
        color=WHITE,
    )
    p3 = left.add_paragraph()
    add_text(p3, "Built for principals, administrators, teachers, students and parents.", size=10.5, color="DDE6E2")

    p = clear_para(right)
    add_text(p, "Sales-ready value proposition", size=16, color=TEAL, bold=True)
    for item in [
        "Lower manual workload for the office team",
        "Faster fee collection and transparent receipts",
        "Instant parent alerts for attendance and updates",
        "Live finance, payroll and operational dashboards",
        "Scalable PostgreSQL/Supabase-ready backend",
    ]:
        p_item = right.add_paragraph(style="List Bullet")
        add_text(p_item, item, size=10.2, color=NAVY)


def add_benefits_page(doc):
    doc.add_section(WD_SECTION.NEW_PAGE)
    add_heading(doc, "Why schools buy CampusOS SIS", 1)
    add_para(
        doc,
        "CampusOS is positioned as a complete school operating system, not only a student database. It gives management the visibility to make decisions while reducing repetitive administrative work across every department.",
        size=11.3,
        color=NAVY,
        after=10,
    )

    table = doc.add_table(rows=2, cols=3)
    set_table_width(table, [3120, 3120, 3120])
    cards = [
        ("For Principals", "Live income, expenses, surplus, attendance risk, admissions funnel and approvals.", TEAL),
        ("For Administrators", "Student records, documents, admissions, fees, transport, hostel and inventory.", BLUE),
        ("For Teachers", "Mobile attendance, timetable, lesson plans, homework, marks entry and parent notes.", CORAL),
        ("For Parents", "Fees, receipts, absent alerts, homework, report cards, bus status and notices.", GREEN),
        ("For Students", "Assignments, timetable, learning resources, grades, library reservations and events.", VIOLET),
        ("For Owners", "Better control, transparent reporting, fewer leakages and scalable school growth.", GOLD),
    ]
    for cell, (title, body, accent) in zip([c for row in table.rows for c in row.cells], cards):
        add_cell_text(cell, title, body, accent)

    add_heading(doc, "Business outcomes", 2)
    for item in [
        "Automate fee reminders, receipts and dues follow-up to improve collection discipline.",
        "Reduce parent complaints by sending attendance, transport and academic updates instantly.",
        "Give leadership a single live view of admissions, finance, academics and operations.",
        "Standardize data security with role-based access, audit logs and backup-ready architecture.",
    ]:
        add_bullet(doc, item)

    add_heading(doc, "Suggested sales positioning", 2)
    table = doc.add_table(rows=1, cols=2)
    set_table_width(table, [4680, 4680])
    add_cell_text(table.rows[0].cells[0], "If the school is manual", "Lead with fee automation, attendance alerts, admissions tracking and report cards.", TEAL)
    add_cell_text(table.rows[0].cells[1], "If the school already uses software", "Lead with full-suite integration, role portals, finance dashboard and Supabase-ready backend.", BLUE)


def add_features_page(doc):
    doc.add_section(WD_SECTION.NEW_PAGE)
    add_heading(doc, "Feature suite", 1)
    add_para(doc, "Each module is designed as a working department page in the SIS, with its own workflow, reports and role permissions.", size=11.2, color=NAVY)

    features = [
        ("Student SIS", "Profiles, guardians, documents, health, discipline, certificates"),
        ("Admissions CRM", "Online forms, document uploads, interviews, status tracking"),
        ("Fees & Tuition", "Invoices, concessions, reminders, receipts, arrears, refunds"),
        ("Attendance", "Mobile marking, biometric sync, leave, absent parent alerts"),
        ("Academics & LMS", "Lesson plans, homework, resources, quizzes, assignments"),
        ("Exams & Reports", "Marks entry, grading, report cards, transcripts, analytics"),
        ("Timetable", "Teacher workload, room allocation, substitutions, calendar"),
        ("HR & Payroll", "Staff records, leave, salary calculation, payslips"),
        ("Finance", "Income, expenses, vendors, approvals, budgets, surplus dashboard"),
        ("Transport", "Routes, stops, vehicles, GPS status, pickup logs"),
        ("Hostel", "Rooms, wardens, mess, visitors, gate passes, maintenance"),
        ("Library", "Catalog, barcode issue-return, reservations, overdue reminders"),
        ("Inventory", "Assets, stock, purchase requests, stores and maintenance tickets"),
        ("Communication", "SMS, email, notices, PTM booking, emergency broadcasts"),
        ("Portals", "Student, staff, admin, parent and principal dashboards"),
        ("Security", "RBAC, audit logs, backups, consent records, SSO-ready access"),
    ]
    table = doc.add_table(rows=8, cols=2)
    set_table_width(table, [4680, 4680])
    palette = [TEAL, BLUE, CORAL, GREEN, VIOLET, GOLD]
    for idx, cell in enumerate([c for row in table.rows for c in row.cells]):
        title, body = features[idx]
        add_cell_text(cell, title, body, palette[idx % len(palette)])


def add_sales_page(doc):
    doc.add_section(WD_SECTION.NEW_PAGE)
    add_heading(doc, "Sales brochure: what to present to schools", 1)
    add_para(
        doc,
        "CampusOS can be sold as a practical digital transformation package: start with the highest-pain workflows, connect departments gradually, and give leadership reliable live data.",
        size=11.3,
        color=NAVY,
        after=10,
    )

    table = doc.add_table(rows=1, cols=3)
    set_table_width(table, [3120, 3120, 3120])
    stages = [
        ("Phase 1", "Admissions, Student SIS, Fees, Attendance", TEAL),
        ("Phase 2", "Exams, LMS, Timetable, Communication", BLUE),
        ("Phase 3", "Payroll, Finance, Transport, Library, Security", GREEN),
    ]
    for cell, (title, body, accent) in zip(table.rows[0].cells, stages):
        add_cell_text(cell, title, body, accent)

    add_heading(doc, "Buyer objections and answers", 2)
    objections = [
        ("Will it be difficult for staff?", "Start with simple daily workflows: attendance, fees and admissions. Training can be role-based."),
        ("Can one person manage it?", "Yes. Supabase/PostgreSQL keeps the database centralized, and admin screens reduce technical work."),
        ("Is data secure?", "Use role-based access, server-side API routes, audit logs and private service keys for backend operations."),
        ("Can it grow later?", "The architecture is Next.js plus PostgreSQL/Supabase, so modules can expand without changing the core database."),
    ]
    table = doc.add_table(rows=len(objections), cols=2)
    set_table_width(table, [2920, 6440])
    for row, (q, a) in zip(table.rows, objections):
        add_cell_text(row.cells[0], q, None, CORAL)
        add_cell_text(row.cells[1], a, None, NAVY)

    add_heading(doc, "Call to action", 2)
    table = doc.add_table(rows=1, cols=1)
    set_table_width(table, [9360])
    cell = table.rows[0].cells[0]
    set_cell_fill(cell, NAVY)
    set_cell_border(cell, NAVY)
    set_cell_margins(cell, top=220, start=220, bottom=220, end=220)
    p = clear_para(cell)
    add_text(p, "Book a 30-minute SIS demo", size=18, color=GOLD, bold=True)
    p2 = cell.add_paragraph()
    add_text(
        p2,
        "Show principals the live dashboard, open module pages, explain the Supabase backend, and close with a phased rollout plan.",
        size=11.2,
        color=WHITE,
    )


def setup_document(doc):
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(11)


def build():
    OUT.parent.mkdir(exist_ok=True)
    doc = Document()
    setup_document(doc)
    add_cover(doc)
    add_benefits_page(doc)
    add_features_page(doc)
    add_sales_page(doc)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build()
