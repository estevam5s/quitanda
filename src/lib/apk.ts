import { open, type FileHandle } from "node:fs/promises";
import { createHash, createPublicKey, verify, X509Certificate, constants } from "node:crypto";
import { createInflateRaw, inflateRawSync } from "node:zlib";

/** Lê e confere um APK sem depender das ferramentas do Android.
 *  Abre o arquivo por partes: um pacote de 200 MB não entra inteiro na memória. */
export class ErroApk extends Error {}
type Entrada = { nome: string; metodo: number; comp: number; tam: number; pos: number };
export type Apk = {
  pacote: string; codigo: number; versao: string; nome: string; minSdk: number; alvoSdk: number;
  permissoes: string[]; abis: string[]; depuravel: boolean; soTeste: boolean; textoAberto: boolean;
  sha256: string; tamanho: number; certificado: string; assinante: string; esquema: string; certDeTeste: boolean;
  icone: { dados: Buffer; tipo: "png" | "webp" } | null; avisos: string[];
};

const ler = async (f: FileHandle, pos: number, n: number) => {
  const b = Buffer.alloc(n), { bytesRead } = await f.read(b, 0, n, pos);
  if (bytesRead !== n) throw new ErroApk("O arquivo está cortado. Envie de novo."); return b;
};

/* ---------- ZIP ---------- */
async function zip(f: FileHandle, tam: number) {
  const n = Math.min(tam, 65_557), fim = await ler(f, tam - n, n); let i = n - 22;
  while (i >= 0 && !(fim.readUInt32LE(i) === 0x06054b50 && i + 22 + fim.readUInt16LE(i + 20) === n)) i--;
  if (i < 0) throw new ErroApk("Isto não é um APK: o arquivo não tem o formato certo.");
  const eocd = fim.subarray(i), qtd = eocd.readUInt16LE(10), cdTam = eocd.readUInt32LE(12), cdPos = eocd.readUInt32LE(16), eocdPos = tam - n + i;
  if (cdPos + cdTam !== eocdPos || cdTam > 32e6 || qtd > 60_000) throw new ErroApk("O índice do pacote não bate com o arquivo.");
  const cd = await ler(f, cdPos, cdTam), m = new Map<string, Entrada>(); let p = 0;
  for (let k = 0; k < qtd; k++) {
    if (p + 46 > cdTam || cd.readUInt32LE(p) !== 0x02014b50) throw new ErroApk("O índice do pacote está danificado.");
    const nl = cd.readUInt16LE(p + 28), xl = cd.readUInt16LE(p + 30), cl = cd.readUInt16LE(p + 32), nome = cd.toString("utf8", p + 46, p + 46 + nl);
    // Nome repetido é o truque clássico para mostrar um arquivo ao verificador e outro ao telefone.
    if (m.has(nome)) throw new ErroApk("O pacote tem dois arquivos com o mesmo nome, e isso não é aceito.");
    m.set(nome, { nome, metodo: cd.readUInt16LE(p + 10), comp: cd.readUInt32LE(p + 20), tam: cd.readUInt32LE(p + 24), pos: cd.readUInt32LE(p + 42) });
    p += 46 + nl + xl + cl;
  }
  return { m, eocd: Buffer.from(eocd), eocdPos, cd, cdPos };
}
async function inicio(f: FileHandle, e: Entrada) { const h = await ler(f, e.pos, 30); if (h.readUInt32LE(0) !== 0x04034b50) throw new ErroApk("Um arquivo do pacote está fora do lugar."); return e.pos + 30 + h.readUInt16LE(26) + h.readUInt16LE(28); }
async function conteudo(f: FileHandle, e: Entrada | undefined, max = 24e6) {
  if (!e || e.tam > max || e.comp > max) return null;
  const b = await ler(f, await inicio(f, e), e.comp);
  return e.metodo === 0 ? b : e.metodo === 8 ? inflateRawSync(b, { maxOutputLength: max }) : null;
}

/* ---------- Assinatura v2 e v3 (source.android.com/docs/security/features/apksigning) ---------- */
const sha = (...b: Buffer[]) => { const h = createHash("sha256"); for (const x of b) h.update(x); return h.digest(); };
const partes = (b: Buffer) => { const r: Buffer[] = []; let p = 0; while (p < b.length) { const n = b.readUInt32LE(p); if (p + 4 + n > b.length) throw new ErroApk("A assinatura está danificada."); r.push(b.subarray(p + 4, p + 4 + n)); p += 4 + n; } return r; };
const ALG: Record<number, ["sha256" | "sha512", "pss" | "rsa" | "ec"]> = { 0x0101: ["sha256", "pss"], 0x0102: ["sha512", "pss"], 0x0103: ["sha256", "rsa"], 0x0104: ["sha512", "rsa"], 0x0201: ["sha256", "ec"], 0x0202: ["sha512", "ec"] };

