export const site = {
  name: "Carolina Collegiate Racing",
  abbreviation: "CCR",
  university: "University of South Carolina",
  affiliation: "Officially recognized student organization",
  description:
    "Carolina Collegiate Racing is a student-run motorsports team and an officially recognized University of South Carolina student organization, building a Miata-based race program and preparing to compete.",
} as const;

export const primaryNav = [
  { label: "Home", href: "/" },
  { label: "Team", href: "/team" },
  { label: "Schedule", href: "/schedule" },
  { label: "Partners", href: "/partners" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
] as const;

export const mobileNav = [
  { label: "Home", href: "/" },
  { label: "Team", href: "/team" },
  { label: "Schedule", href: "/schedule" },
  { label: "Partners", href: "/partners" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Join CCR", href: "https://tally.so/r/PR5LAd" },
  { label: "Garnet Gate", href: "https://garnetgate.sa.sc.edu/organization/ccr" },
] as const;

export const footerNav = [
  { label: "Home", href: "/" },
  { label: "Team", href: "/team" },
  { label: "Schedule", href: "/schedule" },
  { label: "Partners", href: "/partners" },
  { label: "Gallery", href: "/gallery" },
  { label: "About", href: "/about" },
  { label: "Join CCR", href: "https://tally.so/r/PR5LAd" },
  { label: "Garnet Gate", href: "https://garnetgate.sa.sc.edu/organization/ccr" },
] as const;

export const homeSectionLinks = [
  { id: "top", label: "Home" },
  { id: "about", label: "About us" },
  { id: "program", label: "Program" },
  { id: "team", label: "Team" },
  { id: "partners", label: "Sponsor Us" },
  { id: "opportunities", label: "Ways to contribute" },
  { id: "join", label: "Join CCR" },
] as const;

export const aboutSectionLinks = [
  { id: "top", label: "About us" },
  { id: "who-we-are", label: "Who we are" },
  { id: "program-direction", label: "The program" },
  { id: "mission", label: "Mission" },
  { id: "engineering", label: "Engineering" },
] as const;

export const scheduleSectionLinks = [
  { id: "calendar", label: "Calendar" },
  { id: "updates-cta", label: "Follow us" },
] as const;

export const partnersSectionLinks = [
  { id: "tiers", label: "Sponsorship tiers" },
  { id: "steps", label: "How to sponsor" },
  { id: "support", label: "Support" },
  { id: "contact-cta", label: "Sponsorship" },
] as const;

export const gallerySectionLinks = [
  { id: "top", label: "Gallery" },
  { id: "gallery", label: "Albums" },
] as const;

export const contact = {
  email: "soracing@mailbox.sc.edu",
  instagramHandle: "@carolinacollegiateracing",
  instagramUrl: "https://www.instagram.com/carolinacollegiateracing/",
  generalSubject: "General inquiry — Carolina Collegiate Racing",
  sponsorshipSubject: "Sponsorship inquiry — Carolina Collegiate Racing",
  joinSubject: "Joining Carolina Collegiate Racing",
  body: "For sponsorship, membership, and general questions, email the team.",
} as const;

export const sponsorship = {
  packetPath: "/docs/CCR_Sponsorship_Packet_2026-2027_v4.pdf",
  packetSize: "4.7 MB",
  year: "2026–2027",
} as const;

export function mailto(subject: string = contact.generalSubject) {
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;
}

// The donation destination stays static; only progress and goal belong in the CMS.
export const fundraisingLink = "https://connect.sc.edu/AG/sfp/cec/the-carolina-collegiate-racing-fund";
