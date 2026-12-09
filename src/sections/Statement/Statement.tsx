import React, { useEffect, useRef } from 'react';
import { gsap } from '../../animations/gsapConfig';
import { SectionLabel } from '../../components/SectionLabel/SectionLabel';
import { SafeImage } from '../../components/SafeImage/SafeImage';
import { Tilt3D } from '../../components/Tilt3D/Tilt3D';
import { useWebsiteData } from '../../hooks/useWebsiteData';
import { AboutContent } from '../../types';

interface StatementProps {
  content?: AboutContent;
  sectionNumber?: string;
}

export const Statement: React.FC<StatementProps> = ({
  content: propContent,
  sectionNumber: propSectionNumber,
}) => {
  const { data } = useWebsiteData();
  const content = propContent || data.about;

  if (content.visible === false) return null;

  const profile = data.profile || {
    name: 'Darshil S. Bhuva',
    title: 'UI/UX Designer / Web Designer',
    primaryDescription:
      'As a UI/UX and Web Designer, I transform your ideas into dynamic digital experiences. Consider me your all-in-one expert for diverse business solutions.',
    objective:
      'Improve user experience through the utility, ease of use, and pleasure provided in the design and interaction with a product.',
    profileImage: '/images/darshil-profile.jpg',
  };

  const containerRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Reveal Section Label
      if (labelRef.current) {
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
      }

      // 2. Profile Intro block entrance
      if (profileRef.current) {
        gsap.fromTo(
          profileRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: profileRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, []);

  const sectionNumber = propSectionNumber || content.number || '02';
  const sectionLabel = 'ABOUT ME';

  return (
    <section
      ref={containerRef}
      id="about"
      className="relative py-14 sm:py-20 bg-background text-foreground border-t border-border select-none overflow-hidden"
    >
      {/* Top Header Label */}
      <div className="page-container mb-8 sm:mb-12">
        <div ref={labelRef} className="space-y-4">
          <SectionLabel number={sectionNumber} title={sectionLabel} />
          <h2 className="text-heading-section font-bold uppercase tracking-heading leading-[0.92] text-foreground">
            <span className="block">ABOUT</span>
            <span className="block text-brand font-serif italic font-normal lowercase tracking-normal">the designer</span>
          </h2>
        </div>
      </div>

      <div className="page-container">
        {/* ================================================== */}
        {/* ABOUT ME PROFILE STORY                             */}
        {/* ================================================== */}
        <div
          ref={profileRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start"
        >
          {/* Profile Image Column */}
          <div className="lg:col-span-4 xl:col-span-4">
            <Tilt3D maxTilt={7} scale={1.02} className="max-w-sm sm:max-w-md mx-auto lg:mx-0">
              <div className="relative group overflow-hidden border border-border hover:border-brand/60 bg-surface aspect-[4/5] shadow-lg transition-colors">
                <SafeImage
                  src={profile.profileImage || '/images/darshil-profile.jpg'}
                  alt={profile.name || 'Darshil S. Bhuva'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  loading="lazy"
                />
              </div>
            </Tilt3D>
          </div>

          {/* Profile Story & Typography Column */}
          <div className="lg:col-span-8 xl:col-span-8 space-y-6 sm:space-y-8 flex flex-col justify-center">
            <div className="space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-muted block">
                {profile.title || 'UI/UX DESIGNER / WEB DESIGNER'}
              </span>
              <h3 className="font-sans text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-foreground leading-[1.05]">
                {profile.name || 'DARSHIL S. BHUVA'}
              </h3>
            </div>

            {/* Intro Paragraph */}
            <p className="text-body-editorial text-base sm:text-xl text-foreground/90 font-light leading-relaxed max-w-3xl">
              {content.supportingText ||
                'With over 4 years of experience across UI/UX and web design, I partner with startups and product teams to craft responsive SaaS platforms, e-commerce storefronts, and mobile apps—from early research and wireframes to polished interactive prototypes.'}
            </p>

            {/* Objective / Design Philosophy Quote */}
            {profile.objective && (
              <div className="pt-4 border-t border-border/40 max-w-3xl">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted block mb-2">
                  DESIGN OBJECTIVE
                </span>
                <blockquote className="font-serif italic text-base sm:text-lg text-muted leading-relaxed">
                  “{profile.objective}”
                </blockquote>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Statement;
