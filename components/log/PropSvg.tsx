import { type Prop } from "@/lib/generated/prisma/client";

export const PROP_LABELS: Record<Prop, string> = {
  FOAM_ROLLER: "Foam Roller",
  KNEE_PAD: "Knee Pad",
  BLOCK: "Block",
  STRAP: "Strap",
  BOLSTER: "Bolster",
  BLANKET: "Blanket",
};

export const PROP_ORDER: Prop[] = [
  "FOAM_ROLLER",
  "KNEE_PAD",
  "BLOCK",
  "STRAP",
  "BOLSTER",
  "BLANKET",
];

const apricot = "#ef9f5e";
const cream = "#ffe6ba";
const ochre = "#d98543";

const propArtwork: Record<Prop, React.ReactNode> = {
  FOAM_ROLLER: (
    <>
      <path d="M9 20 26 7c4-3 10-1 13 3s3 9-1 12L21 34Z" fill={apricot} />
      <path d="m18 17 13-10m-8 14 13-10m-9 15 13-10" opacity=".55" />
      <ellipse cx="15" cy="27" rx="8" ry="9" transform="rotate(-36 15 27)" fill={cream} />
      <ellipse cx="15" cy="27" rx="3.5" ry="4.5" transform="rotate(-36 15 27)" fill={ochre} />
    </>
  ),
  KNEE_PAD: (
    <>
      <path d="M5 23v4q0 2 3 2h27q3 0 4-2l4-9v-4Z" fill={ochre} />
      <path d="m5 21 5-9q1-2 4-2h26q4 0 3 4l-5 9q-1 2-4 2H8q-4 0-3-4Z" fill={apricot} />
      <path d="M13 14h6m4 0h6m4 0h5M11 20h6m4 0h6m4 0h4" stroke={cream} />
    </>
  ),
  BLOCK: (
    <>
      <path d="m9 14 10-8h23l-9 8Z" fill={cream} />
      <path d="m33 14 9-8v17l-9 8Z" fill={ochre} />
      <path d="M9 14h24v17H11a2 2 0 0 1-2-2Z" fill={apricot} />
      <path d="M14 18h14" opacity=".55" />
    </>
  ),
  STRAP: (
    <>
      <path d="M5 13c0 5 5 8 12 8h6c4 0 5 3 10 3h3v6h-4c-6 0-8-3-11-3h-5C8 27 5 24 5 19Z" fill={apricot} />
      <ellipse cx="15.5" cy="13" rx="10.5" ry="6" fill={cream} />
      <ellipse cx="15.5" cy="13" rx="5" ry="2.5" fill={ochre} />
      <rect x="34" y="20" width="11" height="13" rx="3" />
      <path d="M38 23v7" />
    </>
  ),
  BOLSTER: (
    <>
      <path d="M13 9c6-1 14 0 23 3 6 2 8 8 6 13-2 4-5 6-10 5L12 27C2 25 3 11 13 9Z" fill={apricot} />
      <path d="M34 12c-6 0-9 5-9 10 0 4 2 7 7 8 5 1 8-1 10-5 2-5 0-11-5-12Z" fill={cream} />
      <path d="M11 14c4-2 9-2 15 0" stroke={cream} />
      <path d="M35 18c2-1 4 0 4 2s-2 5-4 5c-2 0-2-2-1-4Z" fill={ochre} />
    </>
  ),
  BLANKET: (
    <>
      <path d="M8 18 16 11q2-2 5-2h18q5 0 5 5v9q0 4-5 6l-6 3q-3 1-6 0L9 30q-4-1-4-5v-3q0-2 3-4Z" fill={apricot} />
      <path d="m7 20 20 3q4 1 7-1l8-5q4-3 1-6-1-2-4-2H21q-3 0-5 2Z" fill={cream} />
      <path d="m8 25 19 3q4 1 7-1l8-5" />
      <path d="m14 15 22 2m-18-5 22 2" stroke={ochre} strokeWidth="2" />
    </>
  ),
};

export function PropSvg({ prop }: { prop: Prop }) {
  return (
    <div className="flex h-11 items-center justify-center">
      <svg
        width="48"
        height="38"
        viewBox="0 0 48 38"
        fill="none"
        stroke="#60391d"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {propArtwork[prop]}
      </svg>
    </div>
  );
}
