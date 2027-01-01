import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Task, ChecklistItem as ChecklistItemType } from '@/types';
import { TaskItem } from '@/components/TaskItem';
import { TaskDialog } from '@/components/TaskDialog';
import { Button } from '@/components/ui/button';
import { Plus, FileText, Clock, LogIn } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface HomeSectionProps {
  tasks: Task[];
  checklist: ChecklistItemType[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onToggleChecklist: (id: string) => void;
  onResetChecklist: () => void;
  onOpenNotes: () => void;
}

export function HomeSection({
  tasks,
  onToggleTask,
  onAddTask,
  onOpenNotes,
}: HomeSectionProps) {
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  // Get greeting based on time
  const hour = today.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const todayTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const nextReminder = todayTasks.find(t => t.time);

  return (
    <div className="pb-24 px-5">
      {/* Header - generous spacing */}
      <header className="pt-16 pb-8 flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm font-medium">{greeting}</p>
          <h1 className="text-2xl font-bold mt-1">{dateStr}</h1>
        </div>
        {!user && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/auth')}
            className="gap-2"
          >
            <LogIn className="w-4 h-4" />
            Login
          </Button>
        )}
      </header>

      {/* Quick Actions - always visible */}
      <div className="flex gap-3 mb-8">
        <Button 
          onClick={() => setTaskDialogOpen(true)}
          className="flex-1 gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </Button>
        <Button 
          variant="outline" 
          className="flex-1 gap-2"
          onClick={onOpenNotes}
        >
          <FileText className="w-4 h-4" />
          Add Note
        </Button>
      </div>

      {/* Next upcoming task - subtle reminder */}
      {nextReminder && (
        <div className="bg-accent/40 rounded-xl p-4 mb-8 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground font-medium">Next at {nextReminder.time}</p>
            <p className="font-medium truncate">{nextReminder.title}</p>
          </div>
        </div>
      )}

      {/* Today's tasks - open list */}
      <section>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
          Today's Tasks
        </h2>

        {todayTasks.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg">Nothing scheduled</p>
            <p className="text-sm mt-1">Add a task or enjoy your day</p>
          </div>
        ) : (
          <div className="space-y-2">
            {todayTasks.map((task) => (
              <TaskItem 
                key={task.id} 
                task={task} 
                onToggle={onToggleTask}
              />
            ))}
          </div>
        )}
      </section>

      {/* Completed tasks - subtle */}
      {completedTasks.length > 0 && (
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Completed ({completedTasks.length})
          </h2>
          <div className="space-y-2 opacity-50">
            {completedTasks.slice(0, 3).map((task) => (
              <TaskItem 
                key={task.id} 
                task={task} 
                onToggle={onToggleTask}
              />
            ))}
            {completedTasks.length > 3 && (
              <p className="text-sm text-muted-foreground text-center py-2">
                +{completedTasks.length - 3} more completed
              </p>
            )}
          </div>
        </section>
      )}

      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        onSave={onAddTask}
      />
    </div>
  );
}