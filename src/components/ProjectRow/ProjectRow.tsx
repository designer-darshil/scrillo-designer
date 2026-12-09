import React from 'react';
import { Project } from '../../types';
import { SafeImage } from '../SafeImage/SafeImage';
import { ArrowUpRight } from 'lucide-react';

interface ProjectRowProps {
  project: Project;
  index: number;
  onHoverStart?: (project: Project, e: React.MouseEvent) => void;
  onHoverEnd?: () => void;
  onSelect?: (project: Project) => void;
}

export const ProjectRow: React.FC<ProjectRowProps> = ({
  project,
  index,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) => {
  const displayNum = project.number || String(index + 1).padStart(2, '0');
  const displayImage = project.coverImage || project.thumbnail || (project as any).image;

  return (
    <article
      tabIndex={0}
      role="button"
      data-cursor="project"
      data-cursor-text="VIEW"
      onClick={() => onSelect?.(project)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect?.(project);
        }
      }}
      onMouseEnter={(e) => onHoverStart?.(project, e)}
      onMouseLeave={() => onHoverEnd?.()}
      className="group relative cursor-pointer border-t border-border py-5 sm:py-6 md:py-7 transition-colors duration-300 hover:bg-surface/40 select-none focus-visible:outline-2 focus-visible:outline-[var(--color-focus-default)] focus-visible:outline-offset-2"
    >
      {/* Animated Bottom Underline Accent */}
      <span className="absolute left-0 bottom-0 w-full h-px bg-foreground scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 ease-out pointer-events-none z-10" />

      <div className="page-container flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-8">
        {/* Left: Number + Inline Specimen + Title */}
        <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
          <span className="font-mono text-xs sm:text-sm text-muted group-hover:text-foreground transition-colors shrink-0">
            {displayNum}
          </span>

          {/* Desktop Miniature Specimen (shifts to full color on hover) */}
          <div className="hidden md:block w-20 h-12 lg:w-24 lg:h-14 overflow-hidden border border-border bg-surface shrink-0">
            <SafeImage
              src={displayImage}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover filter grayscale opacity-75 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 ease-out"
            />
          </div>

          <div className="space-y-1 min-w-0">
            <h3 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-sans font-bold uppercase tracking-tighter text-foreground group-hover:translate-x-2 transition-transform duration-300 ease-out">
              {project.title}
            </h3>
            {/* Mobile metadata descriptor */}
            <p className="md:hidden font-mono text-xs text-muted tracking-wider uppercase pt-1">
              {project.category} · {project.year}
            </p>
          </div>
        </div>

        {/* Center: Category / Discipline (Desktop & Tablet) */}
        <div className="hidden md:block md:min-w-[140px] lg:min-w-[200px] text-left shrink-0">
          <span className="font-mono text-xs sm:text-sm text-muted uppercase tracking-meta group-hover:text-foreground/90 transition-colors">
            {project.category}
          </span>
        </div>

        {/* Right: Year + Arrow Icon */}
        <div className="hidden md:flex items-center justify-end gap-4 lg:gap-8 md:min-w-[110px] lg:min-w-[140px] shrink-0">
          <span className="font-mono text-xs sm:text-sm text-muted group-hover:text-foreground transition-colors">
            {project.year}
          </span>
          <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted group-hover:border-foreground group-hover:bg-foreground group-hover:text-background transition-all duration-300">
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Mobile Inline Thumbnail: Visible on mobile devices, hidden on desktop */}
        <div className="md:hidden mt-4 overflow-hidden border border-border">
          <SafeImage
            src={displayImage}
            alt={`Preview of ${project.title} — ${project.category}`}
            loading="lazy"
            decoding="async"
            className="w-full aspect-video object-cover filter grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500"
          />
        </div>
      </div>
    </article>
  );
};

export default ProjectRow;

