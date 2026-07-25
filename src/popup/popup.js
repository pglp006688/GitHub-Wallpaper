const STORAGE_KEYS = {
  bgEnabled: "gh_bg_enabled",
  bgOpacity: "gh_bg_opacity",
  bgUseCustom: "gh_bg_use_custom",
  bgCustomDataUrl: "gh_bg_custom_dataurl",
  bgCustomMediaType: "gh_bg_custom_mediatype",
  bgCustomVideoUrl: "gh_bg_custom_video_url",
};

function $(id){return document.getElementById(id);}

async function init() {
  const els = {
    enabled: $("enabled"),
    opacity: $("opacity"),
    opacityLabel: $("opacityLabel"),
    useCustom: $("useCustom"),
    file: $("file"),
    clear: $("clear"),
  };

  // load stored
  chrome.storage.sync.get([STORAGE_KEYS.bgEnabled, STORAGE_KEYS.bgOpacity, STORAGE_KEYS.bgUseCustom], (sync) => {
    chrome.storage.local.get([STORAGE_KEYS.bgCustomDataUrl, STORAGE_KEYS.bgCustomMediaType, STORAGE_KEYS.bgCustomVideoUrl], (local) => {
      const enabled = sync[STORAGE_KEYS.bgEnabled] === undefined ? true : !!sync[STORAGE_KEYS.bgEnabled];
      const opacity = typeof sync[STORAGE_KEYS.bgOpacity] === "number" ? sync[STORAGE_KEYS.bgOpacity] : 40;
      const useCustom = !!sync[STORAGE_KEYS.bgUseCustom];
      els.enabled.checked = enabled;
      els.opacity.value = String(opacity);
      els.opacityLabel.textContent = `${opacity}%`;
      els.useCustom.checked = useCustom;
    });
  });

  els.enabled.addEventListener("change", () => {
    chrome.storage.sync.set({ [STORAGE_KEYS.bgEnabled]: !!els.enabled.checked });
  });

  els.opacity.addEventListener("input", () => {
    const v = Number(els.opacity.value);
    els.opacityLabel.textContent = `${v}%`;
  });
  els.opacity.addEventListener("change", () => {
    chrome.storage.sync.set({ [STORAGE_KEYS.bgOpacity]: Number(els.opacity.value) });
  });

  els.useCustom.addEventListener("change", () => {
    chrome.storage.sync.set({ [STORAGE_KEYS.bgUseCustom]: !!els.useCustom.checked });
  });

  els.file.addEventListener("change", async () => {
    const file = els.file.files && els.file.files[0];
    if (!file) return;
    const isVideo = String(file.type || "").startsWith("video/");
    try {
      if (isVideo) {
        // 小体积视频可以直接使用 Blob URL 并保存元信息（注意：Blob url 在 reload 后失效）
        // 推荐：实现后台 service worker 保存文件并返回可长期访问的 URL（此处简化为 FileReader -> dataURL)
        const dataUrl = await readFileAsDataUrl(file);
        await chrome.storage.local.set({
          [STORAGE_KEYS.bgCustomDataUrl]: null,
          [STORAGE_KEYS.bgCustomVideoUrl]: dataUrl,
          [STORAGE_KEYS.bgCustomMediaType]: "video",
        });
      } else {
        const dataUrl = await readFileAsDataUrl(file);
        await chrome.storage.local.set({
          [STORAGE_KEYS.bgCustomDataUrl]: dataUrl,
          [STORAGE_KEYS.bgCustomVideoUrl]: null,
          [STORAGE_KEYS.bgCustomMediaType]: "image",
        });
      }
      // 打开后立刻启用自定义
      await chrome.storage.sync.set({
        [STORAGE_KEYS.bgUseCustom]: true,
        [STORAGE_KEYS.bgEnabled]: true,
      });
      alert("上传并应用成功（如未立即生效请刷新目标页面）");
    } catch (err) {
      alert("文件读取失败：" + (err.message || err));
      console.error(err);
    } finally {
      els.file.value = "";
    }
  });

  els.clear.addEventListener("click", async () => {
    await chrome.storage.local.set({
      [STORAGE_KEYS.bgCustomDataUrl]: null,
      [STORAGE_KEYS.bgCustomVideoUrl]: null,
      [STORAGE_KEYS.bgCustomMediaType]: null,
    });
    await chrome.storage.sync.set({
      [STORAGE_KEYS.bgUseCustom]: false,
    });
    alert("已清除自定义背景（如未立即生效请刷新目标页面）");
  });
}

function readFileAsDataUrl(file) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej(fr.error || new Error("read failed"));
    fr.onload = () => res(String(fr.result));
    fr.readAsDataURL(file);
  });
}

document.addEventListener("DOMContentLoaded", init);