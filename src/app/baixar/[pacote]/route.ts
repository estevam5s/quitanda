import { currentAdmin } from "@/lib/auth";
import { entregar } from "@/lib/arquivo";
import { appPorId, appPublico, arqApk, contar, robo, versoes } from "@/lib/loja";
import { one } from "@/lib/db";
export const dynamic = "force-dynamic";
async function baixar(req: Request, { params }: { params: Promise<{ pacote: string }> }) {
  const { pacote } = await params, quer = Number(new URL(req.url).searchParams.get("v")) || 0;
  let a = await appPublico(pacote), dono = false;
  // Rascunho e versão em revisão: só quem é dono baixa.
  if (!a || quer) { const eu = await currentAdmin(); if (eu) { const x = await one<{ id: number; autor_id: number }>("select id, autor_id from apps where pacote=$1", [pacote]); if (x && (eu.role === "admin" || eu.id === x.autor_id)) { const y = await appPorId(x.id); if (y) { a = y; dono = true; } } } }
  if (!a) return new Response("Aplicativo não encontrado.", { status: 404 });
  const v = (await versoes(a.id)).find((x) => (quer ? x.id === quer : x.id === a!.versao_id));
  if (!v || !v.arquivo || (!dono && !["no_ar", "antiga"].includes(v.situacao))) return new Response("Esta versão não está mais guardada.", { status: 404 });
  const r = req.headers.get("range"); if (req.method === "GET" && !dono && (!r || r.startsWith("bytes=0-")) && !robo(req.headers.get("user-agent"))) void contar(a.id, "baixa");
  const nome = a.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w.-]+/g, "-").replace(/^-|-$/g, "") || a.pacote;
  return entregar(arqApk(v.id), req, { "content-type": "application/vnd.android.package-archive", "content-disposition": `attachment; filename="${nome}-${v.versao.replace(/[^\w.-]/g, "")}.apk"`, "cache-control": "no-store", etag: `"${v.sha256}"`, "x-robots-tag": "noindex" });
}
export { baixar as GET, baixar as HEAD };