async function resumo(f: FileHandle, alg: "sha256" | "sha512", bloco: number, cdPos: number, cd: Buffer, eocd: Buffer) {
  const MB = 1048576, r: Buffer[] = [], um = (d: Buffer) => { const c = Buffer.alloc(5); c[0] = 0xa5; c.writeUInt32LE(d.length, 1); r.push(createHash(alg).update(c).update(d).digest()); };
  const b = Buffer.alloc(MB);
  for (let p = 0; p < bloco; p += MB) { const n = Math.min(MB, bloco - p), { bytesRead } = await f.read(b, 0, n, p); if (bytesRead !== n) throw new ErroApk("O arquivo está cortado."); um(b.subarray(0, n)); }
  const e = Buffer.from(eocd); e.writeUInt32LE(bloco, 16);
  for (const s of [cd, e]) for (let p = 0; p < s.length; p += MB) um(s.subarray(p, p + MB));
  const c = Buffer.alloc(5); c[0] = 0x5a; c.writeUInt32LE(r.length, 1);
  return createHash(alg).update(c).update(Buffer.concat(r)).digest();
}
async function assinatura(f: FileHandle, z: Awaited<ReturnType<typeof zip>>) {
  const falta = () => new ErroApk("O pacote não tem a assinatura v2 ou v3 do Android. Assine com o apksigner, o Android Studio ou o EAS e envie de novo.");
  if (z.cdPos < 32) throw falta();
  const pe = await ler(f, z.cdPos - 24, 24); if (pe.toString("latin1", 8) !== "APK Sig Block 42") throw falta();
  const tam = Number(pe.readBigUInt64LE(0)), bloco = z.cdPos - tam - 8; if (tam < 24 || tam > 16e6 || bloco < 0) throw falta();
  const b = await ler(f, bloco + 8, tam - 24), pares = new Map<number, Buffer>(); let p = 0;
  while (p + 12 <= b.length) { const n = Number(b.readBigUInt64LE(p)); if (n < 4 || p + 8 + n > b.length) throw falta(); pares.set(b.readUInt32LE(p + 8), b.subarray(p + 12, p + 8 + n)); p += 8 + n; }
  const v3 = pares.get(0xf05368c0), v2 = pares.get(0x7109871a), usa = v3 ?? v2; if (!usa) throw falta();
  const signatarios = partes(partes(usa)[0]); if (signatarios.length !== 1) throw new ErroApk("Só aceitamos pacotes com um assinante.");
  // v3 guarda minSdk e maxSdk (8 bytes) entre os dados assinados e as assinaturas
  const s = signatarios[0], nd = s.readUInt32LE(0), dados = s.subarray(4, 4 + nd), resto = partes(s.subarray(4 + nd + (v3 ? 8 : 0)));
  const chave = createPublicKey({ key: resto[1], format: "der", type: "spki" });
  const boas = partes(resto[0]).map((x) => ({ id: x.readUInt32LE(0), sig: x.subarray(8, 8 + x.readUInt32LE(4)) })).filter((x) => ALG[x.id]);
  if (!boas.length) throw new ErroApk("O tipo de assinatura deste pacote não é aceito.");
  let q = 0; const ds: Buffer[] = []; for (let k = 0; k < 2; k++) { const n = dados.readUInt32LE(q); ds.push(dados.subarray(q + 4, q + 4 + n)); q += 4 + n; }
  const digs = new Map(partes(ds[0]).map((x) => [x.readUInt32LE(0), x.subarray(8, 8 + x.readUInt32LE(4))]));
  for (const { id, sig } of boas) {
    const [alg, tipo] = ALG[id];
    const ok = verify(alg, dados, tipo === "pss" ? { key: chave, padding: constants.RSA_PKCS1_PSS_PADDING, saltLength: alg === "sha256" ? 32 : 64 } : chave, sig);
    if (!ok) throw new ErroApk("A assinatura não confere: o pacote foi alterado depois de assinado.");
    if (!digs.get(id)?.equals(await resumo(f, alg, bloco, z.cdPos, z.cd, z.eocd))) throw new ErroApk("O conteúdo não bate com a assinatura: o pacote foi alterado depois de assinado.");
  }
  const cert = new X509Certificate(partes(ds[1])[0]);
  if (!cert.publicKey.export({ type: "spki", format: "der" }).equals(resto[1])) throw new ErroApk("O certificado não é o da chave que assinou.");
  const nome = (c: string) => cert.subject?.match(new RegExp(`(?:^|\\n)${c}=(.+)`))?.[1];
  return { certificado: sha(cert.raw).toString("hex"), assinante: (nome("CN") ?? nome("O") ?? "sem nome").slice(0, 120), esquema: v3 ? "v3" : "v2", certDeTeste: /Android Debug/i.test(cert.subject ?? "") };
}

