import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { animate, stagger } from 'animejs';
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import { Project } from '../../types';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

/**
 * Editorial Case Study Modal for inspecting a selected project.
 */
export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onPrev,
  onNext,
}) => {
  const metaGridRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev?.();
      if (e.key === 'ArrowRight') onNext?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose, onPrev, onNext]);

  // Anime.js staggered entrance for case-study metadata cells
  useEffect(() => {
    if (!project || prefersReducedMotion || !metaGridRef.current) return;
    const cells = metaGridRef.current.querySelectorAll('.modal-meta-cell');
    if (cells.length === 0) return;

    animate(cells, {
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 480,
      delay: stagger(65, { start: 120 }),
      ease: 'outCubic',
    });
  }, [project, prefersReducedMotion]);

  const coverImage = project
    ? project.coverImage || project.thumbnail || (project as any).image
    : '';

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-background/95 flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            key={project.id}
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl bg-background border border-border shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-6 sm:px-8 py-4 border-b border-border bg-surface/30 shrink-0">
              <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
                <span className="text-foreground font-semibold">
                  [{project.number || '01'}]
                </span>
                <span>CASE STUDY</span>
                <span className="hidden sm:inline">// {project.year}</span>
              </div>

              <div className="flex items-center gap-2">
                {onPrev && (
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous project"
                    className="w-8 h-8 border border-border flex items-center justify-center text-muted hover:text-foreground hover:border-foreground transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                {onNext && (
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next project"
                    className="w-8 h-8 border border-border flex items-center justify-center text-muted hover:text-foreground hover:border-foreground transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="w-8 h-8 border border-border flex items-center justify-center text-muted hover:text-background hover:bg-foreground hover:border-foreground transition-colors ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto p-6 sm:p-8 space-y-8">
              {/* Title */}
              <div className="space-y-2">
                <h2
                  id="project-modal-title"
                  className="text-3xl sm:text-5xl font-sans font-bold uppercase tracking-tighter text-foreground leading-[0.95]"
                >
                  {project.title}
                </h2>
                <p className="font-mono text-xs uppercase tracking-widest text-muted">
                  {project.category}
                </p>
              </div>

              {/* Cover Media */}
              {coverImage && (
                <div className="w-full aspect-video overflow-hidden border border-border bg-surface">
                  <img
                    src={coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Metadata Grid */}
              <div
                ref={metaGridRef}
                className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-border"
              >
                <div className="modal-meta-cell space-y-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                    CLIENT
                  </span>
                  <span className="font-sans text-sm font-medium text-foreground">
                    {project.client || 'Confidential'}
                  </span>
                </div>
                <div className="modal-meta-cell space-y-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                    ROLE
                  </span>
                  <span className="font-sans text-sm font-medium text-foreground">
                    {project.role || 'UI/UX & Web Design'}
                  </span>
                </div>
                <div className="modal-meta-cell space-y-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                    DISCIPLINE
                  </span>
                  <span className="font-sans text-sm font-medium text-foreground">
                    {project.category}
                  </span>
                </div>
                <div className="modal-meta-cell space-y-1">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                    YEAR
                  </span>
                  <span className="font-mono text-sm font-medium text-foreground">
                    {project.year}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                  [OVERVIEW]
                </span>
                <p className="text-body-editorial text-foreground/90 font-light leading-relaxed">
                  {project.description}
                </p>
              </div>

              {/* Services / Deliverables */}
              {project.services && project.services.length > 0 && (
                <div className="space-y-3">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                    [DELIVERABLES]
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {project.services.map((srv) => (
                      <span
                        key={srv}
                        className="px-3 py-1.5 border border-border font-mono text-xs uppercase tracking-wider text-foreground/90 bg-surface/30"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Gallery */}
              {project.gallery && project.gallery.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.gallery.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="aspect-[16/10] overflow-hidden border border-border bg-surface"
                    >
                      <img
                        src={imgUrl}
                        alt={`${project.title} gallery ${idx + 1}`}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* External Link CTA */}
              {project.link && (
                <div className="pt-2 flex justify-end">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 px-6 py-3.5 bg-foreground text-background font-mono text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity"
                  >
                    <span>VISIT LIVE PROJECT</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
