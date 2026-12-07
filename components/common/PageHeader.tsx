import Link from "next/link";
import LogoMark from "./LogoMark";
import StarIcon from "./StarIcon";

const pages = {
  "/log": "Practice Log",
  "/poses": "Pose Library",
} as const;

interface PageHeaderProps {
  currentPage: keyof typeof pages;
}

export default function PageHeader({ currentPage }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-foreground/10 bg-background/80 backdrop-blur-sm">
      <div className="mx-auto grid max-w-5xl grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:py-5">
        <Link href="/" className="ml-8 justify-self-start sm:row-span-2 sm:ml-0">
          <LogoMark />
        </Link>
        <div className="flex items-center justify-center gap-2 sm:col-start-2 sm:row-start-2">
          <StarIcon />
          <h1 className="text-center font-cormorant text-3xl font-semibold tracking-wide text-secondary-foreground sm:text-5xl">
            {pages[currentPage]}
          </h1>
          <StarIcon />
        </div>
        <nav
          aria-label="Main navigation"
          className="col-span-2 flex justify-center gap-4 sm:col-start-2 sm:col-end-4 sm:row-start-1 sm:justify-self-end"
        >
          {Object.entries(pages).map(([href, label]) => (
            <Link
              key={href}
              href={href}
              aria-current={href === currentPage ? "page" : undefined}
              className="whitespace-nowrap border-b-2 border-transparent px-1 py-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 aria-[current=page]:border-primary aria-[current=page]:font-semibold aria-[current=page]:text-foreground"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
