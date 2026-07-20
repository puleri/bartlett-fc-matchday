"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-brand-black text-white">
        <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-start justify-center px-6">
          <p className="text-sm font-black uppercase tracking-[0.18em] text-white/55">
            Bartlett FC Matchday
          </p>
          <h1 className="mt-4 text-4xl font-black tracking-tight">
            Something went offside.
          </h1>
          <p className="mt-4 text-base font-medium leading-7 text-white/70">
            The page could not finish loading. Try again and we will reload the
            matchday view.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-7 rounded-sm bg-brand-blue px-5 py-3 text-sm font-black uppercase tracking-[0.08em] text-white transition hover:bg-[#064ab8] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-brand-black"
          >
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
