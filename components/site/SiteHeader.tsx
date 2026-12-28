"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { Brand } from "@/components/Logo";
import { NAV_LINKS } from "@/lib/constants";

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close the overlays when the reader moves to a new page.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav className="main-nav" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={isActive(link.href) ? "active" : undefined}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            aria-controls="header-search"
            onClick={() => {
              setSearchOpen((open) => !open);
              setMenuOpen(false);
            }}
          >
            {searchOpen ? <X size={18} aria-hidden="true" /> : <Search size={18} aria-hidden="true" />}
          </button>
          <Link href="/#newsletter" className="btn btn-primary btn-sm subscribe-header">
            Subscribe
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => {
              setMenuOpen((open) => !open);
              setSearchOpen(false);
            }}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div id="header-search" className="header-search">
          <form className="container header-search-inner" action="/search" method="get" role="search">
            <label htmlFor="header-search-input" className="sr-only">
              Search VANTORA
            </label>
            <input
              ref={searchInputRef}
              id="header-search-input"
              name="q"
              type="search"
              placeholder="Search stories, coins and guides"
              autoComplete="off"
            />
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <span className="header-search-hint">Press Esc to close</span>
          </form>
        </div>
      ) : null}
    </header>

      {menuOpen ? (
        <div id="mobile-menu" className="mobile-menu">
          <nav aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <Link key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}>
                {link.label}
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </nav>
          <div className="mobile-menu-foot">
            <form action="/search" method="get" role="search" className="mobile-search-form">
              <label htmlFor="mobile-search-input" className="sr-only">
                Search VANTORA
              </label>
              <input id="mobile-search-input" name="q" type="search" placeholder="Search VANTORA" autoComplete="off" />
              <button type="submit" className="btn btn-ghost" aria-label="Search">
                <Search size={16} aria-hidden="true" />
              </button>
            </form>
            <Link href="/#newsletter" className="btn btn-primary">
              Subscribe to the briefing
            </Link>
            <p className="mobile-menu-note">Independent crypto news, markets and analysis.</p>
          </div>
        </div>
      ) : null}
    </>
  );
}
