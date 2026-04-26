const state = {
  tree: null,
  rootPath: null,
  selectedPath: null
};

const fileTree = document.querySelector("#fileTree");
const folderName = document.querySelector("#folderName");
const currentFileName = document.querySelector("#currentFileName");
const currentFilePath = document.querySelector("#currentFilePath");
const markdownPreview = document.querySelector("#markdownPreview");
const wordCount = document.querySelector("#wordCount");
const fileSize = document.querySelector("#fileSize");
const chooseFolderButton = document.querySelector("#chooseFolderButton");
const refreshButton = document.querySelector("#refreshButton");
const minimizeButton = document.querySelector("#minimizeButton");
const maximizeButton = document.querySelector("#maximizeButton");
const closeButton = document.querySelector("#closeButton");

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

function nodeIcon(node) {
  if (node.type === "folder") {
    return ">";
  }

  return node.extension === ".txt" ? "TXT" : "MD";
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
      <h1>Nie udalo sie wczytac pliku</h1>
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

async function openFile(path) {
  state.selectedPath = path;
  markSelected(path);
  setLoading("Renderowanie dokumentu");

  try {
    const file = await window.markdownReader.readFile(path);
    const html = window.markdownReader.renderMarkdown(file.content);

    markdownPreview.classList.remove("empty");
    markdownPreview.innerHTML = html;
    currentFileName.textContent = file.name;
    currentFilePath.textContent = file.path;
    wordCount.textContent = `${countWords(file.content)} slow`;
    fileSize.textContent = formatBytes(file.size);
  } catch (error) {
    setError(error.message || "Nieznany blad.");
  }
}

async function loadInitialFolder() {
  setLoading("Ladowanie folderu");

  try {
    state.tree = await window.markdownReader.getInitialFolder();
    renderTree(state.tree);
    markdownPreview.classList.add("empty");
    markdownPreview.innerHTML = `
      <div class="empty-state">
        <div class="empty-mark">MD</div>
        <h1>Gotowe do czytania</h1>
        <p>Wybierz plik Markdown z eksploratora albo otworz inny folder.</p>
      </div>
    `;
  } catch (error) {
    setError(error.message || "Nie udalo sie zaladowac folderu.");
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

    if (state.selectedPath) {
      await openFile(state.selectedPath);
    }
  } catch (error) {
    setError(error.message || "Nie udalo sie odswiezyc folderu.");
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
    currentFilePath.textContent = tree.path;
    wordCount.textContent = "0 slow";
    fileSize.textContent = "0 KB";
  }
});

refreshButton.addEventListener("click", refreshCurrentFolder);

function setMaximizeButtonState(isMaximized) {
  maximizeButton.textContent = isMaximized ? "[ ]" : "[]";
  maximizeButton.title = isMaximized ? "Przywroc" : "Maksymalizuj";
  maximizeButton.setAttribute("aria-label", maximizeButton.title);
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

markdownPreview.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (link && /^https?:\/\//i.test(link.href)) {
    event.preventDefault();
    window.markdownReader.openExternal(link.href);
  }
});

loadInitialFolder();
