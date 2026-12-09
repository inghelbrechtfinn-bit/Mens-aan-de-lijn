// Maakt van bedrijven.json een kant-en-klare website in de map dist/
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";

const { site, bedrijven } = JSON.parse(readFileSync("bedrijven.json", "utf8"));
const basis = site.url.replace(/\/$/, "");
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const datum = (d) => new Date(d).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" });
const lijst = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const tel = (n) => `<a class="knop" href="tel:${n.startsWith("+") ? "+" + n.replace(/\D/g, "") : "+32" + n.replace(/\D/g, "").slice(1)}">Bel ${esc(n)}</a>`;

const css = `
:root{--tekst:#16202a;--zacht:#5b6875;--vlak:#fff;--achter:#f4f5f2;--accent:#0b6b50;--licht:#e3f1ec;--rand:#e2e5df}
*{box-sizing:border-box}
body{margin:0;font:17px/1.6 system-ui,sans-serif;color:var(--tekst);background:var(--achter)}
main,footer{max-width:680px;margin:0 auto;padding:16px}
header{background:var(--accent)}
header a{display:block;max-width:680px;margin:0 auto;padding:14px 16px;font-weight:800;color:#fff;text-decoration:none}
h1{line-height:1.2;font-size:1.8rem;margin:20px 0 12px}
h2{font-size:1.15rem;display:flex;align-items:center;gap:10px}
h3{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--zacht);margin:28px 0 8px}
.nr{flex:none;width:28px;height:28px;border-radius:50%;background:var(--licht);color:var(--accent);display:grid;place-items:center;font-size:.9rem}
a{color:var(--accent)}
section,.kaart{background:var(--vlak);border:1px solid var(--rand);border-radius:14px;padding:4px 20px;margin:16px 0}
.raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.kaart{display:flex;justify-content:space-between;align-items:center;margin:0;padding:16px 18px;text-decoration:none;color:var(--tekst);font-weight:700}
.kaart::after{content:"\\2192";color:var(--accent)}
.kaart:hover{border-color:var(--accent)}
.tip{background:var(--licht);border-left:4px solid var(--accent);border-radius:8px;padding:12px 16px}
.knop{display:inline-block;background:var(--accent);color:#fff;border:0;border-radius:8px;padding:12px 18px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
input,textarea{width:100%;font:inherit;padding:12px;border:1px solid #c6ccd1;border-radius:10px;background:#fff}
footer,.klein{color:var(--zacht);font-size:.85rem}`;

const stap = (n, titel) => `<h2><span class="nr">${n}</span>${titel}</h2>`;

function pagina(pad, titel, beschrijving, inhoud) {
  const kop = basis
    ? `<link rel="canonical" href="${basis}${pad}">`
    : `<meta name="robots" content="noindex">`;
  return `<!doctype html><html lang="nl-BE"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titel)}</title><meta name="description" content="${esc(beschrijving)}">${kop}
<style>${css}</style></head><body>
<header><a href="/">${esc(site.naam)}</a></header><main>${inhoud}</main>
<footer>Onafhankelijke site, niet verbonden aan de vermelde bedrijven of ombudsdiensten.
${site.email ? `Klopt iets niet? Mail <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.` : ""}</footer>
</body></html>`;
}

function schrijf(map, html) {
  mkdirSync(map, { recursive: true });
  writeFileSync(`${map}/index.html`, html);
}

rmSync("dist", { recursive: true, force: true });

