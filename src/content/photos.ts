export const teamPhotos = {
  cockySimrig: {
    src: "/images/cocky-simrig.jpg",
    width: 2400,
    height: 1792,
    alt: "Cocky using a racing simulator.",
    caption: "Cocky on the sim rig",
  },
  recruitment: {
    src: "/images/campus-recruitment-table.webp",
    width: 2000,
    height: 1499,
    alt: "Two people pose behind a table displaying a racing helmet and CCR flyers.",
    caption: "Ethan Mizner, President (left), and Dylan Correia, Vice President (right)",
  },
  classroomPresentation: {
    src: "/images/team-classroom-presentation.webp",
    width: 2000,
    height: 1500,
    alt: "Presenters speak at the front of a classroom while attendees look on.",
    caption: "Classroom presentation",
  },
  eventsPreview: {
    src: "/images/team-events-preview.webp",
    width: 2730,
    height: 1536,
    alt: "Attendees face a projected slide about upcoming events.",
    caption: "Previewing upcoming events",
  },
  meetingDiscussion: {
    src: "/images/team-meeting-discussion.webp",
    width: 2728,
    height: 1536,
    alt: "Several attendees raise their hands during a classroom meeting.",
    caption: "Team meeting discussion",
  },
} as const;

export type TeamPhoto = (typeof teamPhotos)[keyof typeof teamPhotos];
