const { contextBridge, ipcRenderer } = require("electron");
const { marked } = require("marked");

const renderer = new marked.Renderer();

renderer.link = function link(token) {
  const href = token.href || "";
  const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";
  const text = this.parser.parseInline(token.tokens || []);

  return `<a href="${escapeHtml(href)}"${title} rel="noreferrer">${text}</a>`;
};

marked.setOptions({
  gfm: true,
  breaks: false,
  renderer
});

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeHtml(html) {
  const blockedTags = /<\/?(script|iframe|object|embed|form|input|button|textarea|select|option|link|meta|style)\b[^>]*>/gi;
  const blockedHandlers = /\son[a-z]+\s*=\s*(".*?"|'.*?'|[^\s>]+)/gi;
  const javascriptUrls = /\s(href|src)\s*=\s*(['"])\s*javascript:[\s\S]*?\2/gi;

  return html
    .replace(blockedTags, "")
    .replace(blockedHandlers, "")
    .replace(javascriptUrls, ' $1="#"');
}

contextBridge.exposeInMainWorld("markdownReader", {
  getInitialFolder: () => ipcRenderer.invoke("app:getInitialFolder"),
  consumeStartupFile: () => ipcRenderer.invoke("app:consumeStartupFile"),
  refreshFolder: (folderPath) => ipcRenderer.invoke("app:refreshFolder", folderPath),
  selectFolder: () => ipcRenderer.invoke("app:selectFolder"),
  readFile: (filePath) => ipcRenderer.invoke("app:readFile", filePath),
  openExternal: (url) => ipcRenderer.invoke("app:openExternal", url),
  minimizeWindow: () => ipcRenderer.invoke("window:minimize"),
  toggleMaximizeWindow: () => ipcRenderer.invoke("window:toggleMaximize"),
  closeWindow: () => ipcRenderer.invoke("window:close"),
  isWindowMaximized: () => ipcRenderer.invoke("window:isMaximized"),
  onWindowMaximizedChange: (callback) => {
    ipcRenderer.on("window:maximized", (_event, isMaximized) => callback(isMaximized));
  },
  onOpenFileRequest: (callback) => {
    ipcRenderer.on("app:openFileRequest", (_event, payload) => callback(payload));
  },
  renderMarkdown: (markdown) => sanitizeHtml(marked.parse(markdown || ""))
});
