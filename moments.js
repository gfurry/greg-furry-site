/**
 * GREG FURRY — PHOTO OF THE MOMENT + VOICE MEMO (PUBLIC FEED)
 * Loads live dispatches from Cloud Firestore (collection: `moments`) and
 * lazily fetches attached voice memos (`momentAudio/{id}`) when the visitor presses Play.
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const cfg = window.FIREBASE_CONFIG;
const container = document.getElementById("moment-stage");

if (container && cfg && cfg.apiKey) {
  let db;
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(cfg);
    db = getFirestore(app);
  } catch (err) {
    console.warn("Firebase init skipped:", err);
  }

  const audioCache = new Map();
  let moments = [];
  let activeIndex = 0;
  let currentAudio = null;
  let rafId = null;

  const esc = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, "0")}`;
  }

  function formatDate(ts) {
    if (!ts) return "RECENT";
    const d = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
    if (Number.isNaN(d.getTime())) return "RECENT";
    return d
      .toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric"
      })
      .toUpperCase();
  }

  function stopAudio() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
  }

  /* Deterministic Swiss waveform bar heights per moment id */
  function generateBars(seedStr) {
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++) {
      seed = (seed * 31 + seedStr.charCodeAt(i)) % 9973;
    }
    const bars = [];
    for (let i = 0; i < 32; i++) {
      seed = (seed * 16807) % 2147483647;
      const h = 22 + (seed % 74);
      bars.push(h);
    }
    return bars;
  }

  function renderEmptyState(setupNotice) {
    container.innerHTML = `
      <div class="moment-empty">
        <div class="moment-empty-visual">
          <div class="moment-empty-badge">● STANDBY</div>
          <div class="moment-empty-graphic" aria-hidden="true">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <p class="mono-eyebrow">PHOTO + VOICE MEMO READY</p>
        </div>
        <div class="moment-empty-copy">
          <p class="mono-eyebrow accent-text">FIELD DISPATCH · FROM THE PHONE</p>
          <h3 class="moment-title">First Moment Coming Soon</h3>
          <p class="moment-caption">
            This live slot is wired for quick dispatches straight from Greg’s phone — a candid photo of the moment paired with a short voice memo you can play right here.
          </p>
          ${setupNotice ? `<p class="moment-setup-note">${esc(setupNotice)}</p>` : ""}
          <div class="moment-empty-actions">
            <a href="post.html" class="btn btn-primary">
              <span>POST FROM PHONE</span>
              <span aria-hidden="true">→</span>
            </a>
            <a href="versions.html" class="btn btn-outline">
              <span>VIEW VERSIONS</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>`;
  }

  function renderActiveMoment() {
    stopAudio();
    const m = moments[activeIndex];
    if (!m) {
      renderEmptyState();
      return;
    }

    const bars = generateBars(m.id || m.title || "moment");
    const dateLabel = formatDate(m.createdAt);
    const locLabel = m.location ? ` · ${m.location.toUpperCase()}` : "";
    const durationText = formatTime(m.audioDuration || 0);

    const audioHtml = m.hasAudio
      ? `
        <div class="voice-player" id="voice-player" data-moment-id="${esc(m.id)}">
          <button type="button" class="voice-play-btn" id="voice-play-btn" aria-label="Play voice memo">
            <span id="voice-play-icon">▶</span>
          </button>
          <div class="voice-track-col">
            <div class="voice-track-top">
              <span class="mono-tag accent-text" id="voice-status">VOICE MEMO ATTACHED</span>
              <span class="mono-tag" id="voice-time">0:00 / ${durationText}</span>
            </div>
            <div class="voice-bars" id="voice-bars" role="slider" tabindex="0" aria-label="Voice memo progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
              ${bars
                .map(
                  (h, idx) =>
                    `<span class="voice-bar" data-bar="${idx}" style="height:${h}%"></span>`
                )
                .join("")}
            </div>
          </div>
        </div>`
      : `
        <div class="voice-player voice-player-muted">
          <span class="mono-eyebrow">STILL FRAME · NO VOICE MEMO ATTACHED</span>
        </div>`;

    const stripHtml =
      moments.length > 1
        ? `
        <div class="moment-strip" aria-label="Recent moments">
          ${moments
            .map(
              (item, idx) => `
            <button type="button" class="moment-chip ${idx === activeIndex ? "is-active" : ""}" data-moment-idx="${idx}">
              <img src="${esc(item.photoDataUrl)}" alt="${esc(item.title || "Moment")}" loading="lazy" />
              <span class="moment-chip-meta">
                <span class="moment-chip-title">${esc(item.title || "Untitled Moment")}</span>
                <span class="moment-chip-date">${formatDate(item.createdAt)}${item.hasAudio ? " · ● AUDIO" : ""}</span>
              </span>
            </button>`
            )
            .join("")}
        </div>`
        : "";

    container.innerHTML = `
      <div class="moment-grid">
        <div class="moment-photo-frame" id="moment-photo-frame" role="button" tabindex="0" aria-label="Inspect photo of the moment">
          <img src="${esc(m.photoDataUrl)}" alt="${esc(m.title || "Photo of the moment")}" />
          <div class="hero-frame-badge">
            <span>● ${dateLabel}${esc(locLabel)}</span>
            <span>INSPECT ↗</span>
          </div>
        </div>

        <div class="moment-details">
          <div class="moment-details-top">
            <span class="mono-tag accent-text">● DISPATCH ${String(activeIndex + 1).padStart(2, "0")} / ${String(moments.length).padStart(2, "0")}</span>
            <a href="post.html" class="mono-link">POST NEW ↗</a>
          </div>

          <h3 class="moment-title">${esc(m.title || "Photo of the Moment")}</h3>
          ${m.caption ? `<p class="moment-caption">${esc(m.caption)}</p>` : ""}

          ${audioHtml}

          <div class="moment-foot-meta">
            <span>SHOT ON PHONE · ${dateLabel}</span>
            ${m.location ? `<span>${esc(m.location)}</span>` : ""}
          </div>
        </div>
      </div>
      ${stripHtml}
    `;

    /* Lightbox inspection via global helper exposed by app.js */
    const openZoom = () => {
      if (typeof window.openSiteLightbox === "function") {
        window.openSiteLightbox(
          moments.map((item) => ({
            title: item.title || "Photo of the Moment",
            eyebrow: `PHOTO OF THE MOMENT · ${formatDate(item.createdAt)}${item.location ? ` · ${item.location}` : ""}`,
            description: item.caption || "Posted directly from Greg's phone.",
            image: item.photoDataUrl,
            sourceUrl: "post.html",
            sourceLabel: "POST NEW MOMENT ↗"
          })),
          activeIndex
        );
      }
    };

    const frame = document.getElementById("moment-photo-frame");
    frame.addEventListener("click", openZoom);
    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openZoom();
      }
    });

    /* Recent moments switcher */
    container.querySelectorAll(".moment-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        activeIndex = Number(chip.dataset.momentIdx);
        renderActiveMoment();
      });
    });

    /* Wire voice memo player */
    if (m.hasAudio) {
      wireVoicePlayer(m);
    }
  }

  function wireVoicePlayer(m) {
    const playBtn = document.getElementById("voice-play-btn");
    const playIcon = document.getElementById("voice-play-icon");
    const statusEl = document.getElementById("voice-status");
    const timeEl = document.getElementById("voice-time");
    const barsEl = document.getElementById("voice-bars");
    const barNodes = Array.from(barsEl.querySelectorAll(".voice-bar"));

    function paintProgress() {
      if (!currentAudio) return;
      const dur = Number.isFinite(currentAudio.duration) && currentAudio.duration > 0
        ? currentAudio.duration
        : m.audioDuration || 1;
      const pct = Math.min(1, Math.max(0, currentAudio.currentTime / dur));
      const lit = Math.round(pct * barNodes.length);
      barNodes.forEach((node, i) => node.classList.toggle("is-played", i < lit));
      barsEl.setAttribute("aria-valuenow", String(Math.round(pct * 100)));
      timeEl.textContent = `${formatTime(currentAudio.currentTime)} / ${formatTime(dur)}`;

      if (!currentAudio.paused && !currentAudio.ended) {
        rafId = requestAnimationFrame(paintProgress);
      }
    }

    async function ensureAudio() {
      if (currentAudio) return currentAudio;
      statusEl.textContent = "LOADING VOICE MEMO…";

      let audioDataUrl = audioCache.get(m.id);
      if (!audioDataUrl) {
        const snap = await getDoc(doc(db, "momentAudio", m.id));
        if (!snap.exists() || !snap.data().audioDataUrl) {
          throw new Error("Voice memo file unavailable.");
        }
        audioDataUrl = snap.data().audioDataUrl;
        audioCache.set(m.id, audioDataUrl);
      }

      const audio = new Audio(audioDataUrl);
      audio.preload = "auto";
      audio.addEventListener("ended", () => {
        playIcon.textContent = "▶";
        statusEl.textContent = "VOICE MEMO · REPLAY";
        barNodes.forEach((node) => node.classList.remove("is-played"));
        timeEl.textContent = `0:00 / ${formatTime(audio.duration || m.audioDuration || 0)}`;
        if (rafId) cancelAnimationFrame(rafId);
      });
      currentAudio = audio;
      return audio;
    }

    playBtn.addEventListener("click", async () => {
      try {
        const audio = await ensureAudio();
        if (audio.paused) {
          await audio.play();
          playIcon.textContent = "❚❚";
          statusEl.textContent = "PLAYING VOICE MEMO";
          paintProgress();
        } else {
          audio.pause();
          playIcon.textContent = "▶";
          statusEl.textContent = "PAUSED";
          if (rafId) cancelAnimationFrame(rafId);
        }
      } catch (err) {
        console.error(err);
        statusEl.textContent = "AUDIO UNAVAILABLE";
      }
    });

    barsEl.addEventListener("click", async (e) => {
      if (!currentAudio) return;
      const rect = barsEl.getBoundingClientRect();
      const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const dur = Number.isFinite(currentAudio.duration) && currentAudio.duration > 0
        ? currentAudio.duration
        : m.audioDuration || 0;
      if (dur > 0) {
        currentAudio.currentTime = pct * dur;
        paintProgress();
      }
    });
  }

  async function loadMoments() {
    if (!db) {
      renderEmptyState();
      return;
    }
    try {
      const q = query(collection(db, "moments"), orderBy("createdAt", "desc"), limit(8));
      const snapshot = await getDocs(q);
      moments = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (!moments.length) {
        renderEmptyState();
      } else {
        activeIndex = 0;
        renderActiveMoment();
      }
    } catch (err) {
      console.warn("Moments feed not ready yet:", err?.code || err?.message);
      renderEmptyState();
    }
  }

  loadMoments();
}
