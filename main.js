const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let fruitWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile('renderer/index.html');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createFruitWindow() {
  fruitWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  fruitWindow.loadFile('renderer/fruits.html');

  fruitWindow.on('closed', () => {
    fruitWindow = null;
  });
}

function ensureDataDir() {
  const dirPath = path.join(__dirname, 'data');
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
}

// IPC for opening fruit window
ipcMain.on('open-fruit-window', () => {
  if (!fruitWindow) {
    createFruitWindow();
  } else {
    fruitWindow.focus();
  }
});

// IPC for saving fruit list (overwrite instead of push)
ipcMain.handle('save-fruits', (event, data) => {
  const dirPath = ensureDataDir();
  const filePath = path.join(dirPath, 'fruits.json');

  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return { success: true };
  } catch (err) {
    console.error('Error writing fruits.json:', err);
    return { success: false, error: err.message };
  }
});

// IPC for loading fruit list
ipcMain.handle('load-fruits', () => {
  const filePath = path.join(__dirname, 'data', 'fruits.json');

  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      console.error('Error parsing fruits.json:', err);
      return [];
    }
  } else {
    return [];
  }
});

app.whenReady().then(createMainWindow);

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createMainWindow();
  }
});