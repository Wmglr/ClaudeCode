// Comportement du site. Les textes viennent de #i18n, généré par build.mjs.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const code = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k]);
const node = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

// Origine de la visite : campagne et parrain, gardés pendant toute la visite
const qs = new URLSearchParams(location.search);
const origin = store.get("vp_origin") || {};
if (qs.get("utm_source")) origin.source = [qs.get("utm_source"), qs.get("utm_medium"), qs.get("utm_campaign"), qs.get("utm_content")].filter(Boolean).join(" / ").slice(0, 120);
if (/^[\p{L}\d-]{3,40}$/u.test(qs.get("de") || "")) origin.ref = qs.get("de");
store.set("vp_origin", origin);

async function deliver(C, data) {
  if (C.preview) return "preview";
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
  try {
    const r = await fetch(C.endpoint, { method: "POST", keepalive: true, signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...data, _template: "table", _captcha: "false" }) });
    const j = await r.json();
    // Le service répond 200 même quand il refuse : seul success "true" compte
    return r.ok && String(j.success) === "true" ? "ok" : "ko";
  } catch { return "ko"; } finally { clearTimeout(timer); }
}
async function copy(btn, text, t) { try { await navigator.clipboard.writeText(text); const old = btn.textContent; btn.textContent = t.copied; setTimeout(() => btn.textContent = old, 1800); } catch {} }

