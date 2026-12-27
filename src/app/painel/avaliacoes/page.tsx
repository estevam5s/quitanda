import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { q } from "@/lib/db";
import { ago } from "@/lib/format";
import { Badge, Certeza, Enviar, Form, PageTitle, Pane, Vazio } from "@/components/painel/ui";
import { responder } from "../acoes";
export const metadata = { title: "Avaliações" };
export default async function Avaliacoes() {
  const a = await requireAdmin(), dono = a.role === "admin", l = await q<{ id: number; nota: number; texto: string; resposta: string; oculta: boolean; em: string; autor: string; app: string; app_id: number }>("select v.id,v.nota,v.texto,v.resposta,v.oculta,v.em,u.name autor,p.nome app,p.id app_id from avaliacoes v join apps p on p.id=v.app_id join admins u on u.id=v.admin_id where $1 or p.autor_id=$2 order by v.resposta<>'', v.em desc limit 200", [dono, a.id]);
  return <><PageTitle title="Avaliações" sub="As sem resposta vêm primeiro. A sua resposta aparece na página do aplicativo." />{l.length ? <div className="grid gap-3">{l.map((x) => <Pane key={x.id} title={<span className="flex flex-wrap items-center gap-2"><Link href={`/painel/apps/${x.app_id}`} className="hover:underline">{x.app}</Link><Badge k={x.nota >= 4 ? "ok" : x.nota === 3 ? "aviso" : "erro"}>{x.nota} de 5</Badge>{x.oculta && <Badge k="nada">escondida</Badge>}</span>} action={<span className="text-[12.5px] text-muted-foreground">{x.autor}, {ago(x.em)}</span>}><p className="max-w-[80ch] whitespace-pre-wrap break-words text-[14.5px]">{x.texto || "Só deixou a nota."}</p><Form action={responder} className="mt-4 grid gap-2"><input type="hidden" name="id" value={x.id} /><textarea name="resposta" rows={2} maxLength={1000} defaultValue={x.resposta} aria-label="Resposta" placeholder="Responder" className="cb-input" /><Enviar className="cb-btn cb-btn-sm w-fit">Publicar a resposta</Enviar></Form>{dono && <div className="mt-2"><Certeza action={responder} campos={{ id: String(x.id), o: "ocultar" }} pergunta={x.oculta ? "Mostrar de novo?" : "Esconder?"}>{x.oculta ? "Mostrar" : "Esconder"}</Certeza></div>}</Pane>)}</div> : <Vazio>Nenhuma avaliação ainda.</Vazio>}</>;
}