for (const b of bedrijven) {
  for (const veld of ["slug", "naam", "formulier", "bronnen", "gecontroleerd"]) {
    if (!b[veld]?.length) throw new Error(`${b.naam || "Onbekend bedrijf"}: veld "${veld}" ontbreekt`);
  }
  const brief = `Beste,

Ik heb een klacht over [wat er misging] van [datum].
Referentie: [bestelnummer, trackingnummer, klantnummer of boekingscode]

Wat er gebeurde: [kort en feitelijk]
Wat ik al deed: [datum en manier van eerder contact]
Wat ik vraag: [terugbetaling, nieuwe levering, ...]

Ik ontvang graag binnen 14 dagen een antwoord.

Met vriendelijke groeten,
[naam]`;
  const o = b.ombudsdienst;
  schrijf(`dist/${b.slug}`, pagina(
    `/${b.slug}/`,
    `${b.naam} klantendienst: contact en klacht indienen`,
    `Zo bereik je ${b.naam}: contactwegen, wat je klaarhoudt en wat je doet als het niet lukt.`,
    `<h1>${esc(b.naam)} bereiken: zo geraak je geholpen</h1>
${b.tip ? `<p class="tip"><strong>Goed om te weten:</strong> ${esc(b.tip)}</p>` : ""}
<section>${stap(1, "Snelste weg")}<p>${esc(b.snelsteWeg)}</p><p><a href="${esc(b.formulier)}" rel="nofollow">${esc(b.formulierTekst || "Officiële klachtenpagina van " + b.naam)}</a></p>
${b.telefoon ? `<p>${tel(b.telefoon)}</p>` : ""}${b.tarief ? `<p class="klein">${esc(b.tarief)}</p>` : ""}${b.uren?.length ? lijst(b.uren) : ""}</section>
<section>${stap(2, "Hou dit klaar")}${lijst(b.klaarhouden)}</section>
<section>${stap(3, "Zet het op papier")}<textarea id="brief" rows="15">${esc(brief)}</textarea>
<p><button class="knop" onclick="navigator.clipboard.writeText(document.getElementById('brief').value).then(()=>this.textContent='Gekopieerd')">Kopieer de brief</button></p></section>
<section>${stap(4, "Nog geen oplossing?")}<p><strong>${esc(o.naam)}</strong><br>${esc(o.uitleg)}</p>
<p>${esc(o.telefoon)}${o.email ? ` · <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>` : ""}${o.website ? ` · <a href="${esc(o.website)}" rel="nofollow">Website</a>` : ""}</p></section>
<p class="klein">Gecontroleerd op ${datum(b.gecontroleerd)}. Bronnen: ${b.bronnen.map((u, i) => `<a href="${esc(u)}" rel="nofollow">${i + 1}</a>`).join(" ")}</p>`
  ));
}

schrijf("dist", pagina(
  "/",
  `${site.naam}: zo bereik je een bedrijf`,
  "Telefoonnummers, klachtbrieven en ombudsdiensten voor als je een bedrijf niet te pakken krijgt.",
  `<h1>Krijg je een bedrijf niet te pakken?</h1>
<p>Mens aan de lijn is een gratis en onafhankelijke gids voor wie in België een bedrijf niet te pakken krijgt.</p>
<p class="tip"><strong>Zo werkt het:</strong> kies het bedrijf, volg de snelste weg en kopieer de klachtbrief. Lukt het niet, dan zie je welke dienst je verder kan helpen. Op elke pagina staan de bronnen en de datum van de laatste controle.</p>
<input id="zoek" type="search" placeholder="Typ een bedrijf" aria-label="Zoek een bedrijf">
${[...new Set(bedrijven.map((b) => b.sector))].map((sector) => `<div class="groep"><h3>${esc(sector)}</h3><div class="raster">${bedrijven.filter((b) => b.sector === sector).map((b) => `<a class="kaart" href="/${b.slug}/">${esc(b.naam)}</a>`).join("")}</div></div>`).join("")}
<script>document.getElementById('zoek').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.groep').forEach(g=>{let n=0;g.querySelectorAll('.kaart').forEach(k=>{const ja=k.textContent.toLowerCase().includes(q);k.style.display=ja?'':'none';if(ja)n++});g.style.display=n?'':'none'})})</script>`
));

// Bewijs voor Google Search Console dat de site van jou is. Niet verwijderen.
if (site.googleVerificatie) {
  writeFileSync(`dist/${site.googleVerificatie}`, `google-site-verification: ${site.googleVerificatie}`);
}

if (basis) {
  const paden = ["/", ...bedrijven.map((b) => `/${b.slug}/`)];
  writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paden.map((p) => `<url><loc>${basis}${p}</loc></url>`).join("")}</urlset>`);
  writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${basis}/sitemap.xml\n`);
}
console.log(`Klaar: ${bedrijven.length} bedrijfspagina('s).`);
