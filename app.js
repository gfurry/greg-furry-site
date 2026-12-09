/**
 * GREG FURRY — ZERO-BUILD SITE ENGINE
 * Reads window.SITE_DATA from data.js and powers navigation, hero showcase,
 * photo archive filters/views, lightbox modal, hobbies, bookmarks, and theme toggle.
 */
(function () {
  "use strict";

  const data = window.SITE_DATA;
  if (!data) {
    console.error("SITE_DATA not found. Make sure data.js loads before app.js.");
    return;
  }

  /* ==================== STATE ==================== */
  const state = {
    heroIndex: 0,
    photoCategory: "all",
    photoView: "grid",
    bookmarkCategory: "all",
    bookmarkQuery: "",
    lightboxItems: [],
    lightboxIndex: 0
  };

  /* ==================== HELPERS ==================== */
  const $ = (sel) => document.querySelector(sel);
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  /* Clean Swiss geometric SVG icons for Hobbies */
  const ICONS = {
    cycling:
      '<svg class="hobby-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="9.5" cy="24.5" r="6"/><circle cx="26.5" cy="24.5" r="6"/><path d="M9.5 24.5L15 13h7.5l4 11.5M15 13l-2.5-3.5M12 9.5h5M21 10h4.5l1 3M15 13l3.5 11.5h-9"/></svg>',
    mountains:
      '<svg class="hobby-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 29L13.5 10l6 10.5L23.5 14 33 29H3z"/><path d="M10.5 15.5l3 2 3-2"/></svg>',
    sailing:
      '<svg class="hobby-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 5v20M18 6l11 16H18M18 10L9 22h9M5 26h26l-3.5 4h-19L5 26z"/></svg>',
    automotive:
      '<svg class="hobby-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 22l3-8h13l6 4.5 4 1.5v4h-3M5 22v2h3"/><circle cx="11" cy="24.5" r="3"/><circle cx="25.5" cy="24.5" r="3"/><path d="M14 24.5h8.5M12 14l2 4h10"/></svg>',
    camera:
      '<svg class="hobby-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="28" height="19"/><path d="M12 10l2.2-3.5h7.6L24 10"/><circle cx="18" cy="19.5" r="5.5"/><circle cx="27" cy="14" r="1.2" fill="currentColor"/></svg>',
    spark:
      '<svg class="hobby-icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M18 4v28M4 18h28M8.5 8.5l19 19M27.5 8.5l-19 19"/></svg>'
  };

  /* ==================== THEME TOGGLE ==================== */
  function initTheme() {
    const saved = localStorage.getItem("gf-theme");
    const theme = saved === "darkroom" ? "darkroom" : "paper";
    applyTheme(theme);

    $("#theme-toggle").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "darkroom" ? "paper" : "darkroom";
      applyTheme(next);
      localStorage.setItem("gf-theme", next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $("#theme-label").textContent = theme === "darkroom" ? "PAPER" : "DARKROOM";
  }

  /* ==================== MOBILE MENU ==================== */
  function initMobileNav() {
    const toggle = $("#menu-toggle");
    const nav = $("#mobile-nav");

    toggle.addEventListener("click", () => {
      const open = !nav.hidden;
      nav.hidden = open;
      toggle.setAttribute("aria-expanded", String(!open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ==================== PROFILE & HERO ==================== */
  function renderProfileAndHero() {
    const { profile, stats } = { profile: data.profile, stats: data.profile.stats };

    $("#brand-monogram").textContent = profile.monogram;
    $("#brand-name").textContent = `${profile.firstName} ${profile.lastName}`;
    $("#brand-location").textContent = profile.location.toUpperCase();
    $("#hero-coords").textContent = `${profile.coordinates} · ${profile.location.toUpperCase()}`;
    $("#hero-tagline").textContent = profile.tagline;
    $("#hero-first").textContent = profile.firstName;
    $("#hero-last").textContent = profile.lastName;
    $("#hero-lead").textContent = profile.headlineSub;

    $("#stats-strip").innerHTML = stats
      .map(
        (item) => `
      <div class="stat-cell">
        <div class="stat-value">${esc(item.value)}</div>
        <div class="stat-label">${esc(item.label)}</div>
      </div>`
      )
      .join("");

    renderHeroPips();
    updateHeroSlide(0);

    $("#hero-prev").addEventListener("click", () => {
      const next = (state.heroIndex - 1 + data.heroSlides.length) % data.heroSlides.length;
      updateHeroSlide(next);
    });

    $("#hero-next").addEventListener("click", () => {
      const next = (state.heroIndex + 1) % data.heroSlides.length;
      updateHeroSlide(next);
    });

    const openHeroLightbox = () => {
      const slides = data.heroSlides.map((s) => ({
        title: s.title,
        eyebrow: `${s.category} · ${s.year}`,
        description: s.caption,
        image: s.image,
        sourceUrl: s.sourceUrl,
        sourceLabel: "OPEN ON FLICKR ↗"
      }));
      openLightbox(slides, state.heroIndex);
    };

    $("#hero-frame").addEventListener("click", openHeroLightbox);
    $("#hero-frame").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHeroLightbox();
      }
    });
  }

  function renderHeroPips() {
    const container = $("#hero-pips");
    container.innerHTML = data.heroSlides
      .map(
        (slide, idx) => `
      <button type="button" class="hero-pip ${idx === 0 ? "is-active" : ""}" data-slide="${idx}" aria-label="Show ${esc(slide.title)}"></button>`
      )
      .join("");

    container.querySelectorAll(".hero-pip").forEach((pip) => {
      pip.addEventListener("click", () => updateHeroSlide(Number(pip.dataset.slide)));
    });
  }

  function updateHeroSlide(index) {
    state.heroIndex = index;
    const slide = data.heroSlides[index];
    const total = String(data.heroSlides.length).padStart(2, "0");

    $("#hero-image").src = slide.image;
    $("#hero-image").alt = slide.title;
    $("#hero-slide-index").textContent = `${slide.index} / ${total}`;
    $("#hero-slide-cat").textContent = `${slide.category} · ${slide.year}`;
    $("#hero-slide-title").textContent = slide.title;
    $("#hero-slide-desc").textContent = slide.caption;

    document.querySelectorAll(".hero-pip").forEach((pip, idx) => {
      pip.classList.toggle("is-active", idx === index);
    });
  }

  /* ==================== 01 / ABOUT & LINEAGE ==================== */
  function renderAbout() {
    $("#bio-paragraphs").innerHTML = data.profile.bioParagraphs.map((p) => `<p>${esc(p)}</p>`).join("");

    $("#about-social-links").innerHTML = data.profile.socialLinks
      .map((link) => {
        const isExternal = /^https?:\/\//.test(link.url);
        const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : "";
        const href = link.placeholder ? "#how-to-update" : link.url;
        return `
        <a class="social-tile ${link.placeholder ? "is-placeholder" : ""}" href="${esc(href)}" ${attrs}>
          <span class="social-tile-label">
            <span>${esc(link.label)}</span>
            <span aria-hidden="true">${link.placeholder ? "+" : "↗"}</span>
          </span>
          <span class="social-tile-meta">${esc(link.meta)}</span>
        </a>`;
      })
      .join("");

    const { lineage } = data;
    $("#lineage-photo").src = lineage.photo;
    $("#lineage-eyebrow").textContent = lineage.eyebrow;
    $("#lineage-title").textContent = lineage.title;
    $("#lineage-story").textContent = lineage.story;
    $("#kit-table").innerHTML = lineage.kit
      .map(
        (row) => `
      <div class="kit-row">
        <dt>${esc(row.label)}</dt>
        <dd>${esc(row.value)}</dd>
      </div>`
      )
      .join("");

    const openLineage = () =>
      openLightbox(
        [
          {
            title: "A thousand stories — Uncle Wally’s Nikon S3",
            eyebrow: lineage.eyebrow,
            description: lineage.story,
            image: lineage.photo,
            sourceUrl: lineage.photoUrl,
            sourceLabel: "OPEN ON FLICKR ↗"
          }
        ],
        0
      );

    $("#lineage-media").addEventListener("click", openLineage);
    $("#lineage-media").addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLineage();
      }
    });
  }

  /* ==================== 02 / PHOTOGRAPHY ==================== */
  function getFilteredPhotos() {
    if (state.photoCategory === "all") return data.photos;
    return data.photos.filter((p) => p.category === state.photoCategory);
  }

  function renderPhotoFilters() {
    const container = $("#photo-filters");
    container.innerHTML = data.photoCategories
      .map((cat) => {
        const count =
          cat.id === "all"
            ? data.photos.length
            : data.photos.filter((p) => p.category === cat.id).length;
        const active = cat.id === state.photoCategory;
        return `
        <button type="button" class="filter-btn ${active ? "is-active" : ""}" data-cat="${esc(cat.id)}" role="tab" aria-selected="${active}">
          <span>${esc(cat.label)}</span>
          <span class="filter-count">${String(count).padStart(2, "0")}</span>
        </button>`;
      })
      .join("");

    container.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.photoCategory = btn.dataset.cat;
        renderPhotoFilters();
        renderPhotos();
      });
    });
  }

  function renderPhotos() {
    const gallery = $("#photo-gallery");
    gallery.setAttribute("data-view", state.photoView);
    const items = getFilteredPhotos();

    gallery.innerHTML = items
      .map((photo, idx) => {
        const sizeClass =
          photo.orientation === "wide"
            ? "is-wide"
            : photo.orientation === "portrait"
            ? "is-portrait"
            : "";
        return `
        <article class="photo-card ${sizeClass}" tabindex="0" role="button" data-idx="${idx}" aria-label="Open ${esc(photo.title)} in lightbox">
          <div class="photo-thumb">
            <img src="${esc(photo.image)}" alt="${esc(photo.title)}" loading="lazy" />
            <span class="photo-overlay-pill">INSPECT ↗</span>
          </div>
          <div class="photo-meta">
            <div class="photo-meta-top">
              <span class="photo-cat">${esc(photo.categoryLabel)}</span>
              <span>${esc(photo.year)}</span>
            </div>
            <h3 class="photo-title">${esc(photo.title)}</h3>
            <div class="photo-loc">${esc(photo.location)} · ${esc(photo.album)}</div>
          </div>
        </article>`;
      })
      .join("");

    const lightboxPayload = items.map((p) => ({
      title: p.title,
      eyebrow: `${p.categoryLabel} · ${p.location} · ${p.year}`,
      description: `${p.description} (Album: ${p.album})`,
      image: p.image,
      sourceUrl: p.sourceUrl,
      sourceLabel: `OPEN ON ${p.source.toUpperCase()} ↗`
    }));

    gallery.querySelectorAll(".photo-card").forEach((card) => {
      const open = () => openLightbox(lightboxPayload, Number(card.dataset.idx));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function initViewSwitcher() {
    const gridBtn = $("#view-grid-btn");
    const indexBtn = $("#view-index-btn");

    const setView = (view) => {
      state.photoView = view;
      gridBtn.classList.toggle("is-active", view === "grid");
      indexBtn.classList.toggle("is-active", view === "index");
      renderPhotos();
    };

    gridBtn.addEventListener("click", () => setView("grid"));
    indexBtn.addEventListener("click", () => setView("index"));
  }

  function renderAlbums() {
    $("#albums-grid").innerHTML = data.albums
      .map((album) => {
        const isExternal = /^https?:\/\//.test(album.url);
        const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : "";
        return `
        <a class="album-card ${album.isPlaceholder ? "is-placeholder" : ""}" href="${esc(album.url)}" ${attrs}>
          <div class="album-title">
            <span>${esc(album.title)}</span>
            <span aria-hidden="true">${album.isPlaceholder ? "+" : "↗"}</span>
          </div>
          <div class="album-meta">${esc(album.source)} · ${esc(album.count)}</div>
        </a>`;
      })
      .join("");
  }

  /* ==================== 03 / GRAPHIC DESIGN ==================== */
  function renderDesign() {
    $("#design-quote").textContent = data.designIntro.quote;
    $("#design-subnote").textContent = data.designIntro.subnote;

    const grid = $("#design-grid");
    grid.innerHTML = data.designProjects
      .map(
        (proj, idx) => `
      <article class="design-card" tabindex="0" role="button" data-idx="${idx}" aria-label="Inspect ${esc(proj.title)}">
        <div class="design-plate">
          <span class="design-index-badge">${esc(proj.index)}</span>
          <img src="${esc(proj.image)}" alt="${esc(proj.title)}" loading="lazy" />
        </div>
        <div class="design-card-body">
          <span class="design-discipline">${esc(proj.discipline)}</span>
          <h3 class="design-card-title">${esc(proj.title)}</h3>
          <p class="design-card-desc">${esc(proj.description)}</p>
          <div class="design-card-foot">
            <span>${esc(proj.client)}</span>
            <span>INSPECT ↗</span>
          </div>
        </div>
      </article>`
      )
      .join("");

    const payload = data.designProjects.map((proj) => ({
      title: proj.title,
      eyebrow: `${proj.discipline} · ${proj.client}`,
      description: proj.description,
      image: proj.image,
      sourceUrl: proj.url,
      sourceLabel: "VIEW IN PORTFOLIO ↗"
    }));

    grid.querySelectorAll(".design-card").forEach((card) => {
      const open = () => openLightbox(payload, Number(card.dataset.idx));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    $("#design-archive-list").innerHTML = data.designArchiveList
      .map(
        (row) => `
      <a class="design-archive-row" href="${esc(row.url)}" target="_blank" rel="noopener noreferrer">
        <span class="design-archive-num">${esc(row.index)}</span>
        <span class="design-archive-title">${esc(row.title)}</span>
        <span class="design-archive-meta">${esc(row.meta)}</span>
        <span class="design-archive-note">${esc(row.note)}</span>
        <span class="design-archive-arrow" aria-hidden="true">↗</span>
      </a>`
      )
      .join("");
  }

  /* ==================== 04 / HOBBIES ==================== */
  function renderHobbies() {
    $("#hobbies-grid").innerHTML = data.hobbies
      .map(
        (h) => `
      <article class="hobby-tile">
        <div class="hobby-top">
          <span class="hobby-num">${esc(h.index)}</span>
          ${ICONS[h.icon] || ICONS.spark}
        </div>
        <div class="hobby-sub">${esc(h.subtitle)}</div>
        <h3 class="hobby-title">${esc(h.title)}</h3>
        <p class="hobby-summary">${esc(h.summary)}</p>
        <div class="hobby-tags">
          ${h.tags.map((t) => `<span class="hobby-tag">${esc(t)}</span>`).join("")}
        </div>
      </article>`
      )
      .join("");
  }

  /* ==================== 05 / AROUND THE INTERNET ==================== */
  function renderBookmarkFilters() {
    const container = $("#bookmark-filters");
    container.innerHTML = data.bookmarkCategories
      .map((cat) => {
        const active = cat.id === state.bookmarkCategory;
        return `
        <button type="button" class="filter-btn ${active ? "is-active" : ""}" data-cat="${esc(cat.id)}" role="tab" aria-selected="${active}">
          ${esc(cat.label)}
        </button>`;
      })
      .join("");

    container.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.bookmarkCategory = btn.dataset.cat;
        renderBookmarkFilters();
        renderBookmarks();
      });
    });
  }

  function renderBookmarks() {
    const q = state.bookmarkQuery.trim().toLowerCase();
    const filtered = data.bookmarks.filter((item) => {
      const catOk = state.bookmarkCategory === "all" || item.category === state.bookmarkCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });

    $("#links-count").textContent = `${filtered.length} / ${data.bookmarks.length} LINKS`;

    const list = $("#bookmarks-list");
    if (!filtered.length) {
      list.innerHTML = `<div class="empty-state">No bookmarks match “${esc(state.bookmarkQuery)}”. Try another keyword or switch back to ALL LINKS.</div>`;
      return;
    }

    list.innerHTML = filtered
      .map(
        (b) => `
      <a class="bookmark-row" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">
        <span class="bookmark-id">${esc(b.id)}</span>
        <div>
          <span class="bookmark-title">${esc(b.title)}</span>
          <span class="bookmark-domain">${esc(b.domain)}</span>
        </div>
        <p class="bookmark-note">${esc(b.note)}</p>
        <span class="bookmark-cat">${esc(b.categoryLabel)}</span>
        <span class="bookmark-arrow" aria-hidden="true">↗</span>
      </a>`
      )
      .join("");
  }

  function initBookmarkSearch() {
    $("#bookmark-search").addEventListener("input", (e) => {
      state.bookmarkQuery = e.target.value;
      renderBookmarks();
    });
  }

  /* ==================== FOOTER ==================== */
  function renderFooter() {
    $("#current-year").textContent = String(new Date().getFullYear());
    const verBadge = $("#site-version-badge");
    if (verBadge && data.siteVersion) {
      verBadge.textContent = `${data.siteVersion} · CHANGELOG ↗`;
    }
    $("#footer-links").innerHTML = data.profile.socialLinks
      .map((link) => {
        const isExternal = /^https?:\/\//.test(link.url);
        const attrs = isExternal ? 'target="_blank" rel="noopener noreferrer"' : "";
        const href = link.placeholder ? "#how-to-update" : link.url;
        return `
        <li>
          <a href="${esc(href)}" ${attrs}>
            <span>${esc(link.label)}</span>
            <span aria-hidden="true">${link.placeholder ? "+" : "↗"}</span>
          </a>
        </li>`;
      })
      .join("");
  }

  /* ==================== LIGHTBOX ==================== */
  function openLightbox(items, startIndex) {
    state.lightboxItems = items;
    state.lightboxIndex = startIndex;
    updateLightboxContent();

    const lb = $("#lightbox");
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    $("#lightbox-close").focus();
  }

  window.openSiteLightbox = openLightbox;

  function closeLightbox() {
    $("#lightbox").hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    if (state.lightboxItems.length <= 1) return;
    state.lightboxIndex =
      (state.lightboxIndex + delta + state.lightboxItems.length) % state.lightboxItems.length;
    updateLightboxContent();
  }

  function updateLightboxContent() {
    const item = state.lightboxItems[state.lightboxIndex];
    const curr = String(state.lightboxIndex + 1).padStart(2, "0");
    const total = String(state.lightboxItems.length).padStart(2, "0");

    $("#lightbox-counter").textContent = `${curr} / ${total}`;
    $("#lightbox-img").src = item.image;
    $("#lightbox-img").alt = item.title;
    $("#lightbox-eyebrow").textContent = item.eyebrow;
    $("#lightbox-title").textContent = item.title;
    $("#lightbox-desc").textContent = item.description;

    const srcLink = $("#lightbox-source-link");
    if (item.sourceUrl) {
      srcLink.href = item.sourceUrl;
      srcLink.textContent = item.sourceLabel || "OPEN ORIGINAL ↗";
      srcLink.style.display = "inline-block";
    } else {
      srcLink.style.display = "none";
    }

    const showNav = state.lightboxItems.length > 1;
    $("#lightbox-prev").style.visibility = showNav ? "visible" : "hidden";
    $("#lightbox-next").style.visibility = showNav ? "visible" : "hidden";
  }

  function initLightbox() {
    $("#lightbox-close").addEventListener("click", closeLightbox);
    $("#lightbox-backdrop").addEventListener("click", closeLightbox);
    $("#lightbox-prev").addEventListener("click", () => stepLightbox(-1));
    $("#lightbox-next").addEventListener("click", () => stepLightbox(1));

    document.addEventListener("keydown", (e) => {
      if ($("#lightbox").hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    });
  }

  /* ==================== ACTIVE SECTION SPY ==================== */
  function initScrollSpy() {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".site-nav a");
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((a) => {
            a.classList.toggle("is-current", a.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* ==================== BOOT ==================== */
  initTheme();
  initMobileNav();
  renderProfileAndHero();
  renderAbout();
  renderPhotoFilters();
  renderPhotos();
  initViewSwitcher();
  renderAlbums();
  renderDesign();
  renderHobbies();
  renderBookmarkFilters();
  renderBookmarks();
  initBookmarkSearch();
  renderFooter();
  initLightbox();
  initScrollSpy();
})();
