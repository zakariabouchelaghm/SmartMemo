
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
            <div className="editor-field-group">
                <input
                    className="editor-title"
                    value={note.title}
                    onChange={(e) => updateNote('title', e.target.value)}
                    placeholder="Note Title"
                    maxLength={50}
                />
                <div className="char-counter">
                    {note.title?.length || 0} / 50
                </div>
            </div>
            <div className="editor-field-group" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <textarea
                    className="editor-content"
                    value={note.content}
                    onChange={(e) => updateNote('content', e.target.value)}
                    placeholder="Start typing..."
                    maxLength={350}
                />
                <div className="char-counter">
                    {note.content?.length || 0} / 350
                </div>
            </div>
        </div>
    );
}
