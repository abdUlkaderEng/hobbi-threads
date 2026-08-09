import Link from "next/link";
import { SpoolIcon } from "@/components/icons";

type LogoProps = {
  className?: string;
};

export function Logo({ className = "" }: LogoProps) {
  return (
    <Link
      href="#home"
      aria-label="حبي للخيوط — الصفحة الرئيسية"
      className={`group flex items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-4 focus-visible:ring-offset-background ${className}`}
    >
      <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-2xl bg-brand text-white shadow-[0_10px_24px_-12px] shadow-brand transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none motion-reduce:group-hover:rotate-0">
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-bl from-cta/70 via-transparent to-transparent"
        />
        <SpoolIcon className="relative h-6 w-6" />
      </span>
      <span className="flex flex-col gap-1 leading-none">
        <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
          حبي للخيوط
        </span>
        <span className="text-[11px] font-medium tracking-wide text-muted">
          خيوط · حبكة · تنجيد
        </span>
      </span>
    </Link>
  );
}
