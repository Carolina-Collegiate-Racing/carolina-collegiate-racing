import assert from "node:assert/strict";
import { test } from "node:test";
import { createContentParsers } from "../src/sanity/content";
import { schemaTypes } from "../sanity/schema-types.mjs";

const parse = createContentParsers({ projectId: "cmscheck", dataset: "production" });
const event = {
  id: "test-event", title: "Validation test", category: "General Body Meetings",
  startDate: "2026-12-04", startTime: "23:00", endDate: "2026-12-05", endTime: "01:00",
  allDay: false, timeZone: "America/New_York", venue: { name: "Test venue", kind: "physical" },
  summary: "Test", description: "Validation fixture only", status: "confirmed",
};

test("CMS scope contains exactly the four approved types", () => {
  assert.deepEqual(schemaTypes.map((type) => type.name), ["event", "galleryAlbum", "teamRoster", "fundraisingProgress"]);
});

test("empty and deleted records never resurrect local placeholder content", () => {
  assert.deepEqual(parse.events.parse([]), []);
  assert.deepEqual(parse.albums.parse([]), []);
  assert.deepEqual(parse.roster.parse(null), { photo: undefined, groups: [], isPlaceholder: false });
  assert.equal(parse.fundraising.parse(null), null);
});

test("fundraising accepts boundary percentages and rejects invalid progress or goals", () => {
  for (const percent of [0, 100]) assert.equal(parse.fundraising.parse({ percent, goal: 50000 })?.percent, percent);
  for (const record of [{ percent: -1, goal: 50000 }, { percent: 101, goal: 50000 }, { percent: 17.5, goal: 50000 }, { percent: 17, goal: 0 }]) {
    assert.equal(parse.fundraising.safeParse(record).success, false);
  }
});

test("events support overnight and all-day activity and reject bad temporal data", () => {
  assert.equal(parse.events.safeParse([event]).success, true);
  assert.equal(parse.events.safeParse([{ ...event, allDay: true, startTime: null, endTime: null, timeZone: null }]).success, true);
  for (const change of [{ timeZone: "Invalid/Zone" }, { startTime: null }, { endDate: "2026-12-04", endTime: "22:00" }, { startDate: "2026-02-30" }]) {
    assert.equal(parse.events.safeParse([{ ...event, ...change }]).success, false);
  }
  assert.equal(parse.events.safeParse([{ ...event, actions: [{ label: "Bad link", href: "javascript:alert(1)" }] }]).success, false);
});

test("roster edits preserve ordering and support absent portraits", () => {
  const roster = parse.roster.parse({ photo: null, groups: [
    { id: "group-second", name: "Second", members: [{ id: "member", name: "Test member", position: "Test position", portrait: null }] },
    { id: "group-first", name: "First", members: [] },
  ] });
  assert.deepEqual(roster.groups.map((group) => group.id), ["group-second", "group-first"]);
  assert.equal(roster.groups[0].members[0].portrait, undefined);
  assert.equal(roster.isPlaceholder, false);
});

test("gallery resolves crop, captions and credits while omitting removed assets", () => {
  const image = {
    alt: "Test image", crop: { left: 0.1, right: 0.1, top: 0, bottom: 0 }, hotspot: null,
    asset: { _id: "image-0123456789012345678901234567890123456789-1000x800-jpg", url: "https://cdn.sanity.io/images/cmscheck/production/test.jpg", metadata: { dimensions: { width: 1000, height: 800 } } },
  };
  const albums = parse.albums.parse([{ id: "album", title: "Test", description: "Test", photos: [
    { id: "photo", caption: "Caption", placeholder: true, image, credit: { name: "Credit", source: "https://example.com", license: null } },
    { id: "removed", caption: "Removed", placeholder: false, image: { ...image, asset: null }, credit: null },
  ] }]);
  assert.equal(albums[0].photos.length, 1);
  const photo = albums[0].photos[0];
  assert.equal(photo.width, 800);
  assert.equal(photo.height, 800);
  assert.match(photo.src, /^https:\/\/cdn\.sanity\.io\/images\/cmscheck\/production\//);
  assert.match(photo.src, /rect=/);
  assert.equal(photo.credit?.name, "Credit");
  assert.equal(photo.placeholder, true);
});

test("team photo preserves the full original image despite CMS crop settings", () => {
  const photo = {
    alt: "Team photo",
    crop: { top: 0.2, bottom: 0.2, left: 0.1, right: 0.1 },
    asset: {
      _id: "image-0123456789012345678901234567890123456789-1000x800-jpg",
      url: "https://cdn.sanity.io/images/cmscheck/production/test.jpg",
      metadata: { dimensions: { width: 1000, height: 800 } },
    },
  };
  const roster = parse.roster.parse({ photo, groups: [] });
  assert.equal(roster.photo?.width, 1000);
  assert.equal(roster.photo?.height, 800);
  assert.equal(roster.photo?.src, photo.asset.url);
});

test("roster supports optional LinkedIn links and rejects unsafe URLs", () => {
  const member = { id: "member", name: "Member", position: "Driver", portrait: null };
  const record = (linkedinUrl: string | null) => ({ photo: null, groups: [
    { id: "group", name: "Team", members: [{ ...member, linkedinUrl }] },
  ] });
  assert.equal(parse.roster.parse(record(null)).groups[0].members[0].linkedinUrl, undefined);
  assert.equal(parse.roster.parse(record("https://www.linkedin.com/in/member/")).groups[0].members[0].linkedinUrl, "https://www.linkedin.com/in/member/");
  assert.equal(parse.roster.safeParse(record("javascript:alert(1)")).success, false);
});
