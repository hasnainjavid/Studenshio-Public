import { useState, useRef, TouchEvent } from 'react';
import { Task } from '@/types';
import { Check, Clock, FileText, Trash2, Flag, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onClick?: (task: Task) => void;
  onDelete?: (id: string) => void;
}

const categoryStyles = {
  study: 'bg-category-study text-category-study-text',
  class: 'bg-category-class text-category-class-text',
  personal: 'bg-category-personal text-category-personal-text',
};

const priorityStyles = {
  low: 'bg-muted text-muted-foreground',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const SWIPE_THRESHOLD = 80;

export function TaskItem({ task, onToggle, onClick, onDelete }: TaskItemProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startXRef = useRef(0);
  const currentXRef = useRef(0);

  const handleTouchStart = (e: TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    currentXRef.current = e.touches[0].clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (!isDragging) return;
    currentXRef.current = e.touches[0].clientX;
    const diff = startXRef.current - currentXRef.current;
    // Only allow left swipe (positive diff)
    if (diff > 0) {
      setOffsetX(Math.min(diff, 100));
    } else {
      setOffsetX(0);
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    if (offsetX >= SWIPE_THRESHOLD && onDelete) {
      // Trigger delete
      onDelete(task.id);
    }
    setOffsetX(0);
  };

  const handleClick = () => {
    // Only trigger click if not swiping
    if (offsetX < 10) {
      onClick?.(task);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-lg">
      {/* Delete background */}
      <div 
        className="absolute inset-y-0 right-0 flex items-center justify-end px-4 bg-destructive text-destructive-foreground"
        style={{ width: `${Math.max(offsetX, 0)}px` }}
      >
        {offsetX >= SWIPE_THRESHOLD && (
          <Trash2 className="w-5 h-5 animate-scale-in" />
        )}
      </div>

      {/* Main content */}
      <div 
        className="flex items-center gap-3 p-4 bg-card shadow-soft cursor-pointer hover:bg-accent/30 transition-all relative"
        style={{ 
          transform: `translateX(-${offsetX}px)`,
          transition: isDragging ? 'none' : 'transform 0.2s ease-out'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleClick}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
            task.completed 
              ? 'bg-primary border-primary' 
              : 'border-muted-foreground/40 hover:border-primary'
          }`}
        >
          {task.completed && <Check className="w-4 h-4 text-primary-foreground" />}
        </button>
        
        <div className="flex-1 min-w-0">
          <p className={`font-medium truncate ${task.completed ? 'line-through text-muted-foreground' : ''}`}>
            {task.title}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            {task.priority && (
              <Badge variant="secondary" className={`text-xs px-1.5 py-0 h-5 gap-1 ${priorityStyles[task.priority]}`}>
                <Flag className="w-2.5 h-2.5" />
                {task.priority}
              </Badge>
            )}
            {task.tag && (
              <Badge variant="outline" className="text-xs px-1.5 py-0 h-5 gap-1">
                <Tag className="w-2.5 h-2.5" />
                {task.tag}
              </Badge>
            )}
            {task.category && (
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryStyles[task.category]}`}>
                {task.category}
              </span>
            )}
            {task.time && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {task.time}
              </span>
            )}
            {task.notes && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <FileText className="w-3 h-3" />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
