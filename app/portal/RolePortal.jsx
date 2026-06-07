import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, SiteNav } from "../components";
import { rolePortals } from "../lib/schoolData";

export function RolePortal({ role, dashboard = null }) {
  const portal = rolePortals[role];

  if (!portal) {
    notFound();
  }

  const stats = dashboard?.ready && dashboard.counts
    ? buildLiveStats(role, dashboard.counts)
    : portal.stats;

  const panels = dashboard?.ready && dashboard.counts
    ? buildLivePanels(role, dashboard.counts)
    : portal.panels;

  return (
    <main>
      <section className="pageHero portalHero">
        <SiteNav dark />
        <div className="pageHeroInner detailHeroGrid">
          <div>
            <span className="eyebrow darkEyebrow"><Icon name={portal.icon} size={16} /> Logged in</span>
            <h1>{portal.title}</h1>
            <p>{portal.subtitle}</p>
          </div>
          <div className="profilePanel">
            <Icon name={portal.icon} size={30} />
            <span>Welcome back</span>
            <strong>{portal.user}</strong>
            <Link href="/#portals">Switch portal</Link>
          </div>
        </div>
      </section>

      <section className="portalDashboard">
        <div className="portalStats">
          {stats.map(([label, value]) => (
            <article className="kpiCard" key={label}>
              <Icon name="trend" size={20} />
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </div>

        <div className="portalBody">
          <div className="widePanel">
            <div className="sectionHeader">
              <div>
                <span>Dashboard</span>
                <h2>Priority workspace</h2>
              </div>
              <Icon name="grid" size={22} />
            </div>
            <div className="portalPanelList">
              {panels.map(([title, text]) => (
                <div key={title}>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <aside className="analyticsPanel">
            <div className="sectionHeader compact">
              <div>
                <span>Quick actions</span>
                <h2>Start</h2>
              </div>
              <Icon name="spark" size={22} />
            </div>
            <div className="quickActionList">
              {portal.actions.map((action) => (
                <button key={action}><Icon name="check" size={16} /> {action}</button>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}

function buildLiveStats(role, counts) {
  if (role === "admin") {
    return [
      ["Students", String(counts.students ?? 0)],
      ["Admissions", String(counts.admissions ?? 0)],
      ["Fee invoices", String(counts.fees ?? 0)],
      ["Staff", String(counts.staff ?? 0)],
    ];
  }

  if (role === "staff") {
    return [
      ["Attendance marks", String(counts.attendance ?? 0)],
      ["Students", String(counts.students ?? 0)],
      ["Exams", String(counts.exams ?? 0)],
      ["Library books", String(counts.library_books ?? 0)],
    ];
  }

  return [
    ["Students", String(counts.students ?? 0)],
    ["Fee invoices", String(counts.fees ?? 0)],
    ["Library books", String(counts.library_books ?? 0)],
    ["Transport routes", String(counts.transport_routes ?? 0)],
  ];
}

function buildLivePanels(role, counts) {
  if (role === "admin") {
    return [
      ["Admissions queue", `${counts.admissions ?? 0} applications in the pipeline`],
      ["Finance queue", `${counts.fees ?? 0} invoices tracked in billing`],
      ["Operations", `${counts.staff ?? 0} staff records and ${counts.transport_routes ?? 0} transport routes`],
    ];
  }

  if (role === "staff") {
    return [
      ["Teaching schedule", "Open attendance workspace to mark today's classes"],
      ["Class alerts", `${counts.attendance ?? 0} attendance records logged`],
      ["Assessment desk", `${counts.exams ?? 0} exams scheduled in the system`],
    ];
  }

  return [
    ["Today's classes", "Check timetable and assignment modules"],
    ["Fee status", `${counts.fees ?? 0} invoices available for review`],
    ["Campus services", `${counts.library_books ?? 0} library titles and transport updates`],
  ];
}
