import React from 'react';
import { cn } from '../../utils/cn';

interface SectionLabelProps {
  number: string;
  title: string;
  className?: string;
}

export const SectionLabel: React.FC<SectionLabelProps> = ({ number, title, className }) => {
  return (
    <div className={cn('section-label-bar', className)}>
      <span className="text-brand font-semibold tracking-widest">{number}</span>
      <span className="text-border select-none" aria-hidden="true">—</span>
      <span className="text-foreground/90 font-medium tracking-meta">{title}</span>
    </div>
  );
};
