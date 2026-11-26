export default function UserCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl2 border border-line bg-white p-4"
    >
      <div className="flex items-center gap-3">
        <div className="h-11 w-11 rounded-full bg-cloud" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-2/3 rounded bg-cloud" />
          <div className="h-3 w-1/3 rounded bg-cloud" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <div className="h-3 w-full rounded bg-cloud" />
        <div className="h-3 w-4/5 rounded bg-cloud" />
      </div>
      <div className="mt-6 h-8 rounded-lg bg-cloud" />
    </div>
  );
}
