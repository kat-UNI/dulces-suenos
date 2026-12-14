import { cn } from "@/lib/utils";
export function Badge({ className, children, tone="pink" }: { className?: string; children: React.ReactNode; tone?: "pink"|"lilac"|"sky"|"green"|"amber" }) {
  const tones: Record<string,string> = {
    pink: "bg-brand-pink/60 text-brand-navy",
    lilac: "bg-brand-lilac/70 text-brand-navy",
    sky: "bg-brand-sky/80 text-brand-navy",
    green: "bg-emerald-100 text-emerald-800",
    amber: "bg-amber-100 text-amber-800",
  };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium", tones[tone], className)}>{children}</span>;
}
