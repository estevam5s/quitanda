import { NextResponse, type NextRequest } from "next/server";
import { audit, currentAdmin, porChave } from "@/lib/auth";
import { dentroDoLimite } from "@/lib/limite";
import { ErroLoja, guardarEnvio, MAX_APK, receber } from "@/lib/loja";
import { URL_SITE } from "@/lib/marca";
export const dynamic = "force-dynamic";
export const maxDuration = 600;
const nao = (erro: string, status = 400) => NextResponse.json({ erro }, { status });
async function envio(req: NextRequest) {
  const k = req.headers.get("authorization"), a = k ? await porChave(k) : await currentAdmin();
  if (!a) return nao(k ? "Chave inválida ou revogada." : "Entre na sua conta para enviar.", 401);
  // Pelo navegador, o pedido tem de nascer no próprio site.
  if (!k && req.headers.get("origin") !== new URL(URL_SITE).origin && process.env.NODE_ENV === "production") return nao("Pedido de outro site.", 403);
  if (!dentroDoLimite(`e:${a.id}`, a.role === "admin" ? 60 : 12, 3600)) return nao("Muitos envios em uma hora. Espere um pouco.", 429);
  if (Number(req.headers.get("content-length") ?? 0) > MAX_APK) return nao("O arquivo passa de 200 MB.", 413);
  if (!req.body) return nao("Mande o APK no corpo do pedido.");
  try {
    const p = req.nextUrl.searchParams, tmp = await guardarEnvio(req.body), r = await receber(a, tmp, (p.get("novidades") ?? "").trim(), k ? "chave" : "painel", Number(p.get("app")) || undefined);
    await audit(a.id, r.novo ? "enviar_aplicativo" : "enviar_versao", `${r.pacote} ${r.versao}`);
    return NextResponse.json({ ...r, painel: `${URL_SITE}/painel/apps/${r.app}` }, { status: 201 });
  } catch (e) { if (e instanceof ErroLoja) return nao(e.message, 422); console.error("[quitanda] envio", (e as Error).message); return nao("O envio falhou no servidor. Tente de novo.", 500); }
}
export const POST = envio, PUT = envio;
