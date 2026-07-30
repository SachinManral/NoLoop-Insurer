import Link from "next/link";
import { cn } from "../lib/utils";

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  light?: boolean;
  href?: string;
  className?: string;
  /** Optional portal tag rendered after the wordmark, e.g. "Patient". */
  tag?: string;
  /** Tailwind text color class for the tag (default emerald). */
  tagClassName?: string;
  ariaLabel?: string;
}

/** Modernized NoLoop Logo matching Hellobot Design Language */
export default function Logo({
  size = 32,
  showWordmark = true,
  light = false,
  href = "/",
  className,
  tag,
  tagClassName = "text-emerald-600",
  ariaLabel = "NoLoop Home",
}: LogoProps) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(
        "flex items-center gap-2.5 shrink-0 group transition-all duration-200",
        className
      )}
    >
      <div
        className="rounded-xl bg-gradient-to-tr from-[#137075] to-[#2A8A8F] p-0.5 shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform duration-200 flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <div className="w-full h-full bg-[#137075] rounded-[10px] flex items-center justify-center text-white">
          <div className="w-3.5 h-3.5 rounded-full bg-white" />
        </div>
      </div>
      {showWordmark && (
        <div className="flex flex-col">
          <span
            className={cn(
              "font-extrabold tracking-tight leading-none select-none font-sans",
              light ? "text-white" : "text-[#1A202C]"
            )}
            style={{ fontSize: Math.max(16, size * 0.55) }}
          >
            NoLoop<span className="text-[#137075]">.</span>
            {tag && (
              <span className={cn("font-bold text-xs ml-1.5", tagClassName)}>
                {tag}
              </span>
            )}
          </span>
        </div>
      )}
    </Link>
  );
}
