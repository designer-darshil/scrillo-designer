import React, { useEffect, useMemo, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { SkillCategory } from '../../types';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { useWebsiteData } from '../../hooks/useWebsiteData';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface SkillsProps {
  categories?: SkillCategory[];
  sectionNumber?: string;
}

export const Skills: React.FC<SkillsProps> = ({
  categories: propCategories,
  sectionNumber = '03',
}) => {
  const { data } = useWebsiteData();
  const prefersReducedMotion = useReducedMotion();
  const rawCategories = propCategories || data.skills;

  const categories = useMemo(
    () =>
      [...rawCategories]
        .filter((c) => c.visible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((cat, idx) => {
          const rawItems = cat.items || cat.skills || [];
          const items = [...rawItems]
            .filter((s: any) => s.visible !== false)
            .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
            .map((s: any, i: number) => ({
              index:
                typeof s === 'string'
                  ? String(i + 1).padStart(2, '0')
                  : s.index || String(i + 1).padStart(2, '0'),
              name: typeof s === 'string' ? s : s.name || s.title || '',
            }));

          return {
            ...cat,
            catNumber: cat.number || String(idx + 1).padStart(2, '0'),
            items,
          };
        }),
    [rawCategories]
  );

  const sectionRef = useRef<HTMLElement>(null);
  const bandsRef = useRef<HTMLDivElement>(null);
  const hasAnimatedRef = useRef(false);

  // Lightweight Anime.js entrance once section enters viewport
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || !bandsRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimatedRef.current) {
          hasAnimatedRef.current = true;
          const items = bandsRef.current?.querySelectorAll('.skill-ledger-item');
          if (items && items.length > 0) {
            animate(items, {
              opacity: [0, 1],
              translateY: [10, 0],
              duration: 420,
              delay: stagger(25),
              ease: 'outCubic',
            });
          }
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative py-14 sm:py-20 bg-background text-foreground border-t border-border select-none"
    >
      <div className="page-container">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <SectionLabel number={sectionNumber} title="DISCIPLINE & CAPABILITIES" />
            <h2 className="mt-4 font-sans text-3xl sm:text-5xl font-bold uppercase tracking-tighter text-foreground leading-[0.95]">
              Core Capabilities
            </h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            [{categories.reduce((acc, c) => acc + c.items.length, 0)} CAPABILITIES // {categories.length} DISCIPLINES]
          </p>
        </div>

        {/* Architectural Horizontal Bands */}
        <div ref={bandsRef} className="divide-y divide-border border-y border-border">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start"
            >
              {/* Left (4 Cols): Discipline Number, Title & Brief */}
              <div className="lg:col-span-4 space-y-2">
                <span className="font-mono text-xs text-muted tracking-widest block">
                  [{cat.catNumber}]
                </span>
                <h3 className="font-sans text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground">
                  {cat.title}
                </h3>
                {cat.description && (
                  <p className="text-sm text-muted font-light leading-relaxed max-w-sm pt-1">
                    {cat.description}
                  </p>
                )}
              </div>

              {/* Right (8 Cols): Clean Typographic Ledger */}
              <ul className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3">
                {cat.items.map((skill) => (
                  <li
                    key={`${cat.id}-${skill.name}`}
                    className="skill-ledger-item group flex items-baseline gap-3 py-2 border-b border-border/40 hover:border-foreground transition-colors"
                  >
                    <span className="font-mono text-[11px] text-muted group-hover:text-foreground transition-colors shrink-0">
                      {skill.index}
                    </span>
                    <span className="font-sans text-base font-medium tracking-tight text-foreground/90 group-hover:text-foreground group-hover:translate-x-1 transition-all duration-200">
                      {skill.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
