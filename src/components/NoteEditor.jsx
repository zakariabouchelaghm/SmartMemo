
import React from 'react';

export default function NoteEditor({ note, setNotes }) {
    if (!note) {
        return (
            <div className="editor-empty flex-center no-drag">
                <p className="text-muted">Select a note or create a new one</p>
            </div>
        );
    }

    const updateNote = (key, value) => {
        setNotes(prev => prev.map(n => n.id === note.id ? { ...n, [key]: value } : n));
    };

    return (
        <div className="editor-container no-drag animate-fade-in">
            <input
                className="editor-title"
                value={note.title}
                onChange={(e) => updateNote('title', e.target.value)}
                placeholder="Note Title"
            />
            <textarea
                className="editor-content"
                value={note.content}
                onChange={(e) => updateNote('content', e.target.value)}
                placeholder="Start typing..."
            />
        </div>
    );
}
