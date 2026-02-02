import React from 'react';
import HelpModal from './HelpModal';


export default function Sidebar({ notes, setNotes, selectedNoteId, onSelectNote }) {
    const [searchTerm, setSearchTerm] = React.useState('');
    const [searchResults, setSearchResults] = React.useState(null);
    const [isHelpOpen, setIsHelpOpen] = React.useState(false);

    React.useEffect(() => {
        if (!searchTerm.trim()) {
            setSearchResults(null);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            if (window.api && window.api.searchNotes) {
                const results = await window.api.searchNotes(searchTerm);
                setSearchResults(results || []);
            }
        }, 600);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    // Decide what to render: Search results or all notes
    const displayNotes = searchTerm.trim() ? (searchResults || []) : notes;

    return (
        <div className="sidebar glass-panel">
            <div className="sidebar-header no-drag">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px' }}>
                    <h1 style={{ fontSize: '1.2rem', fontWeight: '700', color: '#f8fafc', margin: 0 }}>SmartMemo</h1>
                    <button
                        className="help-btn"
                        onClick={() => setIsHelpOpen(true)}
                        title="About SmartMemo"
                    >
                        <span className="help-icon-circle">?</span>
                    </button>
                </div>
                <div className="search-bar-container">
                    <input
                        type="text"
                        placeholder="Search notes with AI..."
                        className="search-input"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button
                    className="new-note-btn"
                    onClick={() => {
                        const newNote = { id: Date.now(), title: 'New Note', content: '' };
                        setNotes([newNote, ...notes]);
                        onSelectNote(newNote.id);
                        setSearchTerm(''); // Clear search to show new note
                    }}
                >
                    +
                </button>
            </div>

            <div className="note-list no-drag">
                {displayNotes.map(note => (
                    <div
                        key={note.id}
                        className={`note-item ${note.id === selectedNoteId ? 'active' : ''}`}
                        onClick={() => onSelectNote(note.id)}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div style={{ flex: 1, overflow: 'hidden' }}>
                                <h3 className="note-title">{note.title || 'Untitled Note'}</h3>
                                <p className="note-preview">{note.content ? note.content.substring(0, 40) : ''}...</p>
                            </div>
                            <button
                                className="delete-btn"
                                onClick={async (e) => {
                                    e.stopPropagation();
                                    // Removed blocking confirm
                                    const newNotes = notes.filter(n => n.id !== note.id);
                                    setNotes(newNotes);
                                    if (selectedNoteId === note.id) onSelectNote(null);

                                    // If searching, also update local results to remove it
                                    if (searchResults) {
                                        setSearchResults(searchResults.filter(n => n.id !== note.id));
                                    }
                                }}
                            >
                                &times;
                            </button>
                        </div>
                    </div>
                ))}
                {displayNotes.length === 0 && (
                    <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        {searchTerm ? 'No matches found' : 'No notes yet'}
                    </div>
                )}
            </div>
            <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
        </div>
    );
}
