/* EU AI Governance Tracker: the Wider Europe tab (version 0.4).
   Draws from DATA.wider (data/wider_europe.csv, checked by build.py). European countries outside the EU, starting with the United Kingdom.
   These rows are never added to the EU totals. Every number on the tab is counted from the rows. Styles are shared with the Compute tab. */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const when = (d, p) => { if (!d) return ""; const [y, m, dd] = d.split("-"); return p === "day" && dd ? `${+dd} ${MON[+m - 1]} ${y}` : m ? `${MON[+m - 1]} ${y}` : y; };
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t || "Source")}</a>` : "";
  const PLACES = [["GB", "United Kingdom"], ["NO", "Norway"], ["CH", "Switzerland"], ["LI", "Liechtenstein"], ["IS", "Iceland"], ["UA", "Ukraine"], ["MD", "Moldova"],
    ["AL", "Albania"], ["BA", "Bosnia and Herzegovina"], ["XK", "Kosovo"], ["ME", "Montenegro"], ["MK", "North Macedonia"], ["RS", "Serbia"]];
  const NAME = Object.fromEntries(PLACES);
  const LINK_TO_EU = { NO: "EEA member", IS: "EEA member", LI: "EEA member", CH: "Agreements with the EU", GB: "Left the EU in 2020" };   // everyone else is a candidate, or a potential candidate (Kosovo)
  const KIND = { rule: "Law or rule", guidance: "Guidance", strategy: "Strategy or policy", institution: "Institution", treaty: "Treaty", "case": "Case", court: "Court ruling", enforcement: "Enforcement", publication: "Report", compute: "Compute" };
  const STATUS = { in_force: "In force", adopted: "Adopted or announced", draft: "Draft", proposed: "Proposed", signed: "Signed", ratified: "Ratified", ongoing: "Under way", final: "Decided", recorded: "On record" };

  const item = r => `<li class="cp-m" id="row-${esc(r.id)}" tabindex="-1">
      <div class="cp-mh"><span class="cp-date">${esc(when(r.date, r.date_precision))}</span><span class="cp-kind">${esc(KIND[r.kind] || r.kind)}</span>
        <span class="cp-kind">${esc(STATUS[r.status] || r.status)}</span>${r.binding === "yes" ? '<span class="cp-bind" title="Legally binding">Binding</span>' : ""}
        <span class="muted small">${esc(NAME[r.country])} · ${esc(r.issuer)}</span></div>
      <strong>${esc(r.title)}</strong><p>${esc(r.summary)}</p>${r.next_milestone ? `<p class="small"><strong>Next:</strong> ${esc(r.next_milestone)}</p>` : ""}
      ${r.notes ? `<p class="small muted">${esc(r.notes)}</p>` : ""}
      <p class="small muted">${link(r.source_url, r.source_title)}${r.more_sources ? ` · ${link(r.more_sources, "Second source")}` : ""} · checked ${esc(when(r.verified_on, "day"))}${r.confidence !== "high" ? ` · ${esc(r.confidence)} confidence` : ""} · <a href="#tab=wider&amp;row=${esc(r.id)}" aria-label="Link to ${esc(r.id)}">${esc(r.id)}</a></p></li>`;

  function list(rows, c, k) {
    const some = rows.filter(r => (!c || r.country === c) && (!k || r.kind === k));
    const count = `<p class="small muted" role="status">Showing ${some.length} of ${rows.length} records.</p>`;
    if (!some.length) return count + '<p class="muted">No record of this kind for this country yet. That is a gap in this tracker, not proof that nothing exists.</p>';
    return count + PLACES.filter(([p]) => some.some(r => r.country === p)).map(([p, name]) =>
      `<h4 id="we-c-${p}">${esc(name)}</h4><ol class="cp-ml">${some.filter(r => r.country === p).map(item).join("")}</ol>`).join("");
  }

  function convention(rows) {
    const body = PLACES.map(([c, name]) => {
      const t = rows.find(r => r.country === c && r.kind === "treaty"), mine = rows.filter(r => r.country === c);
      return `<tr><th scope="row">${esc(name)}</th><td>${LINK_TO_EU[c] || (c === "XK" ? "Potential candidate" : "Candidate country")}</td>
        <td>${t ? esc(when(t.date, "day")) : c === "XK" ? "Not a Council of Europe member" : "Not signed"}</td><td>${t && t.ratified_on ? esc(when(t.ratified_on, "day")) : "No"}</td>
        <td><button type="button" class="cp-btn" data-c="${c}" aria-label="Show the ${mine.length} records for ${esc(name)}">${mine.length}</button></td></tr>`; }).join("");
    return `<div class="tablewrap"><table class="cp-t"><caption class="sr">Each country's link to the EU, its position on the Council of Europe AI convention, and its records here</caption>
      <thead><tr><th scope="col">Country</th><th scope="col">Link to the EU</th><th scope="col">Signed the AI convention</th><th scope="col">Ratified</th><th scope="col">Records</th></tr></thead><tbody>${body}</tbody></table></div>`;
  }

  function csv(rows) {
    const cols = Object.keys(rows[0]), q = v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v);
    return [cols.join(","), ...rows.map(r => cols.map(c => q(r[c] == null ? "" : r[c])).join(","))].join("\n") + "\n";
  }

  function render(panel, DATA) {
    const W = DATA.wider || [];
    if (!W.length) { panel.innerHTML = '<section class="panel"><p>No Wider Europe records yet.</p></section>'; return; }
    const treaties = W.filter(r => r.kind === "treaty"), kinds = Object.keys(KIND).filter(k => W.some(r => r.kind === k));
    const binding = W.filter(r => r.binding === "yes" && r.kind === "rule").length, latest = W.map(r => r.verified_on).sort().pop();
    const thin = PLACES.filter(([c]) => W.filter(r => r.country === c).length <= 4).map(([, n]) => n);
    const card = (n, l, h) => `<a class="cp-card" href="${h}"><span class="cp-n">${n}</span><span class="cp-l">${l}</span></a>`;
    let place = "", kind = "";
    panel.innerHTML = `<div class="cp">
      <header class="cp-head"><h2>Wider Europe</h2>
        <p>AI rules, cases and compute in ${PLACES.length} European countries <strong>outside the EU</strong>, starting with the United Kingdom.
          <strong>These records are not counted in the EU totals</strong> on any other tab.</p>
        <div class="cp-glance">${card(W.length, `Records in ${new Set(W.map(r => r.country)).size} countries`, "#we-list")}
          ${card(W.filter(r => r.country === "GB").length, "Records for the United Kingdom", "#we-list")}
          ${card(binding, "Binding laws or rules adopted", "#we-list")}
          ${card(`${treaties.length} of ${PLACES.length}`, `Signed the Council of Europe AI convention. ${treaties.filter(r => r.ratified_on).length} have ratified it`, "#we-treaty")}</div>
        <nav class="cp-toc" aria-label="On this tab">${[["we-treaty", "Countries at a glance"], ["we-list", "Records"], ["we-scope", "Who is included"], ["we-data", "Data"]].map(([h, l]) => `<a href="#${h}">${l}</a>`).join("")}</nav></header>

      <section id="we-treaty" tabindex="-1" aria-labelledby="we-h1"><h3 id="we-h1">Countries at a glance</h3>
        <p>The EU AI Act does not apply automatically in these countries. Norway, Iceland and Liechtenstein belong to the European Economic Area (EEA), which is still working on adding the Act to its agreement.
          In Northern Ireland, part of the Act has applied to products since November 2026. The shared thread is the <strong>Council of Europe Framework Convention on AI</strong>.
          It needs five ratifications to enter into force and had three on 24 December 2026, from the EU, Bosnia and Herzegovina and Albania.
          ${link("https://www.coe.int/en-GB/web/conventions/full-list?module=signatures-by-treaty&treatynum=225", "Council of Europe treaty chart")}</p>
        ${convention(W)}</section>

      <section id="we-list" tabindex="-1" aria-labelledby="we-h2"><h3 id="we-h2">Records</h3>
        <div class="cp-filter" role="group" aria-label="Country" data-f="c"><button type="button" aria-pressed="true" data-v="">All countries</button>${PLACES.map(([c, n]) => `<button type="button" aria-pressed="false" data-v="${c}">${esc(n)}</button>`).join("")}</div>
        <div class="cp-filter" role="group" aria-label="Kind of record" data-f="k"><button type="button" aria-pressed="true" data-v="">All kinds</button>${kinds.map(k => `<button type="button" aria-pressed="false" data-v="${k}">${esc(KIND[k])}</button>`).join("")}</div>
        <div id="we-rows">${list(W, "", "")}</div></section>

      <section id="we-scope" tabindex="-1" aria-labelledby="we-h3"><h3 id="we-h3">Who is included</h3>
        <p>The tab covers Council of Europe members outside the EU, plus Kosovo, which is not a member but is part of the Western Balkans.</p>
        <ul class="cp-read"><li><strong>Russia is not included.</strong> It stopped being a Council of Europe member on 16 March 2022, so it is outside this scope. ${link("https://www.coe.int/en/web/portal/-/the-russian-federation-is-excluded-from-the-council-of-europe", "Council of Europe decision")}</li>
          <li><strong>Belarus is not included.</strong> It is not a member.</li>
          <li><strong>Türkiye</strong> is a member, but it is covered in the <a href="https://suhaimizainalshah.github.io/MENAT-AI-Governance-Tracker/">MENAT tracker</a>.</li>
          <li><strong>Not covered yet:</strong> Andorra, Armenia, Azerbaijan, Georgia, Monaco and San Marino.</li></ul>
        <div class="cp-note"><p><strong>Counts are not a ranking.</strong> Four or fewer records were found for ${esc(thin.slice(0, -1).join(", "))}${thin.length > 1 ? " and " : ""}${esc(thin[thin.length - 1])}.
          Some of these countries have little AI-specific policy. Others may have more in national languages than this first search found.</p></div></section>

      <section id="we-data" tabindex="-1" aria-labelledby="we-h4"><h3 id="we-h4">Data</h3>
        <div class="cp-dl"><button type="button" class="cp-btn" id="we-dl">Wider Europe records (CSV)</button><a class="cp-btn" href="tracker-data.json">All data (JSON)</a></div>
        <p class="small muted">Last checked ${esc(when(latest, "day"))}. Free to reuse with credit (see the data licence). Corrections and new official sources are welcome.</p></section>
    </div>`;
    const go = t => { t.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); t.focus({ preventScroll: true }); };
    const show = () => {
      panel.querySelectorAll(".cp-filter").forEach(g => g.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === (g.dataset.f === "c" ? place : kind)))));
      panel.querySelector("#we-rows").innerHTML = list(W, place, kind); };
    panel.querySelectorAll('a[href^="#we-"]').forEach(a => a.addEventListener("click", e => { const t = panel.querySelector(a.getAttribute("href")); if (t) { e.preventDefault(); go(t); } }));
    panel.querySelectorAll(".cp-filter button").forEach(b => b.addEventListener("click", () => { if (b.parentNode.dataset.f === "c") place = b.dataset.v; else kind = b.dataset.v; show(); }));
    panel.querySelectorAll("[data-c]").forEach(b => b.addEventListener("click", () => { place = b.dataset.c; kind = ""; show(); go(panel.querySelector("#we-list")); }));
    panel.querySelector("#we-dl").addEventListener("click", () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv(W)], { type: "text/csv;charset=utf-8" })); a.download = "wider-europe.csv";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
  }
  window.WiderTab = { render };
})();
