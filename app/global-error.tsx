"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="retro-grid min-h-screen bg-brand-paper text-brand-black">
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center px-6">
          <p className="border-y-2 border-brand-black py-2 text-xs font-bold uppercase tracking-[0.22em] text-brand-blue">
            Bartlett FC · Matchday
          </p>
          <h1 className="mt-5 text-5xl font-bold uppercase leading-[0.92] tracking-[-0.055em]">
            Something went offside.
          </h1>
          <p className="mt-5 max-w-xl text-base font-semibold leading-7 text-black/65">
            The page could not finish loading. Try again and we will reload the
            matchday view.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-7 border-2 border-brand-black bg-brand-blue px-5 py-3 text-sm font-bold uppercase tracking-[0.12em] text-white shadow-[5px_5px_0_#B59410] transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:ring-offset-2 focus:ring-offset-brand-paper"
          >
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
