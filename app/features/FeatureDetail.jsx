import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveWorkspace } from "../components/LiveWorkspace";
import { Icon, SiteNav } from "../components";
import { LIVE_MODULES, getModuleRecords } from "../lib/dataServer";
import { features } from "../lib/schoolData";

const moduleSurfaces = {
  "student-sis": {
    label: "Student record workspace",
    title: "Profile, guardians, health and documents",
    type: "profile",
    items: [
      ["Student", "Aarav Mehta", "Grade 8 - Section A"],
      ["Guardian", "Rohan Mehta", "Legal custody verified"],
      ["Health", "No active alerts", "Emergency contact complete"],
      ["Documents", "11/12 verified", "Transfer certificate pending"],
    ],
  },
  "admissions-crm": {
    label: "Enrollment pipeline",
    title: "Application funnel",
    type: "pipeline",
    items: [
      ["Inquiry", "486"],
      ["Application", "342"],
      ["Documents", "291"],
      ["Interview", "166"],
      ["Offer", "128"],
      ["Enrolled", "104"],
    ],
  },
  "fees-tuition": {
    label: "Billing desk",
    title: "Invoices, reminders and receipts",
    type: "ledger",
    items: [
      ["Diya Sharma", "Tuition Q2", "INR 12,400", "Reminder due"],
      ["Kabir Khan", "Transport", "INR 4,800", "Partial paid"],
      ["Ira Singh", "Annual fee", "INR 9,800", "Receipt sent"],
      ["Aarav Mehta", "Lab fee", "INR 2,600", "Paid online"],
    ],
  },
  attendance: {
    label: "Mobile class attendance",
    title: "Grade 8 - first period",
    type: "attendance",
    items: [
      ["Aarav", "Present"],
      ["Diya", "Absent"],
      ["Kabir", "Late"],
      ["Ira", "Present"],
      ["Naman", "Leave"],
      ["Sara", "Present"],
    ],
  },
  "academics-lms": {
    label: "Learning workspace",
    title: "Lesson plans and assignments",
    type: "cards",
    items: [
      ["Mathematics", "Algebra worksheet", "86% submitted"],
      ["Science", "Forces video lesson", "214 views"],
      ["English", "Essay draft review", "32 pending"],
      ["Computer", "Quiz feedback", "Avg score 78%"],
    ],
  },
  "exams-reports": {
    label: "Assessment center",
    title: "Report card generator",
    type: "marks",
    items: [
      ["Mathematics", "92", "A1"],
      ["Science", "88", "A2"],
      ["English", "84", "A2"],
      ["Computer", "96", "A1"],
    ],
  },
  timetable: {
    label: "Schedule planner",
    title: "Conflict-free weekly timetable",
    type: "timetable",
    items: [
      ["Mon", "Math", "Science", "English"],
      ["Tue", "Physics", "Hindi", "Sports"],
      ["Wed", "Computer", "Math", "Library"],
      ["Thu", "Biology", "English", "Art"],
    ],
  },
  "hr-payroll": {
    label: "Staff payroll run",
    title: "Salary calculation",
    type: "payroll",
    items: [
      ["Basic", "INR 42,000"],
      ["Allowances", "INR 8,500"],
      ["Deductions", "INR 2,100"],
      ["Net pay", "INR 48,400"],
    ],
  },
  "finance-accounting": {
    label: "Principal finance dashboard",
    title: "Income, expense and surplus",
    type: "finance",
    items: [
      ["Fee income", "INR 18.4L", "82%"],
      ["Transport income", "INR 3.1L", "43%"],
      ["Salary expense", "INR 7.2L", "64%"],
      ["Operations", "INR 2.6L", "35%"],
    ],
  },
  transport: {
    label: "Transport control room",
    title: "Route status and pickup logs",
    type: "route",
    items: [
      ["Route A", "On time", "36 students"],
      ["Route B", "8 min delay", "42 students"],
      ["Route C", "At campus", "29 students"],
    ],
  },
  hostel: {
    label: "Residential management",
    title: "Occupancy and gate passes",
    type: "rooms",
    items: [
      ["Block A", "184/210", "Warden active"],
      ["Block B", "216/240", "Mess normal"],
      ["Block C", "212/280", "12 maintenance"],
    ],
  },
  library: {
    label: "Library catalog",
    title: "Issue, return and reservations",
    type: "library",
    items: [
      ["Atomic Habits", "Issued", "Due Monday"],
      ["Physics Vol. 2", "Available", "Rack S-14"],
      ["Hamlet", "Reserved", "2 students"],
      ["Atlas", "Overdue", "Fine INR 20"],
    ],
  },
  inventory: {
    label: "Inventory store",
    title: "Stock and purchase approvals",
    type: "stock",
    items: [
      ["Chemistry kits", "Low", "17 left"],
      ["Uniform shirts", "Stable", "248 left"],
      ["Lab gloves", "Reorder", "32 left"],
      ["Projectors", "Maintenance", "4 tickets"],
    ],
  },
  communication: {
    label: "Communication center",
    title: "Targeted notices and delivery",
    type: "message",
    items: [
      ["Audience", "Grade 8 parents"],
      ["Channel", "SMS + Email"],
      ["Delivery", "98%"],
      ["Follow-up", "12 replies"],
    ],
  },
  "portals-mobile": {
    label: "Role portal switcher",
    title: "Personalized landing pages",
    type: "portals",
    items: [
      ["Student", "Assignments, grades, timetable"],
      ["Staff", "Attendance, marks, payroll"],
      ["Admin", "Approvals, finance, operations"],
      ["Parent", "Fees, alerts, report cards"],
    ],
  },
  "security-compliance": {
    label: "Security console",
    title: "Permissions, audit and backup health",
    type: "audit",
    items: [
      ["RBAC", "Enabled", "43 roles"],
      ["Audit log", "Live", "1,248 actions"],
      ["Backup", "Healthy", "24h policy"],
      ["SSO", "Ready", "Google/Microsoft"],
    ],
  },
};

function ModuleSurface({ feature }) {
  const surface = moduleSurfaces[feature.slug];

  if (!surface) {
    return null;
  }

  return (
    <section className={`detailPanel moduleSurface ${surface.type}`}>
      <div className="sectionHeader compact">
        <div>
          <span>{surface.label}</span>
          <h2>{surface.title}</h2>
        </div>
        <Icon name={feature.icon} size={24} />
      </div>
      <SurfaceBody surface={surface} />
    </section>
  );
}

function SurfaceBody({ surface }) {
  if (surface.type === "pipeline") {
    return (
      <div className="pipelineSurface">
        {surface.items.map(([label, value]) => (
          <div key={label}>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
    );
  }

  if (surface.type === "attendance") {
    return (
      <div className="attendanceSurface">
        {surface.items.map(([name, status]) => (
          <button className={status.toLowerCase().replace(" ", "-")} key={name}>
            <strong>{name}</strong>
            <span>{status}</span>
          </button>
        ))}
      </div>
    );
  }

  if (surface.type === "timetable") {
    return (
      <div className="timetableSurface">
        {surface.items.map(([day, ...periods]) => (
          <div key={day}>
            <strong>{day}</strong>
            {periods.map((period) => <span key={period}>{period}</span>)}
          </div>
        ))}
      </div>
    );
  }

  if (surface.type === "route") {
    return (
      <div className="routeSurface">
        <div className="routeMap miniRoute">
          <i className="dot d1" />
          <i className="dot d2" />
          <i className="dot d3" />
          <span className="path p1" />
          <span className="path p2" />
        </div>
        <div className="surfaceRows">
          {surface.items.map((item) => <SurfaceRow item={item} key={item.join("-")} />)}
        </div>
      </div>
    );
  }

  if (surface.type === "finance") {
    return (
      <div className="financeSurface">
        {surface.items.map(([label, value, width]) => (
          <div className="barRow" key={label}>
            <div><span>{label}</span><strong>{value}</strong></div>
            <div className="barTrack"><span style={{ width }} /></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`surfaceRows ${surface.type}Rows`}>
      {surface.items.map((item) => <SurfaceRow item={item} key={item.join("-")} />)}
    </div>
  );
}

function SurfaceRow({ item }) {
  return (
    <div>
      <strong>{item[0]}</strong>
      {item.slice(1).map((value) => <span key={value}>{value}</span>)}
    </div>
  );
}

export async function FeatureDetail({ slug }) {
  const feature = features.find((item) => item.slug === slug);

  if (!feature) {
    notFound();
  }

  const moduleData = LIVE_MODULES.includes(slug) ? await getModuleRecords(slug) : null;

  const related = features
    .filter((item) => item.category === feature.category && item.slug !== feature.slug)
    .slice(0, 3);

  return (
    <main>
      <section className="pageHero detailHero">
        <SiteNav dark />
        <div className="pageHeroInner detailHeroInner">
          <nav className="detailHeroBreadcrumb" aria-label="Breadcrumb">
            <Link href="/features">Features</Link>
            <span aria-hidden="true">/</span>
            <span>{feature.category}</span>
            <span aria-hidden="true">/</span>
            <span>{feature.title}</span>
          </nav>

          <div className="detailHeroGrid">
            <div className="detailHeroCopy">
              <span className="eyebrow darkEyebrow"><Icon name={feature.icon} size={16} /> {feature.category}</span>
              <h1>{feature.title}</h1>
              <p>{feature.summary}</p>

              <div className="detailHeroMetrics">
                {feature.metrics.map((metric) => (
                  <div key={metric}>
                    <Icon name="trend" size={16} />
                    <strong>{metric}</strong>
                  </div>
                ))}
              </div>

              <div className="detailHeroTags">
                {feature.capabilities.slice(0, 4).map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>

              <div className="detailHeroActions">
                <a className="primaryAction" href="#feature-workspace">Open workspace</a>
                <Link className="secondaryAction" href="/features">All features</Link>
              </div>
            </div>

            <div className="detailVisualPanel">
              <span className="detailImage" style={{ backgroundImage: `url("${feature.image}")` }} />
              <div className="detailWorkflowPreview">
                <span>Workflow preview</span>
                {feature.workflows.slice(0, 3).map((step, index) => (
                  <div key={step}>
                    <b>{String(index + 1).padStart(2, "0")}</b>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="detailLayout">
        <aside className="featureSidebar">
          <Link href="/features">All features</Link>
          {features.map((item) => (
            <Link className={item.slug === feature.slug ? "active" : ""} href={`/features/${item.slug}`} key={item.slug}>
              <Icon name={item.icon} size={16} />
              {item.title}
            </Link>
          ))}
        </aside>

        <div className="featureMain" id="feature-workspace">
          {moduleData ? <LiveWorkspace slug={slug} initialData={moduleData} /> : <ModuleSurface feature={feature} />}

          <section className="detailPanel">
            <div className="sectionHeader compact">
              <div>
                <span>Feature scope</span>
                <h2>Capabilities</h2>
              </div>
              <Icon name="check" size={22} />
            </div>
            <div className="capabilityGrid">
              {feature.capabilities.map((item) => (
                <article key={item}>
                  <Icon name="check" size={16} />
                  <strong>{item}</strong>
                </article>
              ))}
            </div>
          </section>

          <section className="detailPanel">
            <div className="sectionHeader compact">
              <div>
                <span>Automation</span>
                <h2>Workflow</h2>
              </div>
              <Icon name="pulse" size={22} />
            </div>
            <div className="verticalSteps">
              {feature.workflows.map((step, index) => (
                <div key={step}>
                  <b>{String(index + 1).padStart(2, "0")}</b>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="detailPanel">
            <div className="sectionHeader compact">
              <div>
                <span>Outputs</span>
                <h2>Reports and dashboards</h2>
              </div>
              <Icon name="file" size={22} />
            </div>
            <div className="reportGrid">
              {feature.reports.map((report) => (
                <div key={report}>
                  <Icon name="file" size={16} />
                  <span>{report}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="detailPanel">
            <div className="sectionHeader compact">
              <div>
                <span>Connected pages</span>
                <h2>Related modules</h2>
              </div>
              <Icon name="grid" size={22} />
            </div>
            <div className="relatedGrid">
              {(related.length ? related : features.filter((item) => item.slug !== feature.slug).slice(0, 3)).map((item) => (
                <Link href={`/features/${item.slug}`} key={item.slug}>
                  <Icon name={item.icon} size={20} />
                  <strong>{item.title}</strong>
                  <span>{item.summary}</span>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
