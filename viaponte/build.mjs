// node build.mjs            -> dist/ (site à mettre en ligne)
// node build.mjs --preview  -> preview.html (aperçu en un seul fichier, aucun envoi)
import fs from "node:fs";
import cfg from "./config.mjs";
import { T, langs } from "./src/i18n.mjs";
const at = f => new URL(f, import.meta.url), read = f => fs.readFileSync(at(f), "utf8");
// Espaces insécables devant ? ! : ; % € (typographie française)
const nb = x => Array.isArray(x) ? x.map(nb) : x.replace(/ ([?!:;%€])/g, "\u00a0$1");
for (const k in T) T[k] = T[k].map(nb);
const preview = process.argv.includes("--preview");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
for (const [k, v] of Object.entries(T)) if (v.length !== 3 || v.some(x => x.length === 0 || (Array.isArray(x) && x.length !== v[0].length))) throw new Error("Traduction incomplète : " + k);

const home = l => (l === "fr" ? "/" : `/${l}/`), legal = l => home(l) + "confidentialite/";
const mark = `<svg viewBox="0 0 38 26" aria-hidden="true"><circle cx="19" cy="11" r="8" fill="#ff6b47"/><path fill="#2a1033" d="M0 11h38v15h-4a6.500 6.500 0 0 0-13 0h-4a6.500 6.500 0 0 0-13 0H0z"/></svg>`;
const jsKeys = "tMsg sNeed sPro sJoin sMsg sentOk goT noT noP reply guess preset qLabel qPh note1 qLabelPro qPhPro note2 step tNeed tPro tJoin tWho wReg wMail toastOk toastKo toastDraft toastRef okRef okNext okS copyRef done sending refBy eReq eMin eMail ePhone eReach eConsent ePick koT koP koA koC copied retry preview pOk pCopy pShare pMsg".split(" ");

