import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Mail, X } from 'lucide-react';
import { useToast } from '../../design-system';
import { useReducedMotion } from '../../design-system/hooks/useReducedMotion';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipientEmail: string;
}

export const ContactModal: React.FC<ContactModalProps> = ({
  isOpen,
  onClose,
  recipientEmail,
}) => {
  const { success } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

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
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        throw new Error(data.error || 'Unable to send via server.');
      }

      setIsSent(true);
      success('Inquiry sent! Expect a reply within 24 hours.');
      setName('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Direct email service unavailable. Use the email fallback below.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${recipientEmail}?subject=${encodeURIComponent(
    `Project Inquiry from ${name || 'Portfolio Visitor'}`
  )}&body=${encodeURIComponent(message)}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="contact-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[85] bg-background/95 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-background border border-border shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface/30">
              <span className="font-mono text-xs uppercase tracking-widest text-muted">
                [INITIATE PROJECT // DIRECT INQUIRY]
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close contact dialog"
                className="w-8 h-8 border border-border flex items-center justify-center text-muted hover:text-background hover:bg-foreground hover:border-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isSent ? (
              <div className="p-8 sm:p-10 text-center space-y-5">
                <CheckCircle2 className="w-10 h-10 mx-auto text-status-success" />
                <h3
                  id="contact-modal-title"
                  className="font-sans text-2xl font-bold uppercase tracking-tight text-foreground"
                >
                  Message Dispatched
                </h3>
                <p className="font-mono text-xs text-muted leading-relaxed">
                  Thank you for reaching out. Your inquiry has been delivered to {recipientEmail}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSent(false);
                    onClose();
                  }}
                  className="px-6 py-3 bg-foreground text-background font-mono text-xs font-semibold uppercase tracking-widest hover:opacity-90 transition-opacity"
                >
                  CLOSE
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
                <div>
                  <h3
                    id="contact-modal-title"
                    className="font-sans text-2xl sm:text-3xl font-bold uppercase tracking-tight text-foreground"
                  >
                    Start a Project
                  </h3>
                  <p className="font-mono text-xs text-muted mt-1">
                    Send a brief or reach out directly at {recipientEmail}
                  </p>
                </div>

                {/* Honeypot */}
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
                    className="w-full px-3.5 py-2.5 bg-surface/30 border border-border text-foreground font-sans text-sm focus:outline-none focus:border-foreground transition-colors"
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
                    className="w-full px-3.5 py-2.5 bg-surface/30 border border-border text-foreground font-sans text-sm focus:outline-none focus:border-foreground transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block font-mono text-[11px] uppercase tracking-widest text-muted">
                    PROJECT BRIEF *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about your product, timeline, and goals..."
                    className="w-full px-3.5 py-2.5 bg-surface/30 border border-border text-foreground font-sans text-sm focus:outline-none focus:border-foreground transition-colors resize-none"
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

                <div className="pt-2 flex items-center justify-between gap-4">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ContactModal;
