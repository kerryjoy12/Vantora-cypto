import Link from "next/link";
import { Brand } from "@/components/Logo";

export default function SiteNotFound() {
  return (
    <div className="not-found in-site">
      <div className="not-found-inner">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <Brand />
        </div>
        <div className="not-found-code">404</div>
        <h1>This page is not on the wire</h1>
        <p>The link may be old, or the story may have moved. Try the homepage, the latest news or live prices.</p>
        <div className="not-found-actions">
          <Link href="/" className="btn btn-primary">
            Go to the homepage
          </Link>
          <Link href="/news" className="btn btn-ghost">
            Latest news
          </Link>
          <Link href="/prices" className="btn btn-ghost">
            Live prices
          </Link>
        </div>
      </div>
    </div>
  );
}
