import Link from "next/link";
import { cn } from "../../lib/utils";

interface LogoProps {
  size?: number;
  showWordmark?: boolean;
  light?: boolean;
  href?: string;
  className?: string;
}

export default function Logo({
  size = 32,
  showWordmark = true,
  light = false,
  href = "/",
  className,
}: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="NoLoop — Insurer Portal"
      className={cn(
        "flex items-center gap-2 shrink-0 transition-opacity hover:opacity-80",
        className
      )}
    >
      <div
        className="rounded-lg bg-teal-600 flex items-center justify-center p-1.5 shadow-sm text-white font-black"
        style={{ width: size, height: size }}
      >
        I
      </div>
      {showWordmark && (
        <span
          className={cn(
            "font-black tracking-tight leading-none select-none",
            light ? "text-white" : "text-[#18365B]"
          )}
          style={{ fontSize: size * 0.5 }}
        >
          NoLoop <span className="text-teal-600 font-bold text-xs ml-1">Insurer</span>
        </span>
      )}
    </Link>
  );
}
