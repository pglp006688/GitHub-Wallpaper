// src/content-github.js
(() => {
  const STORAGE_KEYS = {
    bgEnabled: "gh_bg_enabled",
    bgOpacity: "gh_bg_opacity",
    bgUseCustom: "gh_bg_use_custom",
    bgCustomDataUrl: "gh_bg_custom_dataurl",
    bgCustomMediaType: "gh_bg_custom_mediatype",
    bgCustomVideoUrl: "gh_bg_custom_video_url",
  };

  const HOST_ID = "gh-wallpaper-root";

  function setHtmlActive(on) {
    document.documentElement.classList.toggle("gh-wallpaper-active", !!on);
  }

  function ensureHost() {
    let host = document.getElementById(HOST_ID);
    if (!host) {
      host = document.createElement("div");
      host.id = HOST_ID;
      host.className = "gh-wallpaper-host";
      document.documentElement.prepend(host);
    }
    return host;
  }

  function applyWallpaper({ enabled, opacity = 40, url = null, mediaType = "image" }) {
    const host = ensureHost();
    if (!enabled || !url) {
      host.style.display = "none";
      setHtmlActive(false);
      // remove inline video if any
      const v = host.querySelector('video.gh-wallpaper-video');
      if (v) v.remove();
      host.style.backgroundImage = "";
      host.style.opacity = "";
      return;
    }
    setHtmlActive(true);
    host.style.display = "";
    const alpha = Number(opacity) / 100;
    if (mediaType === "video" || String(url).startsWith("data:video/")) {
      // use <video>
      host.style.backgroundImage = "";
      host.style.opacity = "1";
      let video = host.querySelector('video.gh-wallpaper-video');
      if (!video) {
        video = document.createElement("video");
        video.className = "gh-wallpaper-video";
        video.muted = true;
        video.loop = true;
        video.autoplay = true;
        video.playsInline = true;
        video.setAttribute("playsinline", "");
        video.setAttribute("muted", "");
        video.style.opacity = alpha.toString();
        host.appendChild(video);
      }
      if (video.src !== url) {
        video.src = url;
        // try play
        video.load();
        const p = video.play();
        if (p && p.catch) p.catch(() => {});
      }
    } else {
      // image
      // remove possible video
      const v = host.querySelector('video.gh-wallpaper-video');
      if (v) v.remove();
      host.style.backgroundImage = `url("${url}")`;
      host.style.opacity = alpha.toString();
    }
  }

  async function loadAndApply() {
    const data = await new Promise((res) =>
      chrome.storage.sync.get([STORAGE_KEYS.bgEnabled, STORAGE_KEYS.bgOpacity, STORAGE_KEYS.bgUseCustom], (sync) => {
        chrome.storage.local.get([STORAGE_KEYS.bgCustomDataUrl, STORAGE_KEYS.bgCustomMediaType, STORAGE_KEYS.bgCustomVideoUrl], (local) => {
          res({ sync, local });
        });
      })
    );
    const enabled = data.sync[STORAGE_KEYS.bgEnabled] === undefined ? true : !!data.sync[STORAGE_KEYS.bgEnabled];
    const opacity = typeof data.sync[STORAGE_KEYS.bgOpacity] === "number" ? data.sync[STORAGE_KEYS.bgOpacity] : 40;
    const useCustom = !!data.sync[STORAGE_KEYS.bgUseCustom];
    let url = null;
    let mediaType = "image";
    if (useCustom) {
      url = data.local[STORAGE_KEYS.bgCustomDataUrl] || data.local[STORAGE_KEYS.bgCustomVideoUrl] || null;
      mediaType = data.local[STORAGE_KEYS.bgCustomMediaType] || (String(url || "").startsWith("data:video/") ? "video" : "image");
    }
    applyWallpaper({ enabled, opacity, url, mediaType });
  }

  chrome.storage.onChanged.addListener((changes) => {
    const keys = Object.keys(changes);
    if (keys.some(k => [
      STORAGE_KEYS.bgEnabled,
      STORAGE_KEYS.bgOpacity,
      STORAGE_KEYS.bgUseCustom,
      STORAGE_KEYS.bgCustomDataUrl,
      STORAGE_KEYS.bgCustomMediaType,
      STORAGE_KEYS.bgCustomVideoUrl
    ].includes(k))) {
      loadAndApply();
    }
  });

  // SPA navigation: re-apply after navigation
  const wrapHistory = (method) => {
    const orig = history[method];
    history[method] = function (...args) {
      const r = orig.apply(this, args);
      setTimeout(() => loadAndApply(), 150);
      return r;
    };
  };
  wrapHistory("pushState");
  wrapHistory("replaceState");
  window.addEventListener("popstate", () => setTimeout(() => loadAndApply(), 150));

  // initial
  loadAndApply();
})();