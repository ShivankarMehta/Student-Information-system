import Link from "next/link";
import { Icon } from "../components";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: "grid" },
  { href: "/features/student-sis", label: "Students", icon: "users" },
  { href: "/features/admissions-crm", label: "Admissions", icon: "upload" },
  { href: "/features/fees-tuition", label: "Fees", icon: "receipt" },
  { href: "/features/attendance", label: "Attendance", icon: "calendar" },
  { href: "/features/hr-payroll", label: "Staff & HR", icon: "id" },
  { href: "/backend", label: "System", icon: "settings" },
];

export function DashboardShell({ children, active = "Overview" }) {
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="dashboardApp">
      <aside className="dashboardSidebar">
        <Link className="dashboardBrand" href="/dashboard">
          <span className="dashboardBrandMark"><Icon name="graduation" size={22} /></span>
          <div>
            <strong>CampusOS</strong>
            <span>School ERP</span>
          </div>
        </Link>

        <nav className="dashboardNav" aria-label="Dashboard navigation">
          {navItems.map((item) => (
            <Link
              className={item.label === active ? "active" : ""}
              href={item.href}
              key={item.href}
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="dashboardSidebarFoot">
          <Link href="/"><Icon name="home" size={16} /> Public website</Link>
        </div>
      </aside>

      <div className="dashboardMain">
        <header className="dashboardTopbar">
          <div>
            <span className="dashboardCrumb">Administration</span>
            <h1>{active}</h1>
          </div>
          <div className="dashboardTopbarMeta">
            <span>{today}</span>
            <button className="dashboardNotify" aria-label="Notifications">
              <Icon name="bell" size={18} />
            </button>
            <div className="dashboardUser">
              <Icon name="shield" size={18} />
              <span>Admin Office</span>
            </div>
          </div>
        </header>

        <div className="dashboardContent">{children}</div>
      </div>
    </div>
  );
}
