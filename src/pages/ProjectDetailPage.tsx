import React, { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useWebsiteData } from '../hooks/useWebsiteData';
import { ScrollProgress } from '../components/ScrollProgress/ScrollProgress';
import { Footer } from '../components/Footer/Footer';
import { SafeImage } from '../components/SafeImage/SafeImage';
import { NotFoundPage } from './NotFoundPage';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { publishedData, data } = useWebsiteData();

  const projects = useMemo(() => {
    const list = (publishedData?.projects?.length ? publishedData.projects : data.projects) || [];
    return [...list]
      .filter((p) => p.published !== false)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [publishedData?.projects, data.projects]);

  const currentIndex = projects.findIndex((p) => p.slug === slug || p.id === slug);
  const project = currentIndex >= 0 ? projects[currentIndex] : null;

  const prevProject =
    projects.length > 1 && currentIndex >= 0
      ? projects[(currentIndex - 1 + projects.length) % projects.length]
      : null;
  const nextProject =
    projects.length > 1 && currentIndex >= 0
      ? projects[(currentIndex + 1) % projects.length]
      : null;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    if (project) {
      document.title = `${project.title} — Case Study`;
    }
  }, [project]);

  if (!project) {
    return <NotFoundPage />;
  }

  const coverImage = project.coverImage || project.thumbnail || (project as any).image;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background flex flex-col">
      <ScrollProgress />

      {/* Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="page-container py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO WORKS</span>
          </button>

          <div className="flex items-center gap-2">
            {prevProject && (
              <Link
                to={`/work/${prevProject.slug || prevProject.id}`}
                aria-label="Previous project"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border font-mono text-[11px] uppercase tracking-widest text-muted hover:text-foreground hover:border-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">PREV</span>
              </Link>
            )}
            {nextProject && (
              <Link
                to={`/work/${nextProject.slug || nextProject.id}`}
                aria-label="Next project"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-border font-mono text-[11px] uppercase tracking-widest text-muted hover:text-foreground hover:border-foreground transition-colors"
              >
                <span className="hidden sm:inline">NEXT</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Case Study Content */}
      <main className="flex-1 py-12 sm:py-20">
        <div className="page-container space-y-12">
          {/* Header */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-muted">
              <span className="text-foreground font-semibold">
                {project.number || String(currentIndex + 1).padStart(2, '0')}
              </span>
              <span className="text-border" aria-hidden="true">—</span>
              <span>CASE STUDY</span>
              <span className="text-border" aria-hidden="true">·</span>
              <span>{project.year}</span>
            </div>

            <h1 className="font-sans text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tighter text-foreground leading-[0.95]">
              {project.title}
            </h1>

            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              {project.category}
            </p>
          </div>

          {/* Cover Media */}
          <div className="w-full aspect-video overflow-hidden border border-border bg-surface">
            <SafeImage
              src={coverImage}
              alt={project.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Metadata Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 py-6 border-y border-border">
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                CLIENT
              </span>
              <span className="font-sans text-sm font-medium text-foreground">
                {project.client || 'Confidential'}
              </span>
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                ROLE
              </span>
              <span className="font-sans text-sm font-medium text-foreground">
                {project.role || 'UI/UX & Web Design'}
              </span>
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                DISCIPLINE
              </span>
              <span className="font-sans text-sm font-medium text-foreground">
                {project.category}
              </span>
            </div>
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                YEAR
              </span>
              <span className="font-mono text-sm font-medium text-foreground">
                {project.year}
              </span>
            </div>
          </div>

          {/* Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <span className="font-mono text-xs uppercase tracking-widest text-muted block">
                PROJECT OVERVIEW
              </span>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted/80">
                {project.category} · {project.year}
              </p>
            </div>
            <div className="lg:col-span-8 space-y-6">
              <p className="text-body-editorial text-foreground/90 font-light leading-relaxed">
                {project.description}
              </p>

              {project.services && project.services.length > 0 && (
                <div className="space-y-3 pt-2">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted block">
                    DELIVERABLES
                  </span>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    {project.services.map((srv) => (
                      <span
                        key={srv}
                        className="font-mono text-xs uppercase tracking-wider text-foreground/90 border-b border-border pb-1"
                      >
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {project.link && project.link !== '#' && (
                <div className="pt-4">
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 px-6 py-3.5 bg-foreground text-background font-mono text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity"
                  >
                    <span>
                      {project.link.includes('dribbble.com') || project.link.includes('behance.net')
                        ? 'VIEW CASE STUDY'
                        : 'VISIT LIVE PROJECT'}
                    </span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Optional Gallery */}
          {project.gallery && project.gallery.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              {project.gallery.map((imgUrl, idx) => (
                <div
                  key={`${imgUrl}-${idx}`}
                  className="aspect-[16/10] overflow-hidden border border-border bg-surface"
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${project.title} gallery ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer content={publishedData?.footer || data.footer} />
    </div>
  );
};

export default ProjectDetailPage;