// Icônes de domaine, à la hauteur de ligne du texte
const icons = ["M4 20 14 10M12 5l7 7 2-2-7-7zM12 5 9 8l5 5", "M4 11 12 4l8 7v9H4zM10 20v-6h4v6", "M3 16v-4l3-5h12l3 5v4zM3 12h18M7 16v3M17 16v3", "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4", "M3 5h18v11H3zM8 20h8M12 16v4", "M4 8h16v11H4zM9 8V5h6v3M4 13h16", "M5 12h.01M12 12h.01M19 12h.01"].map(d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`);
const tick = `<svg class="i k" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.500l4.500 4.500L19 7.500"/></svg>`;

// Avatars dessinés pour l'exemple fictif
const face = (bg, skin, hair, top, long) => `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="${bg}" d="M0 0h48v48H0z"/>${long ? `<path fill="${hair}" d="M12 38V20a12 12 0 0 1 24 0v18z"/>` : ""}<path fill="${top}" d="M6 48q2-13 18-13t18 13z"/><path fill="${skin}" d="M20 28h8v8q-4 4-8 0z"/><circle cx="24" cy="22" r="9" fill="${skin}"/><path fill="${hair}" d="${long ? "M14 22a10 10 0 0 1 20 0q-9-1-13-6-2 5-7 6z" : "M14 21a10 10 0 0 1 20 0q-4-4-10-4t-10 4z"}"/></svg>`;

// Bandeau : le pont de la marque, sans prendre l'écran
function scene() {
  let arches = "", glow = "";
  for (let x = -145; x < 1640; x += 210) { arches += `M${x + 24} 300a81 81 0 0 1 162 0z`; glow += `<path d="M${x + 24} 300a81 81 0 0 1 81-81a92 92 0 0 0-65 81z" fill="#6a3a78"/>`; }
  const man = (x, f, c, hair, skin) => `<g transform="translate(${x} 178) scale(${f} 1)"><path d="M-9-34L-14 0h9l6-24 7 24h9L9-36z" fill="#1b0922"/><path d="M-13-72q12-9 24 0l1 38h-24z" fill="${c}"/><path d="M5-68q7-4 6 4l19 9 15-6 2 6-17 9-25-9z" fill="${c}"/><circle cx="0" cy="-86" r="10" fill="${skin}"/><path d="M-11-86a11 11 0 0 1 20-7q-9 3-12 1-2 7-8 6z" fill="${hair}"/></g>`;
  return `<svg class="art" viewBox="0 70 1600 220" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M694 178a106 106 0 0 1 212 0z" fill="#ff6b47"/><path d="M0 160q130-34 270-14t250 32H0zM1040 178q150-40 300-32t260 22v10z" fill="#d9b4d6"/><path d="M0 200h1600v90H0z" fill="#b98bc0"/>${glow}<path fill="#2a1033" fill-rule="evenodd" d="M0 178h1600v122H0z${arches}"/><path fill="#48205a" d="M0 178h1600v10H0z"/>${[215, 425, 1175, 1385].map(x => `<path d="M${x - 3} 178v-74h6v74z" fill="#2a1033"/><circle cx="${x}" cy="98" r="9" fill="#fff1e4"/>`).join("")}${man(754, 1, "#fff", "#2a1033", "#c98768")}${man(846, -1, "#f3c9ff", "#5a2414", "#f0b896")}</svg>`;
}

function body(l, page) {
  const i = langs.indexOf(l), P = s => typeof s === "string" ? s.replaceAll("{p}", cfg.referralPct) : s, t = k => P(T[k][i]), e = k => esc(t(k));
  const opt = `<span class="opt">(${e("opt")})</span>`, err = `<p class="e" role="alert"></p>`;
  const f = (id, k, o = {}) => `<div class="f"><label for="${id}">${o.label ? esc(o.label) : e(k)}${o.opt ? " " + opt : ""}</label>${o.area
    ? `<textarea id="${id}" name="${id}" maxlength="3000"${o.opt ? "" : ' data-req minlength="10"'} placeholder="${o.ph ? e(o.ph) : ""}"></textarea>`
    : `<input id="${id}" name="${o.name || id}" type="${o.type || "text"}" maxlength="150"${o.ac ? ` autocomplete="${o.ac}"` : ""}${o.ph ? ` placeholder="${e(o.ph)}"` : ""}${o.opt || o.free ? "" : " data-req"}>`}${err}${o.after || ""}</div>`;
  const pick = (name, k, list, after = "") => `<fieldset class="f"><legend>${e(k)}</legend><div class="picks">${T[list][i].map((x, n) => `<label><input type="radio" id="${name}-${n}" name="${name}" value="${n}" data-fr="${esc(T[list][0][n])}" data-req${n ? "" : " checked"}>${list === "cats" ? icons[n] : ""}${tick}${esc(x)}</label>`).join("")}</div>${err}${after}</fieldset>`;
  const sel = (id, k, list, def = -1, after = "") => `<div class="f"><label for="${id}">${e(k)} ${opt}</label><select id="${id}"><option value="">${e("unset")}</option>${T[list][i].map((x, n) => `<option value="${n}" data-fr="${esc(T[list][0][n])}"${n === def ? " selected" : ""}>${esc(x)}</option>`).join("")}</select>${after}</div>`;
  const seg = name => `<div class="seg" role="radiogroup" aria-label="${e("who")}">${[["need", "w1"], ["pro", "w2"]].map(([v, k], n) => `<label><input type="radio" id="${name}-${v}" name="${name}" value="${v}"${n ? "" : " checked"}>${e(k)}</label>`).join("")}</div>`;
  const hp = `<div class="hp" aria-hidden="true"><input name="_honey" tabindex="-1" autocomplete="off" aria-label="-"></div>`;
  const consent = (id, k) => `<div class="f"><label class="ok"><input type="checkbox" id="${id}" name="consent" data-req><span>${e(k)} <a href="${legal(l)}" target="_blank">${e("privacy")}</a></span></label>${err}</div>`;
  const x = `<button class="x" type="button" data-close aria-label="${e("close")}">×</button>`;
  const to = page === "legal" ? legal : home, names = ["Français", "English", "Português"];
  const top = `<a class="skip" href="#main">${e("skip")}</a><header class="top"><div class="in"><a class="logo" href="${home(l)}">${mark}${cfg.brand}</a>${page === "home" ? `<nav aria-label="${e("menu")}"><a href="#parrainage">${e("nRef")}</a><a href="#questions">${e("nFaq")}</a></nav>` : ""}<button class="lg" type="button" popovertarget="langs" aria-label="${e("langLabel")} : ${names[i]}">${l.toUpperCase()}</button><div class="pop" id="langs" popover>${langs.map((c, n) => `<a href="${to(c)}" hreflang="${c}" lang="${c}"${c === l ? ' aria-current="page"' : ""}>${names[n]}</a>`).join("")}</div>${page === "home" ? `<button class="btn act cta" type="button" data-open>${e("nCta")}</button>` : ""}</div></header>`;
  const contact = cfg.publicEmail ? `<a href="mailto:${cfg.publicEmail}">${cfg.publicEmail}</a>` : page === "home" ? `<button class="txt" type="button" data-open="contact">${e("contact")}</button>` : `<a href="${home(l)}#contact">${e("contact")}</a>`;
  const foot = `<footer><div class="in"><div><a class="logo" href="${home(l)}">${mark}${cfg.brand}</a><p>${e("fBase")}</p></div><nav aria-label="${e("fNav")}"><b>${e("fNav")}</b><a href="${home(l)}#etapes">${e("fHow")}</a><a href="${home(l)}#parrainage">${e("nRef")}</a><a href="${home(l)}#questions">${e("nFaq")}</a></nav><nav aria-label="${e("fLaw")}"><b>${e("fLaw")}</b><a href="${legal(l)}#mentions">${e("fLegal")}</a><a href="${legal(l)}#donnees">${e("fPriv")}</a>${contact}${cfg.whatsapp ? `<a href="https://wa.me/${cfg.whatsapp}">WhatsApp</a>` : ""}</nav><p class="meta">© ${new Date().getFullYear()} ${cfg.brand}</p></div></footer>`;
  const data = { lang: l, brand: cfg.brand, email: cfg.email, endpoint: cfg.formEndpoint, site: cfg.siteUrl, pct: cfg.referralPct, reply: cfg.replyTime, preview, t: Object.fromEntries(jsKeys.map(k => [k, t(k)])) };
  const json = `<script type="application/json" id="i18n">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  if (page === "legal") {
    const v = { owner: cfg.owner, siret: cfg.siret, address: cfg.address, email: cfg.publicEmail, contact: cfg.publicEmail || t("viaForm") };
    return `${top}<main id="main" class="legal band"><div class="in"><nav class="crumb"><a href="${home(l)}">← ${e("home")}</a></nav><h1>${e("privacy")}</h1>${T.lg[i].map(([h, p], n) => `<section${n < 2 ? ` id="${["mentions", "donnees"][n]}"` : ""}><h2>${esc(h)}</h2><p>${esc(p.replace(/\{(\w+)\}/g, (_, k) => v[k] || `[${t("todo")}]`))}</p></section>`).join("")}</div></main>${foot}`;
  }
  const who = ([n, m, d], svg) => `<div class="who">${svg}<div><b>${esc(n)}</b><span class="meta">${esc(m)}</span></div><p>${esc(d)}</p></div>`;
  const key = cfg.avgDelay ? `<p class="key"><b>${esc(cfg.avgDelay)}</b><span>${e("avg")}</span></p>` : "", q = cfg.testimonial;
  const proof = q
    ? `<figure class="proof" style="margin:0"><blockquote>${esc(q.quote[i])}</blockquote><figcaption><b>${esc(q.name)}</b><br><span class="meta">${esc(q.detail)}</span></figcaption>${key}</figure>`
    : `<aside class="proof"><span class="meta">${e("xTag")}</span>${who(T.xA[i], face("#ffd8c7", "#f0b896", "#5a2414", "#48205a", 1))}<div class="mid"><span class="tag">✓ ${e("xOk")}</span></div>${who(T.xB[i], face("#eadff6", "#c98768", "#1b0922", "#8d5c9c", 0))}${key || `<p class="key"><b>${e("xV")}</b><span>${e("xL")}</span></p>`}</aside>`;
  return `${top}<main id="main">
<section class="hero band"><div class="in"><div><h1>${e("h1")}</h1><p class="lead">${e("lead")}</p>
<form class="ask" id="ask"><p class="from" hidden></p><div class="f"><label for="ask-q">${e("qLabel")}</label><input id="ask-q" maxlength="300" placeholder="${e("qPh")}" autocomplete="off" enterkeyhint="next"></div>${seg("who")}<button class="btn act">${e("qBtn")}</button><p class="meta" id="ask-note">${e("note1")}</p></form></div>${proof}</div>${scene()}</section>
<section class="how band" id="etapes"><div class="in"><h2>${e("hT")}</h2><ol class="steps">${T.hS[i].map(([h, p], n) => `<li><i aria-hidden="true">${n + 1}</i><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>
<dl class="pay" aria-label="${e("mT")}">${T.mR[i].map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd><dd>${esc(c)}</dd></div>`).join("")}</dl></div></section>
<section class="spons band" id="parrainage"><div class="in"><div><h2>${e("pT")}</h2><p>${e("pP")}</p></div><div class="calc"><label for="calc"><span>${e("pC")}</span><output id="c1" for="calc">800 €</output></label><input type="range" id="calc" min="100" max="5000" step="50" value="800"><p class="r"><span>${e("pG")}</span><output id="c2" for="calc">${8 * cfg.referralPct} €</output></p><p class="meta">${e("pEx")}</p><button class="btn act" type="button" id="sp-open">${e("pB")}</button></div></div></section>
<section class="faq band" id="questions"><div class="in"><h2>${e("qT")}</h2><div>${T.qA[i].map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}<p class="join">${e("joinQ")} <button class="txt" type="button" data-open="join">${e("joinB")}</button></p></div></div></section></main>
${foot}<div class="bar"><button class="btn act" type="button" data-open>${e("nCta")}</button></div>
<dialog id="flow" aria-labelledby="flow-h"><form id="req" novalidate><div class="dh"><span class="stp" id="stp"></span>${x}<ol class="prog" aria-hidden="true"><li><i><b></b></i><span>${tick}${e("pg1")}</span></li><li><i><b></b></i><span>${tick}${e("pg2")}</span></li></ol></div>
<div class="db"><h2 id="flow-h" tabindex="-1"></h2>
<div data-step="1"><div id="roles">${seg("role")}</div><input type="radio" id="role-join" name="role" value="join" hidden><input type="radio" id="role-contact" name="role" value="contact" hidden>
<div data-for="need">${f("need", "need", { area: 1, ph: "needPh", after: `<p class="w" id="w-need" role="status" hidden>${e("wReg")} <a href="https://www.service-public.fr/" target="_blank" rel="noopener">${e("regAlt")}</a></p>` })}${pick("cat", "cat", "cats", `<p class="hint" id="guess">${e("preset")}</p>`)}<div class="two">${sel("when", "when", "whens", 0)}${sel("budget", "budget", "budgets")}</div><p class="hint">${e("wait")}</p></div>
<div data-for="pro" hidden>${f("target", "target", { area: 1, ph: "targetPh", after: `<p class="w" id="w-target" role="status" hidden>${e("wReg")} <a href="https://www.service-public.fr/" target="_blank" rel="noopener">${e("regAlt")}</a></p>` })}<div class="two">${f("company", "company", { ac: "organization" })}${f("sector", "sector", { ph: "sectorPh" })}</div>${pick("seek", "seek", "seeks")}<details class="more"><summary>${e("more")} ${opt}</summary>${f("zone", "zone", { opt: 1 })}${sel("deal", "deal", "deals")}${f("web", "web", { opt: 1 })}</details></div>
<div data-for="join" hidden>${pick("prof", "prof", "profs")}${f("skills", "skills", { area: 1 })}</div>
<div data-for="contact" hidden>${f("msg", "msg", { area: 1, ph: "msgPh" })}</div></div>
<div data-step="2" hidden><div class="rec"><div><p id="rec"></p><p class="meta" id="rec2"></p></div><button class="txt" type="button" id="edit">${e("edit")}</button></div><div class="two">${f("first", "first", { ac: "given-name" })}${f("last", "last", { ac: "family-name" })}</div><p class="hint f">${e("reach")}</p><div class="two">${f("email", "mail", { type: "email", ac: "email", free: 1, after: `<p class="w" id="w-mail" role="status" hidden><button class="txt" type="button"></button></p>` })}${f("phone", "phone", { type: "tel", ac: "tel", free: 1 })}</div>${f("city", "city", { ac: "address-level2" })}${hp}${consent("consent", "consent")}</div></div>
<div class="df"><button class="btn alt" type="button" id="back" hidden>${e("back")}</button><button class="btn act" id="next">${e("next")}</button><button class="btn act" id="send" hidden>${e("sNeed")}</button></div></form><div class="end" id="end" hidden></div></dialog>
<dialog id="spdlg" aria-labelledby="sp-h"><form id="spons" novalidate><div class="dh"><span class="stp">${e("nRef")}</span>${x}</div><div class="db"><h2 id="sp-h">${e("pB")}</h2>${f("sp-name", "first", { ac: "name", label: t("first") + " + " + t("last").toLowerCase() })}${f("sp-contact", "pMail")}${hp}${consent("sp-consent", "spConsent")}</div><div class="df"><button class="btn act">${e("pB")}</button></div></form><div class="end" id="sp-end" hidden></div></dialog>
<div class="toast" id="toast" popover="manual" role="status"></div>${json}`;
}

const icon = "data:image/svg+xml," + encodeURIComponent(mark.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
if (preview) {
  const css = read("src/style.css").replace(/url\((fonts\/[^)]+)\)/g, (_, p) => `url(data:font/woff2;base64,${fs.readFileSync(at("src/" + p)).toString("base64")})`);
  const tpl = langs.flatMap(l => [["home", home(l)], ["legal", legal(l)]].map(([p, u]) => `<template data-path="${u}" data-lang="${l}">${body(l, p)}</template>`)).join("\n");
  fs.writeFileSync(at("preview.html"), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Viaponte</title><meta name="claude:search" content="Preview of a matchmaking website that introduces individuals to professionals, in French, English and Portuguese. Visitors describe a need in a two-step dialog or get a referral link. Aubergine, coral and lilac look with a bridge at sunset."><style>${css}</style></head><body><div id="app"></div>${tpl}<script>${read("src/app.js")}
{const show=(p,h)=>{const x=document.querySelector('template[data-path="'+p+'"]');if(!x)return;document.documentElement.lang=x.dataset.lang;document.getElementById("app").replaceChildren(x.content.cloneNode(true));vpInit();if(h==="contact"){document.querySelector("[data-open=contact]").click();return}const y=h&&document.getElementById(h);y?y.scrollIntoView():scrollTo(0,0)};
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="/"]');if(!a)return;e.preventDefault();const[p,h]=a.getAttribute("href").split("#");show(p,h)});show("/")}</script></body></html>`);
  console.log("preview.html");
} else {
  fs.rmSync(at("dist"), { recursive: true, force: true }); fs.mkdirSync(at("dist/fonts"), { recursive: true });
  fs.cpSync(at("src/fonts"), at("dist/fonts"), { recursive: true });
  for (const f of ["style.css", "app.js"]) fs.copyFileSync(at("src/" + f), at("dist/" + f));
  if (fs.existsSync(at("src/og.png"))) fs.copyFileSync(at("src/og.png"), at("dist/og.png"));
  for (const l of langs) for (const page of ["home", "legal"]) {
    const u = page === "home" ? home : legal, i = langs.indexOf(l), title = page === "home" ? T.title[i] : `${T.privacy[i]} | ${cfg.brand}`;
    const seo = cfg.siteUrl ? `<link rel="canonical" href="${cfg.siteUrl}${u(l)}">${langs.map(x => `<link rel="alternate" hreflang="${x}" href="${cfg.siteUrl}${u(x)}">`).join("")}<link rel="alternate" hreflang="x-default" href="${cfg.siteUrl}${u("fr")}"><meta property="og:url" content="${cfg.siteUrl}${u(l)}">` : "";
    fs.mkdirSync(at("dist" + u(l)), { recursive: true });
    fs.writeFileSync(at("dist" + u(l) + "index.html"), `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(T.desc[i])}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(T.desc[i])}">${cfg.siteUrl ? `<meta property="og:image" content="${cfg.siteUrl}/og.png">` : ""}<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#ffffff">${seo}<link rel="icon" href="${icon}"><link rel="preload" href="/fonts/gabarito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head>
<body>${body(l, page)}</body></html>`);
  }
  fs.writeFileSync(at("dist/_headers"), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src ${new URL(cfg.formEndpoint).origin}; form-action 'self'; base-uri 'none'; frame-ancestors 'none'\n`);
  fs.writeFileSync(at("dist/robots.txt"), "User-agent: *\nAllow: /\n");
  const missing = ["siteUrl", "publicEmail", "owner", "siret", "address"].filter(k => !cfg[k]);
  console.log("dist/ prêt." + (missing.length ? " À compléter dans config.mjs : " + missing.join(", ") : ""));
}
