import { Suspense } from "react";
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return (
    <Suspense fallback={<p>Loading CCR Studio…</p>}>
      <NextStudio config={config} />
    </Suspense>
  );
}
