import React, { useEffect, useRef } from 'react';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { gsap } from '../../animations/gsapConfig';
import { useWebsiteData } from '../../hooks/useWebsiteData';
import { ExperienceItem, EducationItem } from '../../types';

interface ExperienceProps {
  experience?: ExperienceItem[];
  education?: EducationItem[];
  sectionNumber?: string;
}

export const Experience: React.FC<ExperienceProps> = ({
  experience: propExperience,
  education: propEducation,
  sectionNumber = '05',
}) => {
  const { data } = useWebsiteData();
  const rawExperience = propExperience || data.experience || [];
  const rawEducation = propEducation || data.education || [];

  const experienceList = [...rawExperience]
    .filter((e) => e.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const educationList = [...rawEducation]
    .filter((e) => e.visible !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const containerRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Reveal Section Label
      gsap.fromTo(
        labelRef.current,
        { opacity: 0, y: 15 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // 2. Animate experience and education cards
      const items = gridRef.current?.querySelectorAll('.timeline-card');
      if (items && items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      id="experience"
      className="relative py-14 sm:py-20 bg-background text-foreground border-t border-border select-none overflow-hidden"
    >
      {/* Top Section Header */}
      <div className="page-container mb-8 sm:mb-12">
        <div ref={labelRef} className="space-y-4">
          <SectionLabel number={sectionNumber} title="CAREER & EDUCATION" />
          <h2 className="text-heading-section font-bold uppercase tracking-heading leading-[0.92] text-foreground">
            <span className="block">CAREER &amp;</span>
            <span className="block text-muted">EDUCATION</span>
          </h2>
        </div>
      </div>

      {/* Main 2-Column Editorial Ledger: Experience + Education */}
      <div ref={gridRef} className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column (7 Cols): Professional Experience */}
          <div className="lg:col-span-7">
            <div className="flex items-center justify-between pb-4">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                EXPERIENCE
              </span>
              <span className="font-mono text-xs text-foreground/80 font-medium">
                {String(experienceList.length).padStart(2, '0')} ROLES
              </span>
            </div>

            <div className="border-b border-border">
              {experienceList.map((exp, idx) => (
                <article
                  key={exp.id || idx}
                  className="timeline-card group py-6 sm:py-7 border-t border-border transition-colors duration-200 hover:bg-surface/30 px-2 -mx-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 mb-2">
                    <h3 className="font-sans text-lg sm:text-xl font-bold uppercase tracking-tight text-foreground">
                      {exp.company}
                    </h3>
                    <span className="font-mono text-xs text-muted tracking-wider shrink-0">
                      {exp.period}
                    </span>
                  </div>

                  <div className="font-mono text-xs uppercase tracking-widest text-foreground/80 mb-3">
                    {exp.role}
                  </div>

                  <p className="text-body-editorial text-sm sm:text-base text-muted font-light leading-relaxed max-w-2xl">
                    {exp.description}
                  </p>
                </article>
              ))}
            </div>
          </div>

          {/* Right Column (5 Cols): Education Milestones */}
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between pb-4">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                EDUCATION
              </span>
              <span className="font-mono text-xs text-foreground/80 font-medium">
                {String(educationList.length).padStart(2, '0')} MILESTONES
              </span>
            </div>

            <div className="border-b border-border">
              {educationList.map((edu, idx) => (
                <article
                  key={edu.id || idx}
                  className="timeline-card group py-5 sm:py-6 border-t border-border transition-colors duration-200 hover:bg-surface/30 px-2 -mx-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 mb-1.5">
                    <h3 className="font-sans text-base sm:text-lg font-bold uppercase tracking-tight text-foreground">
                      {edu.institution}
                    </h3>
                    <span className="font-mono text-xs text-muted tracking-wider shrink-0">
                      {edu.period}
                    </span>
                  </div>

                  {edu.location && (
                    <div className="font-mono text-[11px] uppercase tracking-wider text-muted mb-2">
                      {edu.location}
                    </div>
                  )}

                  <p className="text-body-editorial text-xs sm:text-sm text-muted font-light leading-relaxed">
                    {edu.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
