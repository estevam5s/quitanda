import { entregar } from "@/lib/arquivo";
import { one } from "@/lib/db";
import { arqIcone } from "@/lib/loja";
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) { const n = Number((await params).id), a = Number.isInteger(n) && n > 0 && n < 2e9 ? await one<{ icone: string | null }>("select icone from apps where id=$1", [n]) : null; if (!a?.icone) return new Response(null, { status: 404 }); return entregar(arqIcone(n), req, { "content-type": `image/${a.icone === "jpg" ? "jpeg" : a.icone}`, "cache-control": "public, max-age=86400" }); }
