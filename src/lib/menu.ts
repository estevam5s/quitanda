import { BarChart3, Flag, Inbox, KeyRound, LayoutGrid, MessageSquare, Package, Settings, ShieldCheck, Star, Upload, Users, type LucideIcon } from "lucide-react";
export type ItemMenu = { href: string; label: string; icon: LucideIcon; dono?: boolean };
export const MENU: { t: string | null; itens: ItemMenu[] }[] = [
  { t: null, itens: [{ href: "/painel", label: "Visão geral", icon: LayoutGrid }, { href: "/painel/apps", label: "Aplicativos", icon: Package }, { href: "/painel/enviar", label: "Enviar APK", icon: Upload }] },
  { t: "Acompanhar", itens: [{ href: "/painel/numeros", label: "Números", icon: BarChart3 }, { href: "/painel/avaliacoes", label: "Avaliações", icon: Star }] },
  { t: "Cuidar da loja", itens: [{ href: "/painel/revisao", label: "Revisão", icon: Inbox, dono: true }, { href: "/painel/denuncias", label: "Denúncias", icon: Flag, dono: true }, { href: "/painel/pessoas", label: "Quem publica", icon: Users, dono: true }, { href: "/painel/mensagens", label: "Mensagens", icon: MessageSquare, dono: true }] },
  { t: "Conta", itens: [{ href: "/painel/chaves", label: "Envio automático", icon: KeyRound }, { href: "/painel/seguranca", label: "Segurança", icon: ShieldCheck }, { href: "/painel/ajustes", label: "Ajustes", icon: Settings }] },
];
export const menuDe = (dono: boolean) => MENU.map((g) => ({ ...g, itens: g.itens.filter((i) => dono || !i.dono) })).filter((g) => g.itens.length);
