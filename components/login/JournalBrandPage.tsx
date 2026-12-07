import WarriorMark from "./WarriorMark";

export default function JournalBrandPage() {
  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-3 px-6 py-7 text-center md:gap-5 md:px-8 md:py-12">
      <div>
        <p className="font-cormorant text-lg leading-none font-semibold italic text-[var(--login-ink)]">
          The
        </p>
        <p className="mt-1 font-cormorant text-4xl leading-none font-bold text-foreground md:text-5xl">
          Forrest Log
        </p>
      </div>

      <WarriorMark />

      <p className="font-cormorant text-lg leading-tight italic text-[var(--login-ink)]">
        Every practice leaves a trace.
      </p>
    </div>
  );
}
