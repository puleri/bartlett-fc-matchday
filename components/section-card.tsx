type SectionCardProps = {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  stat: string;
  dark?: boolean;
};

export function SectionCard({
  id,
  eyebrow,
  title,
  description,
  stat,
  dark = false,
}: SectionCardProps) {
  return (
    <article
      id={id}
      className={`rounded-[8px] border p-5 shadow-sm ${
        dark
          ? "border-brand-black bg-brand-black text-white"
          : "border-black/10 bg-white text-brand-black"
      }`}
    >
      <p
        className={`text-xs font-black uppercase tracking-[0.18em] ${
          dark ? "text-white/55" : "text-brand-blue"
        }`}
      >
        {eyebrow}
      </p>
      <div className="mt-5 flex items-start justify-between gap-4">
        <h2 className="text-xl font-black tracking-tight">{title}</h2>
        <span
          className={`rounded-sm px-2.5 py-1 text-xs font-black uppercase tracking-[0.1em] ${
            dark ? "bg-white text-brand-black" : "bg-brand-blue text-white"
          }`}
        >
          {stat}
        </span>
      </div>
      <p className={`mt-4 text-sm font-medium leading-6 ${dark ? "text-white/65" : "text-black/60"}`}>
        {description}
      </p>
    </article>
  );
}
