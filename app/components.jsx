import Link from "next/link";
import { iconPaths } from "./lib/schoolData";

export function Icon({ name, size = 20 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {iconPaths[name].map((path) => <path d={path} key={path} />)}
    </svg>
  );
}

export function SiteNav({ dark = false }) {
  return (
    <nav className={`topbar ${dark ? "topbarDark" : ""}`} aria-label="Primary navigation">
      <Link className="brand" href="/">
        <span className="brandMark"><Icon name="graduation" size={24} /></span>
        <strong>CampusOS</strong>
      </Link>
      <div className="navLinks">
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/features">Features</Link>
        <Link href="/backend">Backend</Link>
        <Link href="/#workflows">Workflows</Link>
        <Link href="/#portals">Portals</Link>
        <Link href="/features/security-compliance">Security</Link>
      </div>
      <button className="iconButton" aria-label="Notifications"><Icon name="bell" size={18} /></button>
    </nav>
  );
}

export function FeatureCard({ feature }) {
  return (
    <Link className="moduleCard featureLinkCard" href={`/features/${feature.slug}`}>
      <span className="featureThumb" style={{ backgroundImage: `url("${feature.image}")` }} />
      <div className="moduleIcon"><Icon name={feature.icon} size={22} /></div>
      <span className="cardCategory">{feature.category}</span>
      <h3>{feature.title}</h3>
      <p>{feature.summary}</p>
      <strong className="cardCta">Open page</strong>
    </Link>
  );
}
