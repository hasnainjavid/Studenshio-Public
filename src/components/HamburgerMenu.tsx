import { useState } from 'react';
import { Menu, X, Settings, HelpCircle, Moon, Sun, Trash2, Archive, CalendarCheck, TrendingUp, BookOpen, CheckSquare, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Task } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
export type MenuView = 'menu' | 'archive' | 'help' | 'daily-review' | 'productivity' | 'study-planner' | 'pack-up';

interface HamburgerMenuProps {
  deletedTasks: Task[];
  onRestoreTask: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onClearTrash: () => void;
  onNavigate: (view: MenuView) => void;
}

export function HamburgerMenu({ 
  deletedTasks, 
  onRestoreTask, 
  onPermanentDelete,
  onClearTrash,
  onNavigate,
}: HamburgerMenuProps) {
  const [open, setOpen] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [darkMode, setDarkMode] = useState(() => 
    document.documentElement.classList.contains('dark')
  );
  const [notifications, setNotifications] = useState(true);
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
  };

  const toggleDarkMode = (enabled: boolean) => {
    setDarkMode(enabled);
    document.documentElement.classList.toggle('dark', enabled);
  };

  const handleNavigate = (view: MenuView) => {
    setOpen(false);
    onNavigate(view);
  };

  // Archive view
  if (showArchive) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowArchive(false)}>
                <X className="h-4 w-4" />
              </Button>
              <SheetTitle className="flex items-center gap-2">
                <Trash2 className="h-5 w-5" />
                Task Archive
              </SheetTitle>
            </div>
          </SheetHeader>
          <div className="p-4">
            {deletedTasks.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Archive className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No deleted tasks</p>
                <p className="text-sm mt-1">Deleted tasks will appear here</p>
              </div>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  {deletedTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between p-3 bg-card rounded-lg border border-border">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{task.title}</p>
                        <p className="text-xs text-muted-foreground">{task.category || 'General'}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => onRestoreTask(task.id)}
                          className="text-primary"
                        >
                          Restore
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => onPermanentDelete(task.id)}
                          className="text-destructive"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                <Button 
                  variant="destructive" 
                  size="sm" 
                  className="w-full"
                  onClick={onClearTrash}
                >
                  Clear All
                </Button>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Help view
  if (showHelp) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-80 p-0">
          <SheetHeader className="p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowHelp(false)}>
                <X className="h-4 w-4" />
              </Button>
              <SheetTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                Help & About
              </SheetTitle>
            </div>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Open & Flexible</h3>
              <p className="text-sm text-muted-foreground">
                This app adapts to your style. Use it for studying, work, or personal life—no rules, just tools.
              </p>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold mb-2">Tasks</h3>
              <p className="text-sm text-muted-foreground">
                All fields are optional. Tap to edit, swipe to delete. Use undo within 6 seconds.
              </p>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold mb-2">Focus Timer</h3>
              <p className="text-sm text-muted-foreground">
                Customize work and break durations. Enable sounds if helpful.
              </p>
            </div>
            <Separator />
            <div>
              <h3 className="font-semibold mb-2">Notes</h3>
              <p className="text-sm text-muted-foreground">
                Simple text notes organized by subject. For quick thoughts, class notes, or ideas.
              </p>
            </div>
            <Separator />
            <div className="text-center pt-4">
              <p className="text-xs text-muted-foreground">
                Built with care for students and professionals.
              </p>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  // Main menu
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-9 w-9">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0">
        <SheetHeader className="p-4 border-b border-border">
          <SheetTitle className="text-left">Menu</SheetTitle>
        </SheetHeader>
        
        <nav className="p-2">
          {/* Tools section */}
          <div className="px-3 py-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              Tools
            </p>
          </div>

          <button 
            onClick={() => handleNavigate('daily-review')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <CalendarCheck className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Daily Review</p>
              <p className="text-xs text-muted-foreground">Reflect on your day</p>
            </div>
          </button>

          <button 
            onClick={() => handleNavigate('productivity')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Productivity Overview</p>
              <p className="text-xs text-muted-foreground">Progress at a glance</p>
            </div>
          </button>

          <button 
            onClick={() => handleNavigate('study-planner')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <BookOpen className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Study Planner</p>
              <p className="text-xs text-muted-foreground">Loose weekly view</p>
            </div>
          </button>

          <button 
            onClick={() => handleNavigate('pack-up')}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <CheckSquare className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Pack-Up Checklist</p>
              <p className="text-xs text-muted-foreground">Daily essentials</p>
            </div>
          </button>

          <Separator className="my-2" />

          {/* Archive */}
          <button 
            onClick={() => setShowArchive(true)}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <Trash2 className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Task Archive</p>
              <p className="text-xs text-muted-foreground">
                {deletedTasks.length} deleted task{deletedTasks.length !== 1 ? 's' : ''}
              </p>
            </div>
          </button>

          <Separator className="my-2" />

          {/* Settings section */}
          <div className="px-3 py-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-2">
              <Settings className="h-3.5 w-3.5" />
              Settings
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {darkMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                  <span className="text-sm">Dark Mode</span>
                </div>
                <Switch checked={darkMode} onCheckedChange={toggleDarkMode} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm">Notifications</span>
                <Switch checked={notifications} onCheckedChange={setNotifications} />
              </div>
            </div>
          </div>

          <Separator className="my-2" />

          {/* Help */}
          <button 
            onClick={() => setShowHelp(true)}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-muted transition-colors text-left"
          >
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="font-medium">Help & About</p>
              <p className="text-xs text-muted-foreground">Learn how to use the app</p>
            </div>
          </button>

          {user && (
            <>
              <Separator className="my-2" />
              
              {/* User section */}
              <div className="px-3 py-2">
                <p className="text-xs text-muted-foreground truncate mb-2">
                  {user.email}
                </p>
                <button 
                  onClick={handleSignOut}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-destructive/10 transition-colors text-left text-destructive"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </div>
            </>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}