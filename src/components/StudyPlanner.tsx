import { Task } from '@/types';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { subjects } from '@/lib/store';

interface StudyPlannerProps {
  tasks: Task[];
  onClose: () => void;
}

export function StudyPlanner({ tasks, onClose }: StudyPlannerProps) {
  const activeTasks = tasks.filter(t => !t.deleted && !t.completed);
  
  // Group tasks by category (as a loose subject proxy)
  const categoryTasks = {
    study: activeTasks.filter(t => t.category === 'study'),
    class: activeTasks.filter(t => t.category === 'class'),
    personal: activeTasks.filter(t => t.category === 'personal'),
    uncategorized: activeTasks.filter(t => !t.category),
  };

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const today = new Date().getDay();
  const currentDayIndex = today === 0 ? 6 : today - 1;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="accent-bar h-1" />
      <header className="px-4 pt-4 pb-6">
        <Button variant="ghost" size="sm" onClick={onClose} className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Study Planner</h1>
        <p className="text-muted-foreground text-sm mt-1">Plan your week loosely</p>
      </header>

      <div className="px-4 space-y-6">
        {/* Week overview */}
        <section className="bg-card p-4 rounded-xl shadow-soft">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            This Week
          </h2>
          <div className="flex justify-between">
            {weekDays.map((day, idx) => (
              <div 
                key={day} 
                className={`flex flex-col items-center gap-1 ${
                  idx === currentDayIndex ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <span className="text-xs font-medium">{day}</span>
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    idx === currentDayIndex 
                      ? 'bg-primary text-primary-foreground font-semibold' 
                      : 'bg-muted'
                  }`}
                >
                  {new Date(Date.now() + (idx - currentDayIndex) * 86400000).getDate()}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tasks by area */}
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            By Focus Area
          </h2>
          <div className="space-y-3">
            {categoryTasks.study.length > 0 && (
              <div className="bg-category-study/50 p-4 rounded-xl">
                <h3 className="font-medium text-category-study-text mb-2 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Study ({categoryTasks.study.length})
                </h3>
                <ul className="space-y-1">
                  {categoryTasks.study.slice(0, 3).map(t => (
                    <li key={t.id} className="text-sm text-foreground/80">• {t.title}</li>
                  ))}
                  {categoryTasks.study.length > 3 && (
                    <li className="text-sm text-muted-foreground">+{categoryTasks.study.length - 3} more</li>
                  )}
                </ul>
              </div>
            )}
            
            {categoryTasks.class.length > 0 && (
              <div className="bg-category-class/50 p-4 rounded-xl">
                <h3 className="font-medium text-category-class-text mb-2">
                  Class ({categoryTasks.class.length})
                </h3>
                <ul className="space-y-1">
                  {categoryTasks.class.slice(0, 3).map(t => (
                    <li key={t.id} className="text-sm text-foreground/80">• {t.title}</li>
                  ))}
                  {categoryTasks.class.length > 3 && (
                    <li className="text-sm text-muted-foreground">+{categoryTasks.class.length - 3} more</li>
                  )}
                </ul>
              </div>
            )}
            
            {categoryTasks.personal.length > 0 && (
              <div className="bg-category-personal/50 p-4 rounded-xl">
                <h3 className="font-medium text-category-personal-text mb-2">
                  Personal ({categoryTasks.personal.length})
                </h3>
                <ul className="space-y-1">
                  {categoryTasks.personal.slice(0, 3).map(t => (
                    <li key={t.id} className="text-sm text-foreground/80">• {t.title}</li>
                  ))}
                  {categoryTasks.personal.length > 3 && (
                    <li className="text-sm text-muted-foreground">+{categoryTasks.personal.length - 3} more</li>
                  )}
                </ul>
              </div>
            )}

            {categoryTasks.uncategorized.length > 0 && (
              <div className="bg-muted p-4 rounded-xl">
                <h3 className="font-medium text-muted-foreground mb-2">
                  General ({categoryTasks.uncategorized.length})
                </h3>
                <ul className="space-y-1">
                  {categoryTasks.uncategorized.slice(0, 3).map(t => (
                    <li key={t.id} className="text-sm text-foreground/80">• {t.title}</li>
                  ))}
                </ul>
              </div>
            )}

            {activeTasks.length === 0 && (
              <p className="text-muted-foreground text-center py-8">
                No pending tasks. Add some from the Tasks screen.
              </p>
            )}
          </div>
        </section>

        {/* Tip */}
        <section className="bg-accent/30 p-5 rounded-xl">
          <p className="text-sm text-muted-foreground leading-relaxed">
            This planner is a loose guide—not a strict schedule. 
            Use it to think about your week, not to stress about it.
          </p>
        </section>
      </div>
    </div>
  );
}