import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Copy, Mail, Moon, Search, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import { useToast } from '../../design-system';

interface CommandItem {
  id: string;
  label: string;
  group: string;
  shortcut?: string;
  action: () => void;
  icon: React.ReactNode;
}

interface CommandPaletteProps {
  email?: string;
  onOpenContact?: () => void;
}

/**
 * Minimalist editorial Command Palette (Cmd+K / Ctrl+K) for fast navigation,
 * theme switching, and quick contact actions.
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  email = 'darshilbhuva4322@gmail.com',
  onOpenContact,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { success, info } = useToast();

  const scrollTo = (id: string) => {
    setIsOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const items = useMemo<CommandItem[]>(() => {
    const navItems: Array<{ id: string; label: string }> = [
      { id: 'home', label: 'Go to Hero' },
      { id: 'works', label: 'Go to Selected Works' },
      { id: 'about', label: 'Go to About & Statement' },
      { id: 'experience', label: 'Go to Experience & Education' },
      { id: 'skills', label: 'Go to Skills & 3D Constellation' },
      { id: 'philosophy', label: 'Go to Design Philosophy' },
      { id: 'services', label: 'Go to Services' },
      { id: 'contact', label: 'Go to Contact CTA' },
    ];

    return [
      ...navItems.map((n) => ({
        id: `nav-${n.id}`,
        label: n.label,
        group: 'NAVIGATION',
        action: () => scrollTo(n.id),
        icon: <ArrowRight className="w-3.5 h-3.5" />,
      })),
      {
        id: 'action-theme',
        label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`,
        group: 'ACTIONS',
        shortcut: 'T',
        action: () => {
          toggleTheme();
          setIsOpen(false);
        },
        icon: theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />,
      },
      {
        id: 'action-contact',
        label: 'Open Project Inquiry Form',
        group: 'ACTIONS',
        action: () => {
          setIsOpen(false);
          if (onOpenContact) {
            onOpenContact();
          } else {
            navigate('/contact');
          }
        },
        icon: <Mail className="w-3.5 h-3.5" />,
      },
      {
        id: 'action-copy-email',
        label: `Copy Email (${email})`,
        group: 'ACTIONS',
        action: async () => {
          setIsOpen(false);
          try {
            await navigator.clipboard.writeText(email);
            success('Email copied to clipboard');
          } catch {
            info(email);
          }
        },
        icon: <Copy className="w-3.5 h-3.5" />,
      },
    ];
  }, [theme, toggleTheme, email, onOpenContact, success, info]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
        return;
      }
      if (!isOpen) return;

      if (e.key === 'Escape') {
        setIsOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
      }
    };

    const onOpenCustom = () => setIsOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpenCustom);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpenCustom);
    };
  }, [isOpen, filtered, selectedIndex]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cmd-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[90] bg-background/90 flex items-start justify-center pt-[15vh] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-background border border-border shadow-2xl overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or section..."
                className="w-full bg-transparent text-foreground font-mono text-xs sm:text-sm focus:outline-none placeholder:text-muted/60"
              />
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 border border-border text-muted">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto divide-y divide-border/40">
              {filtered.length === 0 ? (
                <div className="p-6 text-center font-mono text-xs text-muted">
                  No matching commands found.
                </div>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={item.action}
                    className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${
                      idx === selectedIndex
                        ? 'bg-foreground text-background'
                        : 'text-foreground hover:bg-surface/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="opacity-70">{item.icon}</span>
                      <span className="font-mono text-xs uppercase tracking-wider">
                        {item.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[10px] tracking-widest ${
                        idx === selectedIndex ? 'text-background/70' : 'text-muted'
                      }`}
                    >
                      {item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
