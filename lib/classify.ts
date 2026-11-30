import type { OrganId, OrganStatus, RawTest, Status, TestResult } from './types';
import { ORGAN_HINTS, ORGAN_IDS } from './organs';

const BORDER = 0.10, CRIT = 0.50, EPS = 1e-9;

export function classify(value: number|null, refLow: number|null, refHigh: number|null): Status {
  if (value == null || !Number.isFinite(value)) return 'unknown';
  if (refLow == null && refHigh == null) return 'unknown';
  if (refLow != null && refHigh != null && refLow > refHigh) return 'unknown';
  if (refLow != null && value < refLow) return grade(refLow - value, refLow, 'low');
  if (refHigh != null && value > refHigh) return grade(value - refHigh, refHigh, 'high');
  return 'normal';
}

function grade(diff: number, bound: number, dir: 'low'|'high'): Status {
  if (bound <= 0) return dir;
  const r = diff / Math.abs(bound);
  if (r <= BORDER + EPS) return 'borderline';
  if (r > CRIT + EPS) return 'critical';
  return dir;
}

export function side(value: number|null, refLow: number|null, refHigh: number|null): 'low'|'high'|null {
  if (value == null || !Number.isFinite(value)) return null;
  if (refLow != null && refHigh != null && refLow > refHigh) return null;
  if (refLow != null && value < refLow) return 'low';
  if (refHigh != null && value > refHigh) return 'high';
  return null;
}

export const SEVERITY: Record<OrganStatus, number> = {
  none: -1,
  unknown: 0,
  normal: 1,
  borderline: 2,
  low: 3,
  high: 3,
  critical: 4,
};

export function worstStatus(statuses: Status[]): OrganStatus {
  if (statuses.length === 0) return 'none';
  let best: OrganStatus = statuses[0];
  for (let i = 1; i < statuses.length; i++) {
    if (SEVERITY[statuses[i]] > SEVERITY[best]) {
      best = statuses[i];
    }
  }
  return best;
}

export function resolveOrgan(testName: string, modelOrgan: string): OrganId {
  for (const [re, id] of ORGAN_HINTS) {
    if (re.test(testName)) return id;
  }
  if ((ORGAN_IDS as readonly string[]).includes(modelOrgan)) {
    return modelOrgan as OrganId;
  }
  return 'other';
}

function clip(s: string): string {
  const trimmed = s.trim();
  if (trimmed.length <= 300) return trimmed;
  const sub = trimmed.slice(0, 300);
  const lastSpace = sub.lastIndexOf(' ');
  return (lastSpace > 0 ? sub.slice(0, lastSpace) : sub) + '…';
}

function numOrNull(x: unknown): number|null {
  return typeof x === 'number' && Number.isFinite(x) ? x : null;
}

function strOrNull(x: unknown): string|null {
  if (x == null) return null;
  const s = String(x).trim();
  return s.length > 0 ? s : null;
}

export function finalizeTests(raw: RawTest[]): TestResult[] {
  const out: TestResult[] = [];
  const limit = Math.min(raw.length, 80);
  for (let i = 0; i < limit; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const name = String(item.name ?? '').trim();
    if (!name) continue;
    const value = numOrNull(item.value);
    const valueText = String(item.valueText ?? (value != null ? String(value) : '')).trim();
    const unit = strOrNull(item.unit);
    const refLow = numOrNull(item.refLow);
    const refHigh = numOrNull(item.refHigh);
    const refText = strOrNull(item.refText);
    const printedFlag = strOrNull(item.printedFlag);
    const organ = resolveOrgan(name, String(item.organ ?? '').trim());
    const status = classify(value, refLow, refHigh);
    const explain = {
      en: clip(String(item.explainEn ?? '')),
      hi: clip(String(item.explainHi ?? '')),
    };
    out.push({
      id: 't' + i,
      name,
      value,
      valueText,
      unit,
      refLow,
      refHigh,
      refText,
      printedFlag,
      organ,
      status,
      explain,
    });
  }
  return out;
}

export function countByBucket(tests: TestResult[]): {
  inRange: number;
  borderline: number;
  outOfRange: number;
  unknown: number;
} {
  let inRange = 0, borderline = 0, outOfRange = 0, unknown = 0;
  for (const t of tests) {
    if (t.status === 'normal') inRange++;
    else if (t.status === 'borderline') borderline++;
    else if (t.status === 'low' || t.status === 'high' || t.status === 'critical') outOfRange++;
    else unknown++;
  }
  return { inRange, borderline, outOfRange, unknown };
}

export function organStatuses(tests: TestResult[]): Record<OrganId, OrganStatus> {
  const grouped: Record<OrganId, Status[]> = {
    thyroid: [],
    lungs: [],
    heart: [],
    liver: [],
    stomach: [],
    pancreas: [],
    kidneys: [],
    intestines: [],
    bones: [],
    blood: [],
    other: [],
  };
  for (const t of tests) {
    grouped[t.organ].push(t.status);
  }
  const result = {} as Record<OrganId, OrganStatus>;
  for (const id of ORGAN_IDS) {
    result[id] = worstStatus(grouped[id]);
  }
  return result;
}
