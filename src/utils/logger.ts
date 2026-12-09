/**
 * Internal logger that suppresses API/database diagnostics from public users.
 * Only logs in development mode when explicitly inspecting Admin routes.
 */
const shouldLogInternal = (): boolean => {
  if (typeof window === 'undefined') return false;
  const isDev = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);
  return isDev && window.location.pathname.startsWith('/admin');
};

export const internalLog = {
  info: (...args: unknown[]) => {
    if (shouldLogInternal()) console.info(...args);
  },
  warn: (...args: unknown[]) => {
    if (shouldLogInternal()) console.warn(...args);
  },
  error: (...args: unknown[]) => {
    if (shouldLogInternal()) console.error(...args);
  },
};
