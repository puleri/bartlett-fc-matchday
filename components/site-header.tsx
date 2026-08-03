"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ShareButton } from "@/components/share-button";

const navLinks = [
  { number: "01", label: "Matchday", href: "/" },
  { number: "02", label: "Table", href: "/#standings" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b-2 border-brand-black bg-brand-paper/95 backdrop-blur">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-4 focus:ring-offset-brand-paper"
          onClick={() => setIsOpen(false)}
        >
          <Image
            src="/bartlett-fc-coat-of-arms.svg"
            alt="Bartlett FC coat of arms"
            width={58}
            height={50}
            className="h-12 w-auto"
            priority
          />
          <span className="flex flex-col border-l-2 border-brand-black pl-3 leading-none">
            <span className="text-base font-bold uppercase tracking-[0.14em] text-brand-black sm:text-lg">
              Bartlett FC
            </span>
            <span className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-blue">
              Matchday
            </span>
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
                className={`group flex min-h-10 items-center gap-2 border-2 px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] transition focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 focus:ring-offset-brand-paper ${
                  isActive
                    ? "border-brand-black bg-brand-gold text-brand-black"
                    : "border-transparent text-black/65 hover:border-brand-black hover:bg-white hover:text-brand-blue"
                }`}
              >
                <span className="text-[9px] opacity-55">{link.number}</span>
                {link.label}
              </Link>
            );
          })}
          <span aria-hidden="true" className="mx-1 h-8 w-0.5 bg-brand-black" />
          <ShareButton />
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label="Open navigation menu"
          onClick={() => setIsOpen((current) => !current)}
          className="inline-flex h-11 w-11 items-center justify-center border-2 border-brand-black bg-brand-gold text-brand-black transition hover:bg-brand-blue hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 md:hidden"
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
        className={`border-t-2 border-brand-black bg-brand-paper transition md:hidden ${
          isOpen ? "block" : "hidden"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 border-b border-brand-black/20 px-3 py-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-black transition hover:bg-white hover:text-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue"
            >
              <span className="text-[10px] text-brand-blue">{link.number}</span>
              {link.label}
            </Link>
          ))}
          <div className="pt-3">
            <ShareButton mobile />
          </div>
        </div>
      </div>
    </header>
  );
}
