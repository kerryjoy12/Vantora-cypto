import type { ReactNode } from "react";

interface StaticPageProps {
  eyebrow: string;
  title: string;
  lede: string;
  children: ReactNode;
}

export function StaticPage({ eyebrow, title, lede, children }: StaticPageProps) {
  return (
    <div className="container info-page">
      <header className="page-hero">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{lede}</p>
      </header>
      <div className="info-body">{children}</div>
    </div>
  );
}
