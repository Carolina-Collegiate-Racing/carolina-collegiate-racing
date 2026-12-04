import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { sanityClient } from "@/sanity/client";
import { createContentParsers } from "@/sanity/content";
import { dataset, projectId } from "@/sanity/env";
import { albumsQuery, eventsQuery, fundraisingQuery, rosterQuery } from "@/sanity/queries";
import type { ContentSource } from "./models";

const parsers = createContentParsers({ projectId, dataset });

// Published content only. Missing records never resurrect local placeholders.
export async function getEvents() {
  "use cache";
  cacheLife({ stale: 0, revalidate: 30, expire: 300 });
  cacheTag("cms:event");
  return parsers.events.parse(await sanityClient.fetch<unknown>(eventsQuery));
}

export async function getGalleryAlbums() {
  "use cache";
  cacheLife({ stale: 0, revalidate: 30, expire: 300 });
  cacheTag("cms:galleryAlbum");
  return parsers.albums.parse(await sanityClient.fetch<unknown>(albumsQuery));
}

export async function getTeamRoster() {
  "use cache";
  cacheLife({ stale: 0, revalidate: 30, expire: 300 });
  cacheTag("cms:teamRoster");
  return parsers.roster.parse(await sanityClient.fetch<unknown>(rosterQuery));
}

export async function getFundraisingProgress() {
  "use cache";
  cacheLife({ stale: 0, revalidate: 30, expire: 300 });
  cacheTag("cms:fundraisingProgress");
  return parsers.fundraising.parse(await sanityClient.fetch<unknown>(fundraisingQuery));
}

export const sanitySource: ContentSource = { getEvents, getGalleryAlbums, getTeamRoster, getFundraisingProgress };
