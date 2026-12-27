import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/auth";
import { cadastroAberto } from "@/lib/ajustes";
import { Marca } from "@/components/marca";
import { Cadastro } from "./formulario";
export const metadata: Metadata = { title: "Criar conta para publicar", description: "Abra a sua conta na Quitanda e publique aplicativos Android. É grátis, e cada envio é conferido antes de ir ao ar.", alternates: { canonical: "/cadastro" } };
export const dynamic = "force-dynamic";
export default async function Pagina() {
  if (await currentAdmin()) redirect("/painel"); const aberto = await cadastroAberto();
  return <div className="cb dark min-h-dvh"><div className="mx-auto flex min-h-dvh max-w-[1160px] flex-col px-5 py-8"><Link href="/" className="flex w-fit items-center gap-3" aria-label="Voltar ao site"><Marca className="size-10" /><b className="text-[17px] font-semibold tracking-[-0.03em]">Quitanda</b></Link>
    <div className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[430px_1fr]"><main id="conteudo" tabIndex={-1} className="cb-pane w-full p-7 outline-none sm:p-9"><h1 className="text-[26px] font-semibold tracking-[-0.035em]">{aberto ? "Abrir uma banca" : "Cadastro fechado"}</h1><p className="mt-1.5 text-[14px] text-muted-foreground">{aberto ? "Uma conta para publicar e para avaliar. Não pedimos documento nem cartão." : "No momento a loja não recebe contas novas. Escreva pela página de contato."}</p>{aberto && <Cadastro />}<p className="mt-6 text-[13.5px] text-muted-foreground">Já tem conta? <Link href="/login" className="text-foreground underline">Entrar</Link></p></main>
      <div className="hidden justify-items-center lg:grid"><Image src="/arte/maca.webp" alt="" width={520} height={566} priority /></div></div></div></div>;
}
