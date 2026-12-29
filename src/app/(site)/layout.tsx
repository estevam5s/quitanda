import ChatSistema from "@/components/chat-sistema";
import { headers } from "next/headers";
import { Cabeca, Pe } from "@/components/site/casca";
import { contar, robo } from "@/lib/loja";
export const dynamic = "force-dynamic";
export default async function Site({ children }: { children: React.ReactNode }) {
  if (!robo((await headers()).get("user-agent"))) void contar(0, "visita");
  return <div className="site"><Cabeca /><main id="conteudo" tabIndex={-1} className="outline-none">{children}</main><Pe /><ChatSistema /></div>;
}
