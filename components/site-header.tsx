"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Roster", href: "/roster" },
  { label: "Standings", href: "/#standings" },
  { label: "Weekly Props", href: "/#weekly-props" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-black/10 bg-white/95 shadow-sm backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-3 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-4"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src="/bartlett-fc-crest.svg"
            alt="Bartlett FC crest"
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <span className="text-base font-black uppercase tracking-[0.08em] text-brand-black sm:text-lg">
            Inside Bartlett FC
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

            return (
              <Link
                key={link.label}
                href={link.href}
                className={`rounded-sm px-3 py-2 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 ${
                  isActive
                    ? "bg-brand-blue text-white"
                    : "text-black/70 hover:bg-brand-ice hover:text-brand-blue"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label="Open navigation menu"
          onClick={() => setIsOpen((current) => !current)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-black/15 bg-white text-brand-black transition hover:border-brand-blue hover:text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 md:hidden"
        >
          <span className="flex flex-col gap-1.5" aria-hidden="true">
            <span className="block h-0.5 w-5 bg-current" />
            <span className="block h-0.5 w-5 bg-current" />
            <span className="block h-0.5 w-5 bg-current" />
          </span>
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`border-t border-black/10 bg-white shadow-lg transition md:hidden ${
          isOpen ? "block" : "hidden"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="rounded-sm px-3 py-3 text-sm font-black uppercase tracking-[0.08em] text-brand-black transition hover:bg-brand-ice hover:text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
