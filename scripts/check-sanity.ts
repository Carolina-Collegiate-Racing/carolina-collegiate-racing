import { createClient } from "next-sanity";
import { createContentParsers } from "../src/sanity/content";
import { albumsQuery, eventsQuery, fundraisingQuery, rosterQuery } from "../src/sanity/queries";

async function main() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET!;
  const client = createClient({ projectId, dataset, apiVersion: "2026-12-01", token: process.env.SANITY_API_READ_TOKEN, useCdn: false, perspective: "published" });
  const parsers = createContentParsers({ projectId, dataset });
  const [events, albums, roster, fundraising] = await Promise.all([
    client.fetch<unknown>(eventsQuery).then((data) => parsers.events.parse(data)),
    client.fetch<unknown>(albumsQuery).then((data) => parsers.albums.parse(data)),
    client.fetch<unknown>(rosterQuery).then((data) => parsers.roster.parse(data)),
    client.fetch<unknown>(fundraisingQuery).then((data) => parsers.fundraising.parse(data)),
  ]);
  console.log({ events: events.length, albums: albums.length, photos: albums.reduce((sum, album) => sum + album.photos.length, 0), rosterGroups: roster.groups.length, members: roster.groups.reduce((sum, group) => sum + group.members.length, 0), fundraising });
}

main().catch((error) => {
  // Do not dump request objects: they can contain authentication headers.
  console.error("Sanity check failed:", error.statusCode ?? error.code ?? error.name);
  if (error.name === "ZodError") console.error(error.issues);
  process.exitCode = 1;
});
