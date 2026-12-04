import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "./env";

// This module, including the read token, must never enter the Studio bundle.
export const sanityClient = createClient({
  projectId, dataset, apiVersion,
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
  stega: false,
});
