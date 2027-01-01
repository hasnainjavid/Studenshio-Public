import { Task, Note } from '@/types';
import { ArrowLeft, TrendingUp, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProductivityOverviewProps {
  tasks: Task[];
  notes: Note[];
  onClose: () => void;
}

export function ProductivityOverview({ tasks, notes, onClose }: ProductivityOverviewProps) {
  const today = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 7);
  
  const activeTasks = tasks.filter(t => !t.deleted);
  const completedTasks = activeTasks.filter(t => t.completed);
  const pendingTasks = activeTasks.filter(t => !t.completed);
  const activeNotes = notes.filter(n => !n.deleted);

  // Simple weekly stats
  const completionRate = activeTasks.length > 0 
    ? Math.round((completedTasks.length / activeTasks.length) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="accent-bar h-1" />
      <header className="px-4 pt-4 pb-6">
        <Button variant="ghost" size="sm" onClick={onClose} className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Productivity</h1>
        <p className="text-muted-foreground text-sm mt-1">Your progress at a glance</p>
      </header>

      <div className="px-4 space-y-6">
        {/* Overview cards */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card p-5 rounded-xl shadow-soft">
            <CheckCircle2 className="w-6 h-6 text-primary mb-3" />
            <p className="text-3xl font-bold">{completedTasks.length}</p>
            <p className="text-muted-foreground text-sm mt-1">Tasks completed</p>
          </div>
          
          <div className="bg-card p-5 rounded-xl shadow-soft">
            <Calendar className="w-6 h-6 text-primary mb-3" />
            <p className="text-3xl font-bold">{pendingTasks.length}</p>
            <p className="text-muted-foreground text-sm mt-1">Tasks remaining</p>
          </div>
          
          <div className="bg-card p-5 rounded-xl shadow-soft">
            <FileText className="w-6 h-6 text-primary mb-3" />
            <p className="text-3xl font-bold">{activeNotes.length}</p>
            <p className="text-muted-foreground text-sm mt-1">Notes created</p>
          </div>
          
          <div className="bg-card p-5 rounded-xl shadow-soft">
            <TrendingUp className="w-6 h-6 text-primary mb-3" />
            <p className="text-3xl font-bold">{completionRate}%</p>
            <p className="text-muted-foreground text-sm mt-1">Completion rate</p>
          </div>
        </div>

        {/* Insights */}
        <section className="bg-card p-5 rounded-xl shadow-soft">
          <h2 className="font-semibold mb-4">Insights</h2>
          <div className="space-y-3 text-sm text-muted-foreground">
            {completedTasks.length > 0 && (
              <p>✓ You've completed {completedTasks.length} task{completedTasks.length !== 1 ? 's' : ''} so far.</p>
            )}
            {pendingTasks.length > 0 && (
              <p>○ {pendingTasks.length} task{pendingTasks.length !== 1 ? 's' : ''} still waiting for you.</p>
            )}
            {activeNotes.length > 0 && (
              <p>📝 You've created {activeNotes.length} note{activeNotes.length !== 1 ? 's' : ''}.</p>
            )}
            {completionRate >= 75 && (
              <p className="text-primary font-medium">Great progress! Keep it up.</p>
            )}
            {completionRate < 50 && pendingTasks.length > 0 && (
              <p>Take it one task at a time. You've got this.</p>
            )}
          </div>
        </section>

        {/* Balance reminder */}
        <section className="bg-accent/30 p-5 rounded-xl">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Productivity isn't about doing everything—it's about doing what matters. 
            Take breaks, stay balanced, and celebrate small wins.
          </p>
        </section>
      </div>
    </div>
  );
}