import { useState, useMemo } from 'react';
import { Task } from '@/types';
import { TaskItem } from '@/components/TaskItem';
import { TaskDialog } from '@/components/TaskDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Plus, CheckCircle, X, ArrowUpDown, SortAsc } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TasksSectionProps {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onUpdateTask: (id: string, task: Omit<Task, 'id' | 'completed'>) => void;
  onDeleteTask: (id: string) => void;
}

type SortOption = 'none' | 'priority' | 'date' | 'alpha';

const priorityOrder = { high: 0, medium: 1, low: 2, undefined: 3 };

export function TasksSection({
  tasks,
  onToggleTask,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
}: TasksSectionProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<Task['priority'] | 'all'>('all');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('none');
  const [quickTaskInput, setQuickTaskInput] = useState('');

  // Get unique tags from all tasks
  const uniqueTags = useMemo(() => {
    const tags = tasks.map(t => t.tag).filter((tag): tag is string => !!tag);
    return [...new Set(tags)];
  }, [tasks]);

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
      if (tagFilter && task.tag !== tagFilter) return false;
      return true;
    });
  }, [tasks, priorityFilter, tagFilter]);

  // Sort tasks
  const sortedTasks = useMemo(() => {
    const sorted = [...filteredTasks];
    switch (sortBy) {
      case 'priority':
        return sorted.sort((a, b) => 
          (priorityOrder[a.priority as keyof typeof priorityOrder] ?? 3) - 
          (priorityOrder[b.priority as keyof typeof priorityOrder] ?? 3)
        );
      case 'date':
        return sorted.sort((a, b) => {
          if (!a.date && !b.date) return 0;
          if (!a.date) return 1;
          if (!b.date) return -1;
          return a.date.localeCompare(b.date);
        });
      case 'alpha':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default:
        return sorted;
    }
  }, [filteredTasks, sortBy]);

  const activeTasks = sortedTasks.filter(t => !t.completed);
  const completedTasks = sortedTasks.filter(t => t.completed);

  const hasActiveFilters = priorityFilter !== 'all' || tagFilter !== null;

  const clearFilters = () => {
    setPriorityFilter('all');
    setTagFilter(null);
  };

  const handleSave = (taskData: Omit<Task, 'id' | 'completed'>) => {
    if (editingTask) {
      onUpdateTask(editingTask.id, taskData);
    } else {
      onAddTask(taskData);
    }
    setEditingTask(null);
  };

  const handleTaskClick = (task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleQuickAdd = () => {
    if (!quickTaskInput.trim()) return;
    onAddTask({
      title: quickTaskInput.trim(),
      date: new Date().toISOString().split('T')[0],
    });
    setQuickTaskInput('');
  };

  const handleQuickAddKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleQuickAdd();
    }
  };

  const sortLabels: Record<SortOption, string> = {
    none: 'Default',
    priority: 'Priority',
    date: 'Date',
    alpha: 'A-Z',
  };

  return (
    <div className="pb-32 px-5">
      {/* Header - open layout */}
      <header className="pt-16 pb-4 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Tasks</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {activeTasks.length} active · {completedTasks.length} done
            {hasActiveFilters && ' (filtered)'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1 h-8">
                <ArrowUpDown className="w-3 h-3" />
                <span className="text-xs">{sortLabels[sortBy]}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSortBy('none')}>
                Default
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('priority')}>
                By Priority
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('date')}>
                By Date
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('alpha')}>
                Alphabetically
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button 
            onClick={() => {
              setEditingTask(null);
              setDialogOpen(true);
            }}
            size="sm"
            className="gap-1 h-8"
          >
            <Plus className="w-4 h-4" />
            Add
          </Button>
        </div>
      </header>

      {/* Quick add input */}
      <div className="mb-4 flex gap-2">
        <Input
          value={quickTaskInput}
          onChange={(e) => setQuickTaskInput(e.target.value)}
          onKeyDown={handleQuickAddKeyDown}
          placeholder="Quick add task..."
          className="flex-1"
        />
        <Button 
          variant="secondary" 
          size="sm"
          onClick={handleQuickAdd}
          disabled={!quickTaskInput.trim()}
          className="h-10"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Filters */}
      <div className="mb-4 space-y-2">
        {/* Priority filter */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-muted-foreground mr-1">Priority:</span>
          {['all', 'high', 'medium', 'low'].map((p) => (
            <Badge 
              key={p}
              variant={priorityFilter === p ? 'default' : 'outline'}
              className="cursor-pointer text-xs capitalize"
              onClick={() => setPriorityFilter(p as Task['priority'] | 'all')}
            >
              {p === 'all' ? 'All' : p}
            </Badge>
          ))}
        </div>

        {/* Tag filter */}
        {uniqueTags.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Tag:</span>
            {uniqueTags.map((tag) => (
              <Badge 
                key={tag}
                variant={tagFilter === tag ? 'default' : 'outline'}
                className="cursor-pointer text-xs"
                onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Clear filters */}
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-7 text-xs gap-1">
            <X className="w-3 h-3" />
            Clear filters
          </Button>
        )}
      </div>

      {/* Active tasks */}
      {activeTasks.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="text-lg">All caught up</p>
          <p className="text-sm mt-1">Add a task to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {activeTasks.map((task) => (
            <TaskItem 
              key={task.id} 
              task={task} 
              onToggle={onToggleTask}
              onClick={handleTaskClick}
              onDelete={onDeleteTask}
            />
          ))}
        </div>
      )}

      {/* Completed tasks */}
      {completedTasks.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Completed
          </h2>
          <div className="space-y-2 opacity-50">
            {completedTasks.map((task) => (
              <TaskItem 
                key={task.id} 
                task={task} 
                onToggle={onToggleTask}
                onClick={handleTaskClick}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        </section>
      )}

      <TaskDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingTask(null);
        }}
        task={editingTask}
        onSave={handleSave}
        onDelete={editingTask ? onDeleteTask : undefined}
      />
    </div>
  );
}