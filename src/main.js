const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs/promises");
const fsSync = require("fs");

const TEXT_EXTENSIONS = new Set([".md", ".markdown", ".mdown", ".mkdn", ".txt"]);
const APP_ID = "pl.local.markdown-reader";

app.setAppUserModelId(APP_ID);

let mainWindow;
let pendingOpenFilePath = findOpenFileArg(process.argv);

function findOpenFileArg(argv) {
  return argv.find((arg) => {
    if (!arg || arg.startsWith("--")) {
      return false;
    }

    const extension = path.extname(arg).toLowerCase();
    return TEXT_EXTENSIONS.has(extension) && fsSync.existsSync(arg);
  });
}

function makeOpenFilePayload(filePath) {
  if (!filePath) {
    return null;
  }

  return {
    filePath,
    folderPath: path.dirname(filePath)
  };
}

function sendOpenFileRequest(filePath) {
  const payload = makeOpenFilePayload(filePath);

  if (!payload || !mainWindow) {
    return;
  }

  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }

  mainWindow.focus();
  mainWindow.webContents.send("app:openFileRequest", payload);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 820,
    minWidth: 860,
    minHeight: 560,
    title: "MarkDown Reader",
    backgroundColor: "#111314",
    titleBarStyle: "hidden",
    icon: path.join(__dirname, "..", "build", "icon.ico"),
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.on("maximize", () => {
    mainWindow.webContents.send("window:maximized", true);
  });

  mainWindow.on("unmaximize", () => {
    mainWindow.webContents.send("window:maximized", false);
  });

  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
}

async function directoryToTree(rootPath) {
  const rootName = path.basename(rootPath) || rootPath;

  async function walk(currentPath, depth = 0) {
    let entries;

    try {
      entries = await fs.readdir(currentPath, { withFileTypes: true });
    } catch {
      return [];
    }

    const visibleEntries = entries
      .filter((entry) => !entry.name.startsWith(".") && entry.name !== "node_modules")
      .sort((a, b) => {
        if (a.isDirectory() !== b.isDirectory()) {
          return a.isDirectory() ? -1 : 1;
        }

        return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
      });

    const nodes = [];

    for (const entry of visibleEntries) {
      const entryPath = path.join(currentPath, entry.name);
      const extension = path.extname(entry.name).toLowerCase();

      if (entry.isDirectory()) {
        nodes.push({
          id: entryPath,
          name: entry.name,
          path: entryPath,
          type: "folder",
          children: depth < 8 ? await walk(entryPath, depth + 1) : []
        });
      } else if (TEXT_EXTENSIONS.has(extension)) {
        nodes.push({
          id: entryPath,
          name: entry.name,
          path: entryPath,
          type: "file",
          extension
        });
      }
    }

    return nodes;
  }

  return {
    id: rootPath,
    name: rootName,
    path: rootPath,
    type: "folder",
    children: await walk(rootPath)
  };
}

ipcMain.handle("app:getInitialFolder", async () => {
  return directoryToTree(app.getPath("documents"));
});

ipcMain.handle("app:consumeStartupFile", () => {
  const payload = makeOpenFilePayload(pendingOpenFilePath);
  pendingOpenFilePath = null;
  return payload;
});

ipcMain.handle("app:refreshFolder", async (_event, folderPath) => {
  return directoryToTree(folderPath || app.getPath("documents"));
});

ipcMain.handle("app:selectFolder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Wybierz folder z plikami Markdown",
    properties: ["openDirectory"]
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  return directoryToTree(result.filePaths[0]);
});

ipcMain.handle("app:readFile", async (_event, filePath) => {
  const extension = path.extname(filePath).toLowerCase();

  if (!TEXT_EXTENSIONS.has(extension)) {
    throw new Error("Ten typ pliku nie jest obsługiwany.");
  }

  const content = await fs.readFile(filePath, "utf8");
  const stats = await fs.stat(filePath);

  return {
    path: filePath,
    name: path.basename(filePath),
    content,
    modifiedAt: stats.mtime.toISOString(),
    size: stats.size
  };
});

ipcMain.handle("app:openExternal", async (_event, url) => {
  if (/^https?:\/\//i.test(url)) {
    await shell.openExternal(url);
  }
});

ipcMain.handle("window:minimize", () => {
  mainWindow.minimize();
});

ipcMain.handle("window:toggleMaximize", () => {
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }

  return mainWindow.isMaximized();
});

ipcMain.handle("window:close", () => {
  mainWindow.close();
});

ipcMain.handle("window:isMaximized", () => {
  return mainWindow.isMaximized();
});

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    const filePath = findOpenFileArg(argv);

    if (filePath) {
      pendingOpenFilePath = filePath;
      sendOpenFileRequest(filePath);
    } else if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }

      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
