import { z } from "zod";
import { createImageUrlBuilder } from "@sanity/image-url";
import { eventCategories } from "@/lib/events/schema";
import type { ContentImage } from "@/lib/cms/models";

const optional = <T extends z.ZodType>(schema: T) => z.preprocess(
  (value) => value === null ? undefined : value, schema.optional(),
);
const nonempty = z.string().trim().min(1);
const httpUrl = z.url({ protocol: /^https?$/ });
const imageInput = z.object({
  alt: z.string().nullish(),
  crop: z.object({ top: z.number(), bottom: z.number(), left: z.number(), right: z.number() }).nullish(),
  hotspot: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() }).nullish(),
  asset: z.object({
    _id: nonempty, url: httpUrl,
    metadata: z.object({ dimensions: z.object({ width: z.number().int().positive(), height: z.number().int().positive() }) }),
  }).nullish(),
}).nullish();

export function createContentParsers(config: { projectId: string; dataset: string }) {
  const builder = createImageUrlBuilder(config);
  const image = (ratio?: number, useOriginal = false) => imageInput.transform((value, context): ContentImage | undefined => {
    if (!value?.asset) return undefined;
    if (!value.alt?.trim()) {
      context.addIssue({ code: "custom", message: "Uploaded images require alternative text." });
      return z.NEVER;
    }
    const original = value.asset.metadata.dimensions;
    if (useOriginal) {
      return { src: value.asset.url, width: original.width, height: original.height, alt: value.alt };
    }
    const crop = value.crop;
    const width = Math.max(1, Math.round(original.width * (1 - (crop?.left ?? 0) - (crop?.right ?? 0))));
    const height = ratio ? Math.max(1, Math.round(width / ratio)) : Math.max(1, Math.round(original.height * (1 - (crop?.top ?? 0) - (crop?.bottom ?? 0))));
    return {
      src: builder.image({ ...value, asset: { _ref: value.asset._id } }).width(width).height(height).fit("crop").auto("format").url(),
      width, height, alt: value.alt,
    };
  });

  const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
  const event = z.object({
    id: nonempty, title: nonempty, category: z.enum(eventCategories),
    startDate: z.iso.date(), endDate: optional(z.iso.date()), allDay: z.boolean(),
    startTime: optional(time), endTime: optional(time), timeZone: optional(nonempty),
    venue: z.object({ name: nonempty, kind: z.enum(["physical", "online"]), address: optional(z.string()), room: optional(z.string()) }),
    summary: nonempty, description: nonempty,
    status: z.enum(["confirmed", "tentative", "postponed", "cancelled"]),
    registration: optional(z.enum(["open", "closed", "full"])), seriesId: optional(z.string()),
    image: image(), actions: optional(z.array(z.object({ label: nonempty, href: httpUrl }))),
  }).superRefine((value, context) => {
    const fail = (message: string) => context.addIssue({ code: "custom", message });
    if (value.endDate && value.endDate < value.startDate) fail("Event end date precedes start date.");
    if (!value.allDay && (!value.startTime || !value.timeZone)) fail("Timed events need a start time and time zone.");
    if (value.timeZone) {
      try { new Intl.DateTimeFormat("en-US", { timeZone: value.timeZone }); }
      catch { fail("Invalid event time zone."); }
    }
    if (!value.allDay && value.startTime && value.endTime && `${value.endDate ?? value.startDate}T${value.endTime}` <= `${value.startDate}T${value.startTime}`) fail("Event end must follow start.");
  });

  const photo = z.object({
    id: nonempty, caption: nonempty, placeholder: z.boolean(), image: image(),
    credit: optional(z.object({ name: nonempty, source: httpUrl, license: optional(z.object({ name: nonempty, url: httpUrl })) })),
  }).transform(({ image, ...rest }) => image ? { ...rest, ...image } : undefined);

  const albums = z.array(z.object({
    id: nonempty, title: nonempty, description: z.string(), photos: z.array(photo).transform((photos) => photos.filter((photo) => photo !== undefined)),
  }));

  const roster = z.object({
    photo: image(undefined, true),
    groups: z.array(z.object({
      id: nonempty, name: nonempty, members: z.array(z.object({ id: nonempty, name: nonempty, position: nonempty, linkedinUrl: optional(z.url({ protocol: /^https$/ })), portrait: image(4 / 5) })),
    })),
  }).nullable().transform((value) => ({ ...(value ?? { photo: undefined, groups: [] }), isPlaceholder: false }));

  const fundraising = z.object({ percent: z.number().int().min(0).max(100), goal: z.number().positive().finite() }).nullable();
  return { events: z.array(event), albums, roster, fundraising };
}
