'use client';

import type { Lang } from '@/lib/types';
import { t } from '@/lib/i18n';
import { IconInfo, IconReset } from './Icons';

interface HeaderProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  phase: 'intake' | 'analysing' | 'results' | 'error';
  onReset: () => void;
}

export default function Header({ lang, setLang, phase, onReset }: HeaderProps) {
  return (
    <>
      <header className="header">
        <div className="wordmark">
          <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#070B10" />
            <circle cx="13" cy="16" r="7" stroke="#3FD8C2" strokeWidth="1.75" fill="none" />
            <circle cx="19" cy="16" r="7" stroke="#F2E9D8" strokeWidth="1.75" fill="none" />
          </svg>
          <span className="wordmark-text" lang="en">
            <span className="wordmark-body">Body</span>
            <span className="wordmark-twin">Twin</span>
          </span>
        </div>

        <div className="header-right">
          {phase === 'results' && (
            <button
              type="button"
              className="new-report-btn"
              onClick={onReset}
              aria-label={t('newReport', lang)}
            >
              <IconReset size={20} />
              <span className="new-report-label">{t('newReport', lang)}</span>
            </button>
          )}

          <div className="lang-toggle" role="group" aria-label={t('language', lang)}>
            <button
              type="button"
              className="lang-btn"
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
            >
              EN
            </button>
            <button
              type="button"
              className="lang-btn"
              aria-pressed={lang === 'hi'}
              onClick={() => setLang('hi')}
            >
              हिन्दी
            </button>
          </div>
        </div>
      </header>

      <div className="strip" role="note">
        <span className="strip-icon">
          <IconInfo size={16} />
        </span>
        <span>{t('safety', lang)}</span>
      </div>
    </>
  );
}
