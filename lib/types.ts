export type OrganId = 'thyroid'|'lungs'|'heart'|'liver'|'stomach'|'pancreas'|'kidneys'|'intestines'|'bones'|'blood'|'other';
export type Status = 'normal'|'borderline'|'low'|'high'|'critical'|'unknown';
export type OrganStatus = Status | 'none';
export type Lang = 'en'|'hi';

export interface RawTest {
  name: string;
  value: number|null;
  valueText: string;
  unit: string|null;
  refLow: number|null;
  refHigh: number|null;
  refText: string|null;
  printedFlag: string|null;
  organ: string;
  explainEn: string;
  explainHi: string;
}

export interface TestResult {
  id: string;
  name: string;
  value: number|null;
  valueText: string;
  unit: string|null;
  refLow: number|null;
  refHigh: number|null;
  refText: string|null;
  printedFlag: string|null;
  organ: OrganId;
  status: Status;
  explain: { en: string; hi: string };
}

export interface Report {
  source: 'upload'|'sample';
  labName: string|null;
  reportDate: string|null;
  tests: TestResult[];
}

export type ApiErrorCode = 'no_file'|'bad_type'|'too_large'|'no_key'|'timeout'|'model_error'|'unreadable';
export type ErrorCode = ApiErrorCode | 'network';
export type AnalyzeResponse = { ok: true; report: Report } | { ok: false; error: ApiErrorCode };
