/**
 * Remembers the last lists shown, for this browser tab only, so a page can draw
 * straight away while fresh data loads. Cleared on log out.
 */
const PREFIX = 'cloudvault_cache:';

export const readCache = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(PREFIX + key));
  } catch {
    return null;
  }
};

export const writeCache = (key, value) => {
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch { /* storage full or blocked: the page still works without it */ }
};

export const clearCache = () => {
  try {
    Object.keys(sessionStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => sessionStorage.removeItem(k));
  } catch { /* storage blocked */ }
};
