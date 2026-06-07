import Link from "next/link";
import { FeatureCard, Icon, SiteNav } from "./components";
import { getDashboardSnapshot, getRecentActivity } from "./lib/dataServer";
import { analytics, features, kpis, operations, portalCards, timeline, workflows } from "./lib/schoolData";

const portalLinks = {
  Student: "/portal/student",
  Teacher: "/portal/staff",
  Administrator: "/dashboard",
  Principal: "/dashboard",
  Parent: "/portal/student",
};

const heroHighlights = [
  "16 operational modules",
  "Supabase-backed API",
  "Role-based portals",
];

function buildLiveKpis(counts) {
  return [
    ["Students", Number(counts.students ?? 0).toLocaleString("en-IN"), "Enrolled records", "users"],
    ["Admissions", Number(counts.admissions ?? 0).toLocaleString("en-IN"), "Active pipeline", "upload"],
    ["Attendance", Number(counts.attendance ?? 0).toLocaleString("en-IN"), "Logged sessions", "calendar"],
    ["Fee invoices", Number(counts.fees ?? 0).toLocaleString("en-IN"), "Billing desk", "receipt"],
  ];
}

function buildLiveOperations(counts) {
  return [
    ["Admissions", `${counts.admissions ?? 0} records`, "Review pipeline", "High"],
    ["Student SIS", `${counts.students ?? 0} profiles`, "Open workspace", "Medium"],
    ["Fees", `${counts.fees ?? 0} invoices`, "Send reminders", "High"],
    ["Attendance", `${counts.attendance ?? 0} marks`, "Review absences", "Medium"],
  ];
}

