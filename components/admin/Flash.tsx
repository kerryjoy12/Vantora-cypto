import { CheckCircle2, AlertCircle } from "lucide-react";

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (!saved && !error) return null;
  return (
    <div className="flash-stack">
      {saved ? (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={16} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} />
          <span>{saved}</span>
        </div>
      ) : null}
      {error ? (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={16} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} />
          <span>{error}</span>
        </div>
      ) : null}
    </div>
  );
}

export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
