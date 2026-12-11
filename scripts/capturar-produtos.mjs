#!/usr/bin/env node
/* Captura foto, preço e descrição dos produtos a partir do link.
   Lê data/produtos.js e grava data/produtos-auto.js.
   Uso:  node scripts/capturar-produtos.mjs          (sem dependências, Node 18+)
   Produtos com  manual: true  são ignorados (o site usa só o que você digitou).
   Se uma loja bloquear a leitura, o dado anterior é mantido e o erro é registrado. */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arqDados = path.join(raiz, "data/produtos.js");
const arqSaida = path.join(raiz, "data/produtos-auto.js");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

function carregar(arq, chave) {
  if (!fs.existsSync(arq)) return null;
  const ctx = { window: {} }; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(arq, "utf8"), ctx);
  return ctx.window[chave] || null;
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };
const dec = (s) => String(s || "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === "#") { const n = e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); try { return String.fromCodePoint(n); } catch { return m; } }
  return ENT[e.toLowerCase()] ?? m;
}).replace(/\s+/g, " ").trim();

function metas(html) {
  const m = {};
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const k = (tag.match(/\b(?:property|name|itemprop)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const v = (tag.match(/\bcontent\s*=\s*"([^"]*)"/i) || tag.match(/\bcontent\s*=\s*'([^']*)'/i) || [])[1];
    if (k && v != null && !(k.toLowerCase() in m)) m[k.toLowerCase()] = dec(v);
  }
  return m;
}

function jsonld(html) {
  const out = [];
  const visita = (o) => {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) return o.forEach(visita);
    out.push(o);
    if (o["@graph"]) visita(o["@graph"]);
  };
  for (const m of html.matchAll(/<script[^>]+type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { visita(JSON.parse(m[1].trim())); } catch { /* ignora bloco inválido */ }
  }
  return out.find((o) => [].concat(o["@type"] || []).some((t) => /^Product$/i.test(t)));
}

function numero(v) {
  if (v == null || v === "") return null;
  let s = String(v).replace(/[^\d.,]/g, "");
  if (!s) return null;
  if (s.includes(",") && s.includes(".")) s = s.lastIndexOf(",") > s.lastIndexOf(".") ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
  else if (s.includes(",")) s = s.replace(",", ".");
  const n = parseFloat(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

function primeiraImagem(i) {
  if (!i) return null;
  if (Array.isArray(i)) return primeiraImagem(i[0]);
  if (typeof i === "object") return i.url || i.contentUrl || null;
  return String(i);
}

export function extrair(html, urlFinal) {
  const m = metas(html), p = jsonld(html) || {};
  let oferta = p.offers; if (Array.isArray(oferta)) oferta = oferta[0];
  if (oferta && oferta.offers) oferta = [].concat(oferta.offers)[0];
  const moeda = (oferta && oferta.priceCurrency) || m["product:price:currency"] || m["og:price:currency"] || "";
  let preco = oferta ? numero(oferta.price ?? oferta.lowPrice ?? (oferta.priceSpecification && oferta.priceSpecification.price)) : null;
  if (preco == null) preco = numero(m["product:price:amount"] ?? m["og:price:amount"] ?? m["twitter:data1"]);
  if (preco != null && moeda && !/^BRL$/i.test(moeda)) preco = null; // só aceita reais
  let imagem = primeiraImagem(p.image) || m["og:image"] || m["og:image:secure_url"] || m["twitter:image"] || null;
  if (imagem) { try { imagem = new URL(imagem, urlFinal).href; } catch { imagem = null; } }
  const titulo = dec(p.name || m["og:title"] || m["twitter:title"] || (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "");
  let descricao = dec(p.description || m["og:description"] || m["description"] || m["twitter:description"] || "");
  if (descricao.length > 280) descricao = descricao.slice(0, 277).replace(/\s+\S*$/, "") + "…";
  return { nome: titulo || null, descricao: descricao || null, imagem, preco };
}

const BLOQUEIO = /robot check|captcha|access denied|are you a human|verifica[cç][aã]o de seguran|just a moment|attention required/i;

async function buscar(url) {
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(url, { redirect: "follow", signal: ctrl.signal, headers: { "user-agent": UA, "accept": "text/html,application/xhtml+xml", "accept-language": "pt-BR,pt;q=0.9,en;q=0.5" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const html = (await r.text()).slice(0, 3_000_000);
    if (BLOQUEIO.test((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || "")) throw new Error("a loja pediu verificação (bloqueio de robô)");
    return { html, url: r.url || url };
  } finally { clearTimeout(t); }
}

async function main() {
  const P = carregar(arqDados, "VT_PRODUTOS");
  if (!P) throw new Error("não consegui ler data/produtos.js");
  const antigo = carregar(arqSaida, "VT_PRODUTOS_AUTO") || {};
  const antigos = antigo.itens || {}, novo = {};
  let ok = 0, falha = 0, pulados = 0;
  for (let i = 0; i < P.itens.length; i++) {
    const p = P.itens[i], id = p.id || "produto-" + (i + 1);
    if (p.manual || p.exemplo || !/^https?:/i.test(p.link || "")) { pulados++; continue; }
    try {
      const { html, url } = await buscar(p.link);
      const d = extrair(html, url);
      if (!d.nome && !d.preco && !d.imagem) throw new Error("a página não trouxe dados de produto");
      const reg = { atualizadoEm: new Date().toISOString() };
      for (const k of ["descricao", "imagem", "preco"]) if (d[k] != null) reg[k] = d[k];
      if (d.nome) reg.nome = d.nome;
      novo[id] = reg; ok++;
      console.log("OK   ", id, "→", d.preco != null ? "R$ " + d.preco : "sem preço", d.imagem ? "· foto" : "· sem foto", d.descricao ? "· descrição" : "");
    } catch (e) {
      falha++;
      const ant = antigos[id];
      novo[id] = Object.assign({}, ant || {}, { erro: String(e.message || e), erroEm: new Date().toISOString() });
      console.log("FALHA", id, "→", e.message, ant ? "(mantido o dado anterior)" : "");
    }
  }
  const saida = { geradoEm: new Date().toISOString(), itens: novo };
  fs.writeFileSync(arqSaida, "/* GERADO AUTOMATICAMENTE por scripts/capturar-produtos.mjs — não edite. */\nwindow.VT_PRODUTOS_AUTO = " + JSON.stringify(saida, null, 2) + ";\n");
  console.log(`\nCapturados: ${ok} · com falha: ${falha} · ignorados (manual/exemplo): ${pulados}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exit(1); });
