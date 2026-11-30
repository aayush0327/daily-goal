// Shimmering placeholder shown while a page's data streams in
export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-16 max-w-sm" />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="skeleton h-64 lg:col-span-7" />
        <div className="skeleton h-64 lg:col-span-5" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="skeleton h-52" />
        ))}
      </div>
    </div>
  )
}