/* ---------- XML binário e tabela de recursos ---------- */
function textos(b: Buffer, o: number) {
  const n = b.readUInt32LE(o + 8), utf8 = (b.readUInt32LE(o + 16) & 0x100) !== 0, base = o + b.readUInt32LE(o + 20), cab = b.readUInt16LE(o + 2);
  return (i: number) => {
    if (i < 0 || i >= n) return ""; let p = base + b.readUInt32LE(o + cab + i * 4);
    if (utf8) { p += b[p] & 0x80 ? 2 : 1; let l = b[p++]; if (l & 0x80) l = ((l & 0x7f) << 8) | b[p++]; return b.toString("utf8", p, p + l); }
    let l = b.readUInt16LE(p); p += 2; if (l & 0x8000) { l = ((l & 0x7fff) << 16) | b.readUInt16LE(p); p += 2; } return b.toString("utf16le", p, p + l * 2);
  };
}
type Valor = { tipo: number; v: number; s: string };
function manifesto(b: Buffer) {
  if (b.length < 8 || b.readUInt16LE(0) !== 3) throw new ErroApk("O AndroidManifest.xml não pôde ser lido.");
  let t = (_: number) => "", ids: number[] = [], p = b.readUInt16LE(2); const nos: { n: string; a: Map<string | number, Valor> }[] = [];
  while (p + 8 <= b.length) {
    const tipo = b.readUInt16LE(p), n = b.readUInt32LE(p + 4); if (n < 8 || p + n > b.length) break;
    if (tipo === 1) t = textos(b, p);
    else if (tipo === 0x180) ids = Array.from({ length: (n - 8) / 4 }, (_, i) => b.readUInt32LE(p + 8 + i * 4));
    else if (tipo === 0x102) {
      const q = p + 16, ini = q + b.readUInt16LE(q + 8), tam = b.readUInt16LE(q + 10), qtd = b.readUInt16LE(q + 12), a = new Map<string | number, Valor>();
      for (let i = 0; i < qtd; i++) { const x = ini + i * tam, k = b.readUInt32LE(x + 4), raw = b.readInt32LE(x + 8), tp = b[x + 15], v = b.readInt32LE(x + 16); a.set(ids[k] ?? t(k), { tipo: tp, v, s: tp === 3 ? t(v) : raw >= 0 ? t(raw) : "" }); }
      nos.push({ n: t(b.readInt32LE(q + 4)), a });
    }
    p += n;
  }
  return nos;
}
/** Todos os valores de um recurso, com densidade e idioma. */
function recurso(b: Buffer, id: number): { dens: number; lang: string; tipo: number; v: number; s: string }[] {
  const out: { dens: number; lang: string; tipo: number; v: number; s: string }[] = []; if (b.readUInt16LE(0) !== 2) return out;
  let p = b.readUInt16LE(2), t = (_: number) => ""; const pk = id >>> 24, ty = (id >>> 16) & 255, en = id & 65535;
  while (p + 8 <= b.length) {
    const tipo = b.readUInt16LE(p), n = b.readUInt32LE(p + 4); if (n < 8) break;
    if (tipo === 1) t = textos(b, p);
    if (tipo === 0x200 && b.readUInt32LE(p + 8) === pk) {
      let c = p + b.readUInt16LE(p + 2); const fim = p + n;
      while (c + 8 <= fim) {
        const ct = b.readUInt16LE(c), cn = b.readUInt32LE(c + 4), ch = b.readUInt16LE(c + 2); if (cn < 8) break;
        if (ct === 0x201 && b[c + 8] === ty) {
          const fl = b[c + 9], qtd = b.readUInt32LE(c + 12), ini = b.readUInt32LE(c + 16), cfg = c + 20; let off = -1;
          if (fl & 1) { for (let i = 0; i < qtd; i++) if (b.readUInt16LE(c + ch + i * 4) === en) off = b.readUInt16LE(c + ch + i * 4 + 2) * 4; }
          else if (en < qtd) { if (fl & 2) { const x = b.readUInt16LE(c + ch + en * 2); off = x === 0xffff ? -1 : x * 4; } else { const x = b.readUInt32LE(c + ch + en * 4); off = x === 0xffffffff ? -1 : x; } }
          if (off >= 0) {
            const e = c + ini + off, f = b.readUInt16LE(e + 2); let tp = -1, v = 0;
            if (f & 8) { tp = f >> 8; v = b.readInt32LE(e + 4); } else if (!(f & 1)) { const x = e + b.readUInt16LE(e); tp = b[x + 3]; v = b.readInt32LE(x + 4); }
            if (tp >= 0) out.push({ dens: b.readUInt16LE(cfg + 14), lang: b[cfg + 8] ? b.toString("latin1", cfg + 8, cfg + 10) : "", tipo: tp, v, s: tp === 3 ? t(v) : "" });
          }
        }
        c += cn;
      }
    }
    p += n;
  }
  return out;
}

