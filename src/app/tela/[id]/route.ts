import { entregar } from "@/lib/arquivo";
import { one } from "@/lib/db";
import { arqTela } from "@/lib/loja";
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) { const n = Number((await params).id), a = Number.isInteger(n) && n > 0 && n < 2e9 ? await one<{ tipo: string }>("select tipo from telas where id=$1", [n]) : null; if (!a) return new Response(null, { status: 404 }); return entregar(arqTela(n), req, { "content-type": `image/${a.tipo === "jpg" ? "jpeg" : a.tipo}`, "cache-control": "public, max-age=604800, immutable" }); }
