import { useState, useEffect, useCallback, useRef } from 'react';
import { Note } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Trash2, Loader2, Check, FolderOpen } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RichTextEditor } from '@/components/RichTextEditor';
import { useDebouncedSave } from '@/hooks/useDebouncedSave';
import { cn } from '@/lib/utils';

interface NoteEditorProps {
  note?: Note | null;
  folders: string[];
  onSave: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdate: (id: string, note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

const NO_FOLDER = '__none__';

export function NoteEditor({ note, folders, onSave, onUpdate, onDelete, onClose }: NoteEditorProps) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [subject, setSubject] = useState(note?.subject || NO_FOLDER);
  const [noteId, setNoteId] = useState<string | null>(note?.id || null);
  const hasCreatedRef = useRef(false);

  // Save function for existing notes
  const saveNote = useCallback(async (data: { title: string; content: string; subject: string }) => {
    if (noteId) {
      await onUpdate(noteId, {
        title: data.title || 'Untitled',
        content: data.content,
        subject: data.subject === NO_FOLDER ? '' : data.subject,
      });
    }
  }, [noteId, onUpdate]);

  const { debouncedSave, flushSave, isSaving, lastSaved } = useDebouncedSave(saveNote, 1000);

  // Auto-create new note when user starts typing
  useEffect(() => {
    const createNewNote = async () => {
      if (!noteId && !hasCreatedRef.current && (title.trim() || content.trim())) {
        hasCreatedRef.current = true;
        await onSave({
          title: title || 'Untitled',
          content,
          subject: subject === NO_FOLDER ? '' : subject,
        });
      }
    };
    
    if (!noteId && (title || content)) {
      const timer = setTimeout(createNewNote, 500);
      return () => clearTimeout(timer);
    }
  }, [title, content, noteId, subject, onSave]);

  // Trigger autosave on changes for existing notes
  useEffect(() => {
    if (noteId && !hasCreatedRef.current) {
      debouncedSave({ title, content, subject });
    }
  }, [title, content, subject, noteId, debouncedSave]);

  // Flush save on close
  const handleClose = async () => {
    await flushSave();
    onClose();
  };

  const handleDelete = () => {
    if (note && onDelete) {
      onDelete(note.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-background z-50 flex flex-col">
      <header className="flex items-center justify-between p-4 border-b">
        <button onClick={handleClose} className="p-2 -ml-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        
        <div className="flex items-center gap-3">
          {/* Autosave indicator */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {isSaving ? (
              <>
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Saving...</span>
              </>
            ) : lastSaved ? (
              <>
                <Check className="w-3 h-3 text-green-500" />
                <span>Saved</span>
              </>
            ) : null}
          </div>
          
          {note && onDelete && (
            <Button 
              variant="ghost" 
              size="icon"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4 text-destructive" />
            </Button>
          )}
        </div>
      </header>

      <div className="flex-1 p-4 space-y-4 overflow-auto">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note title"
          className="text-lg font-semibold border-none px-0 focus-visible:ring-0"
        />

        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger className="w-fit gap-2">
            <FolderOpen className="w-4 h-4" />
            <SelectValue placeholder="No folder" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NO_FOLDER}>No folder</SelectItem>
            {folders.map((f) => (
              <SelectItem key={f} value={f}>{f}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <RichTextEditor
          content={content}
          onChange={setContent}
          placeholder="Start writing..."
          className="flex-1"
        />
      </div>
    </div>
  );
}
