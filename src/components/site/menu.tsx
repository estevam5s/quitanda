"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUp, Menu, X } from "lucide-react";
const ITENS = [["/apps", "aplicativos"], ["/instalar", "como instalar"], ["/como-conferimos", "o que conferimos"], ["/publicar", "publicar"], ["/contato", "contato"]] as const;
export function NavLinks({ clicou }: { clicou?: () => void }) {
  const p = usePathname();
  return <>{ITENS.map(([h, n]) => { const at = p === h || p.startsWith(`${h}/`); return <Link key={h} href={h} onClick={clicou} aria-current={at ? "page" : undefined} className="relative py-2 text-[16px] hover:underline hover:underline-offset-8">{n}{at && <i aria-hidden className="absolute -bottom-0.5 left-1/2 size-[6px] -translate-x-1/2 rounded-full bg-preto max-lg:hidden" />}</Link>; })}</>;
}
export function MenuCelular() {
  const [a, setA] = useState(false);
  useEffect(() => { if (!a) return; const f = (e: KeyboardEvent) => e.key === "Escape" && setA(false); addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [a]);
  return <div className="lg:hidden"><button type="button" aria-expanded={a} aria-controls="menu-celular" aria-label={a ? "Fechar o menu" : "Abrir o menu"} onClick={() => setA(!a)} className="grid size-12 place-items-center">{a ? <X aria-hidden /> : <Menu aria-hidden />}</button>{a && <nav id="menu-celular" aria-label="Principal" className="absolute inset-x-0 top-full grid gap-1 border-t border-linha bg-white p-6 text-preto shadow-xl"><NavLinks clicou={() => setA(false)} /><Link href="/login" onClick={() => setA(false)} className="bt mt-3">Entrar</Link></nav>}</div>;
}
export const Topo = () => <button type="button" aria-label="Voltar ao topo" onClick={() => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="grid size-12 shrink-0 place-items-center border border-white/60 hover:bg-folha hover:text-preto"><ArrowUp aria-hidden /></button>;
