import { Task, Note } from '@/types';
import { ArrowLeft, CheckCircle2, Circle, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DailyReviewProps {
  tasks: Task[];
  notes: Note[];
  onClose: () => void;
}

export function DailyReview({ tasks, notes, onClose }: DailyReviewProps) {
  const today = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.date === today || !t.date);
  const completedToday = todayTasks.filter(t => t.completed);
  const remainingToday = todayTasks.filter(t => !t.completed);
  const todayNotes = notes.filter(n => n.createdAt?.startsWith(today) || n.updatedAt?.startsWith(today));

  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="accent-bar h-1" />
      <header className="px-4 pt-4 pb-6">
        <Button variant="ghost" size="sm" onClick={onClose} className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Daily Review</h1>
        <p className="text-muted-foreground text-sm mt-1">{dateStr}</p>
      </header>

      <div className="px-4 space-y-8">
        {/* Completed */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Completed Today
          </h2>
          {completedToday.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">Nothing completed yet</p>
          ) : (
            <div className="space-y-2">
              {completedToday.map(task => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-card shadow-soft">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                  <span className="text-foreground">{task.title}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Remaining */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Still To Do
          </h2>
          {remainingToday.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">All caught up!</p>
          ) : (
            <div className="space-y-2">
              {remainingToday.map(task => (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg bg-card shadow-soft">
                  <Circle className="w-5 h-5 text-muted-foreground" />
                  <span className="text-foreground">{task.title}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Notes written */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Notes Written
          </h2>
          {todayNotes.length === 0 ? (
            <p className="text-muted-foreground text-sm py-4">No notes today</p>
          ) : (
            <div className="space-y-2">
              {todayNotes.map(note => (
                <div key={note.id} className="flex items-center gap-3 p-3 rounded-lg bg-card shadow-soft">
                  <FileText className="w-5 h-5 text-primary" />
                  <div>
                    <span className="text-foreground font-medium">{note.title}</span>
                    {note.subject && (
                      <span className="text-muted-foreground text-sm ml-2">• {note.subject}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}