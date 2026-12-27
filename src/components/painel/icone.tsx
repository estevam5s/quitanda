/* eslint-disable @next/next/no-img-element */
export function IconeApp({ a, className = "size-11 rounded-[13px]" }: { a: { id: number; nome: string; icone: string | null; icone_em: string | Date }; className?: string }) {
  return a.icone ? <img src={`/icone/${a.id}?${+new Date(a.icone_em)}`} alt="" loading="lazy" width={96} height={96} className={`shrink-0 object-cover ${className}`} /> : <span aria-hidden className={`grid shrink-0 place-items-center bg-neutral-800 font-mono text-lg text-white ${className}`}>{a.nome.slice(0, 1).toUpperCase()}</span>;
}
