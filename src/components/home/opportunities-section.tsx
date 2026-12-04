import { PageSection } from "@/components/layout/page-section";
import { opportunitiesContent } from "@/content/home";

export function OpportunitiesSection() {
  return (
      <PageSection
        id="opportunities"
        tone="black"
        label={opportunitiesContent.opportunitiesLabel}
        title={opportunitiesContent.opportunitiesHeading}
      >
        <div className="grid gap-8 sm:grid-cols-3">
          {opportunitiesContent.opportunities.map((opportunity, index) => (
            <article
              key={opportunity.title}
              className="border-t border-white/15 pt-5"
            >
              <span
                aria-hidden="true"
                className="font-display text-[2.2rem] leading-none text-red"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-[16px] font-bold">
                {opportunity.title}
              </h3>
              <p className="mt-2 text-[14px]/[1.7] text-white/65">
                {opportunity.detail}
              </p>
            </article>
          ))}
        </div>
      </PageSection>

  );
}
