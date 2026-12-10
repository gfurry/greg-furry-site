/**
 * GREG FURRY — PUBLISH STUDIO (post.html)
 * Two tabs locked to gfurry@gmail.com:
 *   01 / ADD TO SECTION — Upload single/multiple photos OR paste a Flickr/image link
 *        directly into any Photography section or Graphic Design (Firestore `galleryItems`).
 *   02 / MOMENT + VOICE MEMO — Post Photo of the Moment + recorded voice memo (`moments` + `momentAudio`).
 */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (sel) => document.querySelector(sel);
const OWNER_EMAIL = (window.OWNER_EMAIL || "gfurry@gmail.com").toLowerCase();
const MAX_RECORD_SECONDS = 60;
const MAX_AUDIO_BYTES = 700 * 1024;

const SECTIONS = {
  landscapes: { label: "Landscapes & Travel", badge: "LANDSCAPES & TRAVEL", short: "LANDSCAPES" },
  night: { label: "Night & Weather", badge: "NIGHT & WEATHER", short: "NIGHT" },
  minimal: { label: "Minimal & B&W", badge: "MINIMAL & B&W", short: "MINIMAL" },
  sports: { label: "Cycling & Sailing", badge: "CYCLING & SAILING", short: "CYCLING" },
  life: { label: "Machines & Life", badge: "MACHINES & LIFE", short: "MACHINES" },
  design: { label: "Graphic Design", badge: "GRAPHIC DESIGN", short: "DESIGN" }
};

/* ==================== FIREBASE INIT ==================== */
const app = getApps().length ? getApps()[0] : initializeApp(window.FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

/* ==================== STATE ==================== */
const state = {
  activeTab: "gallery",
  gallerySection: "landscapes",
  galleryQueue: [], // [{ id, image, sourceUrl, source, title, width, height, orientation, kb }]
  galleryManagerFilter: "all",
  galleryDocs: [],

  // Moment state
  photoDataUrl: "",
  photoWidth: 0,
  photoHeight: 0,
  audioDataUrl: "",
  audioDuration: 0,
  audioMimeType: "",
  isRecording: false,
  mediaRecorder: null,
  mediaStream: null,
  audioChunks: [],
  recStartedAt: 0,
  recInterval: null,
  audioCtx: null,
  analyser: null,
  meterRaf: null
};

const esc = (str) =>
  String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function detectOrientation(w, h) {
  if (!w || !h) return "landscape";
  const ratio = w / h;
  if (ratio >= 1.72) return "wide";
  if (ratio <= 0.9) return "portrait";
  return "landscape";
}

function cleanFilenameTitle(name) {
  return String(name || "")
    .replace(/\.[^.]+$/, "")
    .replace(/[-_]+/g, " ")
    .trim();
}

function showAuthError(msg) {
  const el = $("#auth-error");
  el.textContent = msg;
  el.hidden = !msg;
}

function showGalleryError(msg) {
  const el = $("#gallery-error");
  el.textContent = msg;
  el.hidden = !msg;
}

function showGalleryBanner(html, type = "ok") {
  const el = $("#gallery-banner");
  el.className = `studio-banner is-${type}`;
  el.innerHTML = html;
  el.hidden = false;
}

function showRecError(msg) {
  const el = $("#rec-error");
  el.textContent = msg;
  el.hidden = !msg;
}

function showBanner(msg, type = "ok") {
  const el = $("#publish-banner");
  el.className = `studio-banner is-${type}`;
  el.innerHTML = msg;
  el.hidden = false;
}

/* ==================== URL PARAMS & TABS ==================== */
function setTab(tab) {
  state.activeTab = tab === "moment" ? "moment" : "gallery";
  $("#tab-gallery-btn").classList.toggle("is-active", state.activeTab === "gallery");
  $("#tab-moment-btn").classList.toggle("is-active", state.activeTab === "moment");
  $("#tab-gallery-btn").setAttribute("aria-selected", String(state.activeTab === "gallery"));
  $("#tab-moment-btn").setAttribute("aria-selected", String(state.activeTab === "moment"));
  $("#panel-gallery").hidden = state.activeTab !== "gallery";
  $("#panel-moment").hidden = state.activeTab !== "moment";
}

function setGallerySection(sec) {
  if (!SECTIONS[sec]) sec = "landscapes";
  state.gallerySection = sec;
  const info = SECTIONS[sec];

  document.querySelectorAll(".section-pick-btn").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.section === sec);
  });

  $("#gallery-section-badge").textContent = info.badge;
  $("#gallery-publish-label").textContent = `PUBLISH TO ${info.badge}`;

  const isDesign = sec === "design";
  $("#g-location-label").textContent = isDesign ? "CLIENT / CLUB" : "LOCATION";
  $("#g-location-input").placeholder = isDesign ? "e.g. Michiana Velo / NIMBA / Personal" : "e.g. Granger, IN";
  $("#g-album-label").textContent = isDesign ? "DISCIPLINE" : "ALBUM / SERIES";
  $("#g-album-input").placeholder = isDesign ? "e.g. POSTER · VECTOR · KIT" : "e.g. Google Photos / Summer 2026";
}

(function initParamsAndTabs() {
  const params = new URLSearchParams(window.location.search);
  const tabParam = params.get("tab");
  const secParam = params.get("section");

  if (tabParam === "moment") setTab("moment");
  else if (tabParam === "gallery" || secParam) setTab("gallery");
  else setTab("gallery");

  if (secParam && SECTIONS[secParam]) setGallerySection(secParam);
  else setGallerySection("landscapes");

  $("#g-year-input").value = String(new Date().getFullYear());

  $("#tab-gallery-btn").addEventListener("click", () => setTab("gallery"));
  $("#tab-moment-btn").addEventListener("click", () => setTab("moment"));

  document.querySelectorAll(".section-pick-btn").forEach((btn) => {
    btn.addEventListener("click", () => setGallerySection(btn.dataset.section));
  });
})();

/* ==================== AUTH ==================== */
getRedirectResult(auth).catch((err) => {
  if (err && err.code) showAuthError(`Sign-in error: ${err.message}`);
});

$("#google-signin-btn").addEventListener("click", async () => {
  showAuthError("");
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    if (err.code === "auth/popup-blocked" || err.code === "auth/operation-not-supported-in-this-environment") {
      try {
        await signInWithRedirect(auth, provider);
      } catch (redirErr) {
        showAuthError(redirErr.message);
      }
    } else if (err.code !== "auth/popup-closed-by-user") {
      showAuthError(err.message);
    }
  }
});

$("#signout-btn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  if (!user) {
    $("#auth-card").hidden = false;
    $("#auth-status-badge").textContent = "LOCKED";
    $("#studio-workspace").hidden = true;
    return;
  }

  const email = (user.email || "").toLowerCase();
  if (email !== OWNER_EMAIL) {
    $("#auth-card").hidden = false;
    $("#auth-status-badge").textContent = "WRONG ACCOUNT";
    showAuthError(`Signed in as ${user.email}. Only ${OWNER_EMAIL} can publish.`);
    $("#studio-workspace").hidden = true;
    signOut(auth);
    return;
  }

  showAuthError("");
  $("#auth-card").hidden = true;
  $("#owner-email-label").textContent = user.email;
  $("#studio-workspace").hidden = false;
  loadGalleryItems();
  loadPublishedMoments();
});

/* ==================== IMAGE COMPRESSION HELPER ==================== */
function compressImage(file, maxDim = 1600, quality = 0.84, maxBytes = 680 * 1024) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read photo file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Unsupported image format."));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        let q = quality;
        let dataUrl = canvas.toDataURL("image/jpeg", q);
        while (dataUrl.length > maxBytes && q > 0.5) {
          q -= 0.08;
          dataUrl = canvas.toDataURL("image/jpeg", q);
        }
        resolve({
          dataUrl,
          width,
          height,
          kb: Math.round((dataUrl.length * 3) / 4 / 1024)
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ==================== FLICKR JSONP OEMBED + DIRECT IMAGE PROBE ==================== */
function fetchFlickrJsonp(flickrUrl) {
  return new Promise((resolve, reject) => {
    const cbName = `gfFlickrCb_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Flickr lookup timed out. Check that the photo is public."));
    }, 8000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cbName];
      script.remove();
    }

    window[cbName] = (payload) => {
      cleanup();
      if (!payload || !payload.url) {
        reject(new Error("Could not find a public image at that Flickr URL."));
        return;
      }
      resolve(payload);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("Could not fetch Flickr photo info — check that the photo is public."));
    };

    script.src = `https://www.flickr.com/services/oembed/?format=json&jsoncallback=${cbName}&url=${encodeURIComponent(flickrUrl)}`;
    document.head.appendChild(script);
  });
}

function probeDirectImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error("Could not load an image from that URL."));
    img.src = url;
  });
}

/* ==================== TAB 1: ADD TO SECTION LOGIC ==================== */
function renderGalleryQueue() {
  const el = $("#gallery-queue");
  const stats = $("#gallery-queue-stats");
  stats.textContent = `${state.galleryQueue.length} READY`;

  if (!state.galleryQueue.length) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }

  el.hidden = false;
  el.innerHTML = state.galleryQueue
    .map(
      (item, idx) => `
    <div class="queue-row">
      <img src="${esc(item.image)}" alt="${esc(item.title)}" class="queue-thumb" />
      <div class="queue-info">
        <input type="text" class="queue-title-input" data-q-idx="${idx}" value="${esc(item.title)}" placeholder="Photo title" />
        <div class="mono-eyebrow">
          ${esc(item.source.toUpperCase())} · ${item.width}×${item.height} · ${esc(item.orientation.toUpperCase())}${item.kb ? ` · ${item.kb} KB` : ""}
        </div>
      </div>
      <select class="queue-orient-select" data-q-orient="${idx}" aria-label="Frame orientation">
        <option value="landscape" ${item.orientation === "landscape" ? "selected" : ""}>LANDSCAPE</option>
        <option value="wide" ${item.orientation === "wide" ? "selected" : ""}>WIDE (2-COL)</option>
        <option value="portrait" ${item.orientation === "portrait" ? "selected" : ""}>PORTRAIT</option>
      </select>
      <button type="button" class="manager-delete-btn" data-q-remove="${idx}">✕</button>
    </div>`
    )
    .join("");

  el.querySelectorAll(".queue-title-input").forEach((inp) => {
    inp.addEventListener("input", () => {
      state.galleryQueue[Number(inp.dataset.qIdx)].title = inp.value;
    });
  });

  el.querySelectorAll(".queue-orient-select").forEach((sel) => {
    sel.addEventListener("change", () => {
      state.galleryQueue[Number(sel.dataset.qOrient)].orientation = sel.value;
    });
  });

  el.querySelectorAll("[data-q-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.galleryQueue.splice(Number(btn.dataset.qRemove), 1);
      renderGalleryQueue();
    });
  });

  if (state.galleryQueue.length === 1 && !$("#g-title-input").value.trim()) {
    $("#g-title-input").value = state.galleryQueue[0].title;
  }
}

async function handleGalleryFiles(files) {
  showGalleryError("");
  const list = Array.from(files || []).filter((f) => f.type.startsWith("image/"));
  if (!list.length) return;

  $("#gallery-queue-stats").textContent = `PROCESSING ${list.length}…`;
  for (const file of list) {
    try {
      const res = await compressImage(file, 1600, 0.84);
      state.galleryQueue.push({
        image: res.dataUrl,
        sourceUrl: "",
        source: "Upload",
        title: cleanFilenameTitle(file.name) || "Untitled Photo",
        width: res.width,
        height: res.height,
        orientation: detectOrientation(res.width, res.height),
        kb: res.kb
      });
    } catch (err) {
      showGalleryError(`Skipped ${file.name}: ${err.message}`);
    }
  }
  renderGalleryQueue();
}

$("#gallery-file-input").addEventListener("change", (e) => {
  handleGalleryFiles(e.target.files);
  e.target.value = "";
});

// Drag-and-drop support on desktop
const dropzone = $("#gallery-dropzone");
["dragenter", "dragover"].forEach((ev) => {
  dropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropzone.classList.add("is-dragover");
  });
});
["dragleave", "drop"].forEach((ev) => {
  dropzone.addEventListener(ev, (e) => {
    e.preventDefault();
    dropzone.classList.remove("is-dragover");
  });
});
dropzone.addEventListener("drop", (e) => {
  handleGalleryFiles(e.dataTransfer?.files);
});

$("#gallery-fetch-btn").addEventListener("click", async () => {
  showGalleryError("");
  const raw = $("#gallery-url-input").value.trim();
  if (!raw) return;

  const btn = $("#gallery-fetch-btn");
  btn.disabled = true;
  btn.textContent = "FETCHING…";

  try {
    const isFlickrPage = /flickr\.com\/photos\/|flic\.kr\/p\//i.test(raw);
    if (isFlickrPage) {
      const info = await fetchFlickrJsonp(raw);
      const orient = detectOrientation(info.width, info.height);
      state.galleryQueue.push({
        image: info.url,
        sourceUrl: raw,
        source: "Flickr",
        title: info.title || "Flickr Photograph",
        width: info.width || 1024,
        height: info.height || 680,
        orientation: orient,
        kb: 0
      });
      if (!$("#g-title-input").value.trim() && info.title) {
        $("#g-title-input").value = info.title;
      }
      if (!$("#g-album-input").value.trim() && state.gallerySection !== "design") {
        $("#g-album-input").value = "Flickr";
      }
    } else {
      const dims = await probeDirectImage(raw);
      state.galleryQueue.push({
        image: raw,
        sourceUrl: raw,
        source: "Web Link",
        title: $("#g-title-input").value.trim() || "Added Photo",
        width: dims.width,
        height: dims.height,
        orientation: detectOrientation(dims.width, dims.height),
        kb: 0
      });
    }

    $("#gallery-url-input").value = "";
    renderGalleryQueue();
  } catch (err) {
    showGalleryError(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "FETCH LINK";
  }
});

$("#gallery-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  showGalleryError("");

  if (!state.galleryQueue.length) {
    showGalleryError("Upload at least one photo or fetch a Flickr/image link first.");
    return;
  }

  const sec = state.gallerySection;
  const secInfo = SECTIONS[sec];
  const formTitle = $("#g-title-input").value.trim();
  const year = $("#g-year-input").value.trim() || String(new Date().getFullYear());
  const location = $("#g-location-input").value.trim() || (sec === "design" ? "Personal Study" : "Northern Indiana");
  const album = $("#g-album-input").value.trim() || (sec === "design" ? "GRAPHIC DESIGN" : secInfo.label);
  const description = $("#g-desc-input").value.trim();

  const btn = $("#gallery-publish-btn");
  btn.disabled = true;
  $("#gallery-publish-label").textContent = `PUBLISHING ${state.galleryQueue.length} ITEM(S)…`;

  try {
    const itemsToSave = [...state.galleryQueue];
    for (let i = 0; i < itemsToSave.length; i++) {
      const item = itemsToSave[i];
      const finalTitle =
        itemsToSave.length === 1 && formTitle
          ? formTitle
          : item.title || formTitle || `${secInfo.label} Photo`;

      const ref = doc(collection(db, "galleryItems"));
      await setDoc(ref, {
        section: sec,
        categoryLabel: sec === "design" ? album.toUpperCase() : secInfo.badge,
        title: finalTitle,
        location,
        client: location,
        album,
        discipline: album.toUpperCase(),
        year,
        orientation: item.orientation,
        image: item.image,
        sourceUrl: item.sourceUrl || "",
        source: item.source || "Upload",
        description: description || `${finalTitle} — added to ${secInfo.label}.`,
        authorEmail: auth.currentUser.email,
        createdAt: serverTimestamp()
      });
    }

    const targetAnchor = sec === "design" ? "index.html#design" : "index.html#photography";
    showGalleryBanner(
      `Published ${itemsToSave.length} photo${itemsToSave.length > 1 ? "s" : ""} to <strong>${esc(secInfo.label)}</strong>! <a href="${targetAnchor}" class="mono-link">View live on gregfurry.web.app ↗</a>`,
      "ok"
    );

    state.galleryQueue = [];
    renderGalleryQueue();
    $("#g-title-input").value = "";
    $("#g-desc-input").value = "";

    await loadGalleryItems();
  } catch (err) {
    console.error(err);
    showGalleryBanner(`Publish failed (${esc(err.code || err.message)}).`, "err");
  } finally {
    btn.disabled = false;
    $("#gallery-publish-label").textContent = `PUBLISH TO ${secInfo.badge}`;
  }
});

