# GitHub Wallpaper

为 GitHub 页面添加自定义壁纸（图片 / 视频）与遮罩颜色、透明度控制的轻量 Chrome 扩展。

该扩展允许你在 GitHub 页面上设置背景图片或视频，并通过透明度与遮罩颜色（scrim）来调整显示效果，支持保存设置到浏览器存储，重载页面后仍然生效。

---

## 功能

- 在 `https://github.com/*` 页面注入固定视口的壁纸层（图片或视频）。
- 上传并使用自定义图片（data URL）或小体积视频（data URL）。
- 背景透明度调整（0–100%）。
- 可选遮罩颜色（overlay/scrim），可通过颜色选择器或预设颜色快速选择。
- 开关背景显示（启用 / 关闭）。
- 设置保存在 chrome.storage（sync/local），扩展会监听设置变更并实时更新页面。

---

## 安装（开发 / 测试）

1. 克隆或下载仓库到本地：

   git clone https://github.com/pglp006688/GitHub-Wallpaper.git

2. 打开 Chrome 扩展管理页面：`chrome://extensions/`（或 Edge 的扩展页面）。
3. 打开右上角“开发者模式”。
4. 点击“加载已解压的扩展程序”，选择仓库根目录（包含 `manifest.json` 的目录）。
5. 安装后在浏览器工具栏找到扩展图标，打开弹出面板进行设置与上传文件。

---

## 使用方法

1. 点击浏览器工具栏的扩展图标打开弹出窗口（Popup）。
2. 勾选“启用背景（Enable）”以打开扩展。若已上传自定义背景，请勾选“使用自定义背景”。
3. 点击“上传图片/视频”选择文件：
   - 图片：任意常见图片格式（会以 data URL 保存到本地存储）。
   - 视频：建议 mp4/webm，小文件（此实现以 data URL 方式存储，过大文件可能失败或占用过多存储）。
4. 拖动“透明度”滑块调整背景可见度。
5. 通过“遮罩颜色（Overlay Color）”选择器或预设按钮调整遮罩颜色（用于给背景加色或调暗）。遮罩透明度会根据背景透明度自动调整为 (1 - 背景透明度)。
6. 如需清除已上传的自定义背景，点击“清除自定义背景”。

页面会监听 storage 的变更并自动更新；若没有立即生效，刷新 GitHub 页面。

---

## 常见问题与排查

- 上传后看不到壁纸：
  - 先确认扩展是否已启用（chrome://extensions/）。
  - 确认在 popup 中 ``使用自定义背景`` 已勾选并且 ``启用背景`` 打开。
  - 在 GitHub 页面按 F12 打开开发者工具，搜索元素 `#gh-wallpaper-root`（宿主元素）或 `#gh-wallpaper-scrim`（遮罩）。如果存在但不可见，尝试把 `#gh-wallpaper-root` 的 CSS `z-index` 暂时改为更大值（例如 99999）以测试能否显示。
  - 在 Console 中查看 storage 值：

    chrome.storage.sync.get(['gh_bg_enabled','gh_bg_opacity','gh_bg_use_custom','gh_bg_overlay_color'], console.log);
    chrome.storage.local.get(['gh_bg_custom_dataurl','gh_bg_custom_mediatype','gh_bg_custom_video_url'], console.log);

- 视频文件较大或播放失败：
  - 当前实现把文件以 data URL 保存到 local storage；这对大文件并不友好。
  - 推荐上传小尺寸或使用外部托管并把 URL 填入（当前 UI 未提供外部 URL 字段，可在后续改进中加入）。

- 与 GitHub 页面样式冲突：
  - 扩展会尝试把常用内容容器设为透明以透出壁纸，但 GitHub DOM 随时可能改变；如发现某个页面没有透出，需要根据目标页面结构补充选择器。

---

## 开发

目录结构（与主要文件）示例：

```
manifest.json
src/
  content-github.js   # 注入脚本：应用壁纸、监听 storage、处理 SPA 导航
  styles/github.css   # 注入的样式（壁纸宿主与遮罩样式、页面透明化规则）
  popup/
    popup.html
    popup.js
icons/
  icon16.png ...
```

开发步骤

1. 修改脚本或样式后，在 `chrome://extensions/` 中点击 “重新加载” 扩展。
2. 刷新 GitHub 页面并在 DevTools 中查看 DOM / Console 日志以便调试注入逻辑。

注意：如果需要更稳定的大文件（视频）支持，建议把视频上传与分片存储逻辑放在 background/service worker（或 IndexedDB），并在 content script 中以 blob URL 加载；当前实现为简化版本，先使用 data URL 存储到 chrome.storage.local。

---

## 贡献

欢迎 issue / PR：

- 添加外部 URL 背景支持
- 增加视频分片上传到 background 的实现（避免将大文件存入 chrome.storage）
- 增强对 GitHub 各种页面结构的兼容性（补充选择器以正确透出壁纸）

---

## 许可

MIT

---

作者：pglp006688
