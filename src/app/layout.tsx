import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { Progresso } from "@/components/ui/progresso";
import { URL_SITE } from "@/lib/marca";
import Abertura from "@/components/abertura";
const D = "Loja de aplicativos Android independente. Baixe o APK direto de quem fez, com assinatura, permissões e código de conferência à vista. Quem desenvolve publica de graça.";
export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE), title: { default: "Quitanda: aplicativos Android direto de quem fez", template: "%s | Quitanda" }, description: D, applicationName: "Quitanda",
  authors: [{ name: "Estevam Souza", url: "https://www.estevamsouza.com.br" }], keywords: ["loja de aplicativos Android", "baixar APK", "publicar APK", "aplicativos brasileiros", "loja de apps independente"], alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Quitanda", locale: "pt_BR", title: "Quitanda: aplicativos Android direto de quem fez", description: D, url: "/", images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "Quitanda, loja de aplicativos Android" }] }, twitter: { card: "summary_large_image", images: ["/brand/og.png"] },
};
export const viewport: Viewport = { themeColor: "#0A0A0A", width: "device-width", initialScale: 1 };
export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><Abertura /><a className="pular" href="#conteudo">Pular para o conteúdo</a><Suspense><Progresso /></Suspense>{children}</body></html>;
}
