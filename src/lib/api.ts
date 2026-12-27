import { URL_SITE } from "./marca";
import type { App } from "./loja";
export const publico = (a: App) => ({ nome: a.nome, pacote: a.pacote, resumo: a.resumo, categoria: a.categoria, acesso: a.acesso, autor: a.autor, versao: a.versao, codigo: a.codigo, android_minimo: a.min_sdk, tamanho: Number(a.tamanho), certificado_sha256: a.certificado, publicada_em: a.publicada_em, nota: a.nota, avaliacoes: a.notas, baixar: `${URL_SITE}/baixar/${a.pacote}`, pagina: `${URL_SITE}/apps/${a.pacote}`, icone: a.icone ? `${URL_SITE}/icone/${a.id}` : null });
