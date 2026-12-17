// Gera /catalogo-atelie/index.html — peças de até R$ 250 que estão NO ATELIÊ
// (estoque total menos o que está no café), com uma seção de SUPORTES do ateliê
// no final. Dados ricos das plantas vêm de js/products.js; fotos dos suportes
// de assets/bases (estúdio + montada), como no /catalogo-suportes/.
// As listas ATELIE (plantas) e SUP_ATELIE (suportes) são um SNAPSHOT — o café
// muda. Atualize SNAP + as duas listas quando a Bruna mandar estoque + café novos.
// Uso: node tools/gen-catalogo-atelie.js
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

let code = fs.readFileSync(path.join(ROOT, "js/products.js"), "utf8");
code += "\nmodule.exports={PRODUCTS,ASSET_V};";
const M = require("module");
const m = new M("");
m.paths = M._nodeModulePaths(ROOT);
m._compile(code, path.join(ROOT, "js/products.js"));
const PRODUCTS = m.exports.PRODUCTS;
const bases = fs.readdirSync(path.join(ROOT, "assets/bases"));

const SNAP = "12/12/2026";
const TETO = 250;

// --- PLANTAS: id -> unidades no ateliê (total - café) nesta data. >=1 entra. ---
const ATELIE = {
  "philodendron-pink": 1,
  "tamandama-diversos": 8,
  "anturio-branco": 1,
  "aglaonema-vermelha": 1,
  "aglaonema-branca-rosada": 1,
  "aglaonema-rosa": 1,
  "aglaonema-branca": 1,
  "maranta-cascavel-grande": 1,
  "alocasia-polly": 1,
  "maranta-triostar-grande": 2,
  "alocasia-golden-bone": 3,
  "aspargo-melindre": 1,
  // "avenca": 1,  // retirada do catálogo a pedido da Bruna (17/12)
  "lirio-da-paz": 1,
  "monstera-adansonii": 2,
  "mini-aglaonema-rosa-verde": 2,
  "maranta-triostar": 5,
  // "maranta-cascavel": 1,  // estoque 0 (12/12) — removida do catálogo
  "mini-jiboia": 1,
  "bonsai-crassula-hobbit": 1,
  "espada-sao-jorge": 3,
  "pata-de-elefante": 1,
  "mini-tuia-natal": 1,
  "mini-costela-adao": 1,
  "hera-estrelada": 1,
  // "maranta-burle-marx-mini": 1,  // sem foto e fora do site — deixado de fora
};

// --- SUPORTES: id -> unidades no ateliê (total - café). >=1 entra. ---
// Zerados no ateliê (fora): ferro-tripe-v, madeira-gancho-escura,
// triangulo-madeira, tronco-alto.
const SUP_ATELIE = {
  "suporte-ferro-aro-base": 2,
  "suporte-ferro-esfera": 2,
  "suporte-ferro-cone": 1,
  "suporte-ferro-cruzado": 2,
  "suporte-ferro-dois-aros": 1,
  "suporte-ferro-espiral": 1,
  "suporte-madeira-aro-alto": 1,
  "suporte-madeira-aro": 58,
  "suporte-madeira-aro-escura": 50,
  "suporte-madeira-lisa": 1,
  "suporte-aros-dourado": 11,
  "suporte-aros-preto": 9,
  "suporte-aros-cobre": 11,
  "suporte-madeira-aro-duplo": 4,
  "suporte-madeira-gancho": 1,
  "suporte-ferro-curvo-cobre": 3,
  "suporte-ferro-curvo-dourado": 3,
  "suporte-ferro-curvo-preto": 3,
  "suporte-cubo-ferro-baixo": 1,
  "suporte-madeira-gancho-alto-escura": 1,
  "suporte-tripe-60": 1,
  "suporte-cubo-ferro-alto": 2,
  "suporte-coluna-bronze-80": 8,
  "suporte-coluna-dourada-80": 4,
};

const BRL = (n) => "R$ " + Number(n).toLocaleString("pt-BR");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------- PLANTAS ----------
const items = Object.keys(ATELIE)
  .map((id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) { console.log("!! id fora do products.js:", id); return null; }
    const img = (p.imgs && p.imgs[0]) || p.img;
    if (!img) { console.log("!! sem foto:", id); return null; }
    if (p.preco > TETO) { console.log("!! acima do teto:", id, p.preco); return null; }
    return { id, nome: p.nome, especie: p.especie || "", preco: p.preco, img,
      pet: p.pet, significado: p.significado || "", natal: !!p.natal,
      ambiente: p.ambiente, cat: p.categoria };
  })
  .filter(Boolean);

const secOrder = [
  { key: "dentro", titulo: "Para dentro de casa", test: (x) => x.cat === "dentro" },
  { key: "ambos", titulo: "Dentro ou fora de casa", test: (x) => x.cat !== "dentro" },
];

