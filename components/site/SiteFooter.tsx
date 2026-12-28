import Link from "next/link";
import { Brand } from "@/components/Logo";
import { NAV_LINKS, SITE_DESCRIPTION, SITE_NAME } from "@/lib/constants";

const COMPANY_LINKS = [
  { label: "About VANTORA", href: "/about" },
  { label: "Contact the newsroom", href: "/contact" },
  { label: "Live prices", href: "/prices" },
  { label: "Video desk", href: "/videos" },
  { label: "RSS feed", href: "/feed.xml" },
];

const LEGAL_LINKS = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of use", href: "/terms" },
  { label: "Disclaimer", href: "/disclaimer" },
];

export function SiteFooter() {
  const year = new Date().getUTCFullYear();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand />
            <p>{SITE_DESCRIPTION}</p>
          </div>
          <div className="footer-col">
            <h3>Sections</h3>
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h3>Newsroom</h3>
            <ul>
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="footer-col">
            <h3>Legal</h3>
            <ul>
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
              <li>
                <Link href="/admin">Editor sign in</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {year} {SITE_NAME}. All rights reserved.</span>
          <div className="footer-bottom-links">
            <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">
              Market data by CoinGecko
            </a>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
