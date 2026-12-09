import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useWebsiteData } from '../hooks/useWebsiteData';
import { ScrollProgress } from '../components/ScrollProgress/ScrollProgress';
import { Footer } from '../components/Footer/Footer';

export const NotFoundPage: React.FC = () => {
  const { publishedData, data } = useWebsiteData();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = '404 — Page Not Found | Darshil S. Bhuva';
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background flex flex-col">
      <ScrollProgress />

      {/* Top Bar */}
      <header className="border-b border-border">
        <div className="page-container py-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO PORTFOLIO</span>
          </Link>
          <span className="font-mono text-xs uppercase tracking-widest text-muted">
            [404 // NOT FOUND]
          </span>
        </div>
      </header>

      {/* Main 404 Hero */}
      <main className="flex-1 flex items-center py-20 sm:py-28">
        <div className="page-container max-w-4xl space-y-8">
          <span className="font-mono text-xs uppercase tracking-widest text-muted block">
            [ERROR 404 // ROUTE DOES NOT EXIST]
          </span>

          <h1 className="text-display font-bold uppercase tracking-display leading-[0.9] text-foreground">
            Page Not Found.
          </h1>

          <p className="text-body-editorial text-muted font-light max-w-xl leading-relaxed">
            The page or case study you are looking for may have been moved, renamed, or is no longer available.
          </p>

          <div className="pt-4 flex flex-wrap items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-3 px-6 py-3.5 bg-foreground text-background font-mono text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>RETURN HOME</span>
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-3 px-6 py-3.5 border border-border text-foreground font-mono text-xs font-semibold uppercase tracking-widest hover:border-foreground transition-colors"
            >
              <span>START A PROJECT</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer content={publishedData?.footer || data.footer} />
    </div>
  );
};

export default NotFoundPage;