const petBadge = (pet) =>
  pet === "safe" ? '<div class="pet safe">🐾 Seguro para pets</div>'
  : pet === "toxic" ? '<div class="pet tox">⚠️ Tóxica para pets</div>'
  : "";

const ambBadge = (a) => {
  const t = a === "interno" ? "interior" : a === "externo" ? "sol" : "interior ou meia-sombra";
  return `<div class="amb">${t}</div>`;
};

const card = (x) => {
  const natal = x.natal ? '<div class="natal">✦ Edição de Natal</div>' : "";
  const sig = x.significado ? `<p class="sig">${esc(x.significado)}</p>` : "";
  const esp = x.especie ? `<div class="esp">${esc(x.especie)}</div>` : "";
  return `<article class="card"><img src="/${x.img}" alt="${esc(x.nome)}" loading="lazy"><div class="cb"><h3>${esc(x.nome)}</h3>${esp}<div class="pz">${BRL(x.preco)}</div>${sig}<div class="tags">${ambBadge(x.ambiente)}${petBadge(x.pet)}</div>${natal}</div></article>`;
};

const sections = secOrder
  .map((s) => {
    const list = items.filter(s.test).sort((a, b) => b.preco - a.preco);
    if (!list.length) return "";
    return `<section><h2>${s.titulo}</h2><div class="grid">${list.map(card).join("")}</div></section>`;
  })
  .join("\n");

