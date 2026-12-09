import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { internalLog } from '../../utils/logger';
import { WebsiteData, ContentDiffItem, ContentDiffSummary, Project } from '../../types';
import { defaultWebsiteData } from '../../data/defaultWebsiteData';
import { websiteService } from './websiteService';
import { projectService } from './projectService';
import { skillService } from './skillService';
import { servicesService } from './servicesService';
import { settingsService } from './settingsService';
import { activityService } from './activityService';

const PUBLISHED_STORAGE_KEY = 'portfolio-published-snapshot';
const LAST_PUBLISHED_KEY = 'portfolio-last-published-date';

/**
 * Recursive deep equality check that ignores object key ordering
 * (essential because Postgres JSONB reorders object keys on storage).
 */
function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (a == null || b == null) return a === b;
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object') return false;

  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false;
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }

  const keysA = Object.keys(a).filter((k) => a[k] !== undefined);
  const keysB = Object.keys(b).filter((k) => b[k] !== undefined);
  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!deepEqual(a[key], b[key])) return false;
  }
  return true;
}

// Memory store initialized from default fallback
let memoryPublishedData: WebsiteData = JSON.parse(JSON.stringify(defaultWebsiteData));
let lastPublishedTimestamp: string = new Date(Date.now() - 86400000).toISOString();

// Hydrate from localStorage as secondary client cache
try {
  const savedPub = localStorage.getItem(PUBLISHED_STORAGE_KEY);
  if (savedPub) {
    memoryPublishedData = JSON.parse(savedPub);
  }
  const savedDate = localStorage.getItem(LAST_PUBLISHED_KEY);
  if (savedDate) {
    lastPublishedTimestamp = savedDate;
  }
} catch {
  // Ignored
}

