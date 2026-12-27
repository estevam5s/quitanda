import { NextResponse } from "next/server";
import { publico } from "@/lib/api";
import { appPublico, versoes } from "@/lib/loja";
export const dynamic = "force-dynamic";
/** Um aplicativo consulta aqui se saiu versão nova. */
export async function GET(_: Request, { params }: { params: Promise<{ pacote: string }> }) {
  const a = await appPublico((await params).pacote), h = { "access-control-allow-origin": "*", "cache-control": "public, max-age=60" };
  if (!a) return NextResponse.json({ erro: "Aplicativo não encontrado." }, { status: 404, headers: h });
  const v = (await versoes(a.id)).find((x) => x.id === a.versao_id)!;
  return NextResponse.json({ ...publico(a), sha256: v.sha256, novidades: v.novidades, permissoes: v.permissoes, processadores: v.abis }, { headers: h });
}
