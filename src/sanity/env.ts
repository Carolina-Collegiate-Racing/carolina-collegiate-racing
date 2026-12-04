function required(value: string | undefined, name: string) {
  if (!value || value === "[SENSITIVE]") {
    throw new Error(`Set ${name} in .env.local or the Vercel project settings.`);
  }
  return value;
}

export const projectId = required(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, "NEXT_PUBLIC_SANITY_PROJECT_ID");
export const dataset = required(process.env.NEXT_PUBLIC_SANITY_DATASET, "NEXT_PUBLIC_SANITY_DATASET");
export const apiVersion = "2026-12-01";
