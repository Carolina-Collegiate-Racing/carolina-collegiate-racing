This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Sanity CMS

Sanity Studio is embedded at `/studio`, connected to the Vercel `ccr-cms`
resource. The editor contains exactly four areas: Events & schedule, Gallery
albums, Team roster, and Fundraising progress. Everything else remains static.
In particular, sponsorship, About, contact/social links, page copy, navigation,
homepage photography, and the donation destination are not managed by Sanity.

### Local setup

1. Install locked dependencies with `npm ci`.
2. Put the integration's Quickstart environment snippet in `.env.local`.
   Required public settings: `NEXT_PUBLIC_SANITY_PROJECT_ID` and
   `NEXT_PUBLIC_SANITY_DATASET`. Server reads use `SANITY_API_READ_TOKEN`.
   `SANITY_API_WRITE_TOKEN` is only used by the one-time migration script.
   These files and tokens must not be committed. Preview/Production sensitive
   values cannot be downloaded with `vercel env pull`; copy local settings from
   the integration dashboard instead.
3. Run `npm run dev` and open `http://localhost:3000/studio`. Sign in with the Vercel-linked Sanity account that owns
   `ccr-cms`; a separate email-based account may own a different Sanity project.

Localhost ports 3000 and 3001 and the existing production origin
`https://carolinacollegiateracing.vercel.app` have been registered for authenticated
Studio access. Add exact new origins when using another domain; do not use
credential-enabled wildcard origins. Studio is separated from the public site's
navigation and footer, and its routes have noindex metadata.

### Content and publication

`sanity.config.ts` registers the four schemas in `sanity/schema-types.mjs`.
Team roster and fundraising have fixed singleton IDs (`teamRoster` and
`fundraisingProgress`); Studio excludes duplicate/delete actions and creation
menus for them. Groups, members and photos can be dragged to reorder. Albums
have an explicit display-order number. Uploaded photos support cropping,
hotspots, alternative text, captions and credits.

The server-only adapter in `src/lib/cms/data.ts` reads published Sanity content,
validates it, resolves image URLs, and caches it for 30 seconds. Publication,
edits, unpublication and deletion appear on subsequent visits after cache
refresh; a visit may briefly receive the prior cached version while refresh
runs. This is time-based refresh, not an instant webhook integration. No API
write token is used by the website or exposed in Studio's configuration.

The initial migration copied four existing albums/eight photos, retaining
illustrative-photo flags and licensing credits, plus nine existing roster
groups with no placeholder members and the existing 17% / $50,000 fundraising
figures. No event fixtures were published. Fundraising is updated manually;
it is not synchronized with the university donation service.

Missing albums/roster data render empty states, missing portraits use a
silhouette, and an unpublished/missing fundraiser hides the gauge. Empty Sanity
results never restore local placeholder records. The local content files remain
migration inputs only. Development schedule fixtures require the explicit
`CCR_ENABLE_EVENT_FIXTURE=true` flag, which should remain unset for CMS testing.

### Verification and maintenance

- `npm run test:cms`: validates scope, empty states, fundraising limits,
  date/time rules, roster order, and gallery crop/credit handling.
- `npm run cms:check`: checks all four published queries against Sanity.
- `npm run cms:schema`: validates and extracts Studio schemas locally.
- `npm run cms:seed`: idempotent migration from the existing local content. It
  skips records with existing published documents or drafts and never imports
  placeholder members or sample events. Requires the local write token.
- `npm run build`: builds the website and Studio together.

The Vercel Preview/Production integration variables are already configured.
Deploy this branch through the normal review/release process to make `/studio`
and CMS-powered content available on the hosted website. Local verification
alone does not publish these code changes to Vercel.

The package overrides select patched versions of indirect Sanity dependencies.
Run `npm audit` after dependency updates and remove overrides when the upstream
packages require patched versions themselves.

References: [Vercel setup directions](https://vercel.com/marketplace/sanity/project),
[embedded Studio](https://www.sanity.io/docs/nextjs/embedding-sanity-studio-in-nextjs),
and [Sanity caching](https://www.sanity.io/docs/nextjs/caching-and-revalidation-in-nextjs).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
