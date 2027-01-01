import { useState, useCallback } from 'react';
import { Note } from '@/types';
import { NoteCard } from '@/components/NoteCard';
import { NoteEditor } from '@/components/NoteEditor';
import { FolderSidebar } from '@/components/FolderSidebar';
import { Button } from '@/components/ui/button';
import { Plus, FileText, PanelLeftClose, PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotesSectionProps {
  notes: Note[];
  folders: string[];
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string | null>;
  onUpdateNote: (id: string, note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteNote: (id: string) => void;
  onRenameFolder: (oldName: string, newName: string) => void;
  onDeleteFolder: (name: string) => void;
}

export function NotesSection({
  notes,
  folders,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onRenameFolder,
  onDeleteFolder,
}: NotesSectionProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const filteredNotes = selectedFolder 
    ? notes.filter(n => n.subject === selectedFolder)
    : notes;

  // Calculate note counts per folder
  const noteCounts: Record<string, number> = {};
  notes.forEach(n => {
    if (n.subject) {
      noteCounts[n.subject] = (noteCounts[n.subject] || 0) + 1;
    }
  });

  const handleNoteClick = (note: Note) => {
    setEditingNote(note);
    setEditorOpen(true);
  };

  const handleSave = useCallback(async (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const noteId = await onAddNote(noteData);
    if (noteId) {
      // Update editingNote with the new ID so autosave works
      setEditingNote(prev => prev ? { ...prev, id: noteId } : null);
    }
  }, [onAddNote]);

  const handleUpdate = useCallback(async (id: string, noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    await onUpdateNote(id, noteData);
  }, [onUpdateNote]);

  const handleAddFolder = (name: string) => {
    // Folders are created implicitly when notes are assigned to them
    // But we can create an empty note with the folder name to "create" the folder
    setSelectedFolder(name);
  };

  if (editorOpen) {
    return (
      <NoteEditor
        note={editingNote}
        folders={folders}
        onSave={handleSave}
        onUpdate={handleUpdate}
        onDelete={editingNote ? onDeleteNote : undefined}
        onClose={() => {
          setEditorOpen(false);
          setEditingNote(null);
        }}
      />
    );
  }

  return (
    <div className="pb-24 flex h-full">
      {/* Sidebar */}
      <div className={cn(
        "border-r bg-muted/30 transition-all duration-300 overflow-hidden",
        sidebarOpen ? "w-64 p-4" : "w-0 p-0"
      )}>
        {sidebarOpen && (
          <FolderSidebar
            folders={folders}
            selectedFolder={selectedFolder}
            onSelectFolder={setSelectedFolder}
            onAddFolder={handleAddFolder}
            onRenameFolder={onRenameFolder}
            onDeleteFolder={onDeleteFolder}
            noteCounts={noteCounts}
          />
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 px-5 overflow-auto">
        {/* Header */}
        <header className="pt-16 pb-8 flex items-end justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="h-8 w-8"
            >
              {sidebarOpen ? (
                <PanelLeftClose className="w-4 h-4" />
              ) : (
                <PanelLeft className="w-4 h-4" />
              )}
            </Button>
            <div>
              <h1 className="text-2xl font-bold">
                {selectedFolder || 'All Notes'}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <Button 
            onClick={() => {
              setEditingNote(null);
              setEditorOpen(true);
            }}
            size="sm"
            className="gap-1"
          >
            <Plus className="w-4 h-4" />
            New
          </Button>
        </header>

        {/* Hint */}
        <p className="text-xs text-muted-foreground mb-6 leading-relaxed">
          A space for your thoughts—class notes, ideas, reflections, or anything you want to remember.
        </p>

        {/* Notes list */}
        {filteredNotes.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <FileText className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg">No notes yet</p>
            <p className="text-sm mt-1">Create your first note</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotes.map((note) => (
              <NoteCard 
                key={note.id} 
                note={note} 
                onClick={handleNoteClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