async function loadGalleryItems() {
  try {
    const q = query(collection(db, "galleryItems"), orderBy("createdAt", "desc"), limit(100));
    const snap = await getDocs(q);
    state.galleryDocs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    $("#gallery-manager-count").textContent = `${state.galleryDocs.length} TOTAL`;
    renderGalleryManagerFilters();
    renderGalleryManagerList();
  } catch (err) {
    $("#gallery-manager-list").innerHTML = `<div class="manager-empty">Could not load items (${esc(err.code || err.message)}).</div>`;
  }
}

function renderGalleryManagerFilters() {
  const bar = $("#gallery-manager-filters");
  const keys = ["all", ...Object.keys(SECTIONS)];
  bar.innerHTML = keys
    .map((k) => {
      const label = k === "all" ? "ALL" : SECTIONS[k].short;
      const count = k === "all" ? state.galleryDocs.length : state.galleryDocs.filter((d) => d.section === k).length;
      const active = state.galleryManagerFilter === k;
      return `<button type="button" class="filter-btn ${active ? "is-active" : ""}" data-mf="${k}">${label} <span class="filter-count">${count}</span></button>`;
    })
    .join("");

  bar.querySelectorAll("[data-mf]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.galleryManagerFilter = btn.dataset.mf;
      renderGalleryManagerFilters();
      renderGalleryManagerList();
    });
  });
}

