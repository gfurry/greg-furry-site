/**
 * GREG FURRY — VERSIONS & CHANGELOG ENGINE (versions.html)
 * Renders SITE_DATA.changelog with Swiss release filtering and synced theme toggle.
 */
(function () {
  "use strict";

  const data = window.SITE_DATA;
  if (!data || !Array.isArray(data.changelog)) return;

  const $ = (sel) => document.querySelector(sel);
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* Sync Paper / Darkroom theme */
  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    $("#theme-label").textContent = theme === "darkroom" ? "PAPER" : "DARKROOM";
  };
  applyTheme(localStorage.getItem("gf-theme") === "darkroom" ? "darkroom" : "paper");
  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "darkroom" ? "paper" : "darkroom";
    applyTheme(next);
    localStorage.setItem("gf-theme", next);
  });

  $("#current-year").textContent = String(new Date().getFullYear());
  $("#latest-version").textContent = data.siteVersion || data.changelog[0]?.version || "v1.0.0";
  $("#total-releases").textContent = `${data.changelog.length} REVISIONS LOGGED`;

  const types = ["ALL", "FEATURE", "DESIGN", "FIX", "INFRA"];
  let activeType = "ALL";

  function renderFilters() {
    const bar = $("#changelog-filters");
    bar.innerHTML = types
      .map((t) => {
        const active = t === activeType;
        return `<button type="button" class="filter-btn ${active ? "is-active" : ""}" data-type="${t}" role="tab" aria-selected="${active}">${t === "ALL" ? "ALL CHANGES" : t}</button>`;
      })
      .join("");

    bar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeType = btn.dataset.type;
        renderFilters();
        renderReleases();
      });
    });
  }

  function renderReleases() {
    const container = $("#changelog-list");
    const html = data.changelog
      .map((rel, idx) => {
        const items =
          activeType === "ALL"
            ? rel.changes
            : rel.changes.filter((c) => c.type === activeType);
        if (!items.length) return "";

        return `
        <article class="release-row">
          <div class="release-rail">
            <div class="release-ver-wrap">
              <span class="release-ver">${esc(rel.version)}</span>
              ${idx === 0 ? '<span class="release-latest-pill">LATEST</span>' : ""}
            </div>
            <div class="mono-eyebrow">${esc(rel.date)}</div>
            <div class="release-tag-row">
              ${(rel.tags || []).map((t) => `<span class="hobby-tag">${esc(t)}</span>`).join("")}
            </div>
          </div>

          <div class="release-body">
            <h2 class="release-title">${esc(rel.title)}</h2>
            <p class="release-summary">${esc(rel.summary)}</p>

            <ul class="change-items">
              ${items
                .map(
                  (c) => `
                <li class="change-item">
                  <span class="change-badge change-badge-${esc(c.type.toLowerCase())}">${esc(c.type)}</span>
                  <span>${esc(c.text)}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>
        </article>`;
      })
      .filter(Boolean)
      .join("");

    container.innerHTML =
      html || `<div class="empty-state">No changes logged under ${esc(activeType)} yet.</div>`;
  }

  renderFilters();
  renderReleases();
})();
