import { cn } from '@/lib/utils';
import { useDroppable } from '@dnd-kit/core';
import React from 'react';

interface DroppableProps {
  id: string;
  children: React.ReactNode;
  className?: string;
  type?: 'container' | 'list';
}

export function Droppable({ id, children, className, type = 'container' }: DroppableProps) {
  const { isOver, setNodeRef, active } = useDroppable({
    id,
    data: {
      type,
      accepts: ['task'],
      id
    }
  });

  const isActiveOverContainer = active && isOver;

  return (
    <div 
      ref={setNodeRef} 
      className={cn(
        "h-full transition-colors",
        isActiveOverContainer && "bg-primary/5 border-primary/30 ring-1 ring-primary/20",
        className
      )}
      data-droppable-id={id}
      data-droppable-type={type}
      data-is-over={isOver ? 'true' : 'false'}
      style={{
        backgroundColor: isOver ? 'rgba(63, 159, 127, 0.08)' : undefined,
        borderColor: isOver ? 'rgba(63, 159, 127, 0.3)' : undefined,
        outline: isOver ? '1px solid rgba(63, 159, 127, 0.3)' : undefined,
      }}
    >
      {children}
    </div>
  );
} 