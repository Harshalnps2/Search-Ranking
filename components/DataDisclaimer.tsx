import { Info } from "lucide-react";
import { dataDisclaimer } from "@/data/products";

export function DataDisclaimer() {
  return (
    <div className="flex items-start gap-3 rounded-md border border-border bg-white/80 p-3 text-sm text-muted-foreground">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
      <p>{dataDisclaimer}</p>
    </div>
  );
}
