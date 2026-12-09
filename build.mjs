// Maakt van bedrijven.json een kant-en-klare website in de map dist/
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";

const { site, bedrijven } = JSON.parse(readFileSync("bedrijven.json", "utf8"));
const basis = site.url.replace(/\/$/, "");
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const datum = (d) => new Date(d).toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" });
const lijst = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const tel = (n) => `<a class="knop" href="tel:${n.startsWith("+") ? "+" + n.replace(/\D/g, "") : "+32" + n.replace(/\D/g, "").slice(1)}">Bel ${esc(n)}</a>`;

const css = `
:root{--tekst:#16202a;--zacht:#5b6875;--vlak:#fff;--achter:#f4f5f2;--accent:#0b6b50}
*{box-sizing:border-box}
body{margin:0;font:17px/1.6 system-ui,sans-serif;color:var(--tekst);background:var(--achter)}
main,header,footer{max-width:680px;margin:0 auto;padding:16px}
header a{font-weight:800;color:var(--tekst);text-decoration:none}
h1{line-height:1.2;font-size:1.8rem}
a{color:var(--accent)}
section,.kaart{background:var(--vlak);border-radius:12px;padding:4px 20px;margin:16px 0}
.kaart{display:block;padding:16px 20px;text-decoration:none;color:var(--tekst)}
.knop{display:inline-block;background:var(--accent);color:#fff;border:0;border-radius:8px;padding:12px 18px;font:inherit;font-weight:700;text-decoration:none;cursor:pointer}
input,textarea{width:100%;font:inherit;padding:12px;border:1px solid #c6ccd1;border-radius:8px}
footer,.klein{color:var(--zacht);font-size:.85rem}`;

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
Referentie: [bestelnummer, trackingnummer of klantnummer]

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
<section><h2>1. Snelste weg</h2><p>${esc(b.snelsteWeg)}</p><p><a href="${esc(b.formulier)}" rel="nofollow">${esc(b.formulierTekst || "Officiële klachtenpagina van " + b.naam)}</a></p>
${b.telefoon ? `<p>${tel(b.telefoon)}</p>` : ""}${b.tarief ? `<p class="klein">${esc(b.tarief)}</p>` : ""}${b.uren?.length ? lijst(b.uren) : ""}</section>
<section><h2>2. Hou dit klaar</h2>${lijst(b.klaarhouden)}</section>
<section><h2>3. Zet het op papier</h2><textarea id="brief" rows="15">${esc(brief)}</textarea>
<p><button class="knop" onclick="navigator.clipboard.writeText(document.getElementById('brief').value).then(()=>this.textContent='Gekopieerd')">Kopieer de brief</button></p></section>
<section><h2>4. Nog geen oplossing?</h2><p><strong>${esc(o.naam)}</strong><br>${esc(o.uitleg)}</p>
<p>${esc(o.telefoon)}${o.email ? ` · <a href="mailto:${esc(o.email)}">${esc(o.email)}</a>` : ""}${o.website ? ` · <a href="${esc(o.website)}" rel="nofollow">Website</a>` : ""}</p></section>
<p class="klein">Gecontroleerd op ${datum(b.gecontroleerd)}. Bronnen: ${b.bronnen.map((u, i) => `<a href="${esc(u)}" rel="nofollow">${i + 1}</a>`).join(" ")}</p>`
  ));
}

schrijf("dist", pagina(
  "/",
  `${site.naam}: zo bereik je een bedrijf`,
  "Telefoonnummers, klachtbrieven en ombudsdiensten voor als je een bedrijf niet te pakken krijgt.",
  `<h1>Krijg je een bedrijf niet te pakken?</h1>
<input id="zoek" type="search" placeholder="Typ een bedrijf" aria-label="Zoek een bedrijf">
${bedrijven.map((b) => `<a class="kaart" href="/${b.slug}/"><strong>${esc(b.naam)}</strong><br><span class="klein">${esc(b.sector)}</span></a>`).join("")}
<script>document.getElementById('zoek').addEventListener('input',e=>{const q=e.target.value.toLowerCase();document.querySelectorAll('.kaart').forEach(k=>k.style.display=k.textContent.toLowerCase().includes(q)?'':'none')})</script>`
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
