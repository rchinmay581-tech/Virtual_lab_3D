import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  LANGUAGE_MAP,
  LanguageCode,
  LanguageOption,
  isSupportedLanguage,
} from './languages';
import { EN_UI, UIKey, UI_TRANSLATIONS } from './uiTranslations';

const LANG_STORAGE_KEY = 'omnilab_language_v1';
const CACHE_STORAGE_PREFIX = 'omnilab_i18n_dyn_v1::';
const MAX_CACHE_ENTRIES = 900;

interface I18nContextValue {
  language: LanguageCode;
  languageOption: LanguageOption;
  setLanguage: (code: LanguageCode) => void;
  t: (key: UIKey) => string;
  td: (discipline: 'All' | 'Physics' | 'Chemistry' | 'Biology') => string;
  getTranslated: (text: string) => string;
  requestTranslations: (texts: string[]) => void;
  cacheVersion: number;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function loadInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (isSupportedLanguage(saved)) return saved;
  } catch {
    // ignore storage failures
  }
  return 'en';
}

function loadLanguageCache(lang: LanguageCode): Record<string, string> {
  if (lang === 'en') return {};
  try {
    const raw = localStorage.getItem(`${CACHE_STORAGE_PREFIX}${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, string>;
      }
    }
  } catch {
    // ignore corrupted cache
  }
  return {};
}

function saveLanguageCache(lang: LanguageCode, cache: Record<string, string>): void {
  if (lang === 'en') return;
  try {
    const keys = Object.keys(cache);
    let toStore = cache;
    if (keys.length > MAX_CACHE_ENTRIES) {
      toStore = {};
      for (const k of keys.slice(-MAX_CACHE_ENTRIES)) {
        toStore[k] = cache[k];
      }
    }
    localStorage.setItem(`${CACHE_STORAGE_PREFIX}${lang}`, JSON.stringify(toStore));
  } catch {
    // ignore quota errors
  }
}

function shouldSkipTranslation(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length <= 1) return true;
  // Skip pure numbers, units, chemical symbols, equations without prose words
  if (/^[\d\s.,+\-*/=<>±×÷°%()[\]{}·:/\\]+$/.test(trimmed)) return true;
  if (!/[a-zA-Z]{2,}/.test(trimmed)) return true;
  return false;
}

async function fetchGoogleTranslateBatch(
  texts: string[],
  targetCode: string
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (texts.length === 0) return out;

  const sanitize = (s: string) => s.replace(/\r?\n+/g, ' ').trim();
  const sanitized = texts.map(sanitize);

  // Try single multi-line batch first
  if (sanitized.length > 1) {
    try {
      const joined = sanitized.join('\n');
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
        targetCode
      )}&dt=t&q=${encodeURIComponent(joined)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as unknown[];
        const segs = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
        const fullTranslated = segs
          .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
          .join('');
        const lines = fullTranslated.split('\n');
        if (lines.length === sanitized.length) {
          texts.forEach((orig, idx) => {
            const val = lines[idx]?.trim();
            if (val) out[orig] = val;
          });
          return out;
        }
      }
    } catch {
      // fall through to per-item translation
    }
  }

  // Fallback: translate items individually (up to 4 at a time)
  for (let i = 0; i < texts.length; i += 4) {
    const chunk = texts.slice(i, i + 4);
    await Promise.all(
      chunk.map(async (orig) => {
        try {
          const clean = sanitize(orig);
          const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(
            targetCode
          )}&dt=t&q=${encodeURIComponent(clean)}`;
          const res = await fetch(url);
          if (!res.ok) return;
          const data = (await res.json()) as unknown[];
          const segs = Array.isArray(data?.[0]) ? (data[0] as unknown[][]) : [];
          const translated = segs
            .map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : ''))
            .join('')
            .trim();
          if (translated) {
            out[orig] = translated;
          }
        } catch {
          // ignore network failures gracefully
        }
      })
    );
  }
  return out;
}

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageCode>(() => loadInitialLanguage());
  const [cacheVersion, setCacheVersion] = useState(0);

  const cachesRef = useRef<Map<LanguageCode, Record<string, string>>>(new Map());
  const inFlightRef = useRef<Set<string>>(new Set());
  const failedRef = useRef<Set<string>>(new Set());
  const queueRef = useRef<Set<string>>(new Set());
  const flushTimerRef = useRef<number | null>(null);
  const activeLangRef = useRef<LanguageCode>(language);

  useEffect(() => {
    activeLangRef.current = language;
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
    } catch {
      // ignore
    }
    // Preload cache for newly selected language
    if (language !== 'en' && !cachesRef.current.has(language)) {
      cachesRef.current.set(language, loadLanguageCache(language));
    }
    // Clear pending queue from previous language
    queueRef.current.clear();
    if (flushTimerRef.current) {
      window.clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    setCacheVersion((v) => v + 1);
  }, [language]);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
  }, []);

  const t = useCallback(
    (key: UIKey): string => {
      return UI_TRANSLATIONS[language]?.[key] ?? EN_UI[key];
    },
    [language]
  );

  const td = useCallback(
    (discipline: 'All' | 'Physics' | 'Chemistry' | 'Biology'): string => {
      switch (discipline) {
        case 'All':
          return t('all');
        case 'Physics':
          return t('physics');
        case 'Chemistry':
          return t('chemistry');
        case 'Biology':
          return t('biology');
      }
    },
    [t]
  );

  const flushQueue = useCallback(() => {
    flushTimerRef.current = null;
    const lang = activeLangRef.current;
    if (lang === 'en') {
      queueRef.current.clear();
      return;
    }
    const meta = LANGUAGE_MAP[lang];
    const targetCode = meta?.googleTranslateCode;
    if (!targetCode) {
      queueRef.current.clear();
      return;
    }

    const pending = Array.from(queueRef.current);
    queueRef.current.clear();
    if (pending.length === 0) return;

    // Batch in groups of 10 strings (~1400 chars max per batch)
    const batches: string[][] = [];
    let currentBatch: string[] = [];
    let charCount = 0;

    for (const item of pending) {
      const len = item.length;
      if (currentBatch.length >= 10 || (currentBatch.length > 0 && charCount + len > 1400)) {
        batches.push(currentBatch);
        currentBatch = [];
        charCount = 0;
      }
      currentBatch.push(item);
      charCount += len;
    }
    if (currentBatch.length > 0) batches.push(currentBatch);

    const runBatches = async () => {
      let updatedAny = false;
      for (const batch of batches) {
        if (activeLangRef.current !== lang) break;
        const result = await fetchGoogleTranslateBatch(batch, targetCode);
        const langCache = cachesRef.current.get(lang) ?? loadLanguageCache(lang);

        for (const orig of batch) {
          inFlightRef.current.delete(`${lang}::${orig}`);
          const translated = result[orig];
          if (translated) {
            langCache[orig] = translated;
            updatedAny = true;
          } else {
            failedRef.current.add(`${lang}::${orig}`);
          }
        }
        cachesRef.current.set(lang, langCache);
        if (updatedAny) {
          saveLanguageCache(lang, langCache);
          if (activeLangRef.current === lang) {
            setCacheVersion((v) => v + 1);
          }
        }
      }
    };

    void runBatches();
  }, []);

  const requestTranslations = useCallback(
    (texts: string[]) => {
      const lang = activeLangRef.current;
      if (lang === 'en') return;
      const meta = LANGUAGE_MAP[lang];
      if (!meta?.googleTranslateCode) return;

      if (!cachesRef.current.has(lang)) {
        cachesRef.current.set(lang, loadLanguageCache(lang));
      }
      const cache = cachesRef.current.get(lang)!;

      let added = false;
      for (const text of texts) {
        if (!text || shouldSkipTranslation(text)) continue;
        if (cache[text]) continue;
        const flightKey = `${lang}::${text}`;
        if (inFlightRef.current.has(flightKey) || failedRef.current.has(flightKey)) continue;
        inFlightRef.current.add(flightKey);
        queueRef.current.add(text);
        added = true;
      }

      if (added && !flushTimerRef.current) {
        flushTimerRef.current = window.setTimeout(flushQueue, 45);
      }
    },
    [flushQueue]
  );

  const getTranslated = useCallback(
    (text: string): string => {
      if (!text || language === 'en') return text;
      if (!cachesRef.current.has(language)) {
        cachesRef.current.set(language, loadLanguageCache(language));
      }
      return cachesRef.current.get(language)?.[text] ?? text;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language, cacheVersion]
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      languageOption: LANGUAGE_MAP[language],
      setLanguage,
      t,
      td,
      getTranslated,
      requestTranslations,
      cacheVersion,
    }),
    [language, setLanguage, t, td, getTranslated, requestTranslations, cacheVersion]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}

export function useTranslatedText(text: string): string {
  const { language, getTranslated, requestTranslations } = useI18n();
  useEffect(() => {
    if (language !== 'en' && text) {
      requestTranslations([text]);
    }
  }, [language, text, requestTranslations]);
  return getTranslated(text);
}

export function useTranslatedTexts(texts: string[]): (text: string) => string {
  const { language, getTranslated, requestTranslations } = useI18n();
  const signature = texts.join('\u0001');
  useEffect(() => {
    if (language !== 'en' && texts.length > 0) {
      requestTranslations(texts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, signature, requestTranslations]);
  return getTranslated;
}
