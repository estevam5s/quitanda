"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, FileText, LogOut, Menu, Moon, Search, Sun, X } from "lucide-react";
import { Marca } from "@/components/marca";
import { MARCA } from "@/lib/marca";
import { menuDe } from "@/lib/menu";
import { sairAction } from "@/app/painel/sair";

type Item = { nome: string; sub: string; href: string };
const CHAVE = `${MARCA.id}-tema`;
const n = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function Busca({ aberta, fechar, itens, menu: MENU }: { aberta: boolean; fechar: () => void; itens: Item[]; menu: ReturnType<typeof menuDe> }) {
  const router = useRouter(), ref = useRef<HTMLDialogElement>(null), [t, setT] = useState(""), [sel, setSel] = useState(0);
  useEffect(() => { const d = ref.current; if (!d) return; if (aberta && !d.open) { setT(""); setSel(0); d.showModal(); } if (!aberta && d.open) d.close(); }, [aberta]);
  const lista = useMemo(() => [...MENU.flatMap((g) => g.itens).map((i) => ({ nome: i.label, sub: "Página", href: i.href })), ...itens].filter((x) => !t || n(`${x.nome} ${x.sub}`).includes(n(t.trim()))).slice(0, 40), [t, itens, MENU]);
  const ir = (h: string) => { fechar(); router.push(h); };
  return (
    <dialog ref={ref} onClose={fechar} onClick={(e) => e.target === ref.current && fechar()} aria-label="Busca rápida" className="m-auto mt-[12vh] w-[min(600px,calc(100vw-24px))] rounded-[26px] border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/50">
      <div className="flex items-center gap-2.5 border-b border-border px-5"><Search size={17} className="text-muted-foreground" aria-hidden />
        <input value={t} onChange={(e) => { setT(e.target.value); setSel(0); }} aria-label="Buscar" placeholder="Nome ou página" className="h-[54px] flex-1 bg-transparent text-[15px] outline-none" onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(lista.length - 1, s + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); } if (e.key === "Enter" && lista[sel]) { e.preventDefault(); ir(lista[sel].href); } }} />
      </div>
      <ul className="cb-scroll max-h-[50vh] overflow-y-auto p-2">{lista.map((x, i) => <li key={x.href + x.nome}><button type="button" onClick={() => ir(x.href)} onPointerMove={() => setSel(i)} className={`flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-left text-[13.5px] ${i === sel ? "bg-muted" : ""}`}><FileText size={15} className="shrink-0 text-muted-foreground" aria-hidden /><span className="min-w-0 flex-1 truncate font-medium">{x.nome}</span><span className="cb-faint max-w-[45%] truncate text-[12px]">{x.sub}</span></button></li>)}{!lista.length && <li className="px-3 py-6 text-center text-[13.5px] text-muted-foreground">Nada com esse nome.</li>}</ul>
    </dialog>
  );
}

export function Shell({ admin, avisos, itens, children }: { admin: { name: string; email: string; dono: boolean }; avisos: Record<string, number>; itens: Item[]; children: ReactNode }) {
  const MENU = useMemo(() => menuDe(admin.dono), [admin.dono]);
  const path = usePathname(), [tema, setTema] = useState<"dark" | "light">("dark"), [menu, setMenu] = useState(false), [busca, setBusca] = useState(false);
  useEffect(() => { const t = localStorage.getItem(CHAVE); if (t === "light") setTema("light"); }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setBusca((b) => !b); } if (e.key === "Escape") setMenu(false); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const troca = () => { const t = tema === "dark" ? "light" : "dark"; setTema(t); localStorage.setItem(CHAVE, t); };
  const ativo = (h: string) => (h === "/painel" ? path === h : path === h || path.startsWith(h + "/"));
  const lateral = (
    <>
      <Link href="/painel" className="flex items-center gap-3 px-2" aria-label={`${MARCA.nome}: visão geral`}><Marca className="size-9" /><span className="leading-tight"><b className="block text-[15px] font-semibold tracking-[-0.03em]">{MARCA.nome}</b><small className="cb-muted text-[12px]">{MARCA.curta}</small></span></Link>
      <button type="button" onClick={() => setBusca(true)} className="cb-btn mt-5 w-full !justify-between !font-normal text-muted-foreground"><span className="flex items-center gap-2"><Search size={14} aria-hidden /> Buscar</span><kbd className="font-mono text-[11px]">⌘K</kbd></button>
      <nav aria-label="Seções do painel" className="cb-scroll mt-4 min-h-0 flex-1 overflow-y-auto">{MENU.map((g, i) => <div key={i} className={i ? "mt-5" : ""}>{g.t && <p className="cb-faint mb-1 px-[13px] text-[12px]">{g.t}</p>}<ul className="grid gap-0.5">{g.itens.map((m) => <li key={m.href}><Link href={m.href} className="cb-nav" aria-current={ativo(m.href) ? "page" : undefined}><m.icon size={16} strokeWidth={1.8} aria-hidden />{m.label}{avisos[m.href] > 0 && <span className="cb-num ml-auto rounded-full bg-[var(--ac-fundo)] px-1.5 text-[11px] text-[var(--ac-tinta)]">{avisos[m.href]}</span>}</Link></li>)}</ul></div>)}</nav>
      <div className="mt-4 border-t border-border pt-3"><p className="truncate px-2 text-[13px] font-medium" title={admin.email}>{admin.name}</p>
        <div className="mt-2 grid grid-cols-3 gap-1"><Link href="/" className="cb-btn cb-btn-sm cb-btn-ghost !px-1"><ExternalLink size={14} aria-hidden /> Site</Link><button type="button" className="cb-btn cb-btn-sm cb-btn-ghost !px-1" onClick={troca}>{tema === "dark" ? <Sun size={14} aria-hidden /> : <Moon size={14} aria-hidden />} {tema === "dark" ? "Claro" : "Escuro"}</button><form action={sairAction}><button className="cb-btn cb-btn-sm cb-btn-ghost w-full !px-1"><LogOut size={14} aria-hidden /> Sair</button></form></div>
      </div>
    </>
  );
  return (
    <div className={`cb min-h-[100dvh] ${tema === "dark" ? "dark" : ""}`}>
      <Busca aberta={busca} fechar={() => setBusca(false)} itens={itens} menu={MENU} />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[244px] flex-col border-r border-border px-3.5 py-5 lg:flex">{lateral}</aside>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/90 px-4 backdrop-blur lg:hidden"><button type="button" aria-label="Abrir menu" aria-expanded={menu} onClick={() => setMenu(true)} className="cb-btn cb-btn-sm cb-btn-ghost !px-2"><Menu size={19} /></button><b className="text-[15px] font-semibold">{MARCA.nome}</b><button type="button" aria-label="Buscar" onClick={() => setBusca(true)} className="cb-btn cb-btn-sm cb-btn-ghost ml-auto !px-2"><Search size={18} /></button></header>
      {menu && <div className="fixed inset-0 z-40 lg:hidden"><button type="button" aria-label="Fechar menu" className="absolute inset-0 bg-black/50" onClick={() => setMenu(false)} /><div className="relative flex h-full w-[276px] flex-col border-r border-border bg-background px-3.5 py-5"><button type="button" aria-label="Fechar" onClick={() => setMenu(false)} className="absolute right-4 top-7"><X size={18} /></button>{lateral}</div></div>}
      <main id="conteudo" tabIndex={-1} className="px-4 pb-14 pt-6 outline-none sm:px-6 lg:ml-[244px] lg:px-8 lg:pt-8"><div className="mx-auto max-w-[1360px]">{children}</div></main>
    </div>
  );
}
