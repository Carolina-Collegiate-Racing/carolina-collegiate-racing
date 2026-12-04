import type { FundraisingProgress } from "@/lib/cms/models";

// Preserve the existing manually reported progress; no donation-service sync.
export const fundraisingProgress: FundraisingProgress = {
  percent: 17,
  goal: 50000,
};
