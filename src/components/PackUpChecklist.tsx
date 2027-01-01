import { ChecklistItem as ChecklistItemType } from '@/types';
import { Check, Package } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';

interface PackUpChecklistProps {
  items: ChecklistItemType[];
  onToggle: (id: string) => void;
  onReset: () => void;
}

export function PackUpChecklist({ items, onToggle, onReset }: PackUpChecklistProps) {
  const checkedCount = items.filter(item => item.checked).length;
  const allChecked = checkedCount === items.length;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="gap-2 bg-card shadow-soft border-border">
          <Package className="w-4 h-4" />
          Pack-up
          <span className="text-xs bg-secondary px-1.5 py-0.5 rounded-full">
            {checkedCount}/{items.length}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh]">
        <SheetHeader className="pb-4">
          <SheetTitle className="text-left">Pack-up Checklist</SheetTitle>
        </SheetHeader>
        
        <div className="space-y-2 overflow-auto">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => onToggle(item.id)}
              className="w-full flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
            >
              <div
                className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                  item.checked 
                    ? 'bg-primary border-primary' 
                    : 'border-muted-foreground/40'
                }`}
              >
                {item.checked && <Check className="w-3 h-3 text-primary-foreground" />}
              </div>
              <span className={`font-medium ${item.checked ? 'line-through text-muted-foreground' : ''}`}>
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {allChecked && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-center text-primary font-medium mb-3">
              ✓ All packed and ready!
            </p>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={onReset}
            >
              Reset for tomorrow
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