window.vpInit = () => {
  const raw = $("#i18n"); if (!raw) return;
  const C = JSON.parse(raw.textContent), t = C.t;

  /* Messages d'erreur, sous chaque champ */
  const setErr = (el, msg) => {
    const box = el.closest(".f"), e = $(".e", box);
    e.textContent = msg || ""; e.id ||= "e-" + (el.id || el.name);
    const f = el.type === "radio" ? $$("input", box) : [el];
    f.forEach(i => { msg ? (i.setAttribute("aria-invalid", "true"), i.setAttribute("aria-describedby", e.id)) : i.removeAttribute("aria-invalid"); });
    return !msg;
  };
  const okMail = v => /^\S+@\S+\.[a-z]{2,}$/i.test(v), okPhone = v => v.replace(/\D/g, "").length >= 8;
  function check(scope) {
    let bad = null;
    const test = (el, msg) => { if (!setErr(el, msg)) bad ||= el; };
    const done = new Set();
    $$("[data-req]", scope).forEach(el => {
      if (el.closest("[hidden]")) return;
      if (el.type === "radio") { if (done.has(el.name)) return; done.add(el.name); test(el, $$(`[name="${el.name}"]`, scope).some(i => i.checked) ? "" : t.ePick); }
      else if (el.type === "checkbox") test(el, el.checked ? "" : t.eConsent);
      else { const v = el.value.trim(); test(el, !v ? t.eReq : v.length < (el.minLength > 0 ? el.minLength : 1) ? t.eMin : ""); }
    });
    const m = $("[name=email]", scope), p = $("[name=phone]", scope);
    if (m && p) {
      const a = m.value.trim(), b = p.value.trim();
      test(m, !a && !b ? t.eReach : a && !okMail(a) ? t.eMail : ""); test(p, b && !okPhone(b) ? t.ePhone : "");
    }
    bad?.focus(); return !bad;
  }

  /* Toast : confirme sans prendre l'écran */
  const toast = $("#toast"); if (!toast) return;
  let toastTimer;
  const say = (msg, kind = "") => { clearTimeout(toastTimer); if (toast.matches(":popover-open")) toast.hidePopover?.(); toast.className = "toast " + kind; toast.textContent = msg; toast.showPopover?.(); toastTimer = setTimeout(() => toast.isConnected && toast.hidePopover?.(), 4000); };
  const load = (btn, on) => { btn.disabled = on; if (on) { btn.dataset.label = btn.textContent; btn.setAttribute("aria-busy", "true"); btn.textContent = t.sending; } else { btn.removeAttribute("aria-busy"); btn.textContent = btn.dataset.label; } };
  const button = (label, cls, fn) => { const b = node("button", label, cls); b.type = "button"; b.onclick = () => fn(b); return b; };
  const icon = ko => {
    if (!ko) { const n = node("span", "", "ico"); n.setAttribute("aria-hidden", "true"); n.append($(".prog .k", document).cloneNode(true)); n.firstChild.style.display = "block"; return n; } const n = node("span", ko ? "!" : "✓", "ico" + (ko ? " ko" : "")); n.setAttribute("aria-hidden", "true"); return n; };

  /* Fenêtres : fermer par la croix, Échap, le fond ou le bouton retour du téléphone */
  const openDlg = d => { if (d.open) return; d.showModal(); if (!C.preview) history.pushState({ vp: 1 }, ""); };
  $$("dialog").forEach(d => {
    d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", () => { if (!C.preview && history.state?.vp) history.back(); });
  });
  window.onpopstate = () => $$("dialog[open]").forEach(d => d.close());

  /* Écran de secours : le message n'est jamais perdu */
  const fallback = (box, subject, text, back) => {
    const a = node("a", t.koA, "btn act"); a.href = `mailto:${C.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    const acts = node("div", "", "acts"); acts.append(a, button(t.koC, "btn alt", b => copy(b, text, t)), button(t.retry, "btn alt", back));
    const h = node("h2", t.koT); h.tabIndex = -1; box.replaceChildren(icon(true), h, node("p", fill(t.koP, { m: C.email })), node("pre", text), acts); say(t.toastKo, "ko"); return h;
  };

  /* Parcours en deux étapes */
  const form = $("#req"), flow = $("#flow"), ask = $("#ask"), end = $("#end");
  const role = () => $("[name=role]:checked", form).value;
  let step = 1, busy = false, sent = false, picked = false, whenSet = false;
  const mainField = r => $({ need: "#need", pro: "#target", join: "#skills", contact: "#msg" }[r]);
  const show = () => {
    const r = role();
    $$("[data-for]", form).forEach(n => { n.hidden = n.dataset.for !== r; });
    $$("[data-step]", form).forEach(n => { n.hidden = +n.dataset.step !== step; });
    $("#roles").hidden = r === "join" || r === "contact";
    $("#flow-h").textContent = step === 2 ? t.tWho : { need: t.tNeed, pro: t.tPro, join: t.tJoin, contact: t.tMsg }[r];
    $("#send").textContent = { need: t.sNeed, pro: t.sPro, join: t.sJoin, contact: t.sMsg }[r];
    $("#back").hidden = $("#send").hidden = step === 1; $("#next").hidden = step === 2;
    $("#rec").textContent = mainField(r).value; $(".db", form).scrollTop = 0;
    const txt = n => $(`[name=${n}]:checked`, form)?.parentNode.textContent, opt = id => $("#" + id).value ? $("#" + id).selectedOptions[0].textContent : "";
    $("#rec2").textContent = { need: [txt("cat"), opt("when"), opt("budget")], pro: [$("#company").value, txt("seek")], join: [txt("prof")], contact: [] }[r].filter(Boolean).join(" · ");
    progress();
  };
  /* Progression réelle : part des champs obligatoires déjà remplis, 50 % par étape */
  const progress = () => {
    const part = n => {
      const box = $(`[data-step="${n}"]`, form), seen = new Set(); let all = 0, ok = 0;
      $$("[data-req]", box).forEach(el => { const own = el.closest("[data-for]"); if (own && own.dataset.for !== role()) return; if (el.type === "radio") { if (seen.has(el.name)) return; seen.add(el.name); all++; ok += !!$(`[name=${el.name}]:checked`, box); } else { all++; ok += el.type === "checkbox" ? el.checked : el.value.trim().length >= Math.max(1, el.minLength); } });
      if (n === 2) { all++; ok += okMail($("#email").value.trim()) || okPhone($("#phone").value); }
      return ok / all;
    };
    const a = part(1), b = part(2);
    [a, b].forEach((v, n) => { const li = $$(".prog li", form)[n]; $("b", li).style.width = v * 100 + "%"; li.classList.toggle("full", v === 1); li.classList.toggle("on", step === n + 1); });
    $("#stp").textContent = fill(t.step, { a: step, q: Math.round((a + b) * 50) });
  };
  const save = () => { const o = {}; $$("input,select,textarea", form).forEach(i => { if (i.name === "_honey" || i.type === "checkbox") return; if (i.type === "radio") { if (i.checked) o[i.name] = i.value; } else if (i.value) o[i.id] = i.value; }); o.picked = picked; store.set("vp_draft", o); };
  const d = store.get("vp_draft");
  if (d) { $$("input,select,textarea", form).forEach(i => { if (i.type === "radio") { if (d[i.name]) i.checked = d[i.name] === i.value; } else if (i.type !== "checkbox" && d[i.id]) i.value = d[i.id]; }); picked = !!d.picked; whenSet = d.when !== "0"; }

  /* Aides : domaine suggéré, domaine réglementé, faute de frappe dans l'e-mail */
  const words = [/carrel|peint|plomb|electric|macon|toit|renov|travaux|salle de bain|cuisine|tiler|paint|roof|bathroom|kitchen|builder|obra|reform|banheiro|pedreiro|pintor|encanador/, /menage|jardin|garde d|nounou|bricol|demenag|clean|garden|babysit|moving|limpeza|faxina|baba|mudanca/, /voiture|garage|mecanic|carross|vehicule|\bcar\b|mechanic|carro|oficina/, /mariage|anniversaire|traiteur|\bdj\b|photograph|wedding|birthday|cater|casamento|aniversario|fotograf/, /site (web|internet)|website|logo|graphis|reseaux sociaux|seo|video|social media|design|redes sociais/, /comptab|secretar|recrut|fournisseur|accountant|recruit|supplier|contador|contabil|fornecedor/];
  const regulated = /(achet|vend|vente|achat)\w* (un |une |ma |mon |d'un |d'une |de )?(appart|maison|terrain)|\bcredits?\b|hypoth|assurance (vie|auto|habitation)|avocat|medecin|buy(ing)? a (house|flat)|sell(ing)? my (house|flat)|mortgage|\bloans?\b|lawyer|doctor|(comprar|vender) (um |uma |minha )?(casa|apartamento)|emprestimo|advogado|\bmedico\b/;
  const plain = v => v.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  const assist = () => {
    for (const k of ["need", "target"]) $("#w-" + k).hidden = !regulated.test(plain($("#" + k).value));
    if (!picked) { const n = words.findIndex(w => w.test(plain($("#need").value))); $$("[name=cat]", form).forEach((i, j) => { i.checked = j === Math.max(n, 0); }); $("#guess").textContent = n < 0 ? t.preset : t.guess; $("#guess").hidden = false; } else $("#guess").hidden = true;
  };
  const typo = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmail.fr": "gmail.com", "gmail.con": "gmail.com", "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "outlok.com": "outlook.com", "yaho.fr": "yahoo.fr", "orage.fr": "orange.fr" };
  const mail = $("#email"), wMail = $("#w-mail");
  const checkMail = () => { const [a, b] = mail.value.trim().toLowerCase().split("@"), good = typo[b]; wMail.hidden = !good; if (good) { wMail.firstChild.textContent = fill(t.wMail, { x: a + "@" + good }); wMail.firstChild.onclick = () => { mail.value = a + "@" + good; wMail.hidden = true; save(); mail.focus(); }; } };
  mail.addEventListener("blur", checkMail);

  const open = r => {
    if (busy) return openDlg(flow);
    if (sent) { sent = false; end.hidden = true; form.hidden = false; step = 1; }
    if (r) { if (r !== role()) step = 1; $("#role-" + r).checked = true; } else if (role() === "join" || role() === "contact") $("#role-" + $("[name=who]:checked", ask).value).checked = true;
    assist(); show(); openDlg(flow); if (step === 1 && !mainField(role()).value) mainField(role()).focus(); else $("#flow-h").focus();
  };
  const askLook = () => { const p = $("#who-pro").checked; $("label[for=ask-q]").textContent = p ? t.qLabelPro : t.qLabel; $("#ask-q").placeholder = p ? t.qPhPro : t.qPh; $("#ask-note").textContent = p ? t.note2 : t.note1; };
  $$("[name=who]", ask).forEach(i => i.addEventListener("change", askLook));
  ask.addEventListener("submit", e => { e.preventDefault(); const r = $("[name=who]:checked", ask).value, v = $("#ask-q").value.trim(); if (v) mainField(r).value = v; open(r); save(); });
  $$("[data-open]").forEach(b => b.addEventListener("click", () => open(b.dataset.open)));
  if (d?.role && $("#who-" + d.role)) { $("#who-" + d.role).checked = true; }
  askLook();
  if (origin.ref) $$(".from").forEach(b => { b.hidden = false; b.textContent = fill(t.refBy, { n: origin.ref.replace(/-[^-]*$/, "") }); });

  form.addEventListener("input", e => { if (e.target.name === "cat") { picked = true; $("#guess").hidden = true; } if (e.target.id === "need" || e.target.id === "target") assist(); save(); progress(); if (e.target.getAttribute("aria-invalid")) setErr(e.target, ""); });
  form.addEventListener("change", e => {
    if (e.target.id === "when") whenSet = true;
    if (e.target.name !== "role") return progress();
    // Le texte déjà saisi suit le changement de profil
    const to = mainField(role()), from = role() === "need" ? $("#target") : $("#need"); if (!to.value && from.value) to.value = from.value;
    assist(); show(); save();
  });
  const first = () => { step = 1; show(); $("#flow-h").focus(); };
  $("#back").addEventListener("click", first); $("#edit").addEventListener("click", first);
  flow.addEventListener("close", () => { if (!sent && form.isConnected && mainField(role()).value.trim()) say(t.toastDraft, "info"); });

  form.addEventListener("submit", async e => {
    e.preventDefault(); if (busy) return;
    if (!check($(`[data-step="${step}"]`, form))) return;
    if (step === 1) { step = 2; show(); $("#flow-h").focus(); return; }
    if ($("[name=_honey]", form).value) return;
    // Le mail reçu est toujours en français, quelle que soit la langue du visiteur
    const r = role(), v = id => $("#" + id).value.trim(), pick = n => { const i = $(`[name=${n}]:checked`, form); return i ? i.dataset.fr : ""; }, sel = id => $("#" + id).selectedOptions[0].dataset.fr || "";
    const ref = "VP-" + code(5), kind = { need: "Particulier", pro: "Professionnel", join: "Inscription réseau", contact: "Message" }[r];
    const main = { need: () => ({ Domaine: pick("cat"), Besoin: v("need"), Délai: sel("when") && sel("when") + (whenSet ? "" : " (choix par défaut, à confirmer)"), Budget: sel("budget") }), pro: () => ({ Entreprise: v("company"), Activité: v("sector"), Recherche: pick("seek"), "Cible et offre": v("target"), "Zone d'intervention": v("zone"), "Valeur moyenne": sel("deal"), "Site ou SIRET": v("web") }), join: () => ({ Profil: pick("prof"), "Activité et intérêts": v("skills") }), contact: () => ({ Message: v("msg") }) }[r]();
    const data = { Référence: ref, Type: kind, ...main, Prénom: v("first"), Nom: v("last"), email: v("email"), Téléphone: v("phone"), Ville: v("city"), "Langue du visiteur": { fr: "Français", en: "Anglais", pt: "Portugais" }[C.lang], Parrain: origin.ref || "", Origine: origin.source || "Accès direct", Consentement: "Oui, " + new Date().toLocaleString("fr-FR") };
    for (const k in data) if (!data[k]) delete data[k];
    const subject = `[${C.brand}] ` + [kind, main.Domaine || main.Activité || main.Profil, whenSet && main.Délai, v("city"), ref].filter(Boolean).join(" · ");
    // Affichage immédiat ; « bien reçue » n'apparaît qu'après la réponse du service
    busy = true;
    const h = node("h2", fill(t.goT, { n: v("first") })); h.tabIndex = -1;
    const box = node("div", "", "refbox go"), p = node("p", t.okRef), state = node("span", t.sending, "state go"); state.setAttribute("role", "status"); p.append(node("b", ref)); box.append(p, state);
    const next = node("div"), ol = node("ol"); t.okS.forEach(s => { const li = node("li"); li.append(node("span", s)); ol.append(li); }); next.append(node("h3", t.okNext), ol);
    const none = node("div", "", "empty"); none.append(node("b", t.noT), node("p", t.noP));
    const acts = node("div", "", "acts"); acts.append(button(t.done, "btn", () => flow.close()), button(t.copyRef, "btn alt", b => copy(b, ref, t)));
    end.replaceChildren(h, box, next, ...(C.reply ? [node("p", fill(t.reply, { x: C.reply }))] : []), ...(r === "need" ? [none] : []), acts);
    form.hidden = true; end.hidden = false; end.scrollTop = 0; sent = true; h.focus();
    const res = await deliver(C, { ...data, _subject: subject, ...(data.email ? { _replyto: data.email } : {}) });
    busy = false; if (!form.isConnected) return;
    if (res === "ko") {
      sent = false;
      const bad = fallback(end, subject, Object.entries(data).map(([k, x]) => `${k === "email" ? "E-mail" : k} : ${x}`).join("\n"), () => { end.hidden = true; form.hidden = false; $("#send").focus(); });
      if (!flow.open) openDlg(flow); bad.focus(); return;
    }
    box.classList.remove("go"); state.className = "state"; state.textContent = res === "preview" ? "" : "✓ " + t.sentOk; h.before(icon());
    if (res === "preview") box.before(node("p", t.preview, "w")); else say(t.toastOk);
    form.reset(); $(`#role-${r}`).checked = true; picked = whenSet = false; $("#ask-q").value = ""; store.set("vp_draft", null);
  });
  show();

  if (location.hash === "#contact" && $("[data-open=contact]")) open("contact");
  /* Le bouton d'en-tête et la barre mobile n'apparaissent qu'une fois le champ d'accueil dépassé */
  window.vpSeen?.disconnect();
  window.vpSeen = new IntersectionObserver(([x]) => document.body.classList.toggle("past", !x.isIntersecting && x.boundingClientRect.top < 0)); window.vpSeen.observe(ask);

  /* Parrainage */
  const range = $("#calc"), money = n => n.toLocaleString({ fr: "fr-FR", en: "en-IE", pt: "pt-PT" }[C.lang], { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const calc = () => { $("#c1").textContent = money(+range.value); $("#c2").textContent = money(range.value * C.pct / 100); }; range.addEventListener("input", calc); calc();
  const sp = $("#spons"), spEnd = $("#sp-end");
  $("#sp-open").addEventListener("click", () => openDlg($("#spdlg")));
  sp.addEventListener("input", e => { if (e.target.getAttribute("aria-invalid")) setErr(e.target, ""); });
  sp.addEventListener("submit", async e => {
    e.preventDefault(); if (busy || !check(sp)) return;
    const c = $("#sp-contact"), n = $("#sp-name").value.trim(), val = c.value.trim(), isMail = val.includes("@");
    if (!setErr(c, isMail ? (okMail(val) ? "" : t.eMail) : okPhone(val) ? "" : t.ePhone)) return c.focus();
    if ($("[name=_honey]", sp).value) return;
    const id = (n.split(/\s+/)[0].replace(/[^\p{L}\d]/gu, "").slice(0, 20) || "ami") + "-" + code(4), url = (C.site || (C.preview ? "https://viaponte.example" : window.location.origin)) + (C.lang === "fr" ? "/" : `/${C.lang}/`) + "?de=" + encodeURIComponent(id);
    const btn = $(".act", sp); busy = true; load(btn, true);
    const res = await deliver(C, { Type: "Nouveau parrain", "Code parrain": id, Nom: n, [isMail ? "email" : "Téléphone"]: val, Lien: url, _subject: `[${C.brand}] Nouveau parrain · ${n} · ${id}` });
    busy = false; load(btn, false); if (!sp.isConnected) return;
    let h;
    if (res === "ko") h = fallback(spEnd, `[${C.brand}] Parrainage`, `Parrain : ${n}\nContact : ${val}\nCode : ${id}`, () => { spEnd.hidden = true; sp.hidden = false; }); // sans mail reçu, le code serait inconnu
    else {
      h = node("h2", t.pOk); h.tabIndex = -1; const box = node("div", "", "refbox"); box.append(node("b", url));
      const wa = node("a", t.pShare, "btn alt"); wa.href = "https://wa.me/?text=" + encodeURIComponent(t.pMsg + url); wa.target = "_blank"; wa.rel = "noopener";
      const acts = node("div", "", "acts"); acts.append(button(t.pCopy, "btn act", b => copy(b, url, t)), wa);
      spEnd.replaceChildren(icon(), h, ...(res === "preview" ? [node("p", t.preview, "w")] : []), box, acts); if (res === "ok") say(t.toastRef);
    }
    sp.hidden = true; spEnd.hidden = false; h.focus();
  });
};
window.vpInit();
}
