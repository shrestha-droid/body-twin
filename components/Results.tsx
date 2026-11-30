'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { Lang, OrganId, OrganStatus, Report, TestResult } from '@/lib/types';
import { ORGAN_IDS, ORGANS, TONE } from '@/lib/organs';
import { countByBucket, organStatuses, SEVERITY, side, worstStatus } from '@/lib/classify';
import { statusLabel, t } from '@/lib/i18n';
import { IconAlert, IconChevronLeft } from './Icons';

interface ResultsProps {
  report: Report;
  lang: Lang;
  selected: OrganId | null;
  onSelect: (id: OrganId | null) => void;
  reducedMotion: boolean;
}

function rgba(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function rangeText(test: TestResult, lang: Lang): string {
  const u = test.unit ? ` ${test.unit}` : '';
  if (test.refLow != null && test.refHigh != null) {
    return t('rangePrinted', lang, { r: `${test.refLow}–${test.refHigh}${u}` });
  }
  if (test.refHigh != null) {
    return t('rangePrinted', lang, { r: `< ${test.refHigh}${u}` });
  }
  if (test.refLow != null) {
    return t('rangePrinted', lang, { r: `> ${test.refLow}${u}` });
  }
  return t('rangeNone', lang);
}

function StatusPill({
  status,
  dir,
  lang,
}: {
  status: OrganStatus;
  dir: 'low' | 'high' | null;
  lang: Lang;
}) {
  const tone = TONE[status];
  return (
    <span
      className="status-pill"
      style={{
        color: tone,
        backgroundColor: rgba(tone, 0.14),
        borderColor: rgba(tone, 0.45),
      }}
    >
      {statusLabel(status, dir, lang)}
    </span>
  );
}

export default function Results({
  report,
  lang,
  selected,
  onSelect,
  reducedMotion,
}: ResultsProps) {
  const counts = useMemo(() => countByBucket(report.tests), [report.tests]);
  const statuses = useMemo(() => organStatuses(report.tests), [report.tests]);

  const [animCounts, setAnimCounts] = useState(
    reducedMotion ? counts : { inRange: 0, borderline: 0, outOfRange: 0 }
  );

  useEffect(() => {
    if (reducedMotion) {
      setAnimCounts({
        inRange: counts.inRange,
        borderline: counts.borderline,
        outOfRange: counts.outOfRange,
      });
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 600;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      setAnimCounts({
        inRange: Math.round(counts.inRange * ease),
        borderline: Math.round(counts.borderline * ease),
        outOfRange: Math.round(counts.outOfRange * ease),
      });
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [counts, reducedMotion]);

  const grouped = useMemo(() => {
    const map = new Map<OrganId, TestResult[]>();
    for (const id of ORGAN_IDS) map.set(id, []);
    for (const test of report.tests) {
      map.get(test.organ)?.push(test);
    }
    return map;
  }, [report.tests]);

  const activeOrgans = useMemo(() => {
    return ORGAN_IDS.filter((id) => (grouped.get(id)?.length ?? 0) > 0).sort((a, b) => {
      const diff = SEVERITY[statuses[b]] - SEVERITY[statuses[a]];
      if (diff !== 0) return diff;
      return ORGAN_IDS.indexOf(a) - ORGAN_IDS.indexOf(b);
    });
  }, [grouped, statuses]);

  const detailHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const focusTestIdRef = useRef<string | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!selected) return;
    const targetId = focusTestIdRef.current;
    focusTestIdRef.current = null;
    if (targetId && cardRefs.current[targetId]) {
      const el = cardRefs.current[targetId];
      el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
      el?.focus({ preventScroll: true });
    } else {
      detailHeadingRef.current?.focus();
    }
  }, [selected, reducedMotion]);

  const worstDirForOrgan = (tests: TestResult[]): 'low' | 'high' | null => {
    const worst = worstStatus(tests.map((x) => x.status));
    const match = tests.find((x) => x.status === worst);
    return match ? side(match.value, match.refLow, match.refHigh) : null;
  };

  if (selected) {
    const tests = [...(grouped.get(selected) ?? [])].sort(
      (a, b) => SEVERITY[b.status] - SEVERITY[a.status]
    );
    const organStatus = statuses[selected];
    const organDir = worstDirForOrgan(tests);
    const organLabel = ORGANS[selected].label[lang];
    const organNameForNoTests =
      lang === 'en' ? ORGANS[selected].label.en.toLowerCase() : ORGANS[selected].label.hi;

    return (
      <div className="panel-view">
        <button type="button" className="back-btn" onClick={() => onSelect(null)}>
          <IconChevronLeft size={20} />
          <span>{t('back', lang)}</span>
        </button>

        <h2 ref={detailHeadingRef} tabIndex={-1} className="detail-title">
          {organLabel}
        </h2>

        <div className="detail-pill-row">
          <StatusPill status={organStatus} dir={organDir} lang={lang} />
        </div>

        <p className="detail-blurb">{ORGANS[selected].blurb[lang]}</p>

        {organStatus === 'critical' && (
          <div className="critical-callout" role="alert">
            <span className="critical-icon">
              <IconAlert size={20} />
            </span>
            <div className="critical-copy">
              <p className="critical-title">{t('doctorSoon', lang)}</p>
              <p className="critical-sub">{t('doctorSoonSub', lang)}</p>
            </div>
          </div>
        )}

        {tests.length === 0 ? (
          <p className="no-tests">{t('noTests', lang, { organ: organNameForNoTests })}</p>
        ) : (
          <div className="test-cards">
            {tests.map((test) => {
              const tone = TONE[test.status];
              const dir = side(test.value, test.refLow, test.refHigh);
              const arrow = dir === 'high' ? ' ↑' : dir === 'low' ? ' ↓' : '';
              const valueColor =
                test.status === 'normal'
                  ? 'var(--teal)'
                  : test.status === 'unknown'
                  ? 'var(--ink)'
                  : tone;

              const showBar =
                test.value != null && test.refLow != null && test.refHigh != null;

              let bandStart = 0;
              let bandWidth = 0;
              let markerPos = 0;
              if (showBar) {
                const refLow = test.refLow as number;
                const refHigh = test.refHigh as number;
                const val = test.value as number;
                const pad = Math.max((refHigh - refLow) * 0.25, 1e-6);
                const min = Math.min(refLow, val) - pad;
                const max = Math.max(refHigh, val) + pad;
                const span = max - min || 1;
                bandStart = ((refLow - min) / span) * 100;
                bandWidth = ((refHigh - refLow) / span) * 100;
                markerPos = ((val - min) / span) * 100;
              }

              return (
                <article
                  key={test.id}
                  ref={(el) => {
                    cardRefs.current[test.id] = el;
                  }}
                  tabIndex={-1}
                  className="test-card"
                >
                  <div className="card-row1">
                    <h3 className="card-name">{test.name}</h3>
                    <StatusPill status={test.status} dir={dir} lang={lang} />
                  </div>

                  <div className="card-row2">
                    <span className="card-value" style={{ color: valueColor }}>
                      {test.value != null ? test.valueText : test.valueText || '—'}
                      {arrow}
                    </span>
                    {test.unit && <span className="card-unit">{test.unit}</span>}
                  </div>

                  {showBar && (
                    <div className="range-bar-wrap" aria-hidden="true">
                      <div className="range-track">
                        <div
                          className="range-band"
                          style={{ left: `${bandStart}%`, width: `${bandWidth}%` }}
                        />
                        <div
                          className="range-marker"
                          style={{
                            left: `${markerPos}%`,
                            backgroundColor: tone,
                            boxShadow: `0 0 0 2px #121A24, 0 0 10px ${rgba(tone, 0.6)}`,
                          }}
                        />
                      </div>
                      <div className="range-labels">
                        <span style={{ left: `${bandStart}%` }}>{test.refLow}</span>
                        <span style={{ left: `${bandStart + bandWidth}%` }}>{test.refHigh}</span>
                      </div>
                    </div>
                  )}

                  <p className="card-range">
                    {rangeText(test, lang)}
                    {test.printedFlag && (
                      <>
                        {' · '}
                        {t('reportFlag', lang)}{' '}
                        <span className="mono-flag">{test.printedFlag}</span>
                      </>
                    )}
                  </p>

                  <div className="card-divider" />

                  <p className="what-means-eyebrow">{t('whatMeans', lang)}</p>
                  <p className="what-means-body">{test.explain[lang]}</p>
                </article>
              );
            })}
          </div>
        )}

        <p className="ask-doctor">{t('askDoctor', lang)}</p>
      </div>
    );
  }

  const metaParts = [report.labName, report.reportDate].filter(Boolean);

  return (
    <div className="panel-view">
      {report.source === 'sample' && (
        <div className="sample-badge">{t('sampleBadge', lang)}</div>
      )}

      {metaParts.length > 0 && (
        <p className="meta-line">{metaParts.join(' · ')}</p>
      )}

      <div className="summary-grid">
        <div className="summary-tile">
          <div className="tile-head">
            <span
              className="status-dot"
              style={{
                backgroundColor: TONE.normal,
                boxShadow: `0 0 0 3px ${rgba(TONE.normal, 0.18)}, 0 0 12px ${rgba(TONE.normal, 0.55)}`,
              }}
            />
            <span className="tile-label">{t('inRange', lang)}</span>
          </div>
          <p className="tile-count">{animCounts.inRange}</p>
        </div>

        <div className="summary-tile">
          <div className="tile-head">
            <span
              className="status-dot"
              style={{
                backgroundColor: TONE.borderline,
                boxShadow: `0 0 0 3px ${rgba(TONE.borderline, 0.18)}, 0 0 12px ${rgba(TONE.borderline, 0.55)}`,
              }}
            />
            <span className="tile-label">{t('borderline', lang)}</span>
          </div>
          <p className="tile-count">{animCounts.borderline}</p>
        </div>

        <div className="summary-tile">
          <div className="tile-head">
            <span
              className="status-dot"
              style={{
                backgroundColor: TONE.high,
                boxShadow: `0 0 0 3px ${rgba(TONE.high, 0.18)}, 0 0 12px ${rgba(TONE.high, 0.55)}`,
              }}
            />
            <span className="tile-label">{t('outOfRange', lang)}</span>
          </div>
          <p className="tile-count">{animCounts.outOfRange}</p>
        </div>
      </div>

      {counts.unknown > 0 && (
        <p className="unknown-note">{t('unknownCount', lang, { n: counts.unknown })}</p>
      )}

      <div className="organ-chips" role="list">
        {activeOrgans.map((id) => {
          const st = statuses[id];
          const tone = TONE[st];
          const tests = grouped.get(id) ?? [];
          const flagged = tests.filter(
            (x) => x.status !== 'normal' && x.status !== 'unknown'
          ).length;
          return (
            <button
              key={id}
              type="button"
              role="listitem"
              className="organ-chip"
              onClick={() => onSelect(id)}
            >
              <span
                className="status-dot"
                style={{
                  backgroundColor: tone,
                  boxShadow: `0 0 0 3px ${rgba(tone, 0.18)}, 0 0 12px ${rgba(tone, 0.55)}`,
                }}
              />
              <span className="chip-label">{ORGANS[id].label[lang]}</span>
              {flagged > 0 && (
                <span className="chip-count" style={{ color: tone }}>
                  {flagged}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="tap-hint">{t('tapHint', lang)}</p>

      <section className="findings" aria-label={t('allResults', lang)}>
        {activeOrgans.map((id) => {
          const tests = grouped.get(id) ?? [];
          const st = statuses[id];
          const dir = worstDirForOrgan(tests);
          return (
            <div key={id} className="organ-group">
              <h3 className="organ-group-heading">
                <button
                  type="button"
                  className="organ-group-btn"
                  onClick={() => onSelect(id)}
                >
                  <span className="organ-group-title-wrap">
                    <span className="organ-group-title">{ORGANS[id].label[lang]}</span>
                    {st === 'critical' && (
                      <span className="doctor-short-tag">{t('doctorShort', lang)}</span>
                    )}
                  </span>
                  <StatusPill status={st} dir={dir} lang={lang} />
                </button>
              </h3>

              {tests.map((test) => {
                const tTone = TONE[test.status];
                const tDir = side(test.value, test.refLow, test.refHigh);
                const arrow = tDir === 'high' ? ' ↑' : tDir === 'low' ? ' ↓' : '';
                const valColor =
                  test.status === 'normal' || test.status === 'unknown' ? 'var(--ink)' : tTone;
                return (
                  <button
                    key={test.id}
                    type="button"
                    className="test-row"
                    onClick={() => {
                      focusTestIdRef.current = test.id;
                      onSelect(id);
                    }}
                  >
                    <span className="test-row-left">
                      <span className="test-row-name">{test.name}</span>
                      <span className="test-row-range">{rangeText(test, lang)}</span>
                    </span>
                    <span className="test-row-right">
                      <span className="test-row-val-line">
                        <span className="test-row-val" style={{ color: valColor }}>
                          {test.value != null ? test.valueText : test.valueText || '—'}
                          {arrow}
                        </span>
                        {test.unit && <span className="test-row-unit">{test.unit}</span>}
                      </span>
                      <StatusPill status={test.status} dir={tDir} lang={lang} />
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </section>

      <p className="ask-doctor">{t('askDoctor', lang)}</p>
    </div>
  );
}
