import { Suspense } from "react";
import { SearchExperience } from "@/components/SearchExperience";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"><div className="h-40 animate-pulse rounded-md bg-muted" /></div>}>
      <SearchExperience />
    </Suspense>
  );
}
