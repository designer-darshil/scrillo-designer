import React, { useEffect, useMemo, useRef } from 'react';
import { animate, stagger } from 'animejs';
import { Service } from '../../types';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { useWebsiteData } from '../../hooks/useWebsiteData';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface ServicesProps {
  services?: Service[];
  sectionNumber?: string;
}

export const Services: React.FC<ServicesProps> = ({
  services: propServices,
  sectionNumber = '04',
}) => {
  const { data } = useWebsiteData();
  const prefersReducedMotion = useReducedMotion();
  const rawServices = propServices || data.services;

  const services = useMemo(
    () =>
      [...rawServices]
        .filter((s) => s.visible !== false)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((svc, idx) => ({
          ...svc,
          svcNumber: svc.number || String(idx + 1).padStart(2, '0'),
          deliverables: svc.deliverables || [],
        })),
    [rawServices]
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
          const items = bandsRef.current?.querySelectorAll('.service-ledger-item');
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
      id="services"
      className="relative py-14 sm:py-20 bg-background text-foreground border-t border-border select-none"
    >
      <div className="page-container">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div>
            <SectionLabel number={sectionNumber} title="COMMISSION SCOPE" />
            <h2 className="mt-4 font-sans text-3xl sm:text-5xl font-bold uppercase tracking-tighter text-foreground leading-[0.95]">
              Services & Scope
            </h2>
          </div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">
            [{String(services.length).padStart(2, '0')} SERVICES // BESPOKE ENGAGEMENTS]
          </p>
        </div>

        {/* Architectural Horizontal Bands */}
        <div ref={bandsRef} className="divide-y divide-border border-y border-border">
          {services.map((svc) => (
            <div
              key={svc.id || svc.svcNumber}
              className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start"
            >
              {/* Left (4 Cols): Service Index, Title & Description */}
              <div className="lg:col-span-4 space-y-2">
                <span className="font-mono text-xs text-muted tracking-widest block">
                  [{svc.svcNumber}]
                </span>
                <h3 className="font-sans text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground">
                  {svc.title}
                </h3>
                {svc.description && (
                  <p className="text-sm text-muted font-light leading-relaxed max-w-sm pt-1">
                    {svc.description}
                  </p>
                )}
              </div>

              {/* Right (8 Cols): Clean Typographic Deliverables Ledger */}
              <ul className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {svc.deliverables.map((item, idx) => (
                  <li
                    key={`${svc.id}-${item}`}
                    className="service-ledger-item group flex items-baseline gap-3 py-2 border-b border-border/40 hover:border-foreground transition-colors"
                  >
                    <span className="font-mono text-[11px] text-muted group-hover:text-foreground transition-colors shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-sans text-base font-medium tracking-tight text-foreground/90 group-hover:text-foreground group-hover:translate-x-1 transition-all duration-200">
                      {item}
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

export default Services;
