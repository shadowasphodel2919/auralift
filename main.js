const { app, BrowserWindow, ipcMain, Tray, Menu, screen } = require('electron');
const path = require('path');

let mainWindow;
let tray;
let isClickThrough = false;

function createWindow() {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;

    mainWindow = new BrowserWindow({
        width: 800,
        height: 200,
        x: Math.floor((width - 800) / 2),
        y: height - 250,
        transparent: true,
        frame: false,
        alwaysOnTop: true,
        skipTaskbar: false,
        resizable: true,
        minWidth: 200,
        minHeight: 100,
        maxWidth: width,
        maxHeight: height,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        }
    });

    mainWindow.loadFile('index.html');

    // Enable hardware acceleration for smooth rendering
    mainWindow.webContents.setFrameRate(60);

    // Open DevTools in development
    if (process.argv.includes('--dev')) {
        mainWindow.webContents.openDevTools();
    }
}

function createTray() {
    // Create a simple tray icon (we'll use a basic icon for now)
    tray = new Tray(path.join(__dirname, 'assets', 'icon.png'));

    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Show/Hide',
            click: () => {
                if (mainWindow.isVisible()) {
                    mainWindow.hide();
                } else {
                    mainWindow.show();
                }
            }
        },
        {
            label: 'Toggle Click-Through',
            click: () => {
                isClickThrough = !isClickThrough;
                mainWindow.setIgnoreMouseEvents(isClickThrough, { forward: true });
                mainWindow.webContents.send('click-through-changed', isClickThrough);
            }
        },
        { type: 'separator' },
        {
            label: 'Quit',
            click: () => {
                app.quit();
            }
        }
    ]);

    tray.setToolTip('Music Visualizer');
    tray.setContextMenu(contextMenu);

    tray.on('click', () => {
        if (mainWindow.isVisible()) {
            mainWindow.hide();
        } else {
            mainWindow.show();
        }
    });
}

// IPC Handlers
ipcMain.handle('get-settings', () => {
    // Settings will be managed in renderer for simplicity
    return {};
});

ipcMain.handle('save-settings', (event, settings) => {
    // Settings saved in localStorage in renderer
    return true;
});

ipcMain.on('set-ignore-mouse-events', (event, ignore, options) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    win.setIgnoreMouseEvents(ignore, options);
});

ipcMain.on('set-window-size', (event, { width, height }) => {
    const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;
    const constrainedWidth = Math.min(Math.max(width, 200), screenWidth);
    const constrainedHeight = Math.min(Math.max(height, 100), screenHeight);
    mainWindow.setSize(constrainedWidth, constrainedHeight);
});

ipcMain.on('toggle-resizable', (event, resizable) => {
    mainWindow.setResizable(resizable);
});

ipcMain.handle('get-window-size', () => {
    const size = mainWindow.getSize();
    return { width: size[0], height: size[1] };
});

ipcMain.on('minimize-to-tray', () => {
    mainWindow.hide();
});

app.whenReady().then(() => {
    createWindow();
    createTray();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
