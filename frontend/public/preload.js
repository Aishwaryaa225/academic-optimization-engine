const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Platform information
  platform: process.platform,
  
  // Window controls
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  maximizeWindow: () => ipcRenderer.send('window-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  
  // App controls
  newCourse: () => ipcRenderer.send('menu-new-course'),
  newStudent: () => ipcRenderer.send('menu-new-student'),
  
  // File operations
  saveFile: (data) => ipcRenderer.invoke('save-file', data),
  openFile: () => ipcRenderer.invoke('open-file'),
  
  // Notifications
  showNotification: (title, body) => {
    new Notification(title, { body });
  },
  
  // System info
  getVersion: () => ipcRenderer.invoke('app-version'),
  
  // Development helpers
  isDev: () => process.env.NODE_ENV === 'development',
});

// Handle menu events from main process
window.addEventListener('DOMContentLoaded', () => {
  // Listen for menu actions
  ipcRenderer.on('menu-new-course', () => {
    // Navigate to courses page
    window.location.hash = '/courses';
  });
  
  ipcRenderer.on('menu-new-student', () => {
    // Navigate to students page
    window.location.hash = '/students';
  });
});

// Disable context menu in production
if (process.env.NODE_ENV === 'production') {
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });
}
