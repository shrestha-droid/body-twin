'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AnalyzeResponse, ErrorCode, Lang, OrganId, OrganStatus, Report } from '@/lib/types';
import { ORGAN_IDS, TONE } from '@/lib/organs';
import { countByBucket, organStatuses } from '@/lib/classify';
import { buildSampleReport } from '@/lib/sample';
import { LANG_KEY, t } from '@/lib/i18n';
import Header from './Header';
import Intake from './Intake';
import Results from './Results';

const BodyScene = dynamic(() => import('./BodyScene'), {
  ssr: false,
  loading: () => null,
});

type Phase = 'intake' | 'analysing' | 'results' | 'error';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);
const MAX_RAW_BYTES = 8 * 1024 * 1024;
const COMPRESS_THRESHOLD_BYTES = 1.5 * 1024 * 1024;
const MAX_PAYLOAD_BYTES = 4.4 * 1024 * 1024;

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

async function maybeCompressImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) return file;
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const longest = Math.max(bitmap.width, bitmap.height);
    if (file.size <= COMPRESS_THRESHOLD_BYTES && longest <= 2200) {
      return file;
    }
    const scale = longest > 2000 ? 2000 / longest : 1;
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, width, height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85)
    );
    if (!blob) return file;
    return new File([blob], 'report.jpg', { type: 'image/jpeg' });
  } finally {
    bitmap.close();
  }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('intake');
  const [lang, setLang] = useState<Lang>('en');
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [selected, setSelected] = useState<OrganId | null>(null);
  const [sheet, setSheet] = useState<'peek' | 'full'>('peek');
  const [webgl, setWebgl] = useState<boolean>(true);
  const [revealKey, setRevealKey] = useState<number>(0);
  const [isCoarse, setIsCoarse] = useState<boolean>(false);

  const reducedMotion = useReducedMotion();
  const abortRef = useRef<AbortController | null>(null);
  const dragStartYRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'en' || saved === 'hi') {
        setLang(saved);
      }
    } catch {
      // ignore storage errors
    }

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) setWebgl(false);

    const mq = window.matchMedia('(pointer: coarse)');
    setIsCoarse(mq.matches);
    const onChange = () => setIsCoarse(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selected !== null) {
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const select = useCallback((id: OrganId | null) => {
    setSelected(id);
    if (id !== null && window.innerWidth < 1024) {
      setSheet('peek');
    }
  }, []);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase('intake');
    setReport(null);
    setSelected(null);
    setError(null);
    setFileName('');
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase('intake');
    setError(null);
  }, []);

  const loadSample = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setReport(buildSampleReport());
    setSelected(null);
    setSheet('peek');
    setError(null);
    setRevealKey((k) => k + 1);
    setPhase('results');
  }, []);

  const analyze = useCallback(async (file: File) => {
    if (!ALLOWED_TYPES.has(file.type)) {
      setError('bad_type');
      setPhase('error');
      return;
    }
    if (file.size > MAX_RAW_BYTES) {
      setError('too_large');
      setPhase('error');
      return;
    }

    setFileName(file.name);
    setError(null);
    setPhase('analysing');

    const controller = new AbortController();
    abortRef.current?.abort();
    abortRef.current = controller;

    try {
      const payload = await maybeCompressImage(file);
      if (controller.signal.aborted) return;
      if (payload.size > MAX_PAYLOAD_BYTES) {
        setError('too_large');
        setPhase('error');
        return;
      }

      const form = new FormData();
      form.append('file', payload);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: form,
        signal: controller.signal,
      });

      const data = (await res.json()) as AnalyzeResponse;
      if (controller.signal.aborted) return;

      if (data.ok) {
        setReport(data.report);
        setSelected(null);
        setSheet('peek');
        setRevealKey((k) => k + 1);
        setPhase('results');
      } else {
        setError(data.error);
        setPhase('error');
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (controller.signal.aborted) return;
      setError('network');
      setPhase('error');
    }
  }, []);

  const statuses = useMemo<Record<OrganId, OrganStatus>>(() => {
    if (report) return organStatuses(report.tests);
    return ORGAN_IDS.reduce((acc, id) => {
      acc[id] = 'none';
      return acc;
    }, {} as Record<OrganId, OrganStatus>);
  }, [report]);

  const counts = useMemo(
    () => (report ? countByBucket(report.tests) : null),
    [report]
  );

  const liveAnnouncement =
    phase === 'analysing'
      ? t('srReading', lang)
      : phase === 'results' && counts
      ? t('srResults', lang, {
          a: counts.inRange,
          b: counts.borderline,
          c: counts.outOfRange,
        })
      : '';

  return (
    <div className="app" data-nogl={!webgl ? 'true' : undefined}>
      <Header lang={lang} setLang={setLang} phase={phase} onReset={reset} />

      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      <main className="main">
        <section className="stage" data-phase={phase}>
          {webgl && (
            <BodyScene
              phase={phase}
              statuses={statuses}
              selected={selected}
              onSelect={select}
              reducedMotion={reducedMotion}
              lang={lang}
              revealKey={revealKey}
            />
          )}

          {webgl && phase === 'results' && (
            <div className="stage-legend" aria-hidden="true">
              <div className="legend-row">
                <span className="legend-dot" style={{ backgroundColor: TONE.normal }} />
                <span>{t('legendNormal', lang)}</span>
              </div>
              <div className="legend-row">
                <span className="legend-dot" style={{ backgroundColor: TONE.borderline }} />
                <span>{t('legendBorder', lang)}</span>
              </div>
              <div className="legend-row">
                <span className="legend-dot" style={{ backgroundColor: TONE.high }} />
                <span>{t('legendOut', lang)}</span>
              </div>
              <div className="legend-row">
                <span className="legend-dot" style={{ backgroundColor: TONE.none }} />
                <span>{t('legendNone', lang)}</span>
              </div>
            </div>
          )}

          {webgl && (
            <p className="gesture-hint" aria-hidden="true">
              {isCoarse ? t('gestureTouch', lang) : t('gestureMouse', lang)}
            </p>
          )}
        </section>

        <aside className="panel" data-phase={phase} data-sheet={sheet}>
          {phase === 'results' && (
            <button
              type="button"
              className="grab"
              aria-expanded={sheet === 'full'}
              aria-label={t(sheet === 'peek' ? 'expand' : 'collapse', lang)}
              onClick={() => setSheet((s) => (s === 'peek' ? 'full' : 'peek'))}
              onPointerDown={(e) => {
                dragStartYRef.current = e.clientY;
              }}
              onPointerUp={(e) => {
                if (dragStartYRef.current == null) return;
                const dy = e.clientY - dragStartYRef.current;
                dragStartYRef.current = null;
                if (dy < -40) setSheet('full');
                else if (dy > 40) setSheet('peek');
              }}
              onPointerCancel={() => {
                dragStartYRef.current = null;
              }}
            />
          )}

          <div className={`panel-scroll${phase === 'results' ? ' has-grab' : ''}`}>
            {!webgl && <p className="nogl">{t('noWebgl', lang)}</p>}

            {phase === 'results' && report ? (
              <Results
                report={report}
                lang={lang}
                selected={selected}
                onSelect={select}
                reducedMotion={reducedMotion}
              />
            ) : (
              <Intake
                phase={phase}
                lang={lang}
                error={error}
                fileName={fileName}
                onFile={analyze}
                onSample={loadSample}
                onCancel={cancel}
              />
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}
