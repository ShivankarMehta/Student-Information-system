import { FeatureCard, Icon, SiteNav } from "../components";
import { features } from "../lib/schoolData";

const categories = [...new Set(features.map((feature) => feature.category))];

export const metadata = {
  title: "All School Management Features | CampusOS",
  description: "All feature pages for the complete school management system.",
};

export default function FeaturesPage() {
  return (
    <main>
      <section className="pageHero">
        <SiteNav dark />
        <div className="pageHeroInner">
          <span className="eyebrow darkEyebrow"><Icon name="grid" size={16} /> Feature pages</span>
          <h1>Complete school management modules.</h1>
          <p>
            Each feature below opens into its own operational page with capabilities,
            workflows, reports and key school metrics.
          </p>
        </div>
      </section>

      <section className="categoryStrip">
        {categories.map((category) => (
          <a href={`#${category.toLowerCase().replaceAll(" ", "-")}`} key={category}>{category}</a>
        ))}
      </section>

      {categories.map((category) => (
        <section className="moduleSection featureCategorySection" id={category.toLowerCase().replaceAll(" ", "-")} key={category}>
          <div className="sectionIntro">
            <span>{category}</span>
            <h2>{category} features</h2>
          </div>
          <div className="moduleGrid">
            {features
              .filter((feature) => feature.category === category)
              .map((feature) => <FeatureCard feature={feature} key={feature.slug} />)}
          </div>
        </section>
      ))}
    </main>
  );
}
