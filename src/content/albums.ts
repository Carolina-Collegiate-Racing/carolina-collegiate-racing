import { teamPhotos } from "@/content/photos";

export type GalleryPhoto = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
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

const racingLicense = {
  name: "CC BY 2.0",
  url: "https://creativecommons.org/licenses/by/2.0/",
};

export const galleryAlbums: readonly GalleryAlbum[] = [
  {
    id: "racing",
    title: "Racing & Trackside Operations",
    description: "Race days & paddock",
    photos: [
      {
        id: "car-96",
        src: "/images/gallery/racing-car-96.webp",
        width: 1800,
        height: 1200,
        alt: "Mazda MX-5 Cup car number 96 on a racetrack.",
        caption: "Mazda MX-5 Cup car, No. 96",
        placeholder: true,
        credit: {
          name: "Robert Yorde",
          source: "https://commons.wikimedia.org/wiki/File:Car_96,_Mazda_MX-5_Cup,_HPDE4_(52039687797).jpg",
          license: racingLicense,
        },
      },
      {
        id: "car-2",
        src: "/images/gallery/racing-car-2.webp",
        width: 1800,
        height: 1200,
        alt: "Mazda MX-5 race car number 2 on a racetrack.",
        caption: "Mazda MX-5 race car, No. 2",
        placeholder: true,
        credit: {
          name: "Robert Yorde",
          source: "https://commons.wikimedia.org/wiki/File:Car_2,_Mazda_MX5,_TREC_Unlimited_(52039687762).jpg",
          license: racingLicense,
        },
      },
    ],
  },
  {
    id: "meetings-outreach",
    title: "Team Meetings & Outreach",
    description: "Talks & campus events",
    photos: [
      { id: "meeting-discussion", ...teamPhotos.meetingDiscussion },
      { id: "classroom-presentation", ...teamPhotos.classroomPresentation },
      { id: "events-preview", ...teamPhotos.eventsPreview },
    ],
  },
  {
    id: "teambuilding",
    title: "Teambuilding",
    description: "Socials & outings",
    photos: [
      {
        id: "huddle",
        src: "/images/gallery/teambuilding-huddle.webp",
        width: 1800,
        height: 1200,
        alt: "A group stacking their hands in a huddle.",
        caption: "Team huddle",
        placeholder: true,
        credit: {
          name: "Creatopy on Unsplash",
          source: "https://unsplash.com/photos/a-group-of-people-putting-their-hands-together-h43DFZjMcDw",
        },
      },
      {
        id: "workshop",
        src: "/images/gallery/teambuilding-workshop.webp",
        width: 1800,
        height: 2400,
        alt: "A group working with colorful bricks around a table.",
        caption: "Collaborative workshop",
        placeholder: true,
        credit: {
          name: "Sebastien Bonneval on Unsplash",
          source: "https://unsplash.com/photos/a-group-of-people-around-a-table-e9At6kxmGfk",
        },
      },
    ],
  },
  {
    id: "career-industry",
    title: "Career & Industry Connections",
    description: "Fairs, sponsors, mentors & careers",
    photos: [{ id: "recruitment-table", ...teamPhotos.recruitment }],
  },
];
