import { ChecklistItem as ChecklistItemType } from '@/types';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

interface PackUpPageProps {
  items: ChecklistItemType[];
  onToggle: (id: string) => void;
  onReset: () => void;
  onClose: () => void;
}

export function PackUpPage({ items, onToggle, onReset, onClose }: PackUpPageProps) {
  const checkedCount = items.filter(i => i.checked).length;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="accent-bar h-1" />
      <header className="px-4 pt-4 pb-6">
        <Button variant="ghost" size="sm" onClick={onClose} className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </Button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Pack-Up Checklist</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {checkedCount} of {items.length} packed
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onReset} className="text-muted-foreground">
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
        </div>
      </header>

      <div className="px-4">
        <div className="bg-card rounded-xl shadow-soft divide-y divide-border">
          {items.map(item => (
            <label 
              key={item.id} 
              className="flex items-center gap-4 p-4 cursor-pointer hover:bg-muted/50 transition-colors first:rounded-t-xl last:rounded-b-xl"
            >
              <Checkbox 
                checked={item.checked} 
                onCheckedChange={() => onToggle(item.id)}
              />
              <span className={`flex-1 ${item.checked ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                {item.label}
              </span>
            </label>
          ))}
        </div>

        {/* Tip */}
        <div className="mt-6 bg-accent/30 p-4 rounded-xl">
          <p className="text-sm text-muted-foreground leading-relaxed">
            This checklist resets daily. Customize it to fit your routine—everyone's essentials are different.
          </p>
        </div>
      </div>
    </div>
  );
}