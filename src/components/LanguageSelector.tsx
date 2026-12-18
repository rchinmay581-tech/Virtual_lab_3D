import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../i18n/languages';
import { useI18n } from '../i18n/I18nContext';

interface LanguageSelectorProps {
  variant?: 'header' | 'login';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ variant = 'header' }) => {
  const { language, languageOption, setLanguage, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 20);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q) ||
        lang.script.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setQuery('');
        }}
        title={t('selectLanguage')}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={
          variant === 'login'
            ? 'flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
            : 'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span className="max-w-[90px] truncate">{languageOption.nativeName}</span>
        <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t('selectLanguage')}
          className={`absolute right-0 mt-1.5 w-72 rounded-xl bg-[#0b1120] border border-slate-700 shadow-2xl overflow-hidden z-50 ${
            variant === 'login' ? 'top-full' : 'top-full'
          }`}
        >
          <div className="p-2.5 border-b border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200 px-0.5">
              <span>{t('selectLanguage')}</span>
              <span className="text-[10px] font-normal text-slate-400">23 Languages</span>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('searchLanguages')}
                className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-950 border border-slate-700 rounded-md text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto lab-scroll p-1.5 space-y-0.5">
            {filtered.map((lang) => {
              const active = lang.code === language;
              return (
                <button
                  key={lang.code}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    setLanguage(lang.code);
                    setOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-950/80 text-cyan-200 border border-cyan-600/60'
                      : 'text-slate-200 hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <div className="min-w-0 flex items-baseline gap-2">
                    <span className="text-xs font-semibold truncate">{lang.nativeName}</span>
                    <span className="text-[11px] text-slate-400 truncate">{lang.name}</span>
                  </div>
                  {active && <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0" />}
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="py-6 text-center text-xs text-slate-500">
                No matching language found.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
