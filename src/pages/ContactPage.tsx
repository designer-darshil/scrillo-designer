import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { useWebsiteData } from '../hooks/useWebsiteData';
import { useToast } from '../design-system';
import { ScrollProgress } from '../components/ScrollProgress/ScrollProgress';
import { Footer } from '../components/Footer/Footer';

export const ContactPage: React.FC = () => {
  const { publishedData, data } = useWebsiteData();
  const { success } = useToast();

  const contact = publishedData?.contact || data.contact;
  const footer = publishedData?.footer || data.footer;
  const recipientEmail = contact?.email || footer?.email || 'darshilbhuva4322@gmail.com';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Start a Project — Darshil S. Bhuva';
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMsg('Please enter a message (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          _gotcha: honeypot,
        }),
      });
      const resData = await res.json().catch(() => ({}));
      if (!res.ok || resData.success === false) {
        throw new Error('Unable to send message right now.');
      }

      setIsSent(true);
      success('Inquiry sent! Expect a reply within 24 hours.');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setErrorMsg('Direct email service is currently unavailable. Please use the email app fallback below.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `Project Inquiry from ${name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-background flex flex-col">
      <ScrollProgress />

      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="page-container py-4 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK TO PORTFOLIO</span>
          </Link>
          <span className="font-mono text-xs uppercase tracking-widest text-muted">
            [INITIATE COLLABORATION]
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 py-12 sm:py-20">
        <div className="page-container max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Info */}
          <div className="lg:col-span-5 space-y-6">
            <span className="font-mono text-xs uppercase tracking-widest text-muted block">
              [DIRECT INQUIRY]
            </span>
            <h1 className="font-sans text-3xl sm:text-5xl font-bold uppercase tracking-tighter leading-[0.95]">
              Start a Project
            </h1>
            <p className="text-sm sm:text-base text-muted font-light leading-relaxed">
              Share your product goals, timeline, and scope. I typically respond within 24 hours.
            </p>
            <div className="pt-4 border-t border-border space-y-2 font-mono text-xs">
              <span className="text-muted block uppercase">EMAIL</span>
              <a
                href={`mailto:${recipientEmail}`}
                className="text-foreground underline underline-offset-4 break-all"
              >
                {recipientEmail}
              </a>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 border border-border p-6 sm:p-8 bg-surface/20">
            {isSent ? (
              <div className="py-10 text-center space-y-5">
                <CheckCircle2 className="w-10 h-10 mx-auto text-status-success" />
                <h2 className="font-sans text-2xl font-bold uppercase tracking-tight text-foreground">
                  Message Dispatched
                </h2>
                <p className="font-mono text-xs text-muted leading-relaxed">
                  Thank you for reaching out. Your inquiry has been delivered to {recipientEmail}.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsSent(false)}
                    className="px-5 py-2.5 border border-border font-mono text-xs uppercase tracking-widest hover:border-foreground transition-colors"
                  >
                    SEND ANOTHER
                  </button>
                  <Link
                    to="/"
                    className="px-5 py-2.5 bg-foreground text-background font-mono text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity"
                  >
                    BACK HOME
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-muted">
                    NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 bg-background border border-border text-foreground font-sans text-sm focus:outline-none focus:border-foreground transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-muted">
                    EMAIL *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 bg-background border border-border text-foreground font-sans text-sm focus:outline-none focus:border-foreground transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-muted">
                    PROJECT BRIEF *
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your product, timeline, and goals..."
                    className="w-full px-3.5 py-2.5 bg-background border border-border text-foreground font-sans text-sm focus:outline-none focus:border-foreground transition-colors resize-none"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 border border-status-error-border bg-status-error-bg text-status-error font-mono text-xs space-y-2">
                    <p>{errorMsg}</p>
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1.5 underline underline-offset-4 font-semibold"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Open in Email Client instead</span>
                    </a>
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <a
                    href={mailtoHref}
                    className="font-mono text-xs uppercase tracking-wider text-muted hover:text-foreground underline underline-offset-4 transition-colors"
                  >
                    Use Email App
                  </a>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-3 px-6 py-3.5 bg-foreground text-background font-mono text-xs font-bold uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    <span>{isSubmitting ? 'SENDING...' : 'SEND INQUIRY'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer content={footer} />
    </div>
  );
};

export default ContactPage;
