"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Loader2 } from "lucide-react";
type Feito = { app: number; nome: string; versao: string; pacote: string; situacao: string; novo: boolean; avisos: string[] };
/** Manda o arquivo inteiro num pedido só, com o andamento na tela. */
export function Envio({ app, nome }: { app?: number; nome?: string }) {
  const [p, setP] = useState<number | null>(null), [erro, setErro] = useState(""), [r, setR] = useState<Feito | null>(null), [nov, setNov] = useState(""), [em, setEm] = useState(false), x = useRef<XMLHttpRequest | null>(null), ref = useRef<HTMLInputElement>(null), rota = useRouter();
  function manda(f?: File) {
    setErro(""); setR(null); if (!f) return; if (/\.(aab|apks|xapk)$/i.test(f.name)) return setErro("Este formato não instala direto no telefone. Gere um APK universal."); if (!/\.apk$/i.test(f.name)) return setErro("Escolha um arquivo .apk."); if (f.size > 200 * 1048576) return setErro("O arquivo passa de 200 MB.");
    const q = new XMLHttpRequest(); x.current = q; q.open("POST", `/api/enviar?${new URLSearchParams({ novidades: nov.slice(0, 2000), ...(app ? { app: String(app) } : {}) })}`); q.setRequestHeader("content-type", "application/vnd.android.package-archive");
    q.upload.onprogress = (e) => e.lengthComputable && setP(Math.round((e.loaded / e.total) * 100));
    q.onload = () => { setP(null); try { const j = JSON.parse(q.responseText); if (q.status === 201) { setR(j); setNov(""); rota.refresh(); } else setErro(j.erro ?? "O envio falhou."); } catch { setErro(`O servidor respondeu com erro ${q.status}.`); } if (ref.current) ref.current.value = ""; };
    q.onerror = () => { setP(null); setErro("A conexão caiu no meio do envio. Tente de novo."); }; q.onabort = () => setP(null); setP(0); q.send(f);
  }
  return <div className="grid gap-4">
    <label className="grid gap-1.5 text-[13px] font-semibold">O que mudou nesta versão<textarea value={nov} onChange={(e) => setNov(e.target.value)} rows={3} maxLength={2000} disabled={p !== null} className="cb-input" placeholder="Opcional. Aparece na página do aplicativo." /></label>
    {p === null ? <label onDragOver={(e) => { e.preventDefault(); setEm(true); }} onDragLeave={() => setEm(false)} onDrop={(e) => { e.preventDefault(); setEm(false); manda(e.dataTransfer.files[0]); }} className={`grid min-h-[220px] cursor-pointer place-items-center rounded-[22px] border border-dashed p-8 text-center focus-within:outline focus-within:outline-2 ${em ? "border-[var(--ac)] bg-muted" : "border-[var(--cb-line-2)] hover:bg-muted/50"}`}><input ref={ref} type="file" accept=".apk,application/vnd.android.package-archive" className="sr-only" onChange={(e) => manda(e.target.files?.[0])} /><span><FileUp className="mx-auto size-7" aria-hidden /><b className="mt-3 block text-[16px] font-semibold">{app ? `Soltar a nova versão de ${nome}` : "Soltar o APK aqui"}</b><span className="mt-1 block text-[13px] text-muted-foreground">ou clicar para escolher. Até 200 MB.</span></span></label>
      : <div role="status" className="grid min-h-[220px] place-items-center rounded-[22px] bg-muted p-8 text-center"><div className="w-full max-w-[420px]"><p className="cb-num text-[44px] leading-none">{p}%</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-background"><i className="block h-full rounded-full bg-[var(--ac)] transition-[width]" style={{ width: `${p}%` }} /></div><p className="mt-3 flex items-center justify-center gap-2 text-[13.5px] text-muted-foreground">{p >= 100 ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Conferindo assinatura e conteúdo</> : <>Enviando. <button type="button" className="underline" onClick={() => x.current?.abort()}>Cancelar</button></>}</p></div></div>}
    {erro && <p role="alert" className="rounded-[14px] bg-[var(--cb-down-soft)] px-4 py-3 text-[13.5px] font-medium text-[var(--cb-down)]">{erro}</p>}
    {r && <div role="status" className="rounded-[18px] bg-[var(--cb-up-soft)] p-4 text-[13.5px]"><b className="text-[var(--cb-up)]">{r.nome} {r.versao}: {r.situacao === "no_ar" ? "conferido e no ar" : r.novo ? "conferido e guardado como rascunho" : "conferido, à espera de publicação"}.</b>{r.avisos.length > 0 && <ul className="mt-2 list-disc pl-5">{r.avisos.map((a) => <li key={a}>{a}</li>)}</ul>}{!app && <a href={`/painel/apps/${r.app}`} className="cb-btn cb-btn-sm cb-btn-ink mt-3">{r.novo ? "Completar a ficha" : "Abrir o aplicativo"}</a>}</div>}
  </div>;
}
