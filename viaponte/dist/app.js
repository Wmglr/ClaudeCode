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
    const r = await fetch(C.endpoint, { method: "POST", signal: stop.signal, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...data, _template: "table", _captcha: "false" }) });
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

  /* Demande en deux étapes */
  const form = $("#req");
  if (form) {
    const role = () => $("[name=role]:checked", form).value;
    let step = 1, busy = false;
    const show = () => {
      const r = role();
      $$("[data-for]", form).forEach(n => { n.hidden = n.dataset.for !== r; });
      $$("[data-step]", form).forEach(n => { n.hidden = +n.dataset.step !== step; });
      const p = $(".prog", form); p.classList.toggle("s2", step === 2); p.firstElementChild.textContent = step === 2 ? t.s2 : r === "join" ? t.sj1 : t.s1;
    };
    const save = () => { const o = {}; $$("input,select,textarea", form).forEach(i => { if (i.name === "_honey" || i.type === "checkbox") return; if (i.type === "radio") { if (i.checked) o[i.name] = i.value; } else if (i.value) o[i.id] = i.value; }); store.set("vp_draft", o); };
    const d = store.get("vp_draft");
    if (d) $$("input,select,textarea", form).forEach(i => { if (i.type === "radio") { if (d[i.name]) i.checked = d[i.name] === i.value; } else if (i.type !== "checkbox" && d[i.id]) i.value = d[i.id]; });
    const go = (r, focus) => { $(`[name=role][value=${r}]`, form).checked = true; step = 1; show(); save(); $("#demande").scrollIntoView(); if (focus) setTimeout(() => focus.focus({ preventScroll: true }), 50); };
    $$("[data-go]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); go(a.dataset.go); }));
    $("#ask").addEventListener("submit", e => { e.preventDefault(); const v = $("#ask-q").value.trim(); if (v) $("#need").value = v; go("need", $("[name=cat]", form)); });
    if (origin.ref) { const b = $(".ref", form); b.hidden = false; b.textContent = fill(t.refBy, { n: origin.ref.replace(/-[^-]*$/, "") }); }
    form.addEventListener("input", e => { save(); if (e.target.getAttribute("aria-invalid")) setErr(e.target, ""); });
    form.addEventListener("change", e => { if (e.target.name === "role") { step = 1; show(); } });
    $("#back").addEventListener("click", () => { step = 1; show(); });
    form.addEventListener("submit", async e => {
      e.preventDefault(); if (busy) return;
      if (!check($(`[data-step="${step}"]`, form))) return;
      if (step === 1) { step = 2; show(); $("#first").focus({ preventScroll: true }); $("#demande").scrollIntoView(); return; }
      if ($("[name=_honey]", form).value) return;
      // Le mail reçu est toujours en français, quelle que soit la langue du visiteur
      const r = role(), v = id => $("#" + id).value.trim(), pick = n => { const i = $(`[name=${n}]:checked`, form); return i ? i.dataset.fr : ""; }, sel = id => $("#" + id).selectedOptions[0].dataset.fr || "";
      const ref = "VP-" + code(5), kind = { need: "Particulier", pro: "Professionnel", join: "Inscription réseau" }[r];
      const main = { need: () => ({ Domaine: pick("cat"), Besoin: v("need"), Délai: sel("when"), Budget: sel("budget") }), pro: () => ({ Entreprise: v("company"), Activité: v("sector"), Recherche: pick("seek"), "Cible et offre": v("target"), "Zone d'intervention": v("zone"), "Valeur moyenne": sel("deal"), "Site ou SIRET": v("web") }), join: () => ({ Profil: pick("prof"), "Activité et intérêts": v("skills") }) }[r]();
      const data = { Référence: ref, Type: kind, ...main, Prénom: v("first"), Nom: v("last"), email: v("email"), Téléphone: v("phone"), Ville: v("city"), "Langue du visiteur": { fr: "Français", en: "Anglais", pt: "Portugais" }[C.lang], Parrain: origin.ref || "", Origine: origin.source || "Accès direct", Consentement: "Oui, " + new Date().toLocaleString("fr-FR") };
      for (const k in data) if (!data[k]) delete data[k];
      const subject = [kind, main.Domaine || main.Activité || main.Profil, main.Délai, v("city"), ref].filter(Boolean).join(" · ");
      const btn = $("#send"); busy = btn.disabled = true; btn.textContent = t.sending;
      const res = await deliver(C, { ...data, _subject: `[${C.brand}] ${subject}`, ...(data.email ? { _replyto: data.email } : {}) });
      busy = btn.disabled = false; btn.textContent = t.send;
      const box = $("#end"); box.replaceChildren(); const h = node("h3", res === "ko" ? t.koT : fill(t.okT, { n: v("first") })); h.tabIndex = -1; const acts = node("div", "", "acts");
      if (res === "ko") {
        const text = Object.entries(data).map(([k, x]) => `${k === "email" ? "E-mail" : k} : ${x}`).join("\n");
        const a = node("a", t.koA, "btn hot"); a.href = `mailto:${C.email}?subject=${encodeURIComponent(`[${C.brand}] ${subject}`)}&body=${encodeURIComponent(text)}`;
        const c = node("button", t.koC, "btn line"); c.type = "button"; c.onclick = () => copy(c, text, t);
        const again = node("button", t.retry, "btn line"); again.type = "button"; again.onclick = () => { box.hidden = true; form.hidden = false; };
        acts.append(a, c, again); box.append(h, node("p", fill(t.koP, { m: C.email })), node("pre", text), acts);
      } else {
        const again = node("button", t.again, "btn line"); again.type = "button"; again.onclick = () => { box.hidden = true; form.hidden = false; step = 1; show(); };
        acts.append(again); box.append(h, node("p", fill(t.okP, { r: ref }))); if (res === "preview") box.append(node("p", t.preview, "ref")); box.append(acts);
        const keep = r; form.reset(); $(`[name=role][value=${keep}]`, form).checked = true; store.set("vp_draft", null);
      }
      form.hidden = true; box.hidden = false; $("#demande").scrollIntoView(); h.focus({ preventScroll: true });
    });
    show();

    /* Parrainage */
    const range = $("#calc"), money = n => n.toLocaleString(C.lang === "en" ? "en-IE" : C.lang === "pt" ? "pt-PT" : "fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
    const calc = () => { $("#c1").textContent = money(+range.value); $("#c2").textContent = money(range.value * C.pct / 100); }; range.addEventListener("input", calc); calc();
    const sp = $("#spons");
    sp.addEventListener("input", e => { if (e.target.getAttribute("aria-invalid")) setErr(e.target, ""); });
    sp.addEventListener("submit", async e => {
      e.preventDefault(); if (busy || !check(sp)) return;
      const c = $("#sp-contact"), n = $("#sp-name").value.trim(), val = c.value.trim(), isMail = val.includes("@");
      if (!setErr(c, isMail ? (okMail(val) ? "" : t.eMail) : okPhone(val) ? "" : t.ePhone)) return c.focus();
      if ($("[name=_honey]", sp).value) return;
      const id = (n.split(/\s+/)[0].replace(/[^\p{L}\d]/gu, "").slice(0, 20) || "ami") + "-" + code(4), url = (C.site || (C.preview ? "https://viaponte.example" : window.location.origin)) + (C.lang === "fr" ? "/" : `/${C.lang}/`) + "?de=" + encodeURIComponent(id);
      const btn = $("button", sp); busy = btn.disabled = true; btn.textContent = t.sending;
      const res = await deliver(C, { Type: "Nouveau parrain", "Code parrain": id, Nom: n, [isMail ? "email" : "Téléphone"]: val, Lien: url, _subject: `[${C.brand}] Nouveau parrain · ${n} · ${id}` });
      busy = btn.disabled = false; btn.textContent = t.pB;
      const box = $("#sp-end"); box.replaceChildren();
      if (res === "ko") { // sans mail reçu, le code serait inconnu : pas de lien fantôme
        const text = `Parrain : ${n}\nContact : ${val}\nCode : ${id}`, a = node("a", t.koA, "btn"); a.href = `mailto:${C.email}?subject=${encodeURIComponent(`[${C.brand}] Parrainage`)}&body=${encodeURIComponent(text)}`;
        const ag = node("button", t.retry, "btn line"); ag.type = "button"; ag.onclick = () => { box.hidden = true; sp.hidden = false; };
        box.append(node("h3", t.koT), node("p", fill(t.koP, { m: C.email })), node("pre", text), a, ag);
      } else {
        const cp = node("button", t.pCopy, "btn hot"); cp.type = "button"; cp.onclick = () => copy(cp, url, t);
        const wa = node("a", t.pShare, "btn line"); wa.href = "https://wa.me/?text=" + encodeURIComponent(t.pMsg + url); wa.target = "_blank"; wa.rel = "noopener";
        box.append(node("h3", t.pOk), node("p", url, "link"), cp, wa); if (res === "preview") box.append(node("p", t.preview, "ref"));
      }
      sp.hidden = true; box.hidden = false; box.firstChild.tabIndex = -1; box.firstChild.focus();
    });
  }
};
window.vpInit();
}