export default async function Home() {
  const dashboard = await getDashboardSnapshot();
  const activity = dashboard.ready ? await getRecentActivity() : [];
  const previewKpis = dashboard.counts ? buildLiveKpis(dashboard.counts) : kpis;
  const liveOperations = dashboard.counts ? buildLiveOperations(dashboard.counts) : operations;
  const liveTimeline = activity.length ? activity : timeline.slice(0, 4);

  return (
    <main>
      <section className="hero">
        <SiteNav />

        <div className="heroGrid">
          <div className="heroCopy">
            <span className="eyebrow"><Icon name="spark" size={16} /> School ERP platform</span>
            <h1>Run admissions, academics, finance and campus operations from one dashboard.</h1>
            <p>
              CampusOS connects student records, fee billing, attendance, HR, transport, library
              and reporting in a single administration console built for schools.
            </p>

            <div className="heroChips">
              {heroHighlights.map((item) => (
                <span key={item}><Icon name="check" size={14} /> {item}</span>
              ))}
            </div>

            <div className="heroActions">
              <Link className="primaryAction heroPrimary" href="/dashboard">Open admin dashboard</Link>
              <Link className="secondaryAction" href="/features">Explore modules</Link>
              <Link className="secondaryAction" href="/backend">Backend setup</Link>
            </div>
          </div>

          <div className="commandPanel" id="command">
            <div className="panelHead">
              <div>
                <span>Campus overview</span>
                <strong>{dashboard.ready ? "Live snapshot" : "Product preview"}</strong>
              </div>
              <Link className="commandPanelLink" href="/dashboard">Full dashboard</Link>
            </div>

            <div className="kpiGrid">
              {previewKpis.map(([label, value, note, icon]) => (
                <div className="kpiCard" key={label}>
                  <Icon name={icon} size={20} />
                  <span>{label}</span>
                  <strong>{value}</strong>
                  <small>{note}</small>
                </div>
              ))}
            </div>

            <div className="pulseList">
              {liveTimeline.map((item) => {
                const [time, event] = Array.isArray(item) ? item : [item.time, item.event];
                return (
                  <div key={`${time}-${event}`}>
                    <b>{time}</b>
                    <span>{event}</span>
                  </div>
                );
              })}
            </div>

            <div className="commandPanelFoot">
              <span>{dashboard.ready ? "Connected to Supabase" : "Connect Supabase for live records"}</span>
              <Link href="/dashboard">View dashboard →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="heroTrustBar">
        <div className="heroTrustInner">
          <div><Icon name="shield" size={18} /> Secure role access</div>
          <div><Icon name="cloud" size={18} /> PostgreSQL via Supabase</div>
          <div><Icon name="grid" size={18} /> 16 feature workspaces</div>
          <div><Icon name="pulse" size={18} /> Live admin reporting</div>
        </div>
      </section>

      <section className="moduleSection" id="modules">
        <div className="sectionIntro">
          <span>Core to advanced modules</span>
          <h2>Every department gets its own operational workspace.</h2>
        </div>
        <div className="moduleGrid">
          {features.slice(0, 8).map((feature) => <FeatureCard feature={feature} key={feature.slug} />)}
        </div>
        <div className="sectionCta">
          <Link className="primaryAction sectionCtaButton" href="/features">View all 16 modules</Link>
        </div>
      </section>

      <section className="opsGrid">
        <div className="widePanel">
          <div className="sectionHeader">
            <div>
              <span>Operational queue</span>
              <h2>Priority work across departments</h2>
            </div>
            <Link className="toolButton" href="/dashboard"><Icon name="shield" size={18} /> Admin desk</Link>
          </div>
          <div className="opsTable">
            {liveOperations.map(([area, load, action, priority]) => (
              <div className="opsRow" key={area}>
                <strong>{area}</strong>
                <span>{load}</span>
                <span>{action}</span>
                <em>{priority}</em>
              </div>
            ))}
          </div>
        </div>

        <div className="analyticsPanel">
          <div className="sectionHeader compact">
            <div>
              <span>Predictive analytics</span>
              <h2>Signals</h2>
            </div>
            <Icon name="pulse" size={22} />
          </div>
          {analytics.map((item) => (
            <div className="barRow" key={item.label}>
              <div><span>{item.label}</span><strong>{item.value}</strong></div>
              <div className="barTrack"><span style={{ width: item.width }} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="workflowSection" id="workflows">
        <div className="sectionIntro">
          <span>Automation flows</span>
          <h2>Manual handoffs become trackable workflows.</h2>
        </div>
        <div className="workflowGrid">
          {workflows.slice(0, 3).map(([title, ...steps]) => (
            <article className="workflowCard" key={title}>
              <h3>{title}</h3>
              <div className="stepLine">
                {steps.map((step) => <span key={step}>{step}</span>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="portalSection" id="portals">
        <div className="sectionIntro">
          <span>Role based portals</span>
          <h2>Every stakeholder sees the right tasks, data and alerts.</h2>
        </div>
        <div className="portalGrid">
          {portalCards.map(([role, text, icon]) => (
            <Link className="portalCard portalCardLink" href={portalLinks[role] || "/dashboard"} key={role}>
              <Icon name={icon} size={24} />
              <h3>{role}</h3>
              <p>{text}</p>
              <strong className="cardCta">Open portal</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="landingCta">
        <div className="landingCtaInner">
          <div>
            <span>Ready to operate</span>
            <h2>Launch the official CampusOS administration dashboard.</h2>
            <p>Manage students, admissions, fees, attendance and staff from one production-ready console.</p>
          </div>
          <div className="landingCtaActions">
            <Link className="primaryAction" href="/dashboard">Open dashboard</Link>
            <Link className="secondaryAction landingCtaSecondary" href="/features/student-sis">Student workspace</Link>
          </div>
        </div>
      </section>

      <section className="campusGrid">
        <article className="campusPanel">
          <div className="sectionHeader compact">
            <div><span>Transport live</span><h2>Routes & GPS</h2></div>
            <Icon name="map" size={22} />
          </div>
          <div className="routeMap">
            <i className="dot d1" />
            <i className="dot d2" />
            <i className="dot d3" />
            <span className="path p1" />
            <span className="path p2" />
          </div>
          <p>Route delays, driver details, pickup/drop logs and parent-visible bus status.</p>
        </article>
        <article className="campusPanel">
          <div className="sectionHeader compact">
            <div><span>Campus services</span><h2>Hostel, library, inventory</h2></div>
            <Icon name="home" size={22} />
          </div>
          <ul className="checkList">
            <li><Icon name="check" size={15} /> Room occupancy, wardens, visitors and gate passes</li>
            <li><Icon name="check" size={15} /> Barcode library issue-return and overdue reminders</li>
            <li><Icon name="check" size={15} /> Asset register, stock thresholds and purchase approvals</li>
          </ul>
        </article>
        <article className="campusPanel" id="security">
          <div className="sectionHeader compact">
            <div><span>Secure by design</span><h2>Governance</h2></div>
            <Icon name="lock" size={22} />
          </div>
          <ul className="checkList">
            <li><Icon name="check" size={15} /> Role-based access and branch-level permissions</li>
            <li><Icon name="check" size={15} /> Audit logs for changes, approvals and exports</li>
            <li><Icon name="check" size={15} /> Backups, consent records, SSO and data retention controls</li>
          </ul>
        </article>
      </section>

      <section className="integrationStrip">
        <div>
          <Icon name="cloud" size={26} />
          <strong>Integrations ready</strong>
          <span>Payment gateway, SMS, email, WhatsApp-style alerts, biometrics, GPS, LMS, accounting and SSO.</span>
        </div>
        <div>
          <Icon name="phone" size={26} />
          <strong>Mobile first</strong>
          <span>Teacher attendance, parent app, student resources, push alerts and principal approvals.</span>
        </div>
      </section>
    </main>
  );
}
