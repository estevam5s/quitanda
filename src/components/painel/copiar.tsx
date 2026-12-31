"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
export function Copiar({ texto, rotulo, linhas = 1 }: { texto: string; rotulo: string; linhas?: number }) {
  const [ok, setOk] = useState<boolean | null>(null);
  const vai = async () => { try { await navigator.clipboard.writeText(texto); setOk(true); } catch { setOk(false); } setTimeout(() => setOk(null), 2200); };
  return <div className="grid gap-1.5"><div className="flex items-center justify-between gap-3"><span className="text-[13px] font-semibold">{rotulo}</span><button type="button" onClick={vai} className="cb-btn cb-btn-sm" aria-live="polite">{ok ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{ok === null ? "Copiar" : ok ? "Copiado" : "Selecione e copie"}</button></div><textarea readOnly value={texto} rows={linhas} aria-label={rotulo} onFocus={(e) => e.currentTarget.select()} className="cb-input cb-scroll resize-none font-mono !text-[12.5px]" /></div>;
}
