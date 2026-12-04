import type { TeamRoster } from "@/lib/cms/models";

const placeholderMembers = ["01", "02", "03", "04"].map((id) => ({
  id,
  name: "Name placeholder",
  position: "Position placeholder",
}));

export const teamRoster: TeamRoster = {
  isPlaceholder: true,
  groups: [
    { id: "exec", name: "Executive Board", members: placeholderMembers },
    { id: "business", name: "Business", members: placeholderMembers },
    { id: "marketing", name: "Marketing", members: placeholderMembers },
    { id: "technical", name: "Technical", members: placeholderMembers },
    { id: "trackside-operations", name: "Trackside Operations", members: placeholderMembers },
    { id: "race-engineers", name: "Race Engineers/Strategists", members: placeholderMembers },
    { id: "sim-team", name: "Sim Team", members: placeholderMembers },
    { id: "safety", name: "Safety", members: placeholderMembers },
    { id: "driver-controls", name: "Driver Controls/Drivers", members: placeholderMembers },
  ],
};
