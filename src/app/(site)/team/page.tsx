import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import { getTeamRoster } from "@/lib/cms/data";
import { CtaSection } from "@/components/layout/cta-section";
import { PageSection } from "@/components/layout/page-section";
import { SectionScrollspy } from "@/components/layout/section-scrollspy";
import { ArrowLink } from "@/components/ui/arrow-link";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";
import { PhotoFigure } from "@/components/ui/photo-figure";
import { teamPage } from "@/content/pages";
import { contact, mailto } from "@/content/site";
import { GradientHeadingText } from "@/components/ui/gradient-heading-text";

export const metadata: Metadata = {
  title: "The Team",
  description:
    "Contribution areas, membership information, and team updates from Carolina Collegiate Racing at the University of South Carolina.",
};

export default async function TeamPage() {
  await connection();
  const roster = await getTeamRoster();
  const teamSectionLinks = [
    { id: "member-profiles", label: "Our Roster" },
    ...roster.groups.map((group) => ({ id: group.id, label: group.name })),
  ];
  return (
    <main id="main-content">
      <SectionScrollspy items={teamSectionLinks} />
      {/* <PageIntro
        index={teamPage.index}
        label={teamPage.label}
        title={teamPage.title}
        intro={teamPage.intro}
        actions={
          <>
            <ArrowLink href={teamPage.primaryCta.href}>
              {teamPage.primaryCta.label}
            </ArrowLink>
          </>
        }
      /> */}

      <PageSection
        id="member-profiles"
        tone="black"
        label={teamPage.rosterLabel}
        title={teamPage.rosterHeading}
        intro={roster.isPlaceholder ? teamPage.rosterBody : undefined}
      >
        <div className="space-y-12 sm:space-y-14">
            {roster.photo ? (
              <PhotoFigure photo={roster.photo} sizes="(min-width: 90rem) 80rem, 92vw" className="aspect-[18/9]" />
            ) : roster.isPlaceholder ? (
              <PhotoPlaceholder label={teamPage.photoLabel} aspectClassName="aspect-[21/9]" />
            ) : null}
          </div>
        <div className="space-y-12 sm:space-y-14 mt-12 ">
          {roster.groups.length === 0 ? <p className="text-white/70">Team roster coming soon.</p> : null}
          {roster.groups.map((group) => (
            <section
              key={group.id}
              id={group.id}
              aria-labelledby={`${group.id}-heading`}
              className="relative space-y-5 scroll-mt-32"
            >
              <div className="flex items-center gap-4">
                <h3
                  id={`${group.id}-heading`}
                  className="heading-support text-[1.625rem] sm:text-[1.95rem]"
                >
                  {group.name}
                </h3>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 bg-white/15"
                />
              </div>

              {group.members.length === 0 ? (
                <div className="grid grid-cols-2 gap-x-4 sm:grid-cols-4 sm:gap-x-5 lg:gap-x-6">
                  <a href="https://tally.so/r/PR5LAd" aria-label={`Apply to join ${group.name}`} className="group relative grid w-[90%] aspect-[3/2] place-items-center overflow-hidden rounded-[var(--radius-md)] border border-white/10 bg-graphite px-3 py-3 text-center transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:translate-y-0 xl:px-7 xl:py-4">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_65%_35%,rgba(255,255,255,0.07),transparent_60%)]" />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[var(--radius-sm)] border border-white/[0.06]" />
                    <div className="relative">
                      <p className="hidden text-sm leading-relaxed text-white/70 xl:block">Interested in joining {group.name}?</p>
                      <span className="inline-flex min-h-11 xl:mt-[11px] items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-white/55 transition-colors group-hover:text-white group-focus-visible:text-white motion-reduce:transition-none">
                        Join us <span aria-hidden="true" className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none">→</span>
                      </span>
                    </div>
                  </a>
                </div>
              ) : (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4 sm:gap-x-5 lg:gap-x-6">
                {group.members.map((member) => (
                  <li key={member.id}>
                    <figure className="w-[90%] transition-transform duration-300 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                      <div
                        role={member.portrait ? undefined : "img"}
                        aria-label={member.portrait ? undefined : `Portrait unavailable for ${member.name}`}
                        className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-md)] bg-graphite"
                      >
                        {member.portrait ? (
                          <Image src={member.portrait.src} alt={member.portrait.alt} fill sizes="(min-width: 90rem) 18rem, (min-width: 40rem) 23vw, 44vw" className="object-cover" />
                        ) : <svg
                          aria-hidden="true"
                          viewBox="0 0 180 300"
                          preserveAspectRatio="xMidYMax slice"
                          className="absolute inset-0 h-full w-full"
                        >
                          <circle cx="90" cy="150" r="36" fill="#343438" />
                          <path
                            d="M22 330v-34c0-57 25-97 68-97s68 40 68 97v34H22Z"
                            fill="#343438"
                          />
                        </svg>}
                      </div>
                      <figcaption className="mt-4 flex items-start justify-between gap-2 lg:pl-2">
                        <div className="min-w-0">
                          <p className="font-bold text-[1.2rem] leading-none text-white uppercase sm:text-[1.1rem]">
                            {member.name}
                          </p>
                          <p className="mt-2 text-[11px]/[1.4] font-medium uppercase tracking-[0.12em] text-white/55">
                            {member.position}
                          </p>
                        </div>
                        {member.linkedinUrl ? (
                          <a href={member.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label={`${member.name} on LinkedIn (opens in a new tab)`} className="grid size-8 shrink-0 place-items-start text-white transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-current">
                              <path d="M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.97V9.21h2.96v9.54ZM6.45 7.9a1.72 1.72 0 1 1 0-3.44 1.72 1.72 0 0 1 0 3.44Zm12.3 10.85h-2.96v-4.64c0-1.11-.02-2.53-1.54-2.53-1.55 0-1.79 1.2-1.79 2.45v4.72H9.5V9.21h2.84v1.3h.04a3.11 3.11 0 0 1 2.8-1.54c2.99 0 3.57 1.97 3.57 4.53v5.25Z" />
                            </svg>
                          </a>
                        ) : null}
                      </figcaption>
                    </figure>
                  </li>
                ))}
              </ul>
              )}
            </section>
          ))}
        </div>
      </PageSection>

      <CtaSection
        id="join-cta"
        tone="smoke"
        label="Join the team"
        heading={
          <>
            There is work to do.{" "}
            <GradientHeadingText className="text-red">Start with an email.</GradientHeadingText>
          </>
        }
        body="Membership is open to University of South Carolina students and faculty."
      >
        <ArrowLink
          href={mailto(contact.joinSubject)}
          variant="solid"
        >
          Email CCR
        </ArrowLink>
        <ArrowLink href="https://tally.so/r/PR5LAd" variant="light">
          Membership details
        </ArrowLink>
      </CtaSection>
    </main>
  );
}
