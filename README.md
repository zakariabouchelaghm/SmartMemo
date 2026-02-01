# SmartMemo 🧠

> A premium, intelligent note-taking app for Windows that works offline.

## Features
- **Smart Search**: Find notes by meaning, not just keywords (e.g. "dinner ideas" finds "pasta recipe").
- **Private & Offline**: All AI runs locally on your machine. No data leaves your PC.
- **Elegant Design**: Obsidian-inspired glassmorphism interface.

## 🚀 Quick Start (For Users)
You can run the app in two ways:

### Method 1: Installer (Recommended)
1.  Navigate to the `release` folder.
2.  Run **`SmartMemo Setup 1.0.0.exe`** to install.

### Method 2: Portable / Dev
1.  Double-click **`start.bat`** in the main folder.

## 🛠 For Developers
### Prerequisites
- [Node.js](https://nodejs.org/) (v16+) installed.

### Commands
- `npm install`: Install dependencies.
- `npm run dev`: Start the app in development mode.
- `npm run build`: Build the app for production (creates `.exe` in `dist/`).

## Project Structure
- `electron/`: Main process (Window, File System, AI Logic).
- `src/`: Frontend UI (React, Sidebar, Editor).
- `src/assets/`: Images and static resources.
