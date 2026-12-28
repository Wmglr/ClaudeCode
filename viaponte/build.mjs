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
const jsKeys = "s1 s2 sj1 send sending refBy eReq eMin eMail ePhone eReach eConsent ePick okT okP again koT koP koA koC copied retry preview pB pOk pCopy pShare pMsg".split(" ");

function scene(label) {
  let arches = "", glow = "";
  for (let x = -40; x < 1640; x += 210) { arches += `M${x + 24} 400V322a81 81 0 0 1 162 0V400z`; glow += `<path d="M${x + 24} 400V322a81 81 0 0 1 81-81a92 92 0 0 0-65 81V400z" fill="#6a3a78"/>`; }
  const man = (x, f, c, hair, skin) => `<g transform="translate(${x} 178) scale(${f} 1)"><path d="M-9-34L-14 0h9l6-24 7 24h9L9-36z" fill="#1b0922"/><path d="M-13-72q12-9 24 0l1 38h-24z" fill="${c}"/><path d="M5-68q7-4 6 4l19 9 15-6 2 6-17 9-25-9z" fill="${c}"/><circle cx="0" cy="-86" r="10" fill="${skin}"/><path d="M-11-86a11 11 0 0 1 20-7q-9 3-12 1-2 7-8 6z" fill="${hair}"/></g>`;
  return `<svg class="art" viewBox="0 0 1600 430" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${esc(label)}">
<circle cx="800" cy="180" r="172" fill="#ff6b47"/><path d="M800 8a172 172 0 0 1 0 344a206 206 0 0 0 0-344z" fill="#ff8a66"/>
<path d="M0 196q130-58 270-34t250 30 300-6 330-30 450 24v260H0z" fill="#d9b4d6"/><path d="M0 250q200-56 390-20t420 10 400-24 390 22v200H0z" fill="#b98bc0"/>
<rect y="330" width="1600" height="100" fill="#8d5c9c"/><path d="M640 352h320v7H640zM690 374h220v7H690z" fill="#ff9a78"/>
${glow}<path fill="#2a1033" fill-rule="evenodd" d="M0 178h1600v222H0z${arches}"/><path fill="#48205a" d="M0 178h1600v12H0z"/>
<path fill="#2a1033" d="M0 400h1600v30H0z" opacity=".45"/>
${[110, 320, 530, 1070, 1280, 1490].map(x => `<path d="M${x - 3} 178v-88h6v88z" fill="#2a1033"/><circle cx="${x}" cy="84" r="9" fill="#fff1e4"/>`).join("")}
${man(754, 1, "#fff", "#2a1033", "#c98768")}${man(846, -1, "#f3c9ff", "#5a2414", "#f0b896")}</svg>`;
}

