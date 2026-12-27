"use client";
import { useActionState } from "react";
import { semReset } from "@/components/painel/ui";
import { MOTIVOS } from "@/lib/marca";
import { avaliar, denunciar } from "./acoes";
const Volta = ({ r }: { r?: { ok?: string; erro?: string } }) => (r?.erro ? <p role="alert" className="border-l-4 border-[#b3261e] bg-[#fdeceb] p-3">{r.erro}</p> : r?.ok ? <p role="status" className="border-l-4 border-folha bg-[#eafbe9] p-3">{r.ok}</p> : null);
export function Avaliar({ pacote, minha }: { pacote: string; minha?: { nota: number; texto: string } }) {
  const [r, f, p] = useActionState(avaliar, undefined);
  return <form action={f} onSubmit={semReset(f)} className="grid gap-4 border-[1.5px] border-preto p-6"><input type="hidden" name="pacote" value={pacote} /><fieldset><legend className="font-semibold">{minha ? "Sua avaliação" : "O que achou?"}</legend><div className="mt-3 flex flex-wrap gap-2">{[1, 2, 3, 4, 5].map((n) => <label key={n} className="grid size-12 cursor-pointer place-items-center border-[1.5px] border-preto font-semibold has-[:checked]:bg-preto has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-[#137a30]"><input type="radio" name="nota" value={n} defaultChecked={minha?.nota === n} className="sr-only" aria-label={`${n} de 5`} />{n}</label>)}</div></fieldset><label className="grid gap-2">Comentário, se quiser<textarea name="texto" rows={3} maxLength={1000} defaultValue={minha?.texto} className="campo" /></label><Volta r={r} /><div className="flex flex-wrap gap-3"><button className="bt" disabled={p}>{p ? "Enviando" : "Publicar"}</button>{minha && <button name="o" value="apagar" className="bt bt-oco" disabled={p}>Apagar</button>}</div></form>;
}
export function Denunciar({ pacote }: { pacote: string }) {
  const [r, f, p] = useActionState(denunciar, undefined);
  if (r?.ok) return <Volta r={r} />;
  return <form action={f} onSubmit={semReset(f)} className="grid gap-4"><input type="hidden" name="pacote" value={pacote} /><label className="grid gap-2">Motivo<select name="motivo" className="campo">{MOTIVOS.map((m) => <option key={m}>{m}</option>)}</select></label><label className="grid gap-2">O que aconteceu<textarea name="texto" rows={4} required minLength={10} maxLength={2000} className="campo" /></label><label className="grid gap-2">E-mail, se quiser resposta<input name="email" type="email" maxLength={160} className="campo" /></label><input name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px" /><Volta r={r} /><button className="bt justify-self-start" disabled={p}>{p ? "Enviando" : "Enviar denúncia"}</button></form>;
}
