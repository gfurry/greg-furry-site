/**
 * GREG FURRY — ZERO-BUILD SITE ENGINE (v1.4.0)
 * Reads window.SITE_DATA from data.js and powers:
 * - Dual-layer crossfade Hero Slideshow with auto-play, progress pips, and swipe
 * - Filterable Photography archive (GRID, INDEX, and inline SLIDESHOW with filmstrip)
 * - Graphic Design dark exhibition (GRID and inline SLIDESHOW with filmstrip)
 * - Full-screen Cinema Lightbox Slideshow (auto-play, speed toggle, preloading, filmstrip, Spacebar/arrows/swipe)
 * - Hobbies matrix, searchable Around the Internet bookmarks, and Paper/Darkroom theme toggle
 */
(function () {
  "use strict";

  const data = window.SITE_DATA;
  if (!data) {
    console.error("SITE_DATA not found. Make sure data.js loads before app.js.");
    return;
  }

  const SPEEDS = [4000, 5500, 8000];
  const basePhotos = [...data.photos];
  const baseDesignProjects = [...data.designProjects];

  /* ==================== STATE ==================== */
  const state = {
    heroIndex: 0,
    heroPlaying: true,
    heroLayerA: true,
    heroTimer: null,
    heroHover: false,

    photoCategory: "all",
    photoView: "grid",
    photoShow: null,

    designView: "grid",
    designShow: null,

    bookmarkCategory: "all",
    bookmarkQuery: "",

    lbItems: [],
    lbIndex: 0,
    lbPlaying: false,
    lbSpeedIdx: 1,
    lbLayerA: true,
    lbTimer: null
  };

  /* ==================== HELPERS ==================== */
  const $ = (sel) => document.querySelector(sel);
  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function preloadImage(url) {
    if (!url) return;
    const img = new Image();
    img.src = url;
  }

  function attachSwipe(el, onLeft, onRight) {
    let startX = 0;
    let startY = 0;
    el.addEventListener(
      "touchstart",
      (e) => {
        if (!e.touches[0]) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      },
      { passive: true }
    );
    el.addEventListener(
      "touchend",
      (e) => {
        if (!e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) onLeft();
          else onRight();
        }
      },
      { passive: true }
    );
  }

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

  /* ==================== REUSABLE INLINE EXHIBITION SLIDESHOW ==================== */
  function createInlineSlideshow(container, items, { isDark = false } = {}) {
    let idx = 0;
    let playing = true;
    let speedIdx = 1;
    let layerA = true;
    let timer = null;

    if (!items.length) {
      container.innerHTML = `<div class="empty-state">No frames in this selection.</div>`;
      return { destroy() {} };
    }

    container.innerHTML = `
      <div class="show-progress-track" aria-hidden="true">
        <div class="show-progress-bar"></div>
      </div>
      <div class="show-stage" role="button" tabindex="0" aria-label="Expand slideshow in fullscreen lightbox">
        <button type="button" class="show-arrow show-arrow-prev" aria-label="Previous slide">←</button>
        <img class="show-img-layer is-visible" data-layer="a" src="" alt="" />
        <img class="show-img-layer" data-layer="b" src="" alt="" />
        <button type="button" class="show-arrow show-arrow-next" aria-label="Next slide">→</button>
      </div>
      <div class="show-deck">
        <div class="show-deck-info">
          <div class="mono-eyebrow accent-text" data-role="eyebrow"></div>
          <h3 class="show-title" data-role="title"></h3>
          <p class="show-desc" data-role="desc"></p>
        </div>
        <div class="show-controls">
          <span class="mono-tag" data-role="counter">01 / ${String(items.length).padStart(2, "0")}</span>
          <button type="button" class="show-ctrl-btn is-active" data-role="play">❚❚ PAUSE</button>
          <button type="button" class="show-ctrl-btn" data-role="speed">5.5S</button>
          <button type="button" class="show-ctrl-btn" data-role="expand">⛶ FULLSCREEN</button>
          <a href="#" target="_blank" rel="noopener noreferrer" class="show-ctrl-btn" data-role="source">FLICKR ↗</a>
        </div>
      </div>
      <div class="show-filmstrip" role="tablist" aria-label="Slide thumbnails">
        ${items
          .map(
            (it, i) => `
          <button type="button" class="filmstrip-thumb ${i === 0 ? "is-active" : ""}" data-idx="${i}" aria-label="${esc(it.title)}">
            <img src="${esc(it.image)}" alt="${esc(it.title)}" loading="lazy" />
          </button>`
          )
          .join("")}
      </div>
    `;

    const progressEl = container.querySelector(".show-progress-bar");
    const stageEl = container.querySelector(".show-stage");
    const imgA = container.querySelector('[data-layer="a"]');
    const imgB = container.querySelector('[data-layer="b"]');
    const eyebrowEl = container.querySelector('[data-role="eyebrow"]');
    const titleEl = container.querySelector('[data-role="title"]');
    const descEl = container.querySelector('[data-role="desc"]');
    const counterEl = container.querySelector('[data-role="counter"]');
    const playBtn = container.querySelector('[data-role="play"]');
    const speedBtn = container.querySelector('[data-role="speed"]');
    const expandBtn = container.querySelector('[data-role="expand"]');
    const sourceLink = container.querySelector('[data-role="source"]');
    const stripEl = container.querySelector(".show-filmstrip");
    const thumbBtns = Array.from(stripEl.querySelectorAll(".filmstrip-thumb"));

    function restartProgress() {
      progressEl.classList.remove("is-running");
      progressEl.style.setProperty("--show-duration", `${SPEEDS[speedIdx]}ms`);
      void progressEl.offsetWidth;
      if (playing) progressEl.classList.add("is-running");
    }

    function stopTimer() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }

    function scheduleNext() {
      stopTimer();
      restartProgress();
      if (!playing || items.length <= 1) return;
      timer = setTimeout(() => {
        showSlide((idx + 1) % items.length);
      }, SPEEDS[speedIdx]);
    }

    function showSlide(nextIndex, instant = false) {
      idx = (nextIndex + items.length) % items.length;
      const item = items[idx];
      const total = String(items.length).padStart(2, "0");
      const curr = String(idx + 1).padStart(2, "0");

      if (instant) {
        imgA.src = item.image;
        imgA.alt = item.title;
        imgA.classList.add("is-visible");
        imgB.classList.remove("is-visible");
        layerA = true;
      } else {
        const incoming = layerA ? imgB : imgA;
        const outgoing = layerA ? imgA : imgB;
        incoming.src = item.image;
        incoming.alt = item.title;
        incoming.classList.add("is-visible");
        outgoing.classList.remove("is-visible");
        layerA = !layerA;
      }

      eyebrowEl.textContent = item.eyebrow;
      titleEl.textContent = item.title;
      descEl.textContent = item.description;
      counterEl.textContent = `${curr} / ${total}`;
      sourceLink.href = item.sourceUrl || "#";
      sourceLink.style.display = item.sourceUrl ? "inline-block" : "none";

      thumbBtns.forEach((btn, i) => btn.classList.toggle("is-active", i === idx));
      const activeThumb = thumbBtns[idx];
      if (activeThumb) {
        const left = activeThumb.offsetLeft - stripEl.clientWidth / 2 + activeThumb.clientWidth / 2;
        stripEl.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }

      // Preload neighbors for zero-lag stepping
      preloadImage(items[(idx + 1) % items.length].image);
      preloadImage(items[(idx - 1 + items.length) % items.length].image);

      scheduleNext();
    }

    function setPlaying(nextPlaying) {
      playing = nextPlaying;
      playBtn.textContent = playing ? "❚❚ PAUSE" : "▶ PLAY";
      playBtn.classList.toggle("is-active", playing);
      scheduleNext();
    }

    container.querySelector(".show-arrow-prev").addEventListener("click", (e) => {
      e.stopPropagation();
      showSlide(idx - 1);
    });
    container.querySelector(".show-arrow-next").addEventListener("click", (e) => {
      e.stopPropagation();
      showSlide(idx + 1);
    });
    playBtn.addEventListener("click", () => setPlaying(!playing));
    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      speedBtn.textContent = `${(SPEEDS[speedIdx] / 1000).toFixed(SPEEDS[speedIdx] % 1000 ? 1 : 0)}S`;
      scheduleNext();
    });

    const openFullscreen = () => {
      setPlaying(false);
      openLightbox(items, idx, true, true);
    };
    expandBtn.addEventListener("click", openFullscreen);
    stageEl.addEventListener("click", openFullscreen);
    stageEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openFullscreen();
      }
    });

    thumbBtns.forEach((btn) => {
      btn.addEventListener("click", () => showSlide(Number(btn.dataset.idx)));
    });

    attachSwipe(
      stageEl,
      () => showSlide(idx + 1),
      () => showSlide(idx - 1)
    );

    showSlide(0, true);

    return {
      destroy() {
        stopTimer();
      }
    };
  }

  /* ==================== PROFILE & HERO CROSSFADE SLIDESHOW ==================== */
  function renderProfileAndHero() {
    const profile = data.profile;
    const stats = profile.stats;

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

    const HERO_DURATION = 5500;
    const stage = $("#hero-stage");
    stage.style.setProperty("--hero-duration", `${HERO_DURATION}ms`);

    renderHeroPips();
    updateHeroSlide(0, true);
    syncHeroAutoplay();

    $("#hero-prev").addEventListener("click", () => {
      updateHeroSlide((state.heroIndex - 1 + data.heroSlides.length) % data.heroSlides.length);
    });

    $("#hero-next").addEventListener("click", () => {
      updateHeroSlide((state.heroIndex + 1) % data.heroSlides.length);
    });

    $("#hero-play-toggle").addEventListener("click", () => {
      state.heroPlaying = !state.heroPlaying;
      syncHeroAutoplay();
    });

    stage.addEventListener("mouseenter", () => {
      state.heroHover = true;
      stage.classList.add("is-hovered");
      if (state.heroTimer) {
        clearTimeout(state.heroTimer);
        state.heroTimer = null;
      }
    });

    stage.addEventListener("mouseleave", () => {
      state.heroHover = false;
      stage.classList.remove("is-hovered");
      scheduleHeroNext();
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
      openLightbox(slides, state.heroIndex, false);
    };

    const heroFrame = $("#hero-frame");
    heroFrame.addEventListener("click", openHeroLightbox);
    heroFrame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openHeroLightbox();
      }
    });

    attachSwipe(
      heroFrame,
      () => updateHeroSlide((state.heroIndex + 1) % data.heroSlides.length),
      () => updateHeroSlide((state.heroIndex - 1 + data.heroSlides.length) % data.heroSlides.length)
    );
  }

  function syncHeroAutoplay() {
    const stage = $("#hero-stage");
    const btn = $("#hero-play-toggle");
    stage.classList.toggle("is-playing", state.heroPlaying);
    btn.textContent = state.heroPlaying ? "❚❚" : "▶";
    btn.setAttribute("aria-label", state.heroPlaying ? "Pause hero slideshow" : "Play hero slideshow");
    scheduleHeroNext();
  }

  function scheduleHeroNext() {
    if (state.heroTimer) {
      clearTimeout(state.heroTimer);
      state.heroTimer = null;
    }
    if (!state.heroPlaying || state.heroHover || !$("#lightbox").hidden) return;
    state.heroTimer = setTimeout(() => {
      updateHeroSlide((state.heroIndex + 1) % data.heroSlides.length);
    }, 5500);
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

  function updateHeroSlide(index, instant = false) {
    state.heroIndex = index;
    const slide = data.heroSlides[index];
    const total = String(data.heroSlides.length).padStart(2, "0");

    const imgA = $("#hero-img-a");
    const imgB = $("#hero-img-b");

    if (instant) {
      imgA.src = slide.image;
      imgA.alt = slide.title;
      imgA.classList.add("is-visible");
      imgB.classList.remove("is-visible");
      state.heroLayerA = true;
    } else {
      const incoming = state.heroLayerA ? imgB : imgA;
      const outgoing = state.heroLayerA ? imgA : imgB;
      incoming.src = slide.image;
      incoming.alt = slide.title;
      incoming.classList.add("is-visible");
      outgoing.classList.remove("is-visible");
      state.heroLayerA = !state.heroLayerA;
    }

    $("#hero-slide-index").textContent = `${slide.index} / ${total}`;
    $("#hero-slide-cat").textContent = `${slide.category} · ${slide.year}`;
    $("#hero-slide-title").textContent = slide.title;
    $("#hero-slide-desc").textContent = slide.caption;

    // Reset active pip animation cleanly
    document.querySelectorAll(".hero-pip").forEach((pip, idx) => {
      pip.classList.remove("is-active", "is-done");
      if (idx < index) pip.classList.add("is-done");
      if (idx === index) {
        void pip.offsetWidth;
        pip.classList.add("is-active");
      }
    });

    preloadImage(data.heroSlides[(index + 1) % data.heroSlides.length].image);
    scheduleHeroNext();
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
        0,
        false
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

  function toPhotoLightboxPayload(items) {
    return items.map((p) => ({
      title: p.title,
      eyebrow: `${p.categoryLabel} · ${p.location} · ${p.year}`,
      description: `${p.description} (Album: ${p.album})`,
      image: p.image,
      sourceUrl: p.sourceUrl,
      sourceLabel: `OPEN ON ${p.source.toUpperCase()} ↗`
    }));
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
        const addBtn = $("#photo-add-btn");
        if (addBtn) {
          const targetSec = state.photoCategory === "all" ? "landscapes" : state.photoCategory;
          addBtn.href = `post.html?tab=gallery&section=${encodeURIComponent(targetSec)}`;
        }
        renderPhotoFilters();
        renderPhotos();
      });
    });
  }

  function renderPhotos() {
    const gallery = $("#photo-gallery");
    const slideshowEl = $("#photo-slideshow");
    const items = getFilteredPhotos();
    const payload = toPhotoLightboxPayload(items);

    if (state.photoShow) {
      state.photoShow.destroy();
      state.photoShow = null;
    }

    if (state.photoView === "slideshow") {
      gallery.hidden = true;
      slideshowEl.hidden = false;
      state.photoShow = createInlineSlideshow(slideshowEl, payload, { isDark: false });
      return;
    }

    slideshowEl.hidden = true;
    gallery.hidden = false;
    gallery.setAttribute("data-view", state.photoView);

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

    gallery.querySelectorAll(".photo-card").forEach((card) => {
      const open = () => openLightbox(payload, Number(card.dataset.idx), false);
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
    const slideBtn = $("#view-slideshow-btn");

    const setView = (view) => {
      state.photoView = view;
      gridBtn.classList.toggle("is-active", view === "grid");
      indexBtn.classList.toggle("is-active", view === "index");
      slideBtn.classList.toggle("is-active", view === "slideshow");
      renderPhotos();
    };

    gridBtn.addEventListener("click", () => setView("grid"));
    indexBtn.addEventListener("click", () => setView("index"));
    slideBtn.addEventListener("click", () => setView("slideshow"));

    $("#photo-play-show-btn").addEventListener("click", () => {
      const payload = toPhotoLightboxPayload(getFilteredPhotos());
      if (payload.length) openLightbox(payload, 0, true, false);
    });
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
  function toDesignLightboxPayload() {
    return data.designProjects.map((proj) => ({
      title: proj.title,
      eyebrow: `${proj.discipline} · ${proj.client} · ${proj.year}`,
      description: proj.description,
      image: proj.image,
      sourceUrl: proj.url,
      sourceLabel: "VIEW IN PORTFOLIO ↗"
    }));
  }

  function renderDesign() {
    $("#design-quote").textContent = data.designIntro.quote;
    $("#design-subnote").textContent = data.designIntro.subnote;

    const grid = $("#design-grid");
    const slideshowEl = $("#design-slideshow");
    const payload = toDesignLightboxPayload();

    if (state.designShow) {
      state.designShow.destroy();
      state.designShow = null;
    }

    if (state.designView === "slideshow") {
      grid.hidden = true;
      slideshowEl.hidden = false;
      state.designShow = createInlineSlideshow(slideshowEl, payload, { isDark: true });
    } else {
      slideshowEl.hidden = true;
      grid.hidden = false;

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

      grid.querySelectorAll(".design-card").forEach((card) => {
        const open = () => openLightbox(payload, Number(card.dataset.idx), false);
        card.addEventListener("click", open);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            open();
          }
        });
      });
    }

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

  function initDesignControls() {
    const gridBtn = $("#design-grid-btn");
    const slideBtn = $("#design-slideshow-btn");

    const setView = (view) => {
      state.designView = view;
      gridBtn.classList.toggle("is-active", view === "grid");
      slideBtn.classList.toggle("is-active", view === "slideshow");
      renderDesign();
    };

    gridBtn.addEventListener("click", () => setView("grid"));
    slideBtn.addEventListener("click", () => setView("slideshow"));

    $("#design-play-show-btn").addEventListener("click", () => {
      const payload = toDesignLightboxPayload();
      if (payload.length) openLightbox(payload, 0, true, false);
    });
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

  /* ==================== CINEMA LIGHTBOX SLIDESHOW ==================== */
  function stopLightboxTimer() {
    if (state.lbTimer) {
      clearTimeout(state.lbTimer);
      state.lbTimer = null;
    }
  }

  function syncLightboxProgress() {
    const bar = $("#lightbox-progress-bar");
    bar.classList.remove("is-running");
    bar.style.setProperty("--lb-duration", `${SPEEDS[state.lbSpeedIdx]}ms`);
    void bar.offsetWidth;
    if (state.lbPlaying && state.lbItems.length > 1) {
      bar.classList.add("is-running");
    }
  }

  function scheduleLightboxNext() {
    stopLightboxTimer();
    syncLightboxProgress();
    if (!state.lbPlaying || state.lbItems.length <= 1) return;
    state.lbTimer = setTimeout(() => {
      stepLightbox(1);
    }, SPEEDS[state.lbSpeedIdx]);
  }

  function setLightboxPlaying(nextPlaying) {
    state.lbPlaying = nextPlaying && state.lbItems.length > 1;
    const btn = $("#lightbox-play-btn");
    btn.textContent = state.lbPlaying ? "❚❚ PAUSE" : "▶ PLAY";
    btn.classList.toggle("is-active", state.lbPlaying);
    scheduleLightboxNext();
  }

  function renderLightboxStrip() {
    const strip = $("#lightbox-strip");
    if (state.lbItems.length <= 1) {
      strip.hidden = true;
      strip.innerHTML = "";
      return;
    }
    strip.innerHTML = state.lbItems
      .map(
        (it, i) => `
      <button type="button" class="filmstrip-thumb ${i === state.lbIndex ? "is-active" : ""}" data-lb-idx="${i}" aria-label="${esc(it.title)}">
        <img src="${esc(it.image)}" alt="${esc(it.title)}" loading="lazy" />
      </button>`
      )
      .join("");

    strip.querySelectorAll(".filmstrip-thumb").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lbIndex = Number(btn.dataset.lbIdx);
        updateLightboxContent(false);
      });
    });
  }

  function toggleNativeFullscreen() {
    const lb = $("#lightbox");
    if (!document.fullscreenElement) {
      lb.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function syncFullscreenButton() {
    const btn = $("#lightbox-fullscreen-btn");
    if (!btn) return;
    const isFs = Boolean(document.fullscreenElement);
    btn.textContent = isFs ? "✕ EXIT FULL" : "⛶ FULLSCREEN";
    btn.classList.toggle("is-active", isFs);
  }

  function openLightbox(items, startIndex = 0, autoPlay = false, enterNativeFs = false) {
    state.lbItems = items;
    state.lbIndex = startIndex;

    if (state.heroTimer) {
      clearTimeout(state.heroTimer);
      state.heroTimer = null;
    }

    renderLightboxStrip();
    updateLightboxContent(true);

    const lb = $("#lightbox");
    lb.hidden = false;
    document.body.style.overflow = "hidden";

    const multi = items.length > 1;
    $("#lightbox-play-btn").hidden = !multi;
    $("#lightbox-speed-btn").hidden = !multi;
    const stripToggle = $("#lightbox-strip-toggle");
    stripToggle.hidden = !multi;
    // Start with filmstrip collapsed so the photograph takes maximum screen space
    $("#lightbox-strip").hidden = true;
    stripToggle.classList.remove("is-active");

    $("#lightbox-speed-btn").textContent = `${(SPEEDS[state.lbSpeedIdx] / 1000).toFixed(SPEEDS[state.lbSpeedIdx] % 1000 ? 1 : 0)}S`;

    setLightboxPlaying(Boolean(autoPlay && multi));
    syncFullscreenButton();

    if (enterNativeFs && !document.fullscreenElement) {
      lb.requestFullscreen?.().catch(() => {});
    }

    $("#lightbox-close").focus();
  }

  window.openSiteLightbox = openLightbox;

  function closeLightbox() {
    stopLightboxTimer();
    state.lbPlaying = false;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    $("#lightbox").hidden = true;
    document.body.style.overflow = "";
    scheduleHeroNext();
  }

  function stepLightbox(delta) {
    if (state.lbItems.length <= 1) return;
    state.lbIndex = (state.lbIndex + delta + state.lbItems.length) % state.lbItems.length;
    updateLightboxContent(false);
  }

  function updateLightboxContent(instant = false) {
    const item = state.lbItems[state.lbIndex];
    const curr = String(state.lbIndex + 1).padStart(2, "0");
    const total = String(state.lbItems.length).padStart(2, "0");

    $("#lightbox-counter").textContent = `${curr} / ${total}`;

    const imgA = $("#lightbox-img-a");
    const imgB = $("#lightbox-img-b");

    if (instant) {
      imgA.src = item.image;
      imgA.alt = item.title;
      imgA.classList.add("is-visible");
      imgB.classList.remove("is-visible");
      state.lbLayerA = true;
    } else {
      const incoming = state.lbLayerA ? imgB : imgA;
      const outgoing = state.lbLayerA ? imgA : imgB;
      incoming.src = item.image;
      incoming.alt = item.title;
      incoming.classList.add("is-visible");
      outgoing.classList.remove("is-visible");
      state.lbLayerA = !state.lbLayerA;
    }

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

    const showNav = state.lbItems.length > 1;
    $("#lightbox-prev").style.visibility = showNav ? "visible" : "hidden";
    $("#lightbox-next").style.visibility = showNav ? "visible" : "hidden";

    const strip = $("#lightbox-strip");
    strip.querySelectorAll(".filmstrip-thumb").forEach((btn, i) => {
      const isAct = i === state.lbIndex;
      btn.classList.toggle("is-active", isAct);
      if (isAct) {
        const left = btn.offsetLeft - strip.clientWidth / 2 + btn.clientWidth / 2;
        strip.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
      }
    });

    if (showNav) {
      preloadImage(state.lbItems[(state.lbIndex + 1) % state.lbItems.length].image);
      preloadImage(state.lbItems[(state.lbIndex - 1 + state.lbItems.length) % state.lbItems.length].image);
    }

    if (state.lbPlaying) scheduleLightboxNext();
  }

  function initLightbox() {
    $("#lightbox-close").addEventListener("click", closeLightbox);
    $("#lightbox-backdrop").addEventListener("click", closeLightbox);
    $("#lightbox-prev").addEventListener("click", () => stepLightbox(-1));
    $("#lightbox-next").addEventListener("click", () => stepLightbox(1));

    $("#lightbox-play-btn").addEventListener("click", () => {
      setLightboxPlaying(!state.lbPlaying);
    });

    $("#lightbox-speed-btn").addEventListener("click", () => {
      state.lbSpeedIdx = (state.lbSpeedIdx + 1) % SPEEDS.length;
      $("#lightbox-speed-btn").textContent = `${(SPEEDS[state.lbSpeedIdx] / 1000).toFixed(SPEEDS[state.lbSpeedIdx] % 1000 ? 1 : 0)}S`;
      if (state.lbPlaying) scheduleLightboxNext();
    });

    $("#lightbox-strip-toggle").addEventListener("click", () => {
      const strip = $("#lightbox-strip");
      const show = strip.hidden;
      strip.hidden = !show;
      $("#lightbox-strip-toggle").classList.toggle("is-active", show);
    });

    $("#lightbox-fullscreen-btn").addEventListener("click", toggleNativeFullscreen);
    document.addEventListener("fullscreenchange", syncFullscreenButton);

    attachSwipe(
      $("#lightbox-stage"),
      () => stepLightbox(1),
      () => stepLightbox(-1)
    );

    document.addEventListener("keydown", (e) => {
      if ($("#lightbox").hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
      if (e.key === "f" || e.key === "F") toggleNativeFullscreen();
      if (e.key === " ") {
        e.preventDefault();
        setLightboxPlaying(!state.lbPlaying);
      }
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

  /* ==================== MERGE LIVE FIRESTORE GALLERY ITEMS ==================== */
  window.mergeLiveGalleryItems = function (liveItems) {
    if (!Array.isArray(liveItems) || !liveItems.length) return;

    const livePhotos = [];
    const liveDesigns = [];

    for (const item of liveItems) {
      if (!item || !item.image) continue;
      if (item.section === "design") {
        liveDesigns.push({
          title: item.title || "Untitled Design",
          discipline: item.discipline || item.categoryLabel || "GRAPHIC DESIGN",
          client: item.client || item.location || "Personal Study",
          year: item.year || String(new Date().getFullYear()),
          image: item.image,
          url: item.sourceUrl || "post.html?tab=gallery&section=design",
          description: item.description || ""
        });
      } else {
        livePhotos.push({
          id: `live-${item.id}`,
          title: item.title || "Untitled Photo",
          category: item.section || "landscapes",
          categoryLabel: item.categoryLabel || (item.section || "PHOTO").toUpperCase(),
          album: item.album || "Live Studio",
          year: item.year || String(new Date().getFullYear()),
          location: item.location || "Northern Indiana",
          orientation: item.orientation || "landscape",
          image: item.image,
          sourceUrl: item.sourceUrl || "",
          source: item.source || "Upload",
          description: item.description || ""
        });
      }
    }

    if (livePhotos.length) {
      data.photos = [...livePhotos, ...basePhotos];
      renderPhotoFilters();
      renderPhotos();
    }

    if (liveDesigns.length) {
      const merged = [...liveDesigns, ...baseDesignProjects].map((d, i) => ({
        ...d,
        index: String(i + 1).padStart(2, "0")
      }));
      data.designProjects = merged;
      renderDesign();
    }
  };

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
  initDesignControls();
  renderHobbies();
  renderBookmarkFilters();
  renderBookmarks();
  initBookmarkSearch();
  renderFooter();
  initLightbox();
  initScrollSpy();
})();
