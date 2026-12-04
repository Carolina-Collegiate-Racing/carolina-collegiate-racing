import { createReadStream } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "next-sanity";
import { galleryAlbums } from "../src/content/albums";
import { fundraisingProgress } from "../src/content/fundraising";
import { teamRoster } from "../src/content/roster";

async function main() {
  if (!process.env.SANITY_API_WRITE_TOKEN) throw new Error("Missing write token");
  const client = createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
    apiVersion: "2026-12-01", token: process.env.SANITY_API_WRITE_TOKEN, useCdn: false,
  });
  // Never overwrite a published document or a draft already being edited.
  const exists = async (id: string) => (await client.getDocuments([id, `drafts.${id}`])).some(Boolean);
  if (!await exists("fundraisingProgress")) {
    await client.createIfNotExists({ _id: "fundraisingProgress", _type: "fundraisingProgress", ...fundraisingProgress });
    console.log("Created fundraising progress from the existing website values.");
  }
  if (!await exists("teamRoster")) {
    await client.createIfNotExists({
      _id: "teamRoster", _type: "teamRoster",
      groups: teamRoster.groups.map((group) => ({ _key: group.id, _type: "rosterGroup", name: group.name, members: [] })),
    });
    console.log("Created the existing roster groups with no placeholder members.");
  }
  const uploaded = new Map<string, string>();
  for (const [order, album] of galleryAlbums.entries()) {
    const id = `album-${album.id}`;
    if (await exists(id)) { console.log(`Kept existing album: ${album.title}`); continue; }
    const photos = [];
    for (const photo of album.photos) {
      let assetId = uploaded.get(photo.src);
      if (!assetId) {
        if (!photo.src.startsWith("/images/")) throw new Error("Expected a local gallery image");
        const asset = await client.assets.upload("image", createReadStream(resolve("public", `.${photo.src}`)), { filename: photo.src.split("/").at(-1) });
        assetId = asset._id;
        uploaded.set(photo.src, assetId);
      }
      const credit = photo.credit ? {
        _type: "credit", ...photo.credit,
        ...(photo.credit.license ? { license: { _type: "license", ...photo.credit.license } } : {}),
      } : undefined;
      photos.push({ _type: "galleryPhoto", _key: photo.id, asset: { _type: "reference", _ref: assetId }, alt: photo.alt, caption: photo.caption, placeholder: photo.placeholder ?? false, ...(credit ? { credit } : {}) });
    }
    await client.createIfNotExists({ _id: id, _type: "galleryAlbum", title: album.title, description: album.description, order, photos });
    console.log(`Migrated album: ${album.title}`);
  }
}

main().catch((error) => {
  console.error("Sanity migration failed:", error.statusCode ?? error.code ?? error.name);
  process.exitCode = 1;
});
