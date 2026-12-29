export default function AdminLoading() {
  return (
    <div className="admin-loading" role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading page…</span>
      <div className="loading-bar" aria-hidden="true" />
      <div className="admin-loading-head" aria-hidden="true">
        <div className="loading-line skeleton" />
        <div className="loading-pill skeleton" />
      </div>
      <div className="admin-loading-rows" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="loading-row skeleton" key={index} />
        ))}
      </div>
    </div>
  );
}