export const publishService = {
  /**
   * Get the current published snapshot from Supabase database.
   * Supabase is the single persistent source of truth.
   */
  async getPublishedSnapshot(): Promise<WebsiteData | null> {
    const hasLocalSnapshot = (() => {
      try {
        return localStorage.getItem(PUBLISHED_STORAGE_KEY) !== null;
      } catch {
        return false;
      }
    })();

    if (!isSupabaseConfigured) {
      internalLog.info('[CMS] Supabase not configured. Using local memory/storage snapshot.');
      return hasLocalSnapshot ? JSON.parse(JSON.stringify(memoryPublishedData)) : null;
    }

    try {
      internalLog.info('[CMS] Fetching published snapshot from Supabase (public.website_published)...');
      const { data, error } = await supabase
        .from('website_published')
        .select('content, published_at')
        .eq('id', 1)
        .maybeSingle();

      if (!error && data?.content) {
        internalLog.info('[CMS] Successfully retrieved published snapshot from Supabase database.');
        memoryPublishedData = data.content as WebsiteData;
        if (data.published_at) {
          lastPublishedTimestamp = data.published_at;
        }
        try {
          localStorage.setItem(PUBLISHED_STORAGE_KEY, JSON.stringify(data.content));
          localStorage.setItem(LAST_PUBLISHED_KEY, data.published_at || new Date().toISOString());
        } catch {
          // Ignored
        }
        return JSON.parse(JSON.stringify(memoryPublishedData));
      }

      if (error) {
        internalLog.warn(`[CMS] Supabase website_published query note: ${error.message} (${error.code})`);
      }

      // Fallback to localStorage snapshot only if one was previously published
      if (hasLocalSnapshot) {
        internalLog.info('[CMS] Returning cached localStorage published snapshot.');
        return JSON.parse(JSON.stringify(memoryPublishedData));
      }

      return null;
    } catch (err: any) {
      internalLog.error('[CMS] Error fetching published snapshot:', err);
      return hasLocalSnapshot ? JSON.parse(JSON.stringify(memoryPublishedData)) : null;
    }
  },

  /**
   * Compute comprehensive diff summary between draft and published datasets
   */
  computeContentDiff(draft: WebsiteData, published: WebsiteData = memoryPublishedData): ContentDiffSummary {
    const items: ContentDiffItem[] = [];

    // 1. Check Projects
    const draftProjects = draft.projects || [];
    const pubProjects = published.projects || [];
    const pubProjectsMap = new Map(pubProjects.map((p) => [p.id, p]));

    draftProjects.forEach((dp) => {
      const pp = pubProjectsMap.get(dp.id);
      if (!pp) {
        items.push({
          id: `proj-add-${dp.id}`,
          category: 'Projects',
          title: `Project Added: "${dp.title || 'Untitled'}"`,
          description: `Created new ${dp.category || 'Portfolio'} project case study.`,
          type: 'added',
        });
      } else {
        const titleChanged = dp.title !== pp.title;
        const pubChanged = dp.published !== pp.published;
        const featChanged = dp.featured !== pp.featured;
        const descChanged = dp.description !== pp.description;
        const orderChanged = dp.order !== pp.order;

        if (titleChanged || pubChanged || featChanged || descChanged) {
          items.push({
            id: `proj-mod-${dp.id}`,
            category: 'Projects',
            title: `Project Modified: "${dp.title}"`,
            description: [
              titleChanged && `Renamed from "${pp.title}"`,
              pubChanged && (dp.published ? 'Set to Published' : 'Set to Draft'),
              featChanged && (dp.featured ? 'Marked as Featured' : 'Removed from Featured'),
              descChanged && 'Description copy updated',
            ]
              .filter(Boolean)
              .join(' · '),
            type: 'modified',
          });
        } else if (orderChanged) {
          items.push({
            id: `proj-ord-${dp.id}`,
            category: 'Projects',
            title: `Project Reordered: "${dp.title}"`,
            description: `Moved from position #${pp.order} to #${dp.order}`,
            type: 'reordered',
          });
        }
      }
    });

    pubProjects.forEach((pp) => {
      if (!draftProjects.some((dp) => dp.id === pp.id)) {
        items.push({
          id: `proj-del-${pp.id}`,
          category: 'Projects',
          title: `Project Removed: "${pp.title}"`,
          description: `Deleted project from catalog.`,
          type: 'deleted',
        });
      }
    });

    // 2. Check Hero Content
    if (!deepEqual(draft.hero, published.hero)) {
      items.push({
        id: 'diff-hero',
        category: 'Content',
        title: 'Hero Section Updated',
        description: `Headline, eyebrow, or hero showcase specimen image modified.`,
        type: 'modified',
      });
    }

    // 3. Check Creative Statement (About)
    if (!deepEqual(draft.about, published.about)) {
      items.push({
        id: 'diff-about',
        category: 'Content',
        title: 'Creative Statement (About) Updated',
        description: `Manifesto lines, subtext, or core principles modified.`,
        type: 'modified',
      });
    }

    // 4. Check Marquee Strip
    if (!deepEqual(draft.marquee, published.marquee)) {
      items.push({
        id: 'diff-marquee',
        category: 'Content',
        title: 'Marquee Strip Updated',
        description: `Ticker phrases, scroll velocity, or separator symbols changed.`,
        type: 'modified',
      });
    }

    // 5. Check Philosophy
    if (!deepEqual(draft.philosophy, published.philosophy)) {
      items.push({
        id: 'diff-philosophy',
        category: 'Content',
        title: 'Design Philosophy Thesis Updated',
        description: `Main statement or attribution text modified.`,
        type: 'modified',
      });
    }

    // 6. Check Skills Categories & Items
    if (!deepEqual(draft.skills, published.skills)) {
      items.push({
        id: 'diff-skills',
        category: 'Skills',
        title: 'Discipline & Skills Matrix Updated',
        description: `Categories, nested skills, counts, or preview images updated.`,
        type: 'modified',
      });
    }

    // 7. Check Services
    if (!deepEqual(draft.services, published.services)) {
      items.push({
        id: 'diff-services',
        category: 'Services',
        title: 'Services Scope Updated',
        description: `Offerings, deliverables, or Lucide icons adjusted.`,
        type: 'modified',
      });
    }

    // 8. Check Contact CTA
    if (!deepEqual(draft.contact, published.contact)) {
      items.push({
        id: 'diff-contact',
        category: 'Content',
        title: 'Contact Collaboration Triggers Updated',
        description: `Email recipient, magnetic button URL, or availability tagline modified.`,
        type: 'modified',
      });
    }

    // 9. Check Footer & Social Links
    if (!deepEqual(draft.footer, published.footer)) {
      items.push({
        id: 'diff-footer',
        category: 'Content',
        title: 'Footer & Social Directory Updated',
        description: `Location, copyright notice, or social channels modified.`,
        type: 'modified',
      });
    }

    // 10. Check Profile Information
    if (!deepEqual(draft.profile, published.profile)) {
      items.push({
        id: 'diff-profile',
        category: 'Content',
        title: 'Personal Profile Details Updated',
        description: `Name, title, bio, contact credentials, or profile imagery updated.`,
        type: 'modified',
      });
    }

    // 11. Check Header & Navigation
    if (!deepEqual(draft.header, published.header)) {
      items.push({
        id: 'diff-header',
        category: 'Header',
        title: 'Header & Navigation Updated',
        description: `Brand styling, role tagline, navigation links, or visibility settings modified.`,
        type: 'modified',
      });
    }

    // 12. Check Section Layout / Reordering / Visibility
    if (!deepEqual(draft.settings?.sections, published.settings?.sections)) {
      items.push({
        id: 'diff-sections',
        category: 'Sections',
        title: 'Homepage Section Layout Reordered',
        description: `Section ordering or visibility states modified in Section Manager.`,
        type: 'reordered',
      });
    }

    // 13. Check Global Settings / Colors / SEO / Animations / Preloader
    const draftGeneral = {
      theme: draft.settings?.defaultTheme,
      colors: draft.settings?.colors,
      animations: draft.settings?.animations,
      preloader: draft.settings?.preloader,
      seo: draft.settings?.seo,
    };
    const pubGeneral = {
      theme: published.settings?.defaultTheme,
      colors: published.settings?.colors,
      animations: published.settings?.animations,
      preloader: published.settings?.preloader,
      seo: published.settings?.seo,
    };

    if (!deepEqual(draftGeneral, pubGeneral)) {
      items.push({
        id: 'diff-settings',
        category: 'Settings',
        title: 'Global System Settings Modified',
        description: `Theme defaults, preloader settings, dynamic CSS color tokens, animation engines, or SEO metadata updated.`,
        type: 'modified',
      });
    }

    return {
      hasChanges: items.length > 0,
      totalChanges: items.length,
      items,
      lastPublishedAt: lastPublishedTimestamp,
      draftUpdatedAt: new Date().toISOString(),
    };
  },

  /**
   * Publish draft to live published state in Supabase database.
   * Persists both the complete snapshot and all relational sub-tables.
   */
  async publishDraft(draftData: WebsiteData): Promise<{ success: boolean; publishedAt: string }> {
    const publishedAt = new Date().toISOString();
    const clonedSnapshot = JSON.parse(JSON.stringify(draftData));

    memoryPublishedData = clonedSnapshot;
    lastPublishedTimestamp = publishedAt;

    try {
      localStorage.setItem(PUBLISHED_STORAGE_KEY, JSON.stringify(clonedSnapshot));
      localStorage.setItem(LAST_PUBLISHED_KEY, publishedAt);
    } catch {
      // Ignored
    }

    if (isSupabaseConfigured) {
      internalLog.info('[CMS] Persisting published changes to Supabase database...');
      try {
        // 1. Primary snapshot upsert
        const { error: pubError } = await supabase.from('website_published').upsert({
          id: 1,
          content: clonedSnapshot,
          published_at: publishedAt,
          published_by: 'admin@scrillo.design',
        });

        if (pubError) {
          internalLog.warn('[CMS] website_published upsert note:', pubError.message);
        } else {
          internalLog.info('[CMS] Successfully saved live snapshot to public.website_published table.');
        }

        // 2. Also persist settings to site_settings table
        if (clonedSnapshot.settings) {
          await supabase.from('site_settings').upsert({
            id: 1,
            settings: clonedSnapshot.settings,
            updated_at: publishedAt,
          });
        }

        // 3. Persist individual sections to website_content table
        const sectionsToSync = [
          { section: 'hero', content: clonedSnapshot.hero },
          { section: 'about', content: clonedSnapshot.about },
          { section: 'marquee', content: clonedSnapshot.marquee },
          { section: 'philosophy', content: clonedSnapshot.philosophy },
          { section: 'contact', content: clonedSnapshot.contact },
          { section: 'footer', content: clonedSnapshot.footer },
          { section: 'profile', content: clonedSnapshot.profile },
          { section: 'header', content: clonedSnapshot.header },
          { section: 'experience', content: clonedSnapshot.experience },
          { section: 'education', content: clonedSnapshot.education },
          { section: 'tools', content: clonedSnapshot.tools },
          { section: 'categories', content: clonedSnapshot.categories },
        ];

        for (const item of sectionsToSync) {
          if (item.content) {
            await supabase.from('website_content').upsert(
              { section: item.section, content: item.content, updated_at: publishedAt },
              { onConflict: 'section' }
            );
          }
        }
      } catch (err) {
        internalLog.error('[CMS] Error during Supabase publish sync:', err);
      }
    }

    // Log published activity
    activityService
      .logActivity({
        action: 'Content published',
        item: 'Live portfolio snapshot published',
        section: 'Publish Engine',
        user: 'admin@scrillo.design',
        status: 'Published',
      })
      .catch(() => {});

    return { success: true, publishedAt };
  },

  /**
   * Revert working draft back to the current published snapshot
   */
  async revertDraftToPublished(): Promise<WebsiteData | null> {
    const published = await this.getPublishedSnapshot();
    activityService
      .logActivity({
        action: 'Draft reverted',
        item: 'Staging draft reverted to published version',
        section: 'Publish Engine',
        user: 'admin@scrillo.design',
        status: 'Draft',
      })
      .catch(() => {});
    return published ? JSON.parse(JSON.stringify(published)) : null;
  },
};

export default publishService;
