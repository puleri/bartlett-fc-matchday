import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="relative isolate min-h-[calc(100vh-4.625rem)] overflow-hidden bg-brand-blue text-white">
      <div
        aria-hidden="true"
        className="retro-dots absolute inset-0 opacity-60"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 -top-28 h-[34rem] w-[34rem] rounded-full border-[72px] border-white/10"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 -left-40 h-[32rem] w-[32rem] rounded-full border-[64px] border-white/5"
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-4.625rem)] max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8 lg:py-16">
        <div className="flex justify-center lg:justify-start">
          <div className="relative flex h-72 w-64 items-center justify-center border-2 border-brand-black bg-brand-gold p-8 shadow-[8px_8px_0_#151610] sm:h-96 sm:w-80 sm:p-10">
            <div
              aria-hidden="true"
              className="absolute inset-4 border border-brand-black/30"
            />
            <Image
              src="/bartlett-fc-coat-of-arms.svg"
              alt="Bartlett FC coat of arms"
              width={260}
              height={315}
              priority
              className="relative h-full w-auto object-contain"
            />
          </div>
        </div>

        <div className="max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="h-1 w-10 bg-brand-gold" aria-hidden="true" />
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-white/60">
              Error 404
            </p>
          </div>

          <h1 className="mt-5 text-5xl font-bold uppercase leading-[0.92] tracking-[-0.055em] sm:text-7xl">
            This page is <span className="text-brand-gold">offside.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-8 text-white/70">
            The page you were looking for has left the pitch. Since you&apos;re
            here, this is the story behind the name on our crest.
          </p>

          <aside className="mt-8 border-2 border-brand-black bg-brand-ice p-5 text-brand-black shadow-[6px_6px_0_#B59410] sm:p-6">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-blue">
              The origin of Bartlett
            </p>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
              <code className="w-fit shrink-0 border-2 border-brand-black bg-brand-gold px-3 py-2 text-base font-bold text-brand-black">
                (bartlett)
              </code>
              <p className="text-base font-medium leading-7 text-brand-black/70">
                In Skype and Skype for Business, typing{" "}
                <strong className="font-bold text-brand-black">(bartlett)</strong>{" "}
                triggered a hidden emoticon of a footballer. The shortcut was
                named as a tribute to Michael Bartlett, a long-time member of
                the Skype product team—and it later inspired the name Bartlett
                FC.
              </p>
            </div>
          </aside>

          <Link
            href="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center border-2 border-brand-black bg-brand-gold px-6 py-3 text-sm font-bold uppercase tracking-[0.12em] text-brand-black shadow-[5px_5px_0_#151610] transition hover:-translate-y-0.5 hover:bg-brand-ice focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-4 focus:ring-offset-brand-blue"
          >
            Back to Matchday
          </Link>
        </div>
      </div>
    </main>
  );
}
