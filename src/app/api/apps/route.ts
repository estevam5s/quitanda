import { NextResponse, type NextRequest } from "next/server";
import { vitrine } from "@/lib/loja";
import { publico } from "@/lib/api";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) { const p = req.nextUrl.searchParams, l = await vitrine({ t: p.get("busca") ?? "", categoria: p.get("categoria") ?? "", ordem: p.get("ordem") ?? "" }); return NextResponse.json({ total: l.length, apps: l.map(publico) }, { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=60" } }); }
