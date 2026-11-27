import Link from "next/link";
import { Container } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";

// Til konteksti not-found'ga uzatilmaydi — uch tilda qisqa matn.
export default function NotFound() {
  return (
    <Container className="py-32 text-center">
      <p className="text-sm font-semibold text-cyan-text">404</p>
      <h1 className="mt-3 text-4xl font-semibold">Sahifa topilmadi · Страница не найдена · Page not found</h1>
      <div className="mt-10 flex justify-center gap-3">
        <Link href="/uz" className={buttonClass("secondary")}>O‘zbekcha</Link>
        <Link href="/ru" className={buttonClass("secondary")}>Русский</Link>
        <Link href="/en" className={buttonClass("secondary")}>English</Link>
      </div>
    </Container>
  );
}
