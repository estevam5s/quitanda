"use client";
import { useActionState } from "react";
import Link from "next/link";
import { semReset } from "@/components/painel/ui";
import { ASSUNTOS } from "./assuntos";
import { mandar } from "./acao";
export function Formulario({ assunto }: { assunto: string }) {
  const [r, f, p] = useActionState(mandar, undefined), l = "grid gap-2 font-medium";
  if (r?.ok) return <div role="status" className="bg-[linear-gradient(90deg,#2fdc5a,#e6f04a)] p-10"><h2 className="!text-[32px]">Mensagem recebida</h2><p className="mt-3">A resposta vai para o e-mail que você escreveu. Pedido sobre dados pessoais sai em até 15 dias.</p></div>;
  return <form action={f} onSubmit={semReset(f)} className="relative grid gap-6 sm:grid-cols-2"><label className={l}>Nome<input className="campo" name="nome" required minLength={2} maxLength={100} autoComplete="name" /></label><label className={l}>E-mail<input className="campo" name="email" type="email" required maxLength={160} autoComplete="email" /></label><label className={`${l} sm:col-span-2`}>Assunto<select className="campo" name="assunto" defaultValue={ASSUNTOS.some(([k]) => k === assunto) ? assunto : "duvida"}>{ASSUNTOS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label><label className={`${l} sm:col-span-2`}>Mensagem<textarea className="campo" name="texto" rows={7} required minLength={10} maxLength={4000} /></label><input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" /><label className="flex gap-3 sm:col-span-2"><input type="checkbox" name="aceite" required className="mt-1 size-5 shrink-0 accent-[#137a30]" /><span>Li a <Link href="/legal/privacidade" className="underline">Política de Privacidade</Link>. O nome e o e-mail servem só para responder e são apagados em 12 meses.</span></label>{r?.erro && <p role="alert" className="border-l-4 border-[#b3261e] bg-[#fdeceb] p-4 sm:col-span-2">{r.erro}</p>}<button className="bt sm:justify-self-start" disabled={p}>{p ? "Enviando" : "Enviar"}</button></form>;
}
