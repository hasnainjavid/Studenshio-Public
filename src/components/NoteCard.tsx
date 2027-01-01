import { Note } from '@/types';
import { FileText, Folder } from 'lucide-react';

interface NoteCardProps {
  note: Note;
  onClick: (note: Note) => void;
}

// Strip HTML tags for preview text
function stripHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return doc.body.textContent || '';
}

export function NoteCard({ note, onClick }: NoteCardProps) {
  const previewText = stripHtml(note.content).slice(0, 80);
  
  return (
    <button
      onClick={() => onClick(note)}
      className="w-full text-left p-4 bg-card rounded-lg shadow-soft hover:shadow-card transition-shadow"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center flex-shrink-0">
          <FileText className="w-4 h-4 text-secondary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold truncate">{note.title}</h3>
          {previewText && (
            <p className="text-sm text-muted-foreground mt-0.5 truncate">
              {previewText}...
            </p>
          )}
          {note.subject && (
            <span className="inline-flex items-center gap-1 text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full mt-2">
              <Folder className="w-3 h-3" />
              {note.subject}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
