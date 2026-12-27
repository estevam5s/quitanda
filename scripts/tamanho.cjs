// O Next descarta o Content-Length das rotas. Sem ele, o celular não mostra o progresso do download.
// A rota manda o valor em x-tamanho e aqui ele volta ao cabeçalho certo. Carregado com node -r.
const { ServerResponse } = require("node:http"), P = ServerResponse.prototype;
for (const m of ["setHeader", "appendHeader"]) { const o = P[m]; P[m] = function (n, v) { return String(n).toLowerCase() === "x-tamanho" ? P.setHeader.call(this, "Content-Length", String(v)) : o.call(this, n, v); }; }
