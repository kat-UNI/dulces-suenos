export default function Loading() {
  return (
    <div className="container-page py-16">
      <div className="mx-auto h-10 w-64 animate-pulse rounded-full bg-brand-pink/30" />
      <div className="mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card-soft overflow-hidden">
            <div className="aspect-square animate-pulse bg-brand-sand" />
            <div className="space-y-2 p-4"><div className="h-3 w-1/2 animate-pulse rounded bg-brand-pink/30" /><div className="h-4 w-4/5 animate-pulse rounded bg-brand-pink/30" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
