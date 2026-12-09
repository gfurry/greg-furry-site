/**
 * GREG FURRY — MOBILE FIELD DISPATCH STUDIO (post.html)
 * Handles Google Sign-In (owner-only), client-side image resizing, in-browser
 * voice memo recording (Safari AAC + Chrome/Android Opus), publishing to Firestore,
 * and managing/deleting published moments.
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
const MAX_AUDIO_BYTES = 700 * 1024; // ~700 KB raw -> fits safely under 1 MiB Firestore doc

/* ==================== THEME SYNC ==================== */
(function initTheme() {
  const apply = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    $("#theme-label").textContent = theme === "darkroom" ? "PAPER" : "DARKROOM";
  };
  apply(localStorage.getItem("gf-theme") === "darkroom" ? "darkroom" : "paper");
  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "darkroom" ? "paper" : "darkroom";
    apply(next);
    localStorage.setItem("gf-theme", next);
  });
})();

/* ==================== FIREBASE INIT ==================== */
const app = getApps().length ? getApps()[0] : initializeApp(window.FIREBASE_CONFIG);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

/* ==================== COMPOSER STATE ==================== */
const state = {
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

function showAuthError(msg) {
  const el = $("#auth-error");
  el.textContent = msg;
  el.hidden = !msg;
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
    } else if (err.code === "auth/configuration-not-found" || err.code === "auth/operation-not-allowed") {
      showAuthError(
        "Enable Google Sign-In once in your Firebase Console (Authentication → Sign-in method → Google) and try again."
      );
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
    $("#composer-form").hidden = true;
    $("#manager-card").hidden = true;
    return;
  }

  const email = (user.email || "").toLowerCase();
  if (email !== OWNER_EMAIL) {
    $("#auth-card").hidden = false;
    $("#auth-status-badge").textContent = "WRONG ACCOUNT";
    showAuthError(`Signed in as ${user.email}. Only ${OWNER_EMAIL} can publish moments.`);
    $("#composer-form").hidden = true;
    $("#manager-card").hidden = true;
    signOut(auth);
    return;
  }

  showAuthError("");
  $("#auth-card").hidden = true;
  $("#owner-email-label").textContent = user.email;
  $("#composer-form").hidden = false;
  $("#manager-card").hidden = false;
  loadPublishedMoments();
});

/* ==================== PHOTO RESIZE & COMPRESS ==================== */
$("#photo-input").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  $("#photo-stats").textContent = "COMPRESSING…";
  try {
    const resized = await compressImage(file, 1400, 0.82);
    state.photoDataUrl = resized.dataUrl;
    state.photoWidth = resized.width;
    state.photoHeight = resized.height;

    const preview = $("#photo-preview");
    preview.src = resized.dataUrl;
    preview.hidden = false;
    $("#photo-prompt").hidden = true;

    const kb = Math.round((resized.dataUrl.length * 3) / 4 / 1024);
    $("#photo-stats").textContent = `${resized.width}×${resized.height} · ${kb} KB`;
  } catch (err) {
    $("#photo-stats").textContent = "ERROR LOADING PHOTO";
    showBanner(`Could not process image: ${esc(err.message)}`, "err");
  }
});

function compressImage(file, maxDim, quality) {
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
        // Ensure payload stays safely under 650 KB for fast page loads & Firestore headroom
        while (dataUrl.length > 650 * 1024 && q > 0.5) {
          q -= 0.08;
          dataUrl = canvas.toDataURL("image/jpeg", q);
        }
        resolve({ dataUrl, width, height });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/* ==================== VOICE MEMO RECORDER ==================== */
function pickAudioMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/mp4",
    "audio/webm",
    "audio/ogg;codecs=opus"
  ];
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
        showRecError(
          `Voice memo is ${Math.round(blob.size / 1024)} KB (limit ~700 KB). Please record a shorter clip.`
        );
        return;
      }

      const dataUrl = await blobToDataUrl(blob);
      setAudioPreview(dataUrl, durationSec, blob.size, state.audioMimeType);
    };

    /* Real-time Swiss level meter */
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
    showRecError(
      `Audio file is ${Math.round(file.size / 1024)} KB — please keep voice memos under 700 KB (~60s).`
    );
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

/* ==================== OPTIONAL GPS HELPER ==================== */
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

/* ==================== PUBLISH TO FIRESTORE ==================== */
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

    showBanner(
      `Published! <a href="index.html#moment" class="mono-link">View live on gregfurry.web.app ↗</a>`,
      "ok"
    );

    // Reset form for next dispatch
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
    showBanner(
      `Could not publish (${esc(err.code || err.message)}). Make sure Cloud Firestore is enabled and security rules are deployed.`,
      "err"
    );
  } finally {
    btn.disabled = false;
    $("#publish-btn-label").textContent = "PUBLISH TO GREGFURRY.WEB.APP";
  }
});

/* ==================== MANAGE PUBLISHED MOMENTS ==================== */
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
    list.innerHTML = `<div class="manager-empty">Firestore isn't enabled yet (${esc(err.code || err.message)}).</div>`;
  }
}
