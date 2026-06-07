import Link from "next/link";
import { DashboardShell } from "../components/DashboardShell";
import { Icon } from "../components";
import { getDashboardOverview, getHealthSnapshot } from "../lib/dataServer";

export const metadata = {
  title: "Dashboard | CampusOS",
  description: "Official school administration dashboard for CampusOS.",
};

const demoCounts = {
  students: 3842,
  admissions: 51,
  fees: 286,
  attendance: 1248,
  staff: 148,
  exams: 24,
  transport_routes: 12,
  library_books: 8420,
};

const demoAdmissions = [
  ["Kabir Khan", "Grade 10", "documents", "Pending review"],
  ["Ira Singh", "Grade 2", "approved", "Ready to enroll"],
  ["Ananya Roy", "Grade 6", "interview", "Slot assigned"],
  ["Vivaan Patel", "Grade 9", "new", "Application received"],
];

const demoStudents = [
  ["ADM-1001", "Aarav Mehta", "Grade 8", "A", "active"],
  ["ADM-1002", "Diya Sharma", "Grade 4", "B", "active"],
  ["ADM-1003", "Kabir Khan", "Grade 10", "C", "active"],
  ["ADM-1004", "Ira Singh", "Grade 2", "A", "active"],
];

function StatusBadge({ value }) {
  const tone = ["active", "approved", "paid", "present", "on_time"].includes(String(value).toLowerCase())
    ? "ok"
    : ["due", "documents", "partial", "late", "new"].includes(String(value).toLowerCase())
      ? "warn"
      : "neutral";

  return <span className={`dashBadge dashBadge-${tone}`}>{value}</span>;
}

export default async function DashboardPage() {
  const [overview, health] = await Promise.all([getDashboardOverview(), getHealthSnapshot()]);
  const live = overview.ready;
  const counts = live ? overview.counts : demoCounts;

  const admissions = live
    ? overview.admissions.map((row) => [row.applicant_name, row.class_applied, row.status, row.documents_verified ? "Verified" : "Pending"])
    : demoAdmissions;

  const students = live
    ? overview.students.map((row) => [row.admission_no, `${row.first_name} ${row.last_name}`, row.class_name, row.section, row.status])
    : demoStudents;

  const feesDue = live
    ? overview.fees.filter((row) => row.status !== "paid").length
    : 42;

  const kpis = [
    { label: "Total students", value: counts.students ?? 0, icon: "users", note: "Enrolled profiles" },
    { label: "Open admissions", value: counts.admissions ?? 0, icon: "upload", note: "Pipeline applications" },
    { label: "Fee invoices", value: counts.fees ?? 0, icon: "receipt", note: `${feesDue} pending collection` },
    { label: "Staff records", value: counts.staff ?? 0, icon: "id", note: "HR directory" },
    { label: "Attendance logs", value: counts.attendance ?? 0, icon: "calendar", note: "Marked sessions" },
    { label: "Library titles", value: counts.library_books ?? 0, icon: "library", note: "Catalog entries" },
  ];

  const modules = [
    { href: "/features/student-sis", label: "Student SIS", icon: "users" },
    { href: "/features/admissions-crm", label: "Admissions", icon: "upload" },
    { href: "/features/fees-tuition", label: "Fees", icon: "receipt" },
    { href: "/features/attendance", label: "Attendance", icon: "calendar" },
    { href: "/features/hr-payroll", label: "Staff & HR", icon: "id" },
    { href: "/features/exams-reports", label: "Exams", icon: "file" },
  ];

  return (
    <DashboardShell active="Overview">
      <div className="dashStatusBar">
        <div>
          <strong>{live ? "Live database connected" : "Demo mode"}</strong>
          <span>{live ? "Records are synced from Supabase." : "Configure Supabase in .env.local to load live school data."}</span>
        </div>
        <Link className="dashStatusLink" href="/backend">
          {health.backend_ready ? "System healthy" : "Complete setup"}
          <Icon name="settings" size={16} />
        </Link>
      </div>

      <section className="dashKpiGrid">
        {kpis.map((item) => (
          <article className="dashKpiCard" key={item.label}>
            <div className="dashKpiIcon"><Icon name={item.icon} size={20} /></div>
            <div>
              <span>{item.label}</span>
              <strong>{Number(item.value).toLocaleString("en-IN")}</strong>
              <small>{item.note}</small>
            </div>
          </article>
        ))}
      </section>

      <section className="dashGrid">
        <article className="dashPanel dashPanelWide">
          <div className="dashPanelHead">
            <div>
              <span>Registry</span>
              <h2>Recent student records</h2>
            </div>
            <Link href="/features/student-sis">View all</Link>
          </div>
          <div className="dashTable">
            <div className="dashTableHead">
              <span>Admission no.</span>
              <span>Name</span>
              <span>Class</span>
              <span>Section</span>
              <span>Status</span>
            </div>
            {students.map((row) => (
              <div className="dashTableRow" key={row[0]}>
                <span>{row[0]}</span>
                <strong>{row[1]}</strong>
                <span>{row[2]}</span>
                <span>{row[3]}</span>
                <StatusBadge value={row[4]} />
              </div>
            ))}
          </div>
        </article>

        <article className="dashPanel">
          <div className="dashPanelHead">
            <div>
              <span>Operations</span>
              <h2>Module access</h2>
            </div>
          </div>
          <div className="dashModuleGrid">
            {modules.map((item) => (
              <Link className="dashModuleCard" href={item.href} key={item.href}>
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        </article>

        <article className="dashPanel dashPanelWide">
          <div className="dashPanelHead">
            <div>
              <span>Enrollment</span>
              <h2>Admissions pipeline</h2>
            </div>
            <Link href="/features/admissions-crm">Manage</Link>
          </div>
          <div className="dashTable">
            <div className="dashTableHead admissions">
              <span>Applicant</span>
              <span>Class</span>
              <span>Stage</span>
              <span>Documents</span>
            </div>
            {admissions.map((row) => (
              <div className="dashTableRow admissions" key={`${row[0]}-${row[1]}`}>
                <strong>{row[0]}</strong>
                <span>{row[1]}</span>
                <StatusBadge value={row[2]} />
                <span>{row[3]}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="dashPanel">
          <div className="dashPanelHead">
            <div>
              <span>Summary</span>
              <h2>Campus snapshot</h2>
            </div>
          </div>
          <ul className="dashSummaryList">
            <li><span>Exams scheduled</span><strong>{counts.exams ?? 0}</strong></li>
            <li><span>Transport routes</span><strong>{counts.transport_routes ?? 0}</strong></li>
            <li><span>Fee invoices due</span><strong>{feesDue}</strong></li>
            <li><span>Data source</span><strong>{live ? "Supabase" : "Demo"}</strong></li>
          </ul>
          {overview.generated_at ? (
            <p className="dashUpdated">Last updated {new Date(overview.generated_at).toLocaleString("en-IN")}</p>
          ) : null}
        </article>
      </section>
    </DashboardShell>
  );
}
