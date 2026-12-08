// Gera /catalogo-suportes/index.html a partir do js/products.js
// Cada suporte mostra DUAS fotos: o suporte no fundo branco e a foto montada (com kokedama).
// Uso: node tools/gen-catalogo-suportes.js
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");

let code = fs.readFileSync(path.join(ROOT, "js/products.js"), "utf8");
code += "\nmodule.exports={PRODUCTS};";
const M = require("module");
const m = new M("");
m.paths = M._nodeModulePaths(ROOT);
m._compile(code, path.join(ROOT, "js/products.js"));
const PRODUCTS = m.exports.PRODUCTS;

const bases = fs.readdirSync(path.join(ROOT, "assets/bases"));
const BRL = (n) => "R$ " + Number(n).toLocaleString("pt-BR");
const EXCL = new Set(["suporte-coluna-bronze-80"]); // só coluna dourada por ora

const sup = PRODUCTS.filter((p) => p.categoria === "suporte" && !p.oculto && !EXCL.has(p.id));

// descobre as fotos: estúdio (fundo branco) = <stem>.jpg ; montada = <stem>-uso.jpg
function fotos(p) {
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

const items = sup
  .map((p) => ({ nome: p.nome, preco: p.preco, fotos: fotos(p) }))
  .filter((x) => x.fotos.length)
  .sort((a, b) => a.preco - b.preco);

const semMontada = items.filter((x) => !x.fotos.some((f) => f.cap === "montado")).map((x) => x.nome);
const semEstudio = items.filter((x) => !x.fotos.some((f) => f.cap === "o suporte")).map((x) => x.nome);

const CSS = `:root{--bg:#f3efe6;--surface:#fffdf8;--fg:#2d2a24;--muted:#6f6857;--moss:#5c8a4a;--moss-deep:#3f6a34;--terra:#9c5a2b;--gold:#b8923f;--line:#e6dfce;--serif:"Cormorant Garamond",Georgia,serif;--sans:"Inter",system-ui,sans-serif}
@media (prefers-color-scheme:dark){:root{--bg:#1b1915;--surface:#26231d;--fg:#ece7da;--muted:#a9a08c;--moss:#7bae63;--moss-deep:#a6d68c;--terra:#d59a6a;--gold:#d7b45f;--line:#3a362d;color-scheme:dark}}
*{box-sizing:border-box}html,body{margin:0}body{background:var(--bg);color:var(--fg);font-family:var(--sans);line-height:1.5}img{max-width:100%}
.wrap{max-width:1040px;margin:0 auto;padding:0 16px}
header{text-align:center;padding:2.4rem 0 1rem}.mark{font-size:1.6rem;color:var(--moss-deep)}
header h1{font-family:var(--serif);font-weight:600;font-size:2.7rem;margin:.2rem 0 .1rem;color:var(--moss-deep)}
header .sub{font-family:var(--serif);font-style:italic;color:var(--terra);font-size:1.2rem}
.intro{color:var(--muted);max-width:62ch;margin:.8rem auto 0;text-align:center;font-size:.98rem}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px;margin-top:1.6rem}
.card{background:var(--surface);border:1px solid var(--line);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;min-width:0}
.imgs{display:grid;gap:2px;background:var(--line)}
.imgs.two{grid-template-columns:1fr 1fr}
.imgs figure{margin:0;position:relative;background:#fff}
.imgs img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block;background:#f3efe6}
.imgs figcaption{position:absolute;left:6px;bottom:6px;background:rgba(0,0,0,.55);color:#fff;font-size:.68rem;padding:2px 7px;border-radius:20px;letter-spacing:.02em}
.cb{padding:.7rem .85rem .9rem;display:flex;flex-direction:column;gap:.2rem}
.cb h3{margin:0;font-family:var(--serif);font-weight:600;font-size:1.14rem;line-height:1.15}
.pz{color:var(--moss-deep);font-weight:700}
.note{color:var(--muted);font-size:.88rem;background:rgba(92,138,74,.08);border-left:3px solid var(--moss);border-radius:8px;padding:.7rem .9rem;margin-top:1.4rem}
.cta{text-align:center;padding:2.2rem 0 2.6rem}.cta a{display:inline-block;background:var(--moss-deep);color:#fff;text-decoration:none;font-weight:600;padding:.85rem 1.6rem;border-radius:30px}
.foot{color:var(--muted);font-size:.85rem;text-align:center;margin-top:.6rem}
@media(max-width:430px){header h1{font-size:2.2rem}.grid{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}}`;

const wa = "https://wa.me/5541987074284?text=" + encodeURIComponent("Oi! Vi o catálogo de suportes e queria saber mais 🌿");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const card = (x) => {
  const two = x.fotos.length > 1 ? " two" : "";
  const figs = x.fotos
    .map((f) => `<figure><img src="/assets/bases/${f.f}" alt="${esc(x.nome)} (${f.cap})" loading="lazy"><figcaption>${f.cap}</figcaption></figure>`)
    .join("");
  return `<article class="card"><div class="imgs${two}">${figs}</div><div class="cb"><h3>${esc(x.nome)}</h3><div class="pz">${BRL(x.preco)}</div></div></article>`;
};

const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Suportes · Atelier Nagori</title>
<meta name="description" content="Catálogo de suportes do Atelier Nagori para kokedamas — cada suporte com a foto da peça e a foto montada, pra você ver como fica.">
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Inter:wght@400;500;600&display=swap">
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
 <header><div class="mark">✿</div><h1>Suportes</h1><div class="sub">Atelier Nagori · pra realçar sua kokedama</div><p class="intro">Toda kokedama vai <b>sem base</b> — o suporte é escolhido à parte. Cada suporte aparece em <b>duas fotos</b>: a peça sozinha e já <b>montada</b> com uma kokedama, pra você imaginar como fica. Ferro e madeira, de mesa e de chão.</p></header>
 <div class="grid">${items.map(card).join("")}</div>
 <p class="note">🌿 Qualquer peça do <a href="/catalogo/">catálogo</a> pode ganhar um desses suportes. Me chama que eu ajudo a combinar a base ideal pra sua peça.</p>
 <div class="cta"><a href="${wa}" target="_blank" rel="noopener">Falar no WhatsApp 🌿</a><p class="foot">Atelier Nagori · Curitiba/PR · Loja física no Jardim do Bosque Gastronomia<br>Enviamos para todo o Brasil · em Curitiba, no mesmo dia</p></div>
</div>
</body>
</html>`;

fs.writeFileSync(path.join(ROOT, "catalogo-suportes/index.html"), html);
console.log("catálogo gerado:", items.length, "suportes");
console.log("sem foto MONTADA:", semMontada.join(" | ") || "(nenhum)");
console.log("sem foto ESTÚDIO:", semEstudio.join(" | ") || "(nenhum)");
