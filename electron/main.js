
import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const NOTES_FILE = 'notes.json';

function getNotesPath() {
    return path.join(app.getPath('userData'), NOTES_FILE);
}

import { initRAG, getEmbedding, cosineSimilarity } from './rag.js';

// Initialize RAG silently on startup with a delay to ensure UI responsiveness
setTimeout(() => {
    initRAG().catch(console.error);
}, 5000);

// IPC Handlers
ipcMain.handle('get-notes', async () => {
    const p = getNotesPath();
    if (!fs.existsSync(p)) {
        return [];
    }
    try {
        const data = fs.readFileSync(p, 'utf-8');
        return JSON.parse(data);
    } catch (e) {
        console.error('Failed to load notes', e);
        return [];
    }
});

// Helper to update embeddings for new/changed notes
async function enrichNotesWithEmbeddings(notes, oldNotesMap) {
    const enriched = [];
    for (const note of notes) {
        const oldNote = oldNotesMap.get(note.id);
        const contentChanged = !oldNote || oldNote.content !== note.content || oldNote.title !== note.title;
        const hasEmbedding = note.embedding && note.embedding.length > 0;

        if (contentChanged || !hasEmbedding) {
            // Regenerate
            const text = `${note.title || ''} ${note.content || ''}`;
            if (text.trim()) {
                const emb = await getEmbedding(text);
                if (emb) {
                    note.embedding = emb;
                }
            }
        }
        enriched.push(note);
    }
    return enriched;
}

let isEnriching = false;
async function backgroundEnrichment() {
    if (isEnriching) return;
    isEnriching = true;
    try {
        const p = getNotesPath();
        if (!fs.existsSync(p)) {
            isEnriching = false;
            return;
        }

        const notes = JSON.parse(fs.readFileSync(p, 'utf-8'));
        const oldNotesMap = new Map(notes.map(n => [n.id, n]));

        const enrichedNotes = await enrichNotesWithEmbeddings(notes, oldNotesMap);
        fs.writeFileSync(p, JSON.stringify(enrichedNotes, null, 2));
    } catch (e) {
        console.error('Background enrichment failed', e);
    } finally {
        isEnriching = false;
    }
}

ipcMain.handle('save-notes', async (event, notes) => {
    const p = getNotesPath();
    try {
        // Enforce limits before saving
        const validatedNotes = notes.map(note => ({
            ...note,
            title: (note.title || '').substring(0, 50),
            content: (note.content || '').substring(0, 350)
        }));

        // 1. Save immediately to ensure data persistence
        fs.writeFileSync(p, JSON.stringify(validatedNotes, null, 2));

        // 2. Trigger enrichment in the background (non-blocking)
        backgroundEnrichment();

        return { success: true };
    } catch (e) {
        console.error('Failed to save notes', e);
        return { success: false, error: e.message };
    }
});

ipcMain.handle('delete-note', async (event, noteId) => {
    const p = getNotesPath();
    try {
        if (!fs.existsSync(p)) return { success: false, error: 'No notes found' };

        let notes = JSON.parse(fs.readFileSync(p, 'utf-8'));
        const initialLength = notes.length;
        notes = notes.filter(n => n.id !== noteId);

        if (notes.length === initialLength) {
            return { success: false, error: 'Note not found' };
        }

        fs.writeFileSync(p, JSON.stringify(notes, null, 2));
        return { success: true };
    } catch (e) {
        console.error('Failed to delete note', e);
        return { success: false, error: e.message };
    }
});

ipcMain.handle('search-notes', async (event, query) => {
    const p = getNotesPath();
    if (!fs.existsSync(p)) return [];
    if (!query || !query.trim()) return [];

    let notes = [];
    try {
        notes = JSON.parse(fs.readFileSync(p, 'utf-8'));
    } catch (e) { return []; }

    try {
        const queryEmb = await getEmbedding(query);
        if (!queryEmb) return [];

        const results = notes.map(n => {
            const score = n.embedding ? cosineSimilarity(queryEmb, n.embedding) : 0;
            return { ...n, score };
        });

        // Return top matches
        return results
            .filter(n => n.score > 0.1) // minimal threshold
            .sort((a, b) => b.score - a.score);
    } catch (e) {
        console.error("Search failed", e);
        return [];
    }
});

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        icon: path.join(__dirname, 'assets/icon.png'),
        titleBarStyle: 'hidden', // Custom title bar for premium look
        titleBarOverlay: {
            color: '#0f172a', // Match theme
            symbolColor: '#ffffff'
        },
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            webSecurity: false // For local file loading in some cases, can be stricter later
        },
        show: false, // Don't show until ready-to-show
    });

    const isDev = !app.isPackaged;
    const startUrl = isDev
        ? 'http://localhost:5173'
        : `file://${path.join(__dirname, '../dist/index.html')}`;

    mainWindow.loadURL(startUrl);

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    createWindow();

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
