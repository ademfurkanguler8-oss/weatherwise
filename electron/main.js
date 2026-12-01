// electron/main.js — WeatherWise Electron main process
const { app, BrowserWindow, shell, Menu, dialog, utilityProcess } = require('electron');
const path = require('path');
const http = require('http');
const net = require('net');
const fs = require('fs');

let activePort = 3100;
let mainWindow = null;
let nextServer = null;

// ─── Boş port bul ─────────────────────────────────────────────────────────────
function findFreePort(startPort = 3100) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => {
      resolve(findFreePort(startPort + 1));
    });
    server.listen(startPort, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

// ─── Next.js sunucusunu başlat ────────────────────────────────────────────────
async function startNextServer() {
  if (process.env.NODE_ENV === 'development') {
    activePort = 3100;
    return;
  }

  const serverScript = app.isPackaged
    ? path.join(process.resourcesPath, 'standalone', 'server.js')
    : path.join(__dirname, '..', '.next', 'standalone', 'server.js');

  if (!fs.existsSync(serverScript)) {
    throw new Error(`Sunucu dosyası bulunamadı: ${serverScript}`);
  }

  activePort = await findFreePort(3100);

  return new Promise((resolve, reject) => {
    const env = {
      ...process.env,
      PORT: String(activePort),
      HOSTNAME: '127.0.0.1',
      NODE_ENV: 'production',
    };

    let errorLog = '';
    let started = false;

    nextServer = utilityProcess.fork(serverScript, [], {
      cwd: path.dirname(serverScript),
      env,
      stdio: 'pipe',
    });

    if (nextServer.stdout) {
      nextServer.stdout.on('data', (data) => {
        console.log('[Next]', data.toString().trim());
      });
    }
    if (nextServer.stderr) {
      nextServer.stderr.on('data', (data) => {
        const msg = data.toString().trim();
        errorLog += msg + '\n';
        console.error('[Next ERR]', msg);
      });
    }

    nextServer.on('exit', (code) => {
      if (!started && code !== 0) {
        reject(new Error(`Next.js sunucusu kapandı (kod: ${code})\n${errorLog}`));
      }
    });

    let attempts = 0;
    const interval = setInterval(() => {
      attempts++;
      http.get(`http://127.0.0.1:${activePort}`, () => {
        started = true;
        clearInterval(interval);
        resolve();
      }).on('error', () => {
        if (attempts > 50) {
          clearInterval(interval);
          reject(new Error(`Next.js sunucusu zaman aşımına uğradı.\n${errorLog}`));
        }
      });
    }, 300);
  });
}

// ─── Ana pencereyi oluştur ────────────────────────────────────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    title: 'WeatherWise',
    backgroundColor: '#0f172a',
    icon: path.join(__dirname, '..', 'public', 'icon.png'),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
    },
    titleBarStyle: 'default',
    show: true,
    frame: true,
    autoHideMenuBar: true,
  });

  mainWindow.loadURL(`http://127.0.0.1:${activePort}`);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`http://127.0.0.1:${activePort}`)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// ─── Uygulama menüsü ─────────────────────────────────────────────────────────
function buildMenu() {
  const template = [
    {
      label: 'WeatherWise',
      submenu: [
        { label: 'Hakkında', role: 'about' },
        { type: 'separator' },
        { label: 'Yenile', accelerator: 'F5', click: () => mainWindow?.webContents.reload() },
        { type: 'separator' },
        { label: 'Çıkış', role: 'quit' },
      ],
    },
    {
      label: 'Görünüm',
      submenu: [
        { label: 'Yakınlaştır', role: 'zoomIn' },
        { label: 'Uzaklaştır', role: 'zoomOut' },
        { label: 'Sıfırla', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'Tam Ekran', role: 'togglefullscreen' },
        { type: 'separator' },
        { label: 'Geliştirici Araçları', role: 'toggleDevTools' },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ─── Uygulama hazır ──────────────────────────────────────────────────────────
app.whenReady().then(async () => {
  buildMenu();

  try {
    await startNextServer();
    createWindow();
  } catch (err) {
    dialog.showErrorBox('WeatherWise Başlatma Hatası', err.message || String(err));
    app.quit();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (nextServer) nextServer.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  if (nextServer) nextServer.kill();
});
