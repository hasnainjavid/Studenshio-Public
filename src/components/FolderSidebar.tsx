import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  FolderPlus, 
  Folder, 
  FolderOpen,
  Trash2,
  Pencil,
  Check,
  X,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FolderSidebarProps {
  folders: string[];
  selectedFolder: string | null;
  onSelectFolder: (folder: string | null) => void;
  onAddFolder: (name: string) => void;
  onRenameFolder: (oldName: string, newName: string) => void;
  onDeleteFolder: (name: string) => void;
  noteCounts: Record<string, number>;
}

export function FolderSidebar({
  folders,
  selectedFolder,
  onSelectFolder,
  onAddFolder,
  onRenameFolder,
  onDeleteFolder,
  noteCounts,
}: FolderSidebarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editingFolder, setEditingFolder] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAddFolder = () => {
    if (newFolderName.trim()) {
      onAddFolder(newFolderName.trim());
      setNewFolderName('');
      setIsAdding(false);
    }
  };

  const handleRenameFolder = (oldName: string) => {
    if (editName.trim() && editName !== oldName) {
      onRenameFolder(oldName, editName.trim());
    }
    setEditingFolder(null);
    setEditName('');
  };

  const startEditing = (folder: string) => {
    setEditingFolder(folder);
    setEditName(folder);
  };

  const totalNotes = Object.values(noteCounts).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-2">
      {/* All Notes */}
      <button
        onClick={() => onSelectFolder(null)}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
          selectedFolder === null 
            ? "bg-primary text-primary-foreground" 
            : "hover:bg-muted text-foreground"
        )}
      >
        <FileText className="w-4 h-4" />
        <span className="flex-1 text-left">All Notes</span>
        <span className="text-xs opacity-70">{totalNotes}</span>
      </button>

      {/* Folders */}
      {folders.map((folder) => (
        <div key={folder} className="group">
          {editingFolder === folder ? (
            <div className="flex items-center gap-1 px-2">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRenameFolder(folder);
                  if (e.key === 'Escape') setEditingFolder(null);
                }}
                className="h-8 text-sm"
                autoFocus
              />
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8"
                onClick={() => handleRenameFolder(folder)}
              >
                <Check className="w-3 h-3" />
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8"
                onClick={() => setEditingFolder(null)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          ) : (
            <button
              onClick={() => onSelectFolder(folder)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                selectedFolder === folder 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-muted text-foreground"
              )}
            >
              {selectedFolder === folder ? (
                <FolderOpen className="w-4 h-4" />
              ) : (
                <Folder className="w-4 h-4" />
              )}
              <span className="flex-1 text-left truncate">{folder}</span>
              <span className="text-xs opacity-70">{noteCounts[folder] || 0}</span>
              
              {/* Actions (visible on hover) */}
              <div className="hidden group-hover:flex items-center gap-0.5">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  onClick={(e) => {
                    e.stopPropagation();
                    startEditing(folder);
                  }}
                >
                  <Pencil className="w-3 h-3" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 text-destructive hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFolder(folder);
                  }}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </button>
          )}
        </div>
      ))}

      {/* Add folder */}
      {isAdding ? (
        <div className="flex items-center gap-1 px-2">
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddFolder();
              if (e.key === 'Escape') setIsAdding(false);
            }}
            placeholder="Folder name"
            className="h-8 text-sm"
            autoFocus
          />
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-8 w-8"
            onClick={handleAddFolder}
          >
            <Check className="w-3 h-3" />
          </Button>
          <Button 
            size="icon" 
            variant="ghost" 
            className="h-8 w-8"
            onClick={() => setIsAdding(false)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground"
          onClick={() => setIsAdding(true)}
        >
          <FolderPlus className="w-4 h-4" />
          New Folder
        </Button>
      )}
    </div>
  );
}
