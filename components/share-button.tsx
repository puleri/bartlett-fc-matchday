"use client";

import { useEffect, useState } from "react";

type ShareButtonProps = {
  mobile?: boolean;
};

export function ShareButton({ mobile = false }: ShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (status === "idle") {
      return;
    }

    const timeout = window.setTimeout(() => setStatus("idle"), 2500);

    return () => window.clearTimeout(timeout);
  }, [status]);

  async function shareMatchday() {
    const url = new URL("/", window.location.origin).toString();
    const shareData = {
      title: "Inside Bartlett FC",
      text: "Bartlett FC fixtures, matchday details, and live league standings.",
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      try {
        await navigator.clipboard.writeText(url);
        setStatus("copied");
      } catch {
        setStatus("error");
      }
    }
  }

  const label = status === "copied" ? "Link copied" : status === "error" ? "Copy failed" : "Share";

  return (
    <button
      type="button"
      onClick={shareMatchday}
      className={
        mobile
          ? "flex min-h-11 w-full items-center gap-2 border-2 border-brand-black bg-brand-blue px-3 py-3 text-left text-sm font-bold uppercase tracking-[0.12em] text-white transition hover:bg-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2"
          : "inline-flex min-h-10 items-center gap-2 border-2 border-brand-black bg-white px-3 py-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-black transition hover:bg-brand-blue hover:text-white focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 focus:ring-offset-brand-paper"
      }
      aria-live="polite"
    >
      <span aria-hidden="true" className="text-base leading-none">↗</span>
      {label}
    </button>
  );
}
