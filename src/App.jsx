
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import NoteEditor from './components/NoteEditor';

function App() {
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [notes, setNotes] = useState([]);

  // Load notes on mount
  React.useEffect(() => {
    async function load() {
      if (window.api && window.api.getNotes) {
        const loaded = await window.api.getNotes();
        if (loaded && loaded.length > 0) {
          setNotes(loaded);
        } else {
          setNotes([{ id: Date.now(), title: 'Welcome', content: 'Start typing...' }]);
        }
      }
    }
    load();
  }, []);

  // Save notes on change (debounced)
  React.useEffect(() => {
    const handler = setTimeout(() => {
      if (window.api && window.api.saveNotes) {
        window.api.saveNotes(notes);
      }
    }, 1000); // 1-second debounce to reduce IPC/Embedding overhead

    return () => clearTimeout(handler);
  }, [notes]);

  const activeNote = notes.find(n => n.id === selectedNoteId) || null;

  return (
    <div className="app-layout">
      {/* Drag Region for Window Controls */}
      <div className="drag-region"></div>

      <Sidebar
        notes={notes}
        setNotes={setNotes}
        selectedNoteId={selectedNoteId}
        onSelectNote={setSelectedNoteId}
      />
      <NoteEditor
        note={activeNote}
        setNotes={setNotes}
      />
    </div>
  );
}

export default App;