function renderGalleryManagerList() {
  const list = $("#gallery-manager-list");
  const items =
    state.galleryManagerFilter === "all"
      ? state.galleryDocs
      : state.galleryDocs.filter((d) => d.section === state.galleryManagerFilter);

  if (!items.length) {
    list.innerHTML = `<div class="manager-empty">No added photos in this section yet — upload one or paste a Flickr link above!</div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (item) => `
    <div class="manager-row">
      <img src="${esc(item.image)}" alt="${esc(item.title)}" class="manager-thumb" loading="lazy" />
      <div class="manager-info">
        <div class="manager-title">${esc(item.title)}</div>
        <div class="mono-eyebrow">${esc((item.source || "UPLOAD").toUpperCase())} · ${esc(item.year || "")} · ${esc((item.orientation || "landscape").toUpperCase())}</div>
      </div>
      <select class="manager-section-select" data-move-id="${esc(item.id)}" aria-label="Move to section">
        ${Object.entries(SECTIONS)
          .map(
            ([key, info]) =>
              `<option value="${key}" ${item.section === key ? "selected" : ""}>${esc(info.short)}</option>`
          )
          .join("")}
      </select>
      <button type="button" class="manager-delete-btn" data-g-delete="${esc(item.id)}">DELETE</button>
    </div>`
    )
    .join("");

  list.querySelectorAll("[data-move-id]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const id = sel.dataset.moveId;
      const nextSec = sel.value;
      sel.disabled = true;
      try {
        await updateDoc(doc(db, "galleryItems", id), {
          section: nextSec,
          categoryLabel: SECTIONS[nextSec].badge
        });
        await loadGalleryItems();
      } catch (err) {
        alert(`Move failed: ${err.message}`);
        sel.disabled = false;
      }
    });
  });

  list.querySelectorAll("[data-g-delete]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.gDelete;
      if (!confirm("Remove this photo from your live website?")) return;
      btn.disabled = true;
      btn.textContent = "…";
      try {
        await deleteDoc(doc(db, "galleryItems", id));
        await loadGalleryItems();
      } catch (err) {
        alert(`Delete failed: ${err.message}`);
        btn.disabled = false;
        btn.textContent = "DELETE";
      }
    });
  });
}

/* ==================== TAB 2: PHOTO OF THE MOMENT + VOICE MEMO ==================== */
$("#photo-input").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  $("#photo-stats").textContent = "COMPRESSING…";
  try {
    const resized = await compressImage(file, 1400, 0.82, 650 * 1024);
    state.photoDataUrl = resized.dataUrl;
    state.photoWidth = resized.width;
    state.photoHeight = resized.height;

    const preview = $("#photo-preview");
    preview.src = resized.dataUrl;
    preview.hidden = false;
    $("#photo-prompt").hidden = true;
    $("#photo-stats").textContent = `${resized.width}×${resized.height} · ${resized.kb} KB`;
  } catch (err) {
    $("#photo-stats").textContent = "ERROR LOADING PHOTO";
    showBanner(`Could not process image: ${esc(err.message)}`, "err");
  }
});

function pickAudioMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = () => reject(new Error("Failed reading audio blob."));
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });
}

function updateTimerDisplay(sec) {
  const s = Math.min(MAX_RECORD_SECONDS, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  $("#rec-timer").textContent = `${mm}:${ss} / 01:00`;
}

function cleanupRecordingResources() {
  if (state.recInterval) {
    clearInterval(state.recInterval);
    state.recInterval = null;
  }
  if (state.meterRaf) {
    cancelAnimationFrame(state.meterRaf);
    state.meterRaf = null;
  }
  $("#level-meter-fill").style.width = "0%";
  if (state.audioCtx) {
    state.audioCtx.close().catch(() => {});
    state.audioCtx = null;
  }
  if (state.mediaStream) {
    state.mediaStream.getTracks().forEach((t) => t.stop());
    state.mediaStream = null;
  }
}

async function startRecording() {
  showRecError("");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showRecError("Microphone recording isn't supported in this browser — use Upload Audio instead.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    state.mediaStream = stream;
    state.audioChunks = [];

    const mimeType = pickAudioMimeType();
    const options = mimeType ? { mimeType, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 };
    const recorder = new MediaRecorder(stream, options);
    state.mediaRecorder = recorder;
    state.audioMimeType = recorder.mimeType || mimeType || "audio/webm";

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) state.audioChunks.push(ev.data);
    };

    recorder.onstop = async () => {
      const durationSec = Math.max(1, Math.round((Date.now() - state.recStartedAt) / 1000));
      cleanupRecordingResources();
      state.isRecording = false;
      $("#rec-toggle-btn").classList.remove("is-recording");
      $("#rec-btn-label").textContent = "RECORD AGAIN";

      const blob = new Blob(state.audioChunks, { type: state.audioMimeType });
      if (blob.size > MAX_AUDIO_BYTES) {
        showRecError(`Voice memo is ${Math.round(blob.size / 1024)} KB (limit ~700 KB). Please record a shorter clip.`);
        return;
      }

      const dataUrl = await blobToDataUrl(blob);
      setAudioPreview(dataUrl, durationSec, blob.size, state.audioMimeType);
    };

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      state.audioCtx = ctx;
      state.analyser = analyser;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const drawMeter = () => {
        if (!state.isRecording) return;
        analyser.getByteTimeDomainData(dataArray);
        let peak = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const v = Math.abs(dataArray[i] - 128) / 128;
          if (v > peak) peak = v;
        }
        $("#level-meter-fill").style.width = `${Math.min(100, Math.round(peak * 220))}%`;
        state.meterRaf = requestAnimationFrame(drawMeter);
      };
      state.isRecording = true;
      drawMeter();
    } catch {
      state.isRecording = true;
    }

    state.recStartedAt = Date.now();
    updateTimerDisplay(0);
    recorder.start(250);

    $("#rec-toggle-btn").classList.add("is-recording");
    $("#rec-btn-label").textContent = "STOP RECORDING";

    state.recInterval = setInterval(() => {
      const elapsed = (Date.now() - state.recStartedAt) / 1000;
      updateTimerDisplay(elapsed);
      if (elapsed >= MAX_RECORD_SECONDS && state.mediaRecorder?.state === "recording") {
        state.mediaRecorder.stop();
      }
    }, 200);
  } catch (err) {
    cleanupRecordingResources();
    showRecError(`Microphone permission error: ${err.message}`);
  }
}

function stopRecording() {
  if (state.mediaRecorder && state.mediaRecorder.state === "recording") {
    state.mediaRecorder.stop();
  }
}

$("#rec-toggle-btn").addEventListener("click", () => {
  if (state.isRecording) stopRecording();
  else startRecording();
});

$("#audio-file-input").addEventListener("change", async (e) => {
  showRecError("");
  const file = e.target.files?.[0];
  if (!file) return;
  if (file.size > MAX_AUDIO_BYTES) {
    showRecError(`Audio file is ${Math.round(file.size / 1024)} KB — please keep voice memos under 700 KB (~60s).`);
    return;
  }
  const dataUrl = await blobToDataUrl(file);
  const probe = new Audio(dataUrl);
  probe.addEventListener("loadedmetadata", () => {
    const dur = Number.isFinite(probe.duration) ? Math.round(probe.duration) : 0;
    setAudioPreview(dataUrl, dur, file.size, file.type || "audio/mp4");
  });
  probe.addEventListener("error", () => {
    setAudioPreview(dataUrl, 0, file.size, file.type || "audio/mp4");
  });
});

function setAudioPreview(dataUrl, durationSec, bytes, mimeType) {
  state.audioDataUrl = dataUrl;
  state.audioDuration = durationSec;
  state.audioMimeType = mimeType;

  $("#audio-preview").src = dataUrl;
  $("#audio-preview-wrap").hidden = false;
  $("#audio-stats").textContent = `${durationSec ? `${durationSec}s · ` : ""}${Math.round(bytes / 1024)} KB READY`;
  updateTimerDisplay(durationSec);
}

$("#audio-clear-btn").addEventListener("click", () => {
  state.audioDataUrl = "";
  state.audioDuration = 0;
  state.audioMimeType = "";
  $("#audio-preview").src = "";
  $("#audio-preview-wrap").hidden = true;
  $("#rec-btn-label").textContent = "START RECORDING";
  updateTimerDisplay(0);
});

$("#gps-btn").addEventListener("click", () => {
  if (!navigator.geolocation) return;
  $("#gps-btn").textContent = "LOCATING…";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude.toFixed(3);
      const lon = pos.coords.longitude.toFixed(3);
      $("#moment-location-input").value = `${lat}° N, ${Math.abs(lon)}° W`;
      $("#gps-btn").textContent = "LOCATION SET ✓";
    },
    () => {
      $("#gps-btn").textContent = "USE LOCATION";
    },
    { timeout: 8000 }
  );
});

$("#composer-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!state.photoDataUrl) {
    showBanner("Please snap or choose a photo first.", "err");
    return;
  }
  if (state.isRecording) {
    stopRecording();
    return;
  }

  const title = $("#moment-title-input").value.trim() || "Photo of the Moment";
  const location = $("#moment-location-input").value.trim();
  const caption = $("#moment-caption-input").value.trim();

  const btn = $("#publish-btn");
  btn.disabled = true;
  $("#publish-btn-label").textContent = "PUBLISHING…";

  try {
    const momentRef = doc(collection(db, "moments"));
    const momentId = momentRef.id;
    const hasAudio = Boolean(state.audioDataUrl);

    await setDoc(momentRef, {
      title,
      location,
      caption,
      photoDataUrl: state.photoDataUrl,
      photoWidth: state.photoWidth,
      photoHeight: state.photoHeight,
      hasAudio,
      audioDuration: hasAudio ? state.audioDuration : 0,
      audioMimeType: hasAudio ? state.audioMimeType : "",
      authorEmail: auth.currentUser.email,
      createdAt: serverTimestamp()
    });

    if (hasAudio) {
      await setDoc(doc(db, "momentAudio", momentId), {
        audioDataUrl: state.audioDataUrl,
        audioMimeType: state.audioMimeType,
        audioDuration: state.audioDuration,
        createdAt: serverTimestamp()
      });
    }

    showBanner(`Published! <a href="index.html#moment" class="mono-link">View live on gregfurry.web.app ↗</a>`, "ok");

    $("#composer-form").reset();
    state.photoDataUrl = "";
    state.audioDataUrl = "";
    state.audioDuration = 0;
    $("#photo-preview").hidden = true;
    $("#photo-prompt").hidden = false;
    $("#photo-stats").textContent = "NO PHOTO SELECTED";
    $("#audio-preview-wrap").hidden = true;
    $("#rec-btn-label").textContent = "START RECORDING";
    updateTimerDisplay(0);

    await loadPublishedMoments();
  } catch (err) {
    console.error(err);
    showBanner(`Could not publish (${esc(err.code || err.message)}).`, "err");
  } finally {
    btn.disabled = false;
    $("#publish-btn-label").textContent = "PUBLISH MOMENT TO GREGFURRY.WEB.APP";
  }
});

async function loadPublishedMoments() {
  const list = $("#manager-list");
  try {
    const q = query(collection(db, "moments"), orderBy("createdAt", "desc"), limit(15));
    const snap = await getDocs(q);
    $("#manager-count").textContent = `${snap.size} TOTAL`;

    if (snap.empty) {
      list.innerHTML = `<div class="manager-empty">No published moments yet. Your first one will show up here!</div>`;
      return;
    }

    list.innerHTML = snap.docs
      .map((d) => {
        const m = d.data();
        const dateStr =
          m.createdAt && typeof m.createdAt.toDate === "function"
            ? m.createdAt.toDate().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            : "Just now";
        return `
        <div class="manager-row">
          <img src="${esc(m.photoDataUrl)}" alt="${esc(m.title)}" class="manager-thumb" />
          <div class="manager-info">
            <div class="manager-title">${esc(m.title)}</div>
            <div class="mono-eyebrow">${esc(dateStr)}${m.hasAudio ? " · ● VOICE MEMO" : ""}</div>
          </div>
          <button type="button" class="manager-delete-btn" data-delete-id="${esc(d.id)}">DELETE</button>
        </div>`;
      })
      .join("");

    list.querySelectorAll(".manager-delete-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.deleteId;
        if (!confirm("Delete this moment from gregfurry.web.app?")) return;
        btn.disabled = true;
        btn.textContent = "…";
        try {
          await deleteDoc(doc(db, "moments", id));
          await deleteDoc(doc(db, "momentAudio", id)).catch(() => {});
          await loadPublishedMoments();
        } catch (err) {
          alert(`Delete failed: ${err.message}`);
          btn.disabled = false;
          btn.textContent = "DELETE";
        }
      });
    });
  } catch (err) {
    list.innerHTML = `<div class="manager-empty">Could not load moments (${esc(err.code || err.message)}).</div>`;
  }
}
