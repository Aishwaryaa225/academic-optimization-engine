# Cross-Platform Mobile App Setup

## Windows & Mobile Ready Application

### Platform Compatibility:
- ✅ Windows desktop application
- ✅ iOS mobile devices
- ✅ Android mobile devices
- ✅ Responsive web application
- ✅ Progressive Web App (PWA)

### Technology Stack:
- **React** for cross-platform UI
- **Electron** for Windows desktop app
- **Capacitor** for mobile deployment
- **Tailwind CSS** for responsive design
- **Service Worker** for offline support

---

## Development Setup

### 1. Install Electron Dependencies
```bash
npm install --save-dev electron electron-builder concurrently wait-on
```

### 2. Create Electron Main Process
```javascript
// electron-main.js
const { app, BrowserWindow } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
    },
    icon: path.join(__dirname, 'assets/icon.png'),
    show: false,
  });

  // Load your app
  mainWindow.loadURL(
    isDev
      ? 'http://localhost:3000'
      : `file://${path.join(__dirname, '../build/index.html')}`
  );

  mainWindow.show();

  return mainWindow;
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});
```

### 3. Update Package.json for Electron
```json
{
  "main": "electron-main.js",
  "homepage": "./",
  "scripts": {
    "electron": "electron .",
    "electron-dev": "concurrently \"npm start\" \"wait-on http://localhost:3000 && electron .\"",
    "electron-pack": "electron-builder",
    "pwa": "npm start",
    "build:all": "npm run build && npm run electron-pack",
    "deploy:windows": "npm run build:all && electron-builder --win",
    "deploy:mobile": "npm run build && npx cap sync && npx cap open android"
  }
}
```

---

## Mobile Deployment (Capacitor)

### 1. Install Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
```

### 2. Initialize Capacitor
```bash
npx cap init
```

### 3. Build for Mobile
```bash
# Android
npx cap build android

# iOS (requires macOS)
npx cap build ios
```

### 4. Run on Mobile
```bash
# Android
npx cap run android

# iOS (requires macOS)
npx cap run ios
```

---

## Progressive Web App Features

### Service Worker Updates
```javascript
// Enhanced service worker for cross-platform support
const CACHE_VERSION = 'v1.0.0';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(`app-cache-${CACHE_VERSION}`).then((cache) => {
      return cache.addAll([
        '/',
        '/static/js/bundle.js',
        '/static/css/main.css',
        '/manifest.json'
      ]);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.delete(`app-cache-${CACHE_VERSION - 1}`)
  );
});
```

### Enhanced Manifest
```json
{
  "short_name": "Academic Engine",
  "name": "Academic Optimization Engine",
  "description": "Cross-platform academic management system",
  "start_url": ".",
  "display": "standalone",
  "orientation": "any",
  "scope": "/",
  "lang": "en",
  "categories": ["education", "productivity"],
  "background_color": "#800020",
  "theme_color": "#800020",
  "icons": [
    {
      "src": "icon-72.png",
      "sizes": "72x72",
      "type": "image/png"
    },
    {
      "src": "icon-96.png",
      "sizes": "96x96",
      "type": "image/png"
    },
    {
      "src": "icon-128.png",
      "sizes": "128x128",
      "type": "image/png"
    },
    {
      "src": "icon-144.png",
      "sizes": "144x144",
      "type": "image/png"
    },
    {
      "src": "icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ],
  "splash_pages": null,
  "splash_screen": null
}
```

---

## Responsive Design Updates

### Cross-Platform CSS
```css
/* Cross-platform responsive design */
.app-container {
  max-width: 100%;
  height: 100vh;
  overflow: hidden;
}

.content-area {
  height: calc(100vh - 60px); /* Account for mobile nav */
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* Windows desktop specific */
.electron-titlebar {
  -webkit-app-region: drag;
}

.electron-content {
  -webkit-app-region: no-drag;
}

/* Mobile specific */
@media (max-width: 768px) {
  .content-area {
    height: calc(100vh - 120px); /* Larger mobile nav */
  }
}

/* Tablet specific */
@media (min-width: 769px) and (max-width: 1024px) {
  .content-area {
    height: calc(100vh - 80px);
  }
}
```

---

## Distribution Options

### Windows Desktop App
- **Electron Builder** for .exe creation
- **Auto-updater** for Windows updates
- **Windows installer** with proper signing
- **Desktop shortcuts** and start menu entries

### Mobile App Stores
- **Google Play Store** via Android APK/AAB
- **Apple App Store** via iOS IPA
- **Side-loading** for enterprise distribution
- **Progressive Web App** for immediate access

---

## Development Workflow

### 1. Development Mode
```bash
# Web version (development)
npm start

# Electron development
npm run electron-dev
```

### 2. Testing Mode
```bash
# Build and test locally
npm run build:all
npm run pwa
```

### 3. Production Build
```bash
# Build for all platforms
npm run build:all

# Create Windows installer
npm run deploy:windows

# Create mobile packages
npm run deploy:mobile
```

### 4. Deployment
```bash
# Deploy web app
npm run deploy:web

# Deploy to app stores
# Follow platform-specific deployment guides
```

---

## Features by Platform

### Windows Desktop:
- ✅ Native window controls
- ✅ System tray integration
- ✅ File system access
- ✅ Auto-updater support
- ✅ Desktop notifications
- ✅ Offline functionality

### Mobile (iOS/Android):
- ✅ Native device features
- ✅ Push notifications
- ✅ Camera/file access
- ✅ GPS and location services
- ✅ Biometric authentication
- ✅ App store distribution
- ✅ Offline caching

### Web (PWA):
- ✅ Install from browser
- ✅ Offline support
- ✅ Push notifications
- ✅ Cross-platform compatibility
- ✅ No installation required

---

## Quick Start Commands

```bash
# Setup development environment
npm install

# Start web development
npm start

# Start Electron development
npm run electron-dev

# Build for production
npm run build:all

# Deploy to web
npm run deploy:web

# Create Windows installer
npm run deploy:windows

# Build mobile app
npm run deploy:mobile
```

Your application is now ready for Windows desktop and mobile deployment!