/* ---------- Segredos esquecidos dentro do pacote ---------- */
const SEGREDOS: [RegExp, string][] = [
  [/sk_live_[A-Za-z0-9]{20,}/, "uma chave secreta da Stripe"], [/rk_live_[A-Za-z0-9]{20,}/, "uma chave restrita da Stripe"],
  [/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----\s*[A-Za-z0-9+/]{40}/, "uma chave privada"], [/AKIA[0-9A-Z]{16}(?![0-9A-Z])/, "uma chave da AWS"],
  [/gh[pousr]_[A-Za-z0-9]{36}/, "um token do GitHub"], [/nvapi-[\w-]{40,}/, "uma chave da NVIDIA"], [/sk-ant-[\w-]{30,}/, "uma chave da Anthropic"], [/sk-proj-[\w-]{40,}/, "uma chave da OpenAI"], [/sb_secret_[\w-]{20,}/, "uma chave secreta do Supabase"],
  [/(?<!\d)\d{8,10}:AA[\w-]{33}(?![\w-])/, "um token de bot do Telegram"],
];
async function segredos(f: FileHandle, m: Map<string, Entrada>) {
  const achou = new Set<string>();
  const olha = (t: string) => {
    // Nomes de código colados uns nos outros imitam o começo de uma chave: a de verdade mistura números e maiúsculas.
    for (const [r, n] of SEGREDOS) { const x = t.match(r)?.[0]; if (x && (x.startsWith("-----") || (/\d.*\d/.test(x.slice(10)) && /[A-Z]/.test(x.slice(8))))) achou.add(n); }
    for (const x of t.matchAll(/eyJ[\w-]{10,}\.(eyJ[\w-]{20,})\.[\w-]{20,}/g)) if (/"role"\s*:\s*"service_role"/.test(Buffer.from(x[1], "base64url").toString())) achou.add("a chave service_role do Supabase");
  };
  for (const e of m.values()) {
    if (!/(\.(js|bundle|json|xml|txt|properties|env|html|dex|yml|yaml)|index\.android\.bundle)$/i.test(e.nome) || e.tam > 80e6 || e.tam < 24) continue;
    let resta = e.comp, pos = await inicio(f, e), rabo = "";
    const parte = (c: Buffer) => { const t = rabo + c.toString("latin1"); olha(t); rabo = t.slice(-2500); };
    const inf = e.metodo === 8 ? createInflateRaw() : null; let saiu = 0;
    if (inf) inf.on("data", (c: Buffer) => { saiu += c.length; if (saiu > 90e6) inf.destroy(); else parte(c); });
    const fim = inf ? new Promise<void>((ok) => { inf.on("end", ok); inf.on("close", ok); inf.on("error", () => ok()); }) : null;
    while (resta > 0) { const n = Math.min(262144, resta), b = await ler(f, pos, n); pos += n; resta -= n; if (!inf) parte(b); else if (inf.destroyed) break; else if (!inf.write(b)) await new Promise<void>((ok) => { const vai = () => { inf.off("drain", vai); inf.off("close", vai); ok(); }; inf.on("drain", vai); inf.on("close", vai); }); }
    if (inf) { if (!inf.destroyed) inf.end(); await fim; }
  }
  return [...achou];
}

