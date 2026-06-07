import Link from "next/link";
import { Icon, SiteNav } from "../components";
import { getDashboardSnapshot, getHealthSnapshot } from "../lib/dataServer";

const endpoints = [
  ["GET", "/api/health/supabase", "Check Supabase connection and table counts"],
  ["GET", "/api/dashboard", "Live admin dashboard summary"],
  ["GET/POST/PATCH", "/api/students", "Student records"],
  ["GET/POST/PATCH", "/api/admissions", "Admission applications"],
  ["GET/POST", "/api/attendance", "Attendance marking and history"],
  ["GET/POST/PATCH", "/api/fees", "Fee invoices and payment status"],
  ["GET/POST/PATCH", "/api/staff", "Staff directory and payroll records"],
];

export const metadata = {
  title: "Backend & Supabase | CampusOS",
  description: "Supabase backend connection and API routes for the school management system.",
};

export default async function BackendPage() {
  const health = await getHealthSnapshot();
  const dashboard = await getDashboardSnapshot();

  return (
    <main>
      <section className="pageHero">
        <SiteNav dark />
        <div className="pageHeroInner">
          <span className="eyebrow darkEyebrow"><Icon name="cloud" size={16} /> Supabase backend</span>
          <h1>Backend API connected to Supabase PostgreSQL.</h1>
          <p>
            Add your Supabase keys to `.env.local`, run the SQL schema, then use these API routes
            from the admin, staff and student dashboards.
          </p>
          <span className="backendHeroImage" />
        </div>
      </section>

      <section className="backendGrid">
        <article className="detailPanel">
          <div className="sectionHeader compact">
            <div>
              <span>Live status</span>
              <h2>Connection health</h2>
            </div>
            <Icon name="pulse" size={22} />
          </div>
          <div className="backendStatusList">
            <div><span>Env configured</span><strong className={health.configured ? "statusOk" : "statusWarn"}>{health.configured ? "Yes" : "No"}</strong></div>
            <div><span>Backend ready</span><strong className={health.backend_ready ? "statusOk" : "statusWarn"}>{health.backend_ready ? "Yes" : "No"}</strong></div>
            <div><span>Data mode</span><strong>{dashboard.ready ? "Live Supabase" : "Demo fallback"}</strong></div>
          </div>
          {dashboard.counts ? (
            <div className="backendCounts">
              {Object.entries(dashboard.counts).map(([table, count]) => (
                <div key={table}><span>{table}</span><strong>{count ?? 0}</strong></div>
              ))}
            </div>
          ) : null}
        </article>

        <article className="detailPanel">
          <div className="sectionHeader compact">
            <div>
              <span>Setup</span>
              <h2>Environment variables</h2>
            </div>
            <Icon name="settings" size={22} />
          </div>
          <div className="codePanel">
            <code>NEXT_PUBLIC_SUPABASE_URL</code>
            <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
            <code>SUPABASE_SERVICE_ROLE_KEY</code>
          </div>
          <p className="backendText">Run `supabase/schema.sql` in Supabase SQL Editor to create students, staff, admissions, attendance, fees, exams, marks, transport, library and audit tables.</p>
        </article>
      </section>

      <section className="backendEndpoints">
        <div className="sectionIntro">
          <span>API routes</span>
          <h2>Next.js backend endpoints</h2>
        </div>
        <div className="opsTable">
          {endpoints.map(([method, path, description]) => (
            <div className="opsRow backendEndpointRow" key={path}>
              <strong>{method}</strong>
              <span>{path}</span>
              <span>{description}</span>
              <em>{health.backend_ready ? "Ready" : "Needs env"}</em>
            </div>
          ))}
        </div>
        <div className="backendActions">
          <Link className="primaryAction" href="/dashboard">Open admin dashboard</Link>
          <Link className="secondaryAction" href="/features/student-sis">Student workspace</Link>
        </div>
      </section>
    </main>
  );
}
