import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { DEFAULT_SETTINGS } from '../data/constants';
import { SEED_ACTIVITIES, SEED_BUYERS } from '../data/seedBuyers';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage';
import { generateId, isDuplicateBuyer } from '../utils/formatters';

const BuyerContext = createContext(null);

function ensureUniqueBuyerIds(records) {
  if (!Array.isArray(records)) return [];
  const seen = new Set();
  const now = new Date().toISOString();
  return records
    .filter((item) => item && typeof item === 'object' && item.companyName)
    .map((item) => {
      let id = item.id;
      if (!id || seen.has(id)) {
        id = generateId(item.source === 'API' ? 'api' : 'man');
      }
      seen.add(id);
      return {
        ...item,
        id,
        companyName: String(item.companyName || '').trim(),
        email: String(item.email || '').trim(),
        country: String(item.country || '').trim(),
        contactPerson: String(item.contactPerson || '').trim(),
        phone: String(item.phone || '').trim(),
        website: String(item.website || '').trim(),
        industry: String(item.industry || '').trim(),
        companyDescription: String(item.companyDescription || '').trim(),
        source: item.source === 'API' ? 'API' : 'Manual',
        sourceDetail: item.sourceDetail || (item.source === 'API' ? 'Sample API Adapter' : 'Manual Web Research'),
        verificationStatus: item.verificationStatus || 'Pending Verification',
        createdAt: item.createdAt || now,
        updatedAt: item.updatedAt || item.createdAt || now,
      };
    });
}

