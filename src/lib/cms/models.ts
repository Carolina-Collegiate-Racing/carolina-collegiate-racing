import type { ScheduleEvent } from "@/lib/events/schema";

// These are the website's content contracts, independent of a CMS vendor.
export type ContentImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type GalleryPhoto = ContentImage & {
  id: string;
  caption: string;
  placeholder?: boolean;
  credit?: {
    name: string;
    source: string;
    license?: { name: string; url: string };
  };
};

export type GalleryAlbum = {
  id: string;
  title: string;
  description: string;
  photos: readonly GalleryPhoto[];
};

export type TeamMember = {
  id: string;
  name: string;
  position: string;
  linkedinUrl?: string;
  portrait?: ContentImage;
};

export type RosterGroup = {
  id: string;
  name: string;
  members: readonly TeamMember[];
};

export type TeamRoster = {
  photo?: ContentImage;
  groups: readonly RosterGroup[];
  isPlaceholder?: boolean;
};

export type FundraisingProgress = {
  percent: number;
  goal: number;
};

// Only these four areas belong in the CMS. Page copy and links stay static.
export interface ContentSource {
  getEvents(): Promise<ScheduleEvent[]>;
  getGalleryAlbums(): Promise<readonly GalleryAlbum[]>;
  getTeamRoster(): Promise<TeamRoster>;
  getFundraisingProgress(): Promise<FundraisingProgress | null>;
}
