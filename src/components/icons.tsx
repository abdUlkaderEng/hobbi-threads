import type { CategoryIcon } from "@/content/schema";

type IconProps = {
  className?: string;
};

/** Shared geometry so every glyph reads as one family. */
function Svg({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

/* ---------------------------------- brand --------------------------------- */

export function SpoolIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M7 3.5h10M7 20.5h10" />
      <path d="M8.6 3.5v17M15.4 3.5v17" />
      <path d="M8.6 8h6.8M8.6 12h6.8M8.6 16h6.8" />
    </Svg>
  );
}

/* -------------------------------- categories ------------------------------- */

function CarpetIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3" y="4.5" width="18" height="12" rx="2.5" />
      <path d="M7 8.5h10M7 12.5h10" />
      <path d="M6 16.5v3M10 16.5v3M14 16.5v3M18 16.5v3" />
    </Svg>
  );
}

function NeedleIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="19" cy="5" r="1.7" />
      <path d="M17.8 6.2 8.5 15.5" />
      <path d="M8.5 15.5c-2.6 1.1-3.7 3-2.7 4s3 0 3.6-1.9" />
    </Svg>
  );
}

function SackIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 3.5h6l-1.2 3.1c2.7 1.4 4.4 3.7 4.4 6.4 0 3.4-2.6 5.5-6.2 5.5S5.8 16.4 5.8 13c0-2.7 1.7-5 4.4-6.4z" />
      <path d="M7 12.5h10" />
    </Svg>
  );
}

function CoilIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 4v3.2M12 16.8V20M4 12h3.2M16.8 12H20" />
    </Svg>
  );
}

function ElasticIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M2.5 12h2l2-4.5 3 9 3-9 3 9 2-4.5h2.5" />
    </Svg>
  );
}

function ShirtIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M8.5 3.5 5 5.2A1.5 1.5 0 0 0 4.2 7l.9 2.7a1 1 0 0 0 1.2.7l1.2-.3V19a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-8.9l1.2.3a1 1 0 0 0 1.2-.7l.9-2.7a1.5 1.5 0 0 0-.8-1.8l-3.5-1.7" />
      <path d="M8.5 3.5a3.5 3.5 0 0 0 7 0" />
    </Svg>
  );
}

export const categoryIcons: Record<
  CategoryIcon,
  (props: IconProps) => React.ReactElement
> = {
  carpet: CarpetIcon,
  needle: NeedleIcon,
  sack: SackIcon,
  coil: CoilIcon,
  elastic: ElasticIcon,
  shirt: ShirtIcon,
};

/**
 * What each glyph depicts, for the icon picker and for screen readers.
 *
 * Kept beside the glyphs so adding a seventh icon cannot leave it nameless.
 */
export const categoryIconLabels: Record<CategoryIcon, string> = {
  carpet: "موكيت",
  needle: "إبرة",
  sack: "شوال",
  coil: "ملف محرك",
  elastic: "مطاط",
  shirt: "ألبسة",
};

/* ----------------------------------- ui ----------------------------------- */

export function ChevronDownIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m6 9.5 6 6 6-6" />
    </Svg>
  );
}

/** Points toward the reading direction of an RTL page. */
export function ChevronForwardIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m14.5 5-7 7 7 7" />
    </Svg>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
    </Svg>
  );
}

export function SparkIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M12 3.5 13.7 8.3 18.5 10 13.7 11.7 12 16.5 10.3 11.7 5.5 10l4.8-1.7z" />
      <path d="M18 16.5 18.8 18.7 21 19.5 18.8 20.3 18 22.5 17.2 20.3 15 19.5l2.2-.8z" />
    </Svg>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Svg>
  );
}

export function ImageIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M4.5 17.5l4.2-4.2a1.6 1.6 0 0 1 2.2 0l5 5" />
    </Svg>
  );
}

export function PhoneIcon({ className }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6.2 3.5h3l1.5 3.8-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 3.8 1.5v3a1.7 1.7 0 0 1-1.9 1.7A15.5 15.5 0 0 1 4.5 5.4 1.7 1.7 0 0 1 6.2 3.5z" />
    </Svg>
  );
}
