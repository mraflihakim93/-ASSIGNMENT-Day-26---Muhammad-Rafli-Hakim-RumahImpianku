export default function ProductCardSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-xl2 border border-line bg-white">
      <div className="aspect-[4/3] bg-cloud" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-1/3 rounded bg-cloud" />
        <div className="h-3 w-full rounded bg-cloud" />
        <div className="h-3 w-2/3 rounded bg-cloud" />
        <div className="h-5 w-1/2 rounded bg-cloud" />
      </div>
    </div>
  );
}
