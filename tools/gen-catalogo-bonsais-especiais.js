// Gera /catalogo-bonsais-especiais/index.html — seleção à mão de bonsais:
// Caliandra (4 anos), Amora (7 anos), Cerejeira-do-Rio-Grande, Sakura e Oliveira.
// Dados ricos de js/products.js (foto, espécie, descrição, significado, preço).
// A ORDEM é a da lista LISTA abaixo. Uso: node tools/gen-catalogo-bonsais-especiais.js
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

const BRL = (n) => "R$ " + Number(n).toLocaleString("pt-BR");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Seleção e ordem do catálogo (do menor valor ao maior)
const LISTA = [
  "bonsai-caliandra-4",
  "bonsai-amora-7",
  "bonsai-cerejeira-rg-6",
  "bonsai-sakura",
  "bonsai-oliveira-16",
];

const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const items = LISTA.map((id) => {
  const p = byId[id];
  if (!p) { console.log("!! id não encontrado:", id); return null; }
  const img = (p.imgs && p.imgs[0]) || p.img;
  if (!img) { console.log("!! sem foto:", id); return null; }
  return { id, nome: p.nome, especie: p.especie || "", preco: p.preco, img,
    pet: p.pet, ambiente: p.ambiente, descricao: p.descricao || "", significado: p.significado || "" };
}).filter(Boolean);

const petBadge = (pet) =>
  pet === "safe" ? '<div class="pet safe">🐾 Seguro para pets</div>'
  : pet === "toxic" ? '<div class="pet tox">⚠️ Tóxica para pets</div>'
  : "";

const ambBadge = (a) => {
  if (!a) return "";
  const t = a === "interno" ? "interior" : a === "externo" ? "sol / ar livre" : "interior ou meia-sombra";
  return `<div class="amb">${t}</div>`;
};

const card = (x) => {
  const esp = x.especie ? `<div class="esp">${esc(x.especie)}</div>` : "";
  const desc = x.descricao ? `<p class="desc">${esc(x.descricao)}</p>` : "";
  const sig = x.significado ? `<p class="sig">${esc(x.significado)}</p>` : "";
  return `<article class="card"><img src="/${x.img}" alt="${esc(x.nome)}" loading="lazy"><div class="cb"><h3>${esc(x.nome)}</h3>${esp}<div class="pz">${BRL(x.preco)}</div>${desc}${sig}<div class="tags">${ambBadge(x.ambiente)}${petBadge(x.pet)}</div></div></article>`;
};

const CSS = `:root{--bg:#f3efe6;--surface:#fffdf8;--fg:#2d2a24;--muted:#6f6857;--moss:#5c8a4a;--moss-deep:#3f6a34;--terra:#9c5a2b;--gold:#b8923f;--line:#e6dfce;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Inter",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#1b1915;--surface:#26231d;--fg:#ece7da;--muted:#a9a08c;--moss:#7bae63;--moss-deep:#a6d68c;--terra:#d59a6a;--gold:#d7b45f;--line:#3a362d;color-scheme:dark}}
*{box-sizing:border-box}html,body{margin:0}body{background:var(--bg);color:var(--fg);font-family:var(--sans);line-height:1.5}img{max-width:100%}
.wrap{max-width:1040px;margin:0 auto;padding:0 16px}
header{text-align:center;padding:2.4rem 0 1rem}.mark{font-size:1.6rem;color:var(--moss-deep)}
header h1{font-family:var(--serif);font-weight:600;font-size:2.7rem;margin:.2rem 0 .1rem;color:var(--moss-deep)}
header .sub{font-family:var(--serif);font-style:italic;color:var(--terra);font-size:1.2rem}
.intro{color:var(--muted);max-width:62ch;margin:.8rem auto 0;text-align:center;font-size:.98rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-top:1.8rem}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.card>img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#f3efe6}
.cb{padding:.8rem .95rem 1rem;display:flex;flex-direction:column;gap:.32rem}
.cb h3{margin:0;font-family:var(--serif);font-weight:600;font-size:1.28rem;line-height:1.15}
.esp{color:var(--muted);font-size:.78rem;font-style:italic;margin-top:-.1rem}
.pz{color:var(--moss-deep);font-weight:700;font-size:1.1rem}
.desc{color:var(--fg);opacity:.9;font-size:.9rem;line-height:1.4;margin:.2rem 0}
.sig{color:var(--fg);opacity:.82;font-family:var(--serif);font-style:italic;font-size:.98rem;line-height:1.35;margin:.1rem 0 .1rem}
.tags{display:flex;flex-wrap:wrap;gap:.3rem;margin-top:.2rem}
.amb{font-size:.72rem;color:var(--muted);background:var(--bg);border:1px solid var(--line);border-radius:20px;padding:.1rem .55rem}
.pet{font-size:.74rem;display:inline-block;padding:.12rem .55rem;border-radius:20px;font-weight:600}
.pet.safe{color:#3f6a34;background:rgba(92,138,74,.15)}.pet.tox{color:#9c5a2b;background:rgba(156,90,43,.14)}
.note{color:var(--muted);font-size:.9rem;background:rgba(92,138,74,.08);border-left:3px solid var(--moss);border-radius:8px;padding:.8rem 1rem;margin-top:1.8rem}
.cta{text-align:center;padding:2.2rem 0 2.6rem}.cta a{display:inline-block;background:var(--moss-deep);color:#fff;text-decoration:none;font-weight:600;padding:.85rem 1.6rem;border-radius:30px}
.foot{color:var(--muted);font-size:.85rem;text-align:center;margin-top:.6rem}
@media(max-width:430px){header h1{font-size:2.2rem}.grid{grid-template-columns:1fr}}`;

const wa = "https://wa.me/5541987074284?text=" + encodeURIComponent("Oi! Vi o catálogo de bonsais especiais e queria saber mais 🌿");

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Bonsais especiais · Atelier Nagori</title>
<meta name="description" content="Seleção de bonsais do Atelier Nagori, em Curitiba — caliandra, amora, cerejeira-do-rio-grande, sakura e oliveira. Árvores formadas ao longo de anos sobre musgo vivo, cada uma única.">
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
 <header><div class="mark">✿</div><h1>Bonsais especiais</h1><div class="sub">Atelier Nagori · caliandra · amora · cerejeira · sakura · oliveira</div><p class="intro">Uma seleção das nossas árvores mais marcantes — floridas e frutíferas, formadas ao longo de anos sobre musgo vivo. Cada peça é única e exige paciência pra chegar neste ponto.</p></header>
 <div class="grid">${items.map(card).join("")}</div>
 <p class="note">🌳 Quer ver todas as peças? Veja o <a href="/catalogo-completo/">catálogo completo</a>. Me chama que eu ajudo a escolher a árvore certa pra você.</p>
 <div class="cta"><a href="${wa}" target="_blank" rel="noopener">Falar no WhatsApp 🌿</a><p class="foot">Atelier Nagori · Curitiba/PR · Loja física no Jardim do Bosque Gastronomia<br>Enviamos para todo o Brasil · em Curitiba, no mesmo dia</p></div>
</div>
</body>
</html>`;

fs.mkdirSync(path.join(ROOT, "catalogo-bonsais-especiais"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "catalogo-bonsais-especiais/index.html"), html);
console.log("catálogo gerado:", items.length, "peças");
console.log("  " + items.map((x) => x.nome + " (" + BRL(x.preco) + ")").join("\n  "));
