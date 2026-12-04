import type { StructureResolver } from "sanity/structure";

export const singletonTypes = new Set(["teamRoster", "fundraisingProgress"]);

export const structure: StructureResolver = (S) => S.list()
  .title("CCR content")
  .items([
    S.documentTypeListItem("event").title("Events & schedule"),
    S.documentTypeListItem("galleryAlbum").title("Gallery albums"),
    S.listItem().title("Team roster").id("teamRoster").child(
      S.document().schemaType("teamRoster").documentId("teamRoster").title("Team roster"),
    ),
    S.listItem().title("Fundraising progress").id("fundraisingProgress").child(
      S.document().schemaType("fundraisingProgress").documentId("fundraisingProgress").title("Fundraising progress"),
    ),
  ]);