function body(l, page) {
  const i = langs.indexOf(l), P = s => typeof s === "string" ? s.replaceAll("{p}", cfg.referralPct) : s, t = k => P(T[k][i]), e = k => esc(t(k));
  const opt = `<small>(${e("opt")})</small>`;
  const f = (id, k, o = {}) => `<div class="f"><label for="${id}">${e(k)}${o.opt ? " " + opt : ""}</label>${o.area
    ? `<textarea id="${id}" name="${o.name || id}" maxlength="3000"${o.opt ? "" : ' data-req minlength="10"'} placeholder="${o.ph ? e(o.ph) : ""}"></textarea>`
    : `<input id="${id}" name="${o.name || id}" type="${o.type || "text"}" maxlength="150"${o.ac ? ` autocomplete="${o.ac}"` : ""}${o.ph ? ` placeholder="${e(o.ph)}"` : ""}${o.opt || o.free ? "" : " data-req"}>`}<p class="e" role="alert"></p></div>`;
  const pick = (name, k, list) => `<fieldset class="f"><legend>${e(k)}</legend><div class="picks">${T[list][i].map((x, n) => `<label><input type="radio" id="${name}-${n}" name="${name}" value="${n}" data-fr="${esc(T[list][0][n])}" data-req>${esc(x)}</label>`).join("")}</div><p class="e" role="alert"></p></fieldset>`;
  const sel = (id, k, list) => `<div class="f"><label for="${id}">${e(k)} ${opt}</label><select id="${id}"><option value="">${e("unset")}</option>${T[list][i].map((x, n) => `<option value="${n}" data-fr="${esc(T[list][0][n])}">${esc(x)}</option>`).join("")}</select></div>`;
  const hp = `<div class="hp" aria-hidden="true"><input name="_honey" tabindex="-1" autocomplete="off" aria-label="-"></div>`;
  const to = page === "legal" ? legal : home;
  const top = `<a class="skip" href="#main">${e("skip")}</a><header class="top"><div class="in"><a class="logo" href="${home(l)}">${mark}${cfg.brand}</a><nav aria-label="${e("menu")}"><a href="${home(l)}#etapes">${e("nHow")}</a><a href="${home(l)}#parrainage">${e("nRef")}</a><a href="${home(l)}#questions">${e("nFaq")}</a></nav><div class="lang" role="group" aria-label="${e("langLabel")}">${langs.map((x, n) => `<a href="${to(x)}" hreflang="${x}" lang="${x}" aria-label="${["Français", "English", "Português"][n]}"${x === l ? ' aria-current="page"' : ""}>${x.toUpperCase()}</a>`).join("")}</div><a class="btn" href="${home(l)}#demande">${e("nCta")}</a></div></header>`;
  const foot = `<footer><div class="in"><a class="logo" href="${home(l)}">${mark}${cfg.brand}</a><a href="mailto:${cfg.email}">${cfg.email}</a><a href="${legal(l)}">${e("privacy")}</a></div></footer>`;
  const data = { lang: l, brand: cfg.brand, email: cfg.email, endpoint: cfg.formEndpoint, site: cfg.siteUrl, pct: cfg.referralPct, preview, t: Object.fromEntries(jsKeys.map(k => [k, t(k)])) };
  const json = `<script type="application/json" id="i18n">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  if (page === "legal") {
    const v = { owner: cfg.owner, siret: cfg.siret, address: cfg.address, email: cfg.email };
    return `${top}<main id="main" class="legal band"><div class="in"><h1>${e("privacy")}</h1>${T.lg[i].map(([h, p]) => `<section><h2>${esc(h)}</h2><p>${esc(p.replace(/\{(\w+)\}/g, (_, k) => v[k] || `[${t("todo")}]`))}</p></section>`).join("")}<p><a href="${home(l)}">${e("home")}</a></p></div></main>${foot}${json}`;
  }
  const arch = n => `<svg viewBox="0 0 280 92" preserveAspectRatio="none" aria-hidden="true"><path fill="${n === 3 ? "#ff6b47" : "#2a1033"}" d="M0 0h280v92h-22a118 70 0 0 0-236 0H0z"/></svg>`;
  const bank = (c, k, go) => `<div class="bank ${c}"><h2>${e(k + "T")}</h2><p>${e(k + "P")}</p><ul>${T[k + "L"][i].map(x => `<li>${esc(x)}</li>`).join("")}</ul><a class="btn" href="#demande" data-go="${go}">${e(k + "B")}</a></div>`;
  return `${top}<main id="main">
<section class="hero"><div class="in"><h1>${e("h1")}</h1><p class="lead">${e("lead")}</p>
<form class="ask" id="ask"><label for="ask-q">${e("qLabel")}</label><div><input id="ask-q" maxlength="300" placeholder="${e("qPh")}" autocomplete="off"><button class="btn hot">${e("qBtn")}</button></div></form>
<p class="under">${e("qNote")} <a href="#demande" data-go="pro">${e("qPro")}</a></p></div>${scene(t("art"))}</section>
<section class="banks">${bank("a", "a", "need")}${bank("b", "b", "pro")}</section>
<section class="band" id="etapes"><div class="in"><h2>${e("hT")}</h2><ol class="steps">${T.hS[i].map(([h, p], n) => `<li>${arch(n)}<h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join("")}</ol>
<div class="pay"><h3>${e("mT")}</h3><dl>${T.mR[i].map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd class="big">${esc(P(b))}</dd><dd>${esc(c)}</dd></div>`).join("")}</dl></div></div></section>
<section class="req band" id="demande"><div class="in"><div class="side"><h2>${e("fT")}</h2><p>${e("fP")}</p><p>${e("fDirect")}<br><a href="mailto:${cfg.email}">${cfg.email}</a></p></div>
<div class="card"><form id="req" novalidate><p class="ref" hidden></p>
<fieldset class="role"><legend>${e("fWho")}</legend><div class="picks">${[["need", "r1"], ["pro", "r2"], ["join", "r3"]].map(([v, k], n) => `<label><input type="radio" id="role-${v}" name="role" value="${v}"${n ? "" : " checked"}>${e(k)}</label>`).join("")}</div></fieldset>
<div class="prog"><span aria-live="polite">${e("s1")}</span><i></i></div>
<div data-step="1"><div data-for="need">${pick("cat", "cat", "cats")}${f("need", "need", { area: 1, ph: "needPh" })}<div class="two">${sel("when", "when", "whens")}${sel("budget", "budget", "budgets")}</div></div>
<div data-for="pro" hidden><div class="two">${f("company", "company", { ac: "organization" })}${f("sector", "sector", { ph: "sectorPh" })}</div>${pick("seek", "seek", "seeks")}${f("target", "target", { area: 1, ph: "targetPh" })}<div class="two">${f("zone", "zone", { opt: 1 })}${sel("deal", "deal", "deals")}</div>${f("web", "web", { opt: 1 })}</div>
<div data-for="join" hidden>${pick("prof", "prof", "profs")}${f("skills", "skills", { area: 1 })}</div>
<div class="go"><button class="btn hot">${e("next")}</button></div></div>
<div data-step="2" hidden><div class="two">${f("first", "first", { ac: "given-name" })}${f("last", "last", { ac: "family-name" })}${f("email", "mail", { type: "email", ac: "email", free: 1 })}${f("phone", "phone", { type: "tel", ac: "tel", free: 1 })}</div><p class="f"><small>${e("reach")}</small></p>${f("city", "city", { ac: "address-level2" })}${hp}
<div class="f"><label class="ok"><input type="checkbox" id="consent" name="consent" data-req><span>${e("consent")} <a href="${legal(l)}">${e("privacy")}</a></span></label><p class="e" role="alert"></p></div>
<div class="go"><button class="btn line" type="button" id="back">${e("back")}</button><button class="btn hot" id="send">${e("send")}</button></div></div></form><div class="end" id="end" hidden></div></div></div></section>
<section class="spons band" id="parrainage"><div class="in"><div class="txt"><h2>${e("pT")}</h2><p>${e("pP")}</p><div class="calc"><label for="calc">${e("pC")} <output id="c1" for="calc">800 €</output></label><input type="range" id="calc" min="100" max="5000" step="50" value="800"><div class="r"><span>${e("pG")}</span><output id="c2" for="calc"></output></div><small>${e("pEx")}</small></div></div>
<div class="card"><form id="spons" novalidate>${f("sp-name", "first", { ac: "name" }).replace(e("first"), e("first") + " + " + t("last").toLowerCase())}${f("sp-contact", "pMail")}${hp}<div class="f"><label class="ok"><input type="checkbox" id="sp-consent" name="consent" data-req><span>${e("spConsent")} <a href="${legal(l)}">${e("privacy")}</a></span></label><p class="e" role="alert"></p></div><button class="btn hot">${e("pB")}</button></form><div class="end" id="sp-end" hidden></div></div></div></section>
<section class="faq band" id="questions"><div class="in"><h2>${e("qT")}</h2><div>${T.qA[i].map(([q, a], n) => `<details${n ? "" : " open"}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></div></section></main>
${cfg.whatsapp ? `<a class="btn wa" href="https://wa.me/${cfg.whatsapp}">WhatsApp</a>` : ""}${foot}${json}<noscript><p class="in">${cfg.email}</p></noscript>`;
}

const icon = "data:image/svg+xml," + encodeURIComponent(mark.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '));
if (preview) {
  const css = read("src/style.css").replace(/url\((fonts\/[^)]+)\)/g, (_, p) => `url(data:font/woff2;base64,${fs.readFileSync(at("src/" + p)).toString("base64")})`);
  const tpl = langs.flatMap(l => [["home", home(l)], ["legal", legal(l)]].map(([p, u]) => `<template data-path="${u}" data-lang="${l}">${body(l, p)}</template>`)).join("\n");
  fs.writeFileSync(at("preview.html"), `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Viaponte</title><meta name="claude:search" content="Preview of a matchmaking website that introduces individuals to professionals, in French, English and Portuguese. Visitors describe a need in a two-step form or get a referral link. Aubergine and coral look with a bridge at sunset."><style>${css}</style></head><body><div id="app"></div>${tpl}<script>${read("src/app.js")}
{const show=(p,h)=>{const x=document.querySelector('template[data-path="'+p+'"]');if(!x)return;document.documentElement.lang=x.dataset.lang;document.getElementById("app").replaceChildren(x.content.cloneNode(true));vpInit();const y=h&&document.getElementById(h);y?y.scrollIntoView():scrollTo(0,0)};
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
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(T.desc[i])}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(T.desc[i])}">${cfg.siteUrl ? `<meta property="og:image" content="${cfg.siteUrl}/og.png">` : ""}<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#2a1033">${seo}<link rel="icon" href="${icon}"><link rel="preload" href="/fonts/gabarito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head>
<body>${body(l, page)}</body></html>`);
  }
  fs.writeFileSync(at("dist/_headers"), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src ${new URL(cfg.formEndpoint).origin}; form-action 'self'; base-uri 'none'; frame-ancestors 'none'\n`);
  fs.writeFileSync(at("dist/robots.txt"), "User-agent: *\nAllow: /\n");
  const missing = ["siteUrl", "owner", "siret", "address"].filter(k => !cfg[k]);
  console.log("dist/ prêt." + (missing.length ? " À compléter dans config.mjs : " + missing.join(", ") : ""));
}