// ---------- SUPORTES ----------
function fotosSup(p) {
  const refs = (p.imgs || [p.img]).filter(Boolean).map((s) => s.replace(/^assets\/bases\//, "").replace(/\?.*/, ""));
  const first = refs[0] || "";
  const stem = first.replace(/\.jpg$/, "").replace(/-uso$/, "");
  const studio = stem + ".jpg";
  const uso = stem + "-uso.jpg";
  const out = [];
  if (bases.includes(studio)) out.push({ f: studio, cap: "o suporte" });
  if (bases.includes(uso)) out.push({ f: uso, cap: "montado" });
  return out;
}

const suportes = Object.keys(SUP_ATELIE)
  .map((id) => {
    const p = PRODUCTS.find((x) => x.id === id);
    if (!p) { console.log("!! suporte fora do products.js:", id); return null; }
    const fotos = fotosSup(p);
    if (!fotos.length) { console.log("!! suporte sem foto:", id); return null; }
    return { nome: p.nome, preco: p.preco, fotos };
  })
  .filter(Boolean)
  .sort((a, b) => a.preco - b.preco);

const supCard = (x) => {
  const two = x.fotos.length > 1 ? " two" : "";
  const figs = x.fotos
    .map((f) => `<figure><img src="/assets/bases/${f.f}" alt="${esc(x.nome)} (${f.cap})" loading="lazy"><figcaption>${f.cap}</figcaption></figure>`)
    .join("");
  return `<article class="card"><div class="imgs${two}">${figs}</div><div class="cb"><h3>${esc(x.nome)}</h3><div class="pz">${BRL(x.preco)}</div></div></article>`;
};

const suportesSec = suportes.length
  ? `<section><h2>Suportes do ateliê</h2><p class="subnote">Toda kokedama vai <b>sem base</b> — o suporte é escolhido à parte. Cada um aparece sozinho e já <b>montado</b> com uma peça, pra você imaginar como fica. 🌿</p><div class="grid">${suportes.map(supCard).join("")}</div></section>`
  : "";

const CSS = `:root{--bg:#f3efe6;--surface:#fffdf8;--fg:#2d2a24;--muted:#6f6857;--moss:#5c8a4a;--moss-deep:#3f6a34;--terra:#9c5a2b;--gold:#b8923f;--line:#e6dfce;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Inter",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#1b1915;--surface:#26231d;--fg:#ece7da;--muted:#a9a08c;--moss:#7bae63;--moss-deep:#a6d68c;--terra:#d59a6a;--gold:#d7b45f;--line:#3a362d;color-scheme:dark}}
*{box-sizing:border-box}html,body{margin:0}body{background:var(--bg);color:var(--fg);font-family:var(--sans);line-height:1.5}img{max-width:100%}
.wrap{max-width:1040px;margin:0 auto;padding:0 16px}
header{text-align:center;padding:2.4rem 0 1rem}.mark{font-size:1.6rem;color:var(--moss-deep)}
header h1{font-family:var(--serif);font-weight:600;font-size:2.7rem;margin:.2rem 0 .1rem;color:var(--moss-deep)}
header .sub{font-family:var(--serif);font-style:italic;color:var(--terra);font-size:1.2rem}
.intro{color:var(--muted);max-width:62ch;margin:.8rem auto 0;text-align:center;font-size:.98rem}
section{margin-top:2rem}section h2{font-family:var(--serif);font-weight:600;font-size:1.7rem;color:var(--moss-deep);border-bottom:1px solid var(--line);padding-bottom:.3rem;margin-bottom:1rem}
.subnote{color:var(--muted);font-size:.92rem;margin:-.4rem 0 1rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.card>img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#f3efe6}
.imgs{display:grid;gap:2px;background:var(--line)}
.imgs.two{grid-template-columns:1fr 1fr}
.imgs figure{margin:0;position:relative;background:#fff}
.imgs img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#f3efe6}
.imgs figcaption{position:absolute;left:6px;bottom:6px;background:rgba(0,0,0,.55);color:#fff;font-size:.68rem;padding:2px 7px;border-radius:20px;letter-spacing:.02em}
.cb{padding:.75rem .85rem .95rem;display:flex;flex-direction:column;gap:.28rem}
.cb h3{margin:0;font-family:var(--serif);font-weight:600;font-size:1.18rem;line-height:1.15}
.esp{color:var(--muted);font-size:.78rem;font-style:italic;margin-top:-.1rem}
.pz{color:var(--moss-deep);font-weight:700;font-size:1.05rem}
.sig{color:var(--fg);opacity:.82;font-family:var(--serif);font-style:italic;font-size:.98rem;line-height:1.35;margin:.15rem 0 .1rem}
.tags{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.15rem}
.amb{font-size:.72rem;color:var(--muted);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:.1rem .55rem}
.pet{font-size:.74rem;display:inline-block;padding:.12rem .55rem;border-radius:20px;font-weight:600}
.pet.safe{color:#3f6a34;background:rgba(92,138,74,.15)}.pet.tox{color:#9c5a2b;background:rgba(156,90,43,.14)}
.natal{font-size:.74rem;color:var(--terra);font-weight:600;margin-top:.1rem}
.note{color:var(--muted);font-size:.9rem;background:rgba(92,138,74,.08);border-left:3px solid var(--moss);border-radius:8px;padding:.8rem 1rem;margin-top:1.8rem}
.cta{text-align:center;padding:2.2rem 0 2.6rem}.cta a{display:inline-block;background:var(--moss-deep);color:#fff;text-decoration:none;font-weight:600;padding:.85rem 1.6rem;border-radius:30px}
.foot{color:var(--muted);font-size:.85rem;text-align:center;margin-top:.6rem}
@media(max-width:430px){header h1{font-size:2.2rem}.grid{grid-template-columns:repeat(auto-fill,minmax(155px,1fr))}}`;

const wa = "https://wa.me/5541987074284?text=" + encodeURIComponent("Oi! Vi o catálogo de peças do ateliê (até R$250) e queria saber mais 🌿");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Peças do Ateliê · até R$ 250 · Atelier Nagori</title>
<meta name="description" content="Kokedamas e plantas de até R$ 250 disponíveis agora no ateliê do Atelier Nagori, em Curitiba, mais os suportes para montar tudo junto. Pronta-entrega, com significado de cada planta e aviso de toxicidade para pets.">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Inter:wght@400;500;600&display=swap">
<style>${CSS}</style>
<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '4636199116634803');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=4636199116634803&ev=PageView&noscript=1"
/></noscript>
<!-- End Meta Pixel Code -->
</head>
<body>
<div class="wrap">
 <header><div class="mark">✿</div><h1>Peças do Ateliê</h1><div class="sub">Atelier Nagori · até R$ 250 · pronta-entrega</div><p class="intro">As kokedamas e plantas de <b>até R$ 250</b> que estão <b>no ateliê agora</b>, prontas para levar — e, no final, os <b>suportes disponíveis</b> pra você montar tudo junto. Cada planta com seu significado e o aviso de segurança para os <b>bichinhos</b>. 🐾</p></header>
 ${sections}
 ${suportesSec}
 <p class="note">🌿 Quer ver tudo? Confira o <a href="/catalogo-completo/">catálogo completo</a> ou o <a href="/catalogo-suportes/">catálogo de suportes</a>.</p>
 <div class="cta"><a href="${wa}" target="_blank" rel="noopener">Falar no WhatsApp 🌿</a><p class="foot">Atelier Nagori · Curitiba/PR · Loja física no Jardim do Bosque Gastronomia<br>Enviamos para todo o Brasil · em Curitiba, no mesmo dia</p></div>
</div>
</body>
</html>`;

fs.mkdirSync(path.join(ROOT, "catalogo-atelie"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "catalogo-atelie/index.html"), html);
const seguras = items.filter((x) => x.pet === "safe").length;
console.log(`catálogo gerado (snapshot ${SNAP}, teto R$${TETO})`);
console.log(`  plantas: ${items.length} (seguras ${seguras} · tóxicas ${items.length - seguras})`);
console.log(`    ` + secOrder.map((s) => `${s.titulo}=${items.filter(s.test).length}`).join(" | "));
console.log(`  suportes: ${suportes.length}`);