export async function lerApk(caminho: string): Promise<Apk> {
  const f = await open(caminho, "r");
  try {
    const tam = (await f.stat()).size; if (tam < 1000) throw new ErroApk("O arquivo está vazio ou cortado.");
    const z = await zip(f, tam), man = await conteudo(f, z.m.get("AndroidManifest.xml"), 6e6);
    if (!man) throw new ErroApk("Falta o AndroidManifest.xml. Se o arquivo é um AAB, gere um APK a partir dele.");
    const ass = await assinatura(f, z), nos = manifesto(man), raiz = nos.find((x) => x.n === "manifest"), app = nos.find((x) => x.n === "application"), sdk = nos.find((x) => x.n === "uses-sdk");
    if (!raiz || !app) throw new ErroApk("O manifesto do pacote está incompleto.");
    if (raiz.a.has("split")) throw new ErroApk("Este é um pedaço de um pacote dividido. Envie o APK universal.");
    const pacote = raiz.a.get("package")?.s ?? ""; if (!/^[A-Za-z]\w*(\.[A-Za-z]\w*)+$/.test(pacote) || pacote.length > 150) throw new ErroApk("O nome do pacote não é válido.");
    const arsc = await conteudo(f, z.m.get("resources.arsc")), num = (v?: Valor) => (v && v.tipo >= 0x10 ? v.v : 0);
    const texto = (v?: Valor, pt = true, prof = 0): string => { if (!v) return ""; if (v.tipo === 3) return v.s; if (v.tipo !== 1 || !arsc || prof > 4) return ""; const r = recurso(arsc, v.v), e = (pt && r.find((x) => x.lang === "pt")) || r.find((x) => !x.lang) || r[0]; return e ? texto({ tipo: e.tipo, v: e.v, s: e.s }, pt, prof + 1) : ""; };
    let icone: Apk["icone"] = null;
    for (const k of [0x01010002, 0x0101052c]) { const v = app.a.get(k); if (icone || !v || v.tipo !== 1 || !arsc) continue;
      for (const x of recurso(arsc, v.v).filter((x) => /\.(png|webp)$/i.test(x.s) && x.dens < 0xfff0).sort((a, b) => b.dens - a.dens)) { const d = await conteudo(f, z.m.get(x.s), 2e6), tipo = d && tipoImagem(d); if (d && (tipo === "png" || tipo === "webp")) { icone = { dados: d, tipo }; break; } } }
    const h = createHash("sha256"), b = Buffer.alloc(1048576); for (let p = 0; p < tam; ) { const { bytesRead } = await f.read(b, 0, b.length, p); if (!bytesRead) break; h.update(b.subarray(0, bytesRead)); p += bytesRead; }
    const verd = (k: number) => (app.a.get(k)?.v ?? 0) !== 0, alvo = num(sdk?.a.get(0x01010270)), min = num(sdk?.a.get(0x0101020c)) || 1;
    const r: Apk = {
      pacote, codigo: num(raiz.a.get(0x0101021b)), versao: (texto(raiz.a.get(0x0101021c)) || "sem número").slice(0, 60), nome: (texto(app.a.get(0x01010001)) || pacote).trim().slice(0, 60), minSdk: min, alvoSdk: alvo || min,
      permissoes: [...new Set(nos.filter((x) => /^uses-permission/.test(x.n)).map((x) => x.a.get(0x01010003)?.s ?? "").filter(Boolean))].sort().slice(0, 120),
      abis: [...new Set([...z.m.keys()].map((x) => x.match(/^lib\/([^/]+)\//)?.[1]).filter((x): x is string => !!x))].sort(),
      depuravel: verd(0x0101000f), soTeste: verd(0x01010272), textoAberto: verd(0x010104ec), sha256: h.digest("hex"), tamanho: tam, ...ass, icone, avisos: [],
    };
    if (r.codigo < 1) throw new ErroApk("O pacote não tem versionCode.");
    for (const s of await segredos(f, z.m)) r.avisos.push(`Dentro do pacote há ${s}. Quem baixar consegue ler: troque a chave e tire do aplicativo.`);
    if (r.certDeTeste) r.avisos.push("Assinado com a chave de teste do Android, que qualquer pessoa tem.");
    if (r.textoAberto) r.avisos.push("Aceita conexão sem criptografia (usesCleartextTraffic).");
    if (r.alvoSdk < 33) r.avisos.push(`Feito para o Android de nível ${r.alvoSdk}. Os telefones novos podem avisar que o aplicativo é antigo.`);
    return r;
  } catch (e) { if (e instanceof RangeError || (e as NodeJS.ErrnoException)?.code?.startsWith?.("ERR_") || (e as NodeJS.ErrnoException)?.code?.startsWith?.("Z_")) throw new ErroApk("O pacote está danificado e não pôde ser lido."); throw e; }
  finally { await f.close(); }
}
export function tipoImagem(b: Buffer): "png" | "jpg" | "webp" | null {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return "png"; if (b.length > 24 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  return b.length > 24 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" ? "webp" : null;
}
