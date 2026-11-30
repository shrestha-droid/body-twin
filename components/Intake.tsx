'use client';

import { useState, type ChangeEvent, type DragEvent } from 'react';
import type { ErrorCode, Lang } from '@/lib/types';
import { STR, t } from '@/lib/i18n';
import { IconAlert, IconCamera, IconFlask, IconLock, IconUpload, IconX } from './Icons';

interface IntakeProps {
  phase: 'intake' | 'analysing' | 'results' | 'error';
  lang: Lang;
  error: ErrorCode | null;
  fileName: string;
  onFile: (file: File) => void;
  onSample: () => void;
  onCancel: () => void;
}

const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf';

export default function Intake({
  phase,
  lang,
  error,
  fileName,
  onFile,
  onSample,
  onCancel,
}: IntakeProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (f) onFile(f);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) onFile(f);
  };

  if (phase === 'analysing') {
    return (
      <div className="panel-view">
        <div className="eyebrow reading-eyebrow">
          <span className="pulse-dot" aria-hidden="true" />
          <span>{t('readingEyebrow', lang)}</span>
        </div>
        <h2 className="panel-title-sm">{t('readingTitle', lang)}</h2>
        {fileName && <p className="reading-file">{fileName}</p>}
        <div className="progress-track" aria-hidden="true">
          <div className="progress-bar" />
        </div>
        <p className="reading-hint">{t('readingHint', lang)}</p>
        <button type="button" className="btn-cancel" onClick={onCancel}>
          <IconX size={20} />
          <span>{t('cancel', lang)}</span>
        </button>
      </div>
    );
  }

  if (phase === 'error' && error) {
    const sampleFirst = error === 'no_key' || error === 'timeout' || error === 'model_error';
    const titleKey = error === 'no_key' ? 'err_no_key_title' : 'err_title';
    const msgKey = `err_${error}` as keyof typeof STR;

    const sampleBtn = (
      <button key="sample" type="button" className="btn btn-sample" onClick={onSample}>
        <span className="btn-inner">
          <IconFlask size={20} />
          <span>{t('sample', lang)}</span>
        </span>
        <span className="demo-tag">DEMO</span>
      </button>
    );

    const fileBtn = (
      <label key="file" className="btn btn-secondary">
        <input type="file" accept={ACCEPT} className="sr-only" onChange={handleInput} />
        <IconUpload size={20} />
        <span>{t('anotherFile', lang)}</span>
      </label>
    );

    return (
      <div className="panel-view" role="alert">
        <span className="err-icon">
          <IconAlert size={24} />
        </span>
        <h2 className="panel-title-sm err-title">{t(titleKey, lang)}</h2>
        <p className="err-msg">{t(msgKey, lang)}</p>
        <div className="btn-stack">
          {sampleFirst ? [sampleBtn, fileBtn] : [fileBtn, sampleBtn]}
        </div>
      </div>
    );
  }

  return (
    <div className="panel-view">
      <p className="eyebrow eyebrow-teal">{t('eyebrow', lang)}</p>
      <h1 className="hero-title">
        <span className="hero-a">{t('heroA', lang)}</span>
        <br />
        <span className="hero-b">{t('heroB', lang)}</span>
      </h1>
      <p className="hero-sub">{t('heroSub', lang)}</p>

      <label
        className={`dropzone${dragOver ? ' drag-over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <input type="file" accept={ACCEPT} className="sr-only" onChange={handleInput} />
        <span className="drop-icon">
          <IconUpload size={28} />
        </span>
        <span className="drop-title">{t('dropTitle', lang)}</span>
        <span className="drop-or">
          {t('dropOr', lang)} <span className="drop-choose">{t('chooseFile', lang)}</span>
        </span>
      </label>

      <div className="btn-stack">
        <label className="btn btn-paper btn-mobile-upload">
          <input type="file" accept={ACCEPT} className="sr-only" onChange={handleInput} />
          <IconUpload size={20} />
          <span>{t('upload', lang)}</span>
        </label>

        <label className="btn btn-secondary btn-coarse-photo">
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={handleInput}
          />
          <IconCamera size={20} />
          <span>{t('photo', lang)}</span>
        </label>

        <button type="button" className="btn btn-sample" onClick={onSample}>
          <span className="btn-inner">
            <IconFlask size={20} />
            <span>{t('sample', lang)}</span>
          </span>
          <span className="demo-tag">DEMO</span>
        </button>
      </div>

      <p className="formats">{t('formats', lang)}</p>

      <div className="privacy">
        <span className="privacy-icon">
          <IconLock size={16} />
        </span>
        <span>{t('privacy', lang)}</span>
      </div>

      <p className="credit">{t('credit', lang)}</p>
    </div>
  );
}
