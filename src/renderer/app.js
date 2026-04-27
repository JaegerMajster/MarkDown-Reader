const STORAGE_KEY = "markdown-reader:last-session";

const state = {
  tree: null,
  rootPath: null,
  selectedPath: null,
  currentFile: null,
  currentHtml: "",
  headings: [],
  searchMatches: [],
  activeMatchIndex: -1,
  tocObserver: null
};

const fileTree = document.querySelector("#fileTree");
const folderName = document.querySelector("#folderName");
const currentFileName = document.querySelector("#currentFileName");
const currentFileContext = document.querySelector("#currentFileContext");
const markdownPreview = document.querySelector("#markdownPreview");
const contentWrap = document.querySelector("#contentWrap");
const tocList = document.querySelector("#tocList");
const wordCount = document.querySelector("#wordCount");
const lineCount = document.querySelector("#lineCount");
const fileSize = document.querySelector("#fileSize");
const chooseFolderButton = document.querySelector("#chooseFolderButton");
const refreshButton = document.querySelector("#refreshButton");
const searchBox = document.querySelector("#searchBox");
const searchInput = document.querySelector("#searchInput");
const searchCount = document.querySelector("#searchCount");
const previousMatchButton = document.querySelector("#previousMatchButton");
const nextMatchButton = document.querySelector("#nextMatchButton");
const minimizeButton = document.querySelector("#minimizeButton");
const maximizeButton = document.querySelector("#maximizeButton");
const closeButton = document.querySelector("#closeButton");

function readSavedSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveSession() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      rootPath: state.rootPath,
      selectedPath: state.selectedPath
    })
  );
}

function formatBytes(bytes) {
  if (!bytes) {
    return "0 KB";
  }

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;

  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`;
}

function countWords(text) {
  const matches = text.trim().match(/\S+/g);
  return matches ? matches.length : 0;
}

function countLines(text) {
  if (!text) {
    return 0;
  }

  return text.split(/\r\n|\r|\n/).length;
}

function fileTypeLabel(name = "") {
  const extension = name.split(".").pop()?.toLowerCase();

  if (extension === "txt") {
    return "Plik tekstowy";
  }

  return "Podgląd Markdown";
}

function nodeIcon(node) {
  if (node.type === "folder") {
    return ">";
  }

  return node.extension === ".txt" ? "TXT" : "MD";
}

function findNodeByPath(node, path) {
  if (!node || !path) {
    return null;
  }

  if (node.path === path) {
    return node;
  }

  for (const child of node.children || []) {
    const match = findNodeByPath(child, path);

    if (match) {
      return match;
    }
  }

  return null;
}

function renderTreeNode(node, depth = 0) {
  const item = document.createElement("div");
  item.className = `tree-item ${node.type}`;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "tree-button";
  button.style.setProperty("--depth", depth);
  button.dataset.path = node.path;
  button.dataset.type = node.type;

  const icon = document.createElement("span");
  icon.className = "tree-icon";
  icon.textContent = nodeIcon(node);

  const label = document.createElement("span");
  label.className = "tree-label";
  label.textContent = node.name;

  button.append(icon, label);
  item.append(button);

  if (node.type === "folder") {
    const children = document.createElement("div");
    children.className = "tree-children";
    children.hidden = depth > 0;

    for (const child of node.children || []) {
      children.append(renderTreeNode(child, depth + 1));
    }

    button.addEventListener("click", () => {
      children.hidden = !children.hidden;
      icon.textContent = children.hidden ? ">" : "v";
    });

    icon.textContent = children.hidden ? ">" : "v";
    item.append(children);
  } else {
    button.addEventListener("click", () => openFile(node.path));
  }

  return item;
}

function renderTree(tree) {
  fileTree.textContent = "";
  state.rootPath = tree.path;
  folderName.textContent = tree.name;
  fileTree.append(renderTreeNode(tree));
}

function resetDocumentPanels() {
  state.currentFile = null;
  state.currentHtml = "";
  state.headings = [];
  state.searchMatches = [];
  state.activeMatchIndex = -1;
  searchInput.value = "";
  collapseSearchIfIdle();
  searchCount.textContent = "0/0";
  wordCount.textContent = "0";
  lineCount.textContent = "0";
  fileSize.textContent = "0 KB";
  renderToc([]);
}

function expandSearch() {
  searchBox.classList.remove("collapsed");
  searchBox.classList.add("expanded");
  searchBox.setAttribute("role", "search");
  searchInput.focus();
}

function collapseSearchIfIdle() {
  if (searchInput.value.trim()) {
    return;
  }

  searchBox.classList.add("collapsed");
  searchBox.classList.remove("expanded");
  searchBox.setAttribute("role", "button");
}

function setLoading(message) {
  markdownPreview.classList.add("empty");
  markdownPreview.innerHTML = `
    <div class="empty-state">
      <div class="empty-mark">...</div>
      <h1>${message}</h1>
    </div>
  `;
}

function setError(message) {
  markdownPreview.classList.add("empty");
  markdownPreview.innerHTML = `
    <div class="empty-state">
      <div class="empty-mark">!</div>
      <h1>Nie udało się wczytać pliku</h1>
      <p>${message}</p>
    </div>
  `;
}

function setEmptyState(message = "Wybierz plik Markdown z eksploratora albo otwórz inny folder.") {
  resetDocumentPanels();
  markdownPreview.classList.add("empty");
  markdownPreview.innerHTML = `
    <div class="empty-state">
      <div class="empty-mark">MD</div>
      <h1>Gotowe do czytania</h1>
      <p>${message}</p>
    </div>
  `;
}

function markSelected(path) {
  document.querySelectorAll(".tree-button.active").forEach((item) => {
    item.classList.remove("active");
  });

  const selected = document.querySelector(`.tree-button[data-path="${CSS.escape(path)}"]`);

  if (selected) {
    selected.classList.add("active");
  }
}

function slugify(value, usedSlugs) {
  const base =
    value
      .toLowerCase()
      .trim()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "sekcja";
  let slug = base;
  let index = 2;

  while (usedSlugs.has(slug)) {
    slug = `${base}-${index}`;
    index += 1;
  }

  usedSlugs.add(slug);
  return slug;
}

function extractHeadings() {
  const usedSlugs = new Set();

  state.headings = [...markdownPreview.querySelectorAll("h1, h2, h3, h4")].map((heading) => {
    const text = heading.textContent.trim();
    const level = Number(heading.tagName.slice(1));
    const id = heading.id || slugify(text, usedSlugs);

    heading.id = id;

    return { id, text, level };
  });
}

function renderToc(headings) {
  if (state.tocObserver) {
    state.tocObserver.disconnect();
    state.tocObserver = null;
  }

  tocList.textContent = "";

  if (!headings.length) {
    tocList.classList.add("empty");
    tocList.textContent = "Brak nagłówków";
    return;
  }

  tocList.classList.remove("empty");

  for (const heading of headings) {
    const link = document.createElement("button");
    link.type = "button";
    link.className = "toc-link";
    link.dataset.headingId = heading.id;
    link.style.setProperty("--level", Math.max(heading.level - 1, 0));
    link.textContent = heading.text;
    link.addEventListener("click", () => {
      document.getElementById(heading.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    tocList.append(link);
  }

  observeHeadings();
}

function setActiveToc(headingId) {
  document.querySelectorAll(".toc-link.active").forEach((item) => {
    item.classList.remove("active");
  });

  const active = document.querySelector(`.toc-link[data-heading-id="${CSS.escape(headingId)}"]`);

  if (active) {
    active.classList.add("active");
  }
}

function observeHeadings() {
  const headingElements = [...markdownPreview.querySelectorAll("h1, h2, h3, h4")];

  if (!headingElements.length) {
    return;
  }

  state.tocObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

      if (visible[0]) {
        setActiveToc(visible[0].target.id);
      }
    },
    {
      root: contentWrap,
      rootMargin: "-8% 0px -72% 0px",
      threshold: [0, 1]
    }
  );

  headingElements.forEach((heading) => state.tocObserver.observe(heading));
  setActiveToc(headingElements[0].id);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightTextNode(textNode, pattern) {
  const text = textNode.nodeValue;
  const regex = new RegExp(escapeRegExp(pattern), "gi");
  let match;
  let lastIndex = 0;
  const fragment = document.createDocumentFragment();

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));
    }

    const mark = document.createElement("mark");
    mark.className = "search-highlight";
    mark.textContent = match[0];
    fragment.append(mark);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    fragment.append(document.createTextNode(text.slice(lastIndex)));
  }

  textNode.replaceWith(fragment);
}

function clearSearchHighlights() {
  markdownPreview.innerHTML = state.currentHtml;
  extractHeadings();
  renderToc(state.headings);
  state.searchMatches = [];
  state.activeMatchIndex = -1;
  searchCount.textContent = "0/0";
}

function runSearch() {
  const query = searchInput.value.trim();

  if (!state.currentHtml) {
    searchCount.textContent = "0/0";
    return;
  }

  clearSearchHighlights();

  if (!query) {
    return;
  }

  const walker = document.createTreeWalker(markdownPreview, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;

      if (!parent || parent.closest("script, style, mark")) {
        return NodeFilter.FILTER_REJECT;
      }

      return node.nodeValue.toLowerCase().includes(query.toLowerCase())
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];

  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }

  nodes.forEach((node) => highlightTextNode(node, query));
  state.searchMatches = [...markdownPreview.querySelectorAll(".search-highlight")];

  if (state.searchMatches.length) {
    state.activeMatchIndex = 0;
    focusSearchMatch(0);
  } else {
    searchCount.textContent = "0/0";
  }
}

function focusSearchMatch(index) {
  if (!state.searchMatches.length) {
    searchCount.textContent = "0/0";
    return;
  }

  state.searchMatches.forEach((match) => match.classList.remove("active"));
  state.activeMatchIndex = (index + state.searchMatches.length) % state.searchMatches.length;
  const active = state.searchMatches[state.activeMatchIndex];
  active.classList.add("active");
  active.scrollIntoView({ behavior: "smooth", block: "center" });
  searchCount.textContent = `${state.activeMatchIndex + 1}/${state.searchMatches.length}`;
}

async function openFile(path, options = {}) {
  state.selectedPath = path;
  markSelected(path);
  setLoading("Renderowanie dokumentu");

  try {
    const file = await window.markdownReader.readFile(path);
    const html = window.markdownReader.renderMarkdown(file.content);

    state.currentFile = file;
    state.currentHtml = html;
    markdownPreview.classList.remove("empty");
    markdownPreview.innerHTML = html;
    currentFileName.textContent = file.name;
    currentFileContext.textContent = fileTypeLabel(file.name);
    wordCount.textContent = String(countWords(file.content));
    lineCount.textContent = String(countLines(file.content));
    fileSize.textContent = formatBytes(file.size);
    searchInput.value = "";
    searchCount.textContent = "0/0";
    extractHeadings();
    renderToc(state.headings);
    contentWrap.scrollTop = options.restoreScrollTop || 0;
    saveSession();
  } catch (error) {
    setError(error.message || "Nieznany błąd.");
  }
}

async function loadFolder(folderPath) {
  if (folderPath) {
    return window.markdownReader.refreshFolder(folderPath);
  }

  return window.markdownReader.getInitialFolder();
}

async function openFileRequest(payload) {
  if (!payload?.filePath || !payload?.folderPath) {
    return false;
  }

  state.tree = await loadFolder(payload.folderPath);
  renderTree(state.tree);
  await openFile(payload.filePath);
  return true;
}

async function loadInitialFolder() {
  const startupFile = await window.markdownReader.consumeStartupFile();
  const savedSession = readSavedSession();
  setLoading("Ładowanie folderu");

  try {
    if (await openFileRequest(startupFile)) {
      return;
    }

    state.tree = await loadFolder(savedSession.rootPath);
    renderTree(state.tree);

    if (savedSession.selectedPath && findNodeByPath(state.tree, savedSession.selectedPath)) {
      await openFile(savedSession.selectedPath);
    } else {
      currentFileName.textContent = "Wybierz plik Markdown";
      currentFileContext.textContent = "Otwórz folder i kliknij dokument po lewej stronie.";
      setEmptyState();
      saveSession();
    }
  } catch {
    state.tree = await window.markdownReader.getInitialFolder();
    renderTree(state.tree);
    currentFileName.textContent = "Wybierz plik Markdown";
    currentFileContext.textContent = "Nie udało się przywrócić ostatniego folderu.";
    setEmptyState();
    saveSession();
  }
}

async function refreshCurrentFolder() {
  if (!state.rootPath) {
    await loadInitialFolder();
    return;
  }

  try {
    state.tree = await window.markdownReader.refreshFolder(state.rootPath);
    renderTree(state.tree);

    if (state.selectedPath && findNodeByPath(state.tree, state.selectedPath)) {
      await openFile(state.selectedPath, { restoreScrollTop: contentWrap.scrollTop });
    } else {
      state.selectedPath = null;
      currentFileName.textContent = "Wybierz plik Markdown";
      currentFileContext.textContent = "Odświeżono folder.";
      setEmptyState();
      saveSession();
    }
  } catch (error) {
    setError(error.message || "Nie udało się odświeżyć folderu.");
  }
}

chooseFolderButton.addEventListener("click", async () => {
  const tree = await window.markdownReader.selectFolder();

  if (tree) {
    state.tree = tree;
    state.rootPath = tree.path;
    state.selectedPath = null;
    renderTree(tree);
    currentFileName.textContent = "Wybierz plik Markdown";
    currentFileContext.textContent = "Folder gotowy do przeglądania.";
    setEmptyState();
    saveSession();
  }
});

refreshButton.addEventListener("click", refreshCurrentFolder);
searchBox.addEventListener("click", () => {
  if (searchBox.classList.contains("collapsed")) {
    expandSearch();
  }
});
searchBox.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && searchBox.classList.contains("collapsed")) {
    event.preventDefault();
    expandSearch();
  }
});
searchInput.addEventListener("input", runSearch);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchInput.value = "";
    runSearch();
    collapseSearchIfIdle();
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    focusSearchMatch(state.activeMatchIndex + (event.shiftKey ? -1 : 1));
  }
});
searchInput.addEventListener("blur", () => {
  window.setTimeout(collapseSearchIfIdle, 120);
});
previousMatchButton.addEventListener("click", () => focusSearchMatch(state.activeMatchIndex - 1));
nextMatchButton.addEventListener("click", () => focusSearchMatch(state.activeMatchIndex + 1));

function setMaximizeButtonState(isMaximized) {
  maximizeButton.title = isMaximized ? "Przywróć" : "Maksymalizuj";
  maximizeButton.setAttribute("aria-label", maximizeButton.title);
  maximizeButton.classList.toggle("restore", isMaximized);
}

minimizeButton.addEventListener("click", () => {
  window.markdownReader.minimizeWindow();
});

maximizeButton.addEventListener("click", async () => {
  const isMaximized = await window.markdownReader.toggleMaximizeWindow();
  setMaximizeButtonState(isMaximized);
});

closeButton.addEventListener("click", () => {
  window.markdownReader.closeWindow();
});

window.markdownReader.onWindowMaximizedChange(setMaximizeButtonState);
window.markdownReader.isWindowMaximized().then(setMaximizeButtonState);
window.markdownReader.onOpenFileRequest((payload) => {
  openFileRequest(payload).catch((error) => {
    setError(error.message || "Nie udało się otworzyć pliku.");
  });
});

markdownPreview.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (link && /^https?:\/\//i.test(link.href)) {
    event.preventDefault();
    window.markdownReader.openExternal(link.href);
  }
});

loadInitialFolder();
