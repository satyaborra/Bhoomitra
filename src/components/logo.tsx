import { Leaf } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-lg font-bold text-primary',
        className
      )}
    >
      <div className="rounded-full bg-primary/10 p-2">
        <Leaf className="h-5 w-5 text-primary" />
      </div>
      <span className="text-foreground">Project Kisan</span>
    </div>
  );
}
