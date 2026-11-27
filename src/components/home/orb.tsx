/** XADICHA "orb" — brendning asosiy vizual belgisi. Faqat CSS: 3D kutubxonasisiz, yengil va harakatni kamaytirish sozlamasini hurmat qiladi. */
export function Orb({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={`relative aspect-square ${className}`}>
      <div className="absolute inset-[-18%] rounded-full bg-[radial-gradient(circle,rgb(99_102_241/0.35),transparent_62%)] blur-2xl animate-orb-breathe" />
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_180deg,#6366f1,#06b6d4,#818cf8,#22d3ee,#6366f1)] opacity-70 blur-[2px] animate-orb-spin" />
      <div className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffffff_0%,#c7d2fe_18%,#4f46e5_52%,#0d1220_86%)]" />
      <div className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_70%_78%,rgb(6_182_212/0.55),transparent_45%)] mix-blend-screen" />
      <div className="absolute left-[18%] top-[12%] h-[22%] w-[38%] rotate-[-24deg] rounded-full bg-white/50 blur-md" />
      <div className="absolute inset-[3px] rounded-full ring-1 ring-inset ring-white/25" />
      <svg viewBox="0 0 100 100" className="absolute inset-[30%] opacity-90">
        <path d="M18 56 q12 -16 24 0 M58 56 q12 -16 24 0" fill="none" stroke="#0b1020" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </div>
  );
}
