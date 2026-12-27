import "server-only";
import { one } from "./db";
export const cadastroAberto = async () => (await one<{ valor: { cadastro?: boolean } }>("select valor from ajustes where chave='loja'"))?.valor.cadastro ?? true;