export function BuyerProvider({ children }) {
  const [buyers, setBuyers] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.BUYERS, null);
    if (Array.isArray(stored)) {
      const normalized = ensureUniqueBuyerIds(stored);
      if (normalized.length !== stored.length) {
        writeStorage(STORAGE_KEYS.BUYERS, normalized);
      }
      return normalized;
    }
    writeStorage(STORAGE_KEYS.BUYERS, SEED_BUYERS);
    return SEED_BUYERS;
  });

  const [activities, setActivities] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.ACTIVITIES, null);
    if (Array.isArray(stored)) return stored;
    writeStorage(STORAGE_KEYS.ACTIVITIES, SEED_ACTIVITIES);
    return SEED_ACTIVITIES;
  });

  const [settings, setSettings] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.SETTINGS, null);
    if (stored && typeof stored === 'object') {
      return { ...DEFAULT_SETTINGS, ...stored };
    }
    return DEFAULT_SETTINGS;
  });

  const [toasts, setToasts] = useState([]);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedIdsForExport, setSelectedIdsForExport] = useState([]);

  const persistBuyers = useCallback((updater) => {
    setBuyers((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeStorage(STORAGE_KEYS.BUYERS, next);
      return next;
    });
  }, []);

  const persistActivities = useCallback((updater) => {
    setActivities((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeStorage(STORAGE_KEYS.ACTIVITIES, next);
      return next;
    });
  }, []);

  const persistSettings = useCallback((updater) => {
    setSettings((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      writeStorage(STORAGE_KEYS.SETTINGS, next);
      return next;
    });
  }, []);

  // Keep open tabs synced when LocalStorage changes externally
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.BUYERS && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setBuyers(ensureUniqueBuyerIds(parsed));
        } catch {
          // Ignore malformed external storage payloads
        }
      } else if (event.key === STORAGE_KEYS.ACTIVITIES && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (Array.isArray(parsed)) setActivities(parsed);
        } catch {
          // Ignore malformed external storage payloads
        }
      } else if (event.key === STORAGE_KEYS.SETTINGS && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue);
          if (parsed && typeof parsed === 'object') {
            setSettings({ ...DEFAULT_SETTINGS, ...parsed });
          }
        } catch {
          // Ignore malformed external storage payloads
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback((message, variant = 'info', duration = 3600) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev.slice(-4), { id, message, variant }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, duration);
    }
  }, []);

  const logActivity = useCallback(
    (type, title, description) => {
      const entry = {
        id: generateId('act'),
        type,
        title,
        description,
        timestamp: new Date().toISOString(),
      };
      persistActivities((prev) => [entry, ...prev].slice(0, 60));
    },
    [persistActivities]
  );

  const addBuyer = useCallback(
    (payload, { skipDuplicateCheck = false } = {}) => {
      if (
        !skipDuplicateCheck &&
        settings.preventDuplicates &&
        isDuplicateBuyer(payload, buyers)
      ) {
        return {
          ok: false,
          reason: 'duplicate',
          message: `"${payload.companyName}" already exists in your Buyer Database.`,
        };
      }

      const now = new Date().toISOString();
      const newRecord = {
        ...payload,
        id: generateId(payload.source === 'API' ? 'api' : 'man'),
        companyName: String(payload.companyName || '').trim(),
        email: String(payload.email || '').trim(),
        website: String(payload.website || '').trim(),
        contactPerson: String(payload.contactPerson || '').trim(),
        phone: String(payload.phone || '').trim(),
        country: String(payload.country || '').trim(),
        industry: String(payload.industry || '').trim(),
        companyDescription: String(payload.companyDescription || '').trim(),
        source: payload.source === 'API' ? 'API' : 'Manual',
        sourceDetail: payload.sourceDetail || 'Manual Web Research',
        verificationStatus: payload.verificationStatus || 'Pending Verification',
        isSampleData: Boolean(payload.isSampleData),
        createdAt: now,
        updatedAt: now,
      };

      const stored = readStorage(STORAGE_KEYS.BUYERS, buyers);
      const currentList = Array.isArray(stored) ? ensureUniqueBuyerIds(stored) : buyers;
      if (
        !skipDuplicateCheck &&
        settings.preventDuplicates &&
        isDuplicateBuyer(newRecord, currentList)
      ) {
        return {
          ok: false,
          reason: 'duplicate',
          message: `"${newRecord.companyName}" already exists in your Buyer Database.`,
        };
      }

      const nextList = [newRecord, ...currentList];
      const savedOk = writeStorage(STORAGE_KEYS.BUYERS, nextList);
      if (!savedOk) {
        return {
          ok: false,
          reason: 'storage',
          message: 'Could not save buyer to browser LocalStorage. Check storage quota or permissions.',
        };
      }

      setBuyers(nextList);
      logActivity(
        newRecord.source === 'API' ? 'import' : 'manual',
        newRecord.source === 'API' ? 'Sample buyer imported' : 'Manual buyer added',
        `Saved ${newRecord.companyName} (${newRecord.country}) via ${newRecord.sourceDetail}.`
      );
      return { ok: true, buyer: newRecord };
    },
    [buyers, logActivity, settings.preventDuplicates]
  );

  const importBuyersBatch = useCallback(
    (records, sourceLabel = 'Sample API Adapter') => {
      const now = new Date().toISOString();
      const added = [];
      let skipped = 0;

      persistBuyers((prev) => {
        const next = [...prev];
        records.forEach((record) => {
          if (settings.preventDuplicates && isDuplicateBuyer(record, next)) {
            skipped += 1;
            return;
          }
          const created = {
            ...record,
            id: generateId('api'),
            source: 'API',
            sourceDetail: record.sourceDetail || sourceLabel,
            isSampleData: true,
            createdAt: now,
            updatedAt: now,
          };
          next.unshift(created);
          added.push(created);
        });
        return next;
      });

      if (added.length > 0) {
        logActivity(
          'import',
          `Imported ${added.length} sample buyer${added.length > 1 ? 's' : ''}`,
          `Added from ${sourceLabel}${skipped > 0 ? ` (${skipped} duplicate skipped)` : ''}.`
        );
      }

      return { addedCount: added.length, skippedCount: skipped };
    },
    [logActivity, persistBuyers, settings.preventDuplicates]
  );

  const updateBuyer = useCallback(
    (id, updates) => {
      const target = buyers.find((b) => b.id === id);
      if (!target) {
        return { ok: false, message: 'Buyer record not found.' };
      }

      const candidate = {
        ...target,
        ...updates,
        id: target.id,
        companyName: String(updates.companyName ?? target.companyName).trim(),
        email: String(updates.email ?? target.email).trim(),
        website: String(updates.website ?? target.website ?? '').trim(),
        contactPerson: String(updates.contactPerson ?? target.contactPerson ?? '').trim(),
        phone: String(updates.phone ?? target.phone ?? '').trim(),
        companyDescription: String(
          updates.companyDescription ?? target.companyDescription ?? ''
        ).trim(),
      };

      if (settings.preventDuplicates && isDuplicateBuyer(candidate, buyers, id)) {
        return {
          ok: false,
          reason: 'duplicate',
          message: 'Another buyer record already uses this email or company name & country.',
        };
      }

      const now = new Date().toISOString();
      const updatedBuyer = { ...candidate, updatedAt: now };

      const nextList = buyers.map((b) => (b.id === id ? updatedBuyer : b));
      const savedOk = writeStorage(STORAGE_KEYS.BUYERS, nextList);
      if (!savedOk) {
        return {
          ok: false,
          reason: 'storage',
          message: 'Could not update buyer in browser LocalStorage.',
        };
      }

      setBuyers(nextList);

      const statusChanged =
        updates.verificationStatus &&
        updates.verificationStatus !== target.verificationStatus;

      logActivity(
        statusChanged ? 'verify' : 'edit',
        statusChanged ? 'Verification status updated' : 'Buyer record updated',
        statusChanged
          ? `${updatedBuyer.companyName} changed to ${updatedBuyer.verificationStatus}.`
          : `Updated details for ${updatedBuyer.companyName}.`
      );
      return { ok: true, buyer: updatedBuyer };
    },
    [buyers, logActivity, settings.preventDuplicates]
  );

  const deleteBuyer = useCallback(
    (id) => {
      const target = buyers.find((b) => b.id === id);
      if (!target) return;
      persistBuyers((prev) => prev.filter((b) => b.id !== id));
      setSelectedIdsForExport((prev) => prev.filter((item) => item !== id));
      logActivity(
        'delete',
        'Buyer record deleted',
        `Removed ${target.companyName} (${target.country}) from Buyer Database.`
      );
    },
    [buyers, logActivity, persistBuyers]
  );

  const deleteBuyersBatch = useCallback(
    (ids) => {
      const idSet = new Set(ids);
      const count = buyers.filter((b) => idSet.has(b.id)).length;
      if (count === 0) return 0;
      persistBuyers((prev) => prev.filter((b) => !idSet.has(b.id)));
      setSelectedIdsForExport((prev) => prev.filter((item) => !idSet.has(item)));
      logActivity(
        'delete',
        `Deleted ${count} buyer record${count > 1 ? 's' : ''}`,
        `Removed ${count} selected record${count > 1 ? 's' : ''} from Buyer Database.`
      );
      return count;
    },
    [buyers, logActivity, persistBuyers]
  );

  const updateSettings = useCallback(
    (partial) => {
      persistSettings((prev) => ({ ...prev, ...partial }));
    },
    [persistSettings]
  );

  const resetDemoData = useCallback(() => {
    persistBuyers(SEED_BUYERS);
    persistActivities(SEED_ACTIVITIES);
    setSelectedIdsForExport([]);
    addToast('Demonstration dataset restored to initial sample records.', 'success');
  }, [addToast, persistActivities, persistBuyers]);

  const clearAllBuyers = useCallback(() => {
    persistBuyers([]);
    setSelectedIdsForExport([]);
    logActivity('delete', 'Database cleared', 'Cleared all buyer records from LocalStorage.');
    addToast('All buyer records removed from local storage.', 'warning');
  }, [addToast, logActivity, persistBuyers]);

  const restoreBackupData = useCallback(
    (payload) => {
      if (!payload || !Array.isArray(payload.buyers)) {
        return { ok: false, message: 'Invalid backup file format. Expected a buyers array.' };
      }
      const normalized = ensureUniqueBuyerIds(payload.buyers);
      persistBuyers(normalized);
      if (Array.isArray(payload.activities)) {
        persistActivities(payload.activities);
      }
      if (payload.settings && typeof payload.settings === 'object') {
        persistSettings((prev) => ({ ...prev, ...payload.settings }));
      }
      logActivity(
        'import',
        'Backup restored',
        `Restored ${normalized.length} buyer records from JSON backup.`
      );
      return { ok: true, count: normalized.length };
    },
    [logActivity, persistActivities, persistBuyers, persistSettings]
  );

  const stats = useMemo(() => {
    const total = buyers.length;
    const verified = buyers.filter((b) => b.verificationStatus === 'Verified (Demo)').length;
    const pending = buyers.filter((b) => b.verificationStatus === 'Pending Verification').length;
    const unverified = buyers.filter((b) => b.verificationStatus === 'Unverified').length;
    const countries = new Set(buyers.map((b) => b.country).filter(Boolean)).size;
    const apiCount = buyers.filter((b) => b.source === 'API').length;
    const manualCount = buyers.filter((b) => b.source === 'Manual').length;
    return { total, verified, pending, unverified, countries, apiCount, manualCount };
  }, [buyers]);

  const value = useMemo(
    () => ({
      buyers,
      activities,
      settings,
      stats,
      toasts,
      globalSearch,
      setGlobalSearch,
      selectedIdsForExport,
      setSelectedIdsForExport,
      addBuyer,
      importBuyersBatch,
      updateBuyer,
      deleteBuyer,
      deleteBuyersBatch,
      updateSettings,
      resetDemoData,
      clearAllBuyers,
      restoreBackupData,
      logActivity,
      addToast,
      dismissToast,
    }),
    [
      buyers,
      activities,
      settings,
      stats,
      toasts,
      globalSearch,
      selectedIdsForExport,
      addBuyer,
      importBuyersBatch,
      updateBuyer,
      deleteBuyer,
      deleteBuyersBatch,
      updateSettings,
      resetDemoData,
      clearAllBuyers,
      restoreBackupData,
      logActivity,
      addToast,
      dismissToast,
    ]
  );

  return <BuyerContext.Provider value={value}>{children}</BuyerContext.Provider>;
}

export function useBuyers() {
  const ctx = useContext(BuyerContext);
  if (!ctx) {
    throw new Error('useBuyers must be used inside BuyerProvider');
  }
  return ctx;
}
