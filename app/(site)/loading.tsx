export default function SiteLoading() {
  return (
    <div className="container page-loading" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading page…</span>
      <div className="loading-bar" aria-hidden="true" />
      <div className="loading-hero skeleton" aria-hidden="true" />
      <div className="loading-grid" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="loading-card" key={index}>
            <div className="loading-thumb skeleton" />
            <div className="loading-line skeleton" />
            <div className="loading-line short skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}
