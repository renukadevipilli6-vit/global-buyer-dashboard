const STORAGE_PREFIX = 'gb_dashboard_v1_';

export const STORAGE_KEYS = {
  BUYERS: `${STORAGE_PREFIX}buyers`,
  ACTIVITIES: `${STORAGE_PREFIX}activities`,
  SETTINGS: `${STORAGE_PREFIX}settings`,
};

export function readStorage(key, fallbackValue) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`Failed to read localStorage key "${key}":`, error);
    return fallbackValue;
  }
}

export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Failed to write localStorage key "${key}":`, error);
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Failed to remove localStorage key "${key}":`, error);
  }
}
