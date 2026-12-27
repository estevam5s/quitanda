import { requireAdmin } from "@/lib/auth";
import { PageTitle, Pane } from "@/components/painel/ui";
import { Envio } from "@/components/painel/envio";
export const metadata = { title: "Enviar APK" };
export default async function Enviar() {
  await requireAdmin();
  return <><PageTitle title="Enviar APK" sub="Aplicativo novo ou versão nova: a loja descobre pelo nome do pacote." /><div className="grid items-start gap-3 lg:grid-cols-[1.5fr_1fr]"><Pane><Envio /></Pane><Pane title="O que é conferido na hora"><ol className="grid gap-4 text-[13.5px]">{[["Assinatura", "v2 ou v3, com a conta refeita sobre o arquivo inteiro. Um byte trocado e ele não entra."], ["Mesma chave", "a versão nova precisa da assinatura das anteriores."], ["Produção", "pacote de desenvolvimento ou com chave de teste não entra."], ["Segredos esquecidos", "chave da Stripe, do Supabase, da AWS e outras, dentro do código."], ["Permissões", "aparecem em português na página, e as novas são destacadas."]].map(([t, d], i) => <li key={t} className="flex gap-3"><b className="cb-num text-muted-foreground">{i + 1}</b><span><b className="font-semibold">{t}:</b> <span className="text-muted-foreground">{d}</span></span></li>)}</ol></Pane></div></>;
}
