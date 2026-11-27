import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="lg-x" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#818cf8" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <radialGradient id="lg-core" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#c7d2fe" stopOpacity="0.5" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="18" fill="url(#lg-core)" stroke="url(#lg-x)" strokeWidth="1.5" />
      <path d="M13 22 q3.5 -5 7 0 M20 22 q3.5 -5 7 0" fill="none" stroke="#0b1020" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-lg" aria-label={label}>
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight">
        XADICHA <span className="text-accent-text">AI</span>
      </span>
    </Link>
  );
}
