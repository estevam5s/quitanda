"use client";
/* eslint-disable @next/next/no-img-element */
import { startTransition, useActionState, useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { porTela, tirarTela, trocarIcone } from "@/app/painel/acoes";
import { Aviso, Certeza } from "./ui";
/** Refaz a imagem no navegador: diminui e tira localização e modelo do aparelho que a foto carrega. */
async function preparar(f: File, max: number, quadrada = false) {
  const b = await createImageBitmap(f), k = Math.min(1, max / Math.max(b.width, b.height)), c = document.createElement("canvas"), l = Math.min(b.width, b.height);
  c.width = quadrada ? Math.min(max, l) : Math.round(b.width * k); c.height = quadrada ? c.width : Math.round(b.height * k); const x = c.getContext("2d")!;
  if (quadrada) x.drawImage(b, (b.width - l) / 2, (b.height - l) / 2, l, l, 0, 0, c.width, c.height); else x.drawImage(b, 0, 0, c.width, c.height);
  const s = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.86)); return { s: s!, l: c.width, h: c.height };
}
function useEnvio(acao: typeof porTela, id: number, max: number, quad = false) {
  const [r, f, p] = useActionState(acao, undefined), [e, setE] = useState(""), ref = useRef<HTMLInputElement>(null);
  const vai = async (l: FileList | null) => { setE(""); for (const a of [...(l ?? [])].slice(0, 8)) { try { const i = await preparar(a, max, quad), fd = new FormData(); fd.set("id", String(id)); fd.set("l", String(i.l)); fd.set("h", String(i.h)); fd.set("arquivo", new File([i.s], "imagem")); startTransition(() => f(fd)); } catch { setE(`Não consegui abrir ${a.name}.`); } } if (ref.current) ref.current.value = ""; };
  return { r: e ? { erro: e } : r, p, vai, ref };
}
export function Telas({ id, telas }: { id: number; telas: { id: number; largura: number; altura: number }[] }) {
  const { r, p, vai, ref } = useEnvio(porTela, id, 1600);
  return <div className="grid gap-3"><ul className="cb-scroll flex gap-3 overflow-x-auto pb-2">{telas.map((t, i) => <li key={t.id} className="shrink-0"><img src={`/tela/${t.id}`} alt={`Tela ${i + 1}`} width={t.largura} height={t.altura} className="h-[260px] w-auto rounded-[16px] border border-border" /><div className="mt-2"><Certeza action={tirarTela} campos={{ tela: String(t.id) }} pergunta="Apagar?">Apagar</Certeza></div></li>)}
    {telas.length < 8 && <li className="shrink-0"><label className="grid h-[260px] w-[150px] cursor-pointer place-items-center rounded-[16px] border border-dashed border-[var(--cb-line-2)] p-4 text-center text-[13px] text-muted-foreground focus-within:outline focus-within:outline-2 hover:bg-muted/50"><input ref={ref} type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => vai(e.target.files)} /><span>{p ? <Loader2 className="mx-auto size-5 animate-spin" aria-hidden /> : <ImagePlus className="mx-auto size-5" aria-hidden />}<span className="mt-2 block">Incluir telas</span></span></label></li>}</ul><Aviso r={r} /></div>;
}
export function TrocarIcone({ id }: { id: number }) { const { r, p, vai, ref } = useEnvio(trocarIcone, id, 512, true); return <div className="grid gap-2"><label className="cb-btn cb-btn-sm w-fit cursor-pointer focus-within:outline focus-within:outline-2"><input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => vai(e.target.files)} />{p ? "Enviando" : "Trocar o ícone"}</label><Aviso r={r} /></div>; }
