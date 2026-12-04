// The four owner-approved content types registered by sanity.config.ts.
const required = (rule) => rule.required();
const text = (name, title, type = "string") => ({ name, title, type, validation: required });
const image = (name, title) => ({
  name, title, type: "image", options: { hotspot: true },
  fields: [text("alt", "Alternative text")],
});
const choices = (name, title, values) => ({
  ...text(name, title), options: { list: values },
});

/** @type {import("sanity").SchemaTypeDefinition[]} */
export const schemaTypes = [
  {
    name: "event", title: "Event", type: "document",
    fields: [
      text("title", "Title"),
      choices("category", "Category", ["Autocross", "Track Days", "Sim Racing", "Wheel-to-Wheel Racing", "General Body Meetings", "Volunteering", "Fundraising"]),
      text("startDate", "Start date", "date"),
      { name: "endDate", title: "End date", type: "date", validation: (rule) => rule.min(rule.valueOfField("startDate")) },
      { name: "allDay", title: "All day", type: "boolean", initialValue: false, validation: required },
      { name: "startTime", title: "Start time (HH:mm)", type: "string", validation: (rule) => rule.regex(/^([01]\d|2[0-3]):[0-5]\d$/).custom((value, context) => context.document?.allDay || value ? true : "Timed events need a start time.") },
      { name: "endTime", title: "End time (HH:mm)", type: "string", validation: (rule) => rule.regex(/^([01]\d|2[0-3]):[0-5]\d$/) },
      { name: "timeZone", title: "IANA time zone", type: "string", initialValue: "America/New_York", validation: (rule) => rule.custom((value, context) => {
        if (!value) return context.document?.allDay ? true : "Timed events need a time zone.";
        try { new Intl.DateTimeFormat("en-US", { timeZone: value }); return true; }
        catch { return "Enter an IANA time zone such as America/New_York."; }
      }) },
      {
        name: "venue", title: "Venue", type: "object", validation: required,
        fields: [text("name", "Name"), choices("kind", "Kind", ["physical", "online"]), { name: "address", type: "string" }, { name: "room", type: "string" }],
      },
      text("summary", "Summary", "text"), text("description", "Description", "text"),
      { ...choices("status", "Status", ["confirmed", "tentative", "postponed", "cancelled"]), initialValue: "confirmed" },
      { name: "registration", title: "Registration", type: "string", options: { list: ["open", "closed", "full"] } },
      { name: "seriesId", title: "Series ID (optional)", type: "string" },
      image("image", "Event photo"),
      { name: "actions", title: "Links", type: "array", of: [{ type: "object", fields: [text("label", "Label"), text("href", "URL", "url")] }] },
    ],
    validation: (rule) => rule.custom((event) => {
      if (!event || event.allDay || !event.startTime || !event.endTime) return true;
      const endDate = event.endDate || event.startDate;
      return `${endDate}T${event.endTime}` > `${event.startDate}T${event.startTime}` || "End must be after start.";
    }),
    preview: { select: { title: "title", subtitle: "startDate", media: "image" } },
  },
  {
    name: "galleryAlbum", title: "Gallery album", type: "document",
    fields: [
      text("title", "Title"), text("description", "Description", "text"),
      { name: "order", title: "Display order", type: "number", initialValue: 0, validation: (rule) => rule.required().integer().min(0) },
      {
        name: "photos", title: "Photos (drag to reorder)", type: "array", validation: required,
        of: [{
          ...image("galleryPhoto", "Photo"), validation: required,
          fields: [
            text("alt", "Alternative text"), text("caption", "Caption"),
            { name: "placeholder", title: "Illustrative photo", type: "boolean", initialValue: false },
            { name: "credit", title: "Credit (optional)", type: "object", fields: [text("name", "Photographer"), text("source", "Source URL", "url"), { name: "license", type: "object", fields: [text("name", "License"), text("url", "License URL", "url")] }] },
          ],
        }],
      },
    ],
    orderings: [{ title: "Display order", name: "displayOrder", by: [{ field: "order", direction: "asc" }] }],
  },
  {
    name: "teamRoster", title: "Team roster", type: "document",
    fields: [
      image("photo", "Team photo (optional)"),
      { name: "groups", title: "Groups (drag to reorder)", type: "array", validation: required, of: [{
        type: "object", name: "rosterGroup", fields: [
          text("name", "Group name"),
          { name: "members", title: "Members (drag to reorder)", type: "array", validation: required, of: [{
            type: "object", name: "teamMember", fields: [text("name", "Name"), text("position", "Position"), image("portrait", "Portrait (optional)"), { name: "linkedinUrl", title: "LinkedIn profile URL (optional)", type: "url", validation: (Rule) => Rule.uri({ scheme: ["https"] }) }],
            preview: { select: { title: "name", subtitle: "position", media: "portrait" } },
          }] },
        ], preview: { select: { title: "name" } },
      }] },
    ],
    preview: { prepare: () => ({ title: "Team roster" }) },
  },
  {
    name: "fundraisingProgress", title: "Fundraising progress", type: "document",
    fields: [
      { name: "percent", title: "Progress (%)", type: "number", description: "Manually reported progress; not synced with donations.", validation: (rule) => rule.required().integer().min(0).max(100) },
      { name: "goal", title: "Goal (USD)", type: "number", validation: (rule) => rule.required().positive().precision(2) },
    ],
    preview: { prepare: () => ({ title: "Fundraising progress" }) },
  },
];
