import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  CheckCheck,
  CheckSquare,
  Clock,
  Info,
  Lock,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  GROUP_LABELS,
  SIMILARITY_THRESHOLD,
} from '../config/embeddingExamples';
import { CUSTOM_ADVICE_WARNING } from '../config/materials';
import {
  saveCaseClassification,
  saveCaseSuggestions,
} from '../services/casesService';
import {
  HelyzetekMap,
  JavaslatItem,
  STATUS_LABELS,
  UgyWithEmployees,
} from '../types';
import { formatScoreHu, getDefaultReviewDate } from '../utils/dates';

interface ClassificationViewProps {
  caseData: UgyWithEmployees;
  onBack: () => void;
  onSavedAndPreview: () => void;
  onNotify: (msg: string) => void;
}

const C_OPTIONS: { key: keyof Omit<HelyzetekMap, 'd'>; label: string }[] = [
  { key: 'c1', label: 'C1 – Deepfake kép, videó vagy hang' },
  { key: 'c2', label: 'C2 – Művészeti, kreatív, szatirikus vagy fiktív mű' },
  { key: 'c3', label: 'C3 – Csevegőprogram (ha a cég szolgáltató)' },
  { key: 'c4', label: 'C4 – Közérdekű ügyről tájékoztató szöveg' },
];

export const ClassificationView: React.FC<ClassificationViewProps> = ({
  caseData,
  onBack,
  onSavedAndPreview,
  onNotify,
}) => {
  const isLocked = caseData.allapot === 'lezarva';

  const [description, setDescription] = useState(caseData.leiras);
  const [suggestions, setSuggestions] = useState<JavaslatItem[]>(
    caseData.javaslatok || []
  );
  const [helyzetek, setHelyzetek] = useState<HelyzetekMap>(caseData.helyzetek);
  const [priorTraining, setPriorTraining] = useState(caseData.korabbi_oktatas);
  const [reviewDate, setReviewDate] = useState(
    caseData.felulvizsgalat_datuma || getDefaultReviewDate()
  );

  const [loadingAi, setLoadingAi] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const suggestionDisplay = useMemo(() => {
    if (!suggestions || suggestions.length === 0) {
      return { mode: 'empty' as const, items: [] as JavaslatItem[] };
    }

    const sorted = [...suggestions].sort((a, b) => b.ertek - a.ertek);
    const top = sorted[0];

    if (top.csoport === 'B' && top.ertek >= SIMILARITY_THRESHOLD) {
      return { mode: 'base-only' as const, top, items: [] as JavaslatItem[] };
    }

    const relevant = sorted
      .filter(
        (item) =>
          item.csoport !== 'B' && item.ertek >= SIMILARITY_THRESHOLD
      )
      .slice(0, 2);

    if (relevant.length === 0) {
      return { mode: 'none' as const, items: [] as JavaslatItem[] };
    }

    return { mode: 'matches' as const, items: relevant };
  }, [suggestions]);

  const handleRequestSuggestions = async () => {
    if (isLocked) return;
    const trimmed = description.trim();
    if (!trimmed) {
      setAiError('Kérjük, előbb írja le az ügyfél MI-használatát.');
      return;
    }

    setLoadingAi(true);
    setAiError(null);
    try {
      const response = await fetch('/api/embeddings/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: trimmed }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        javaslatok?: JavaslatItem[];
        error?: string;
      };

      if (!response.ok || !Array.isArray(payload.javaslatok)) {
        throw new Error(
          payload.error || 'Nem sikerült lekérni a szöveghasonlósági javaslatot.'
        );
      }

      setSuggestions(payload.javaslatok);

      // Azonnali mentés Firestore-ba (leiras + javaslatok)
      await saveCaseSuggestions(caseData.id, trimmed, payload.javaslatok);
      onNotify('A leírás és a szöveghasonlósági javaslatok mentésre kerültek.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Hiba történt az MI-javaslat lekérésekor.';
      setAiError(msg);
      onNotify(msg);
    } finally {
      setLoadingAi(false);
    }
  };

  const acceptSuggestion = (groupCode: string) => {
    if (isLocked) return;
    const key = groupCode.toLowerCase() as keyof HelyzetekMap;
    if (key in helyzetek) {
      setHelyzetek((prev) => ({ ...prev, [key]: true }));
    }
  };

  const toggleSituation = (key: keyof HelyzetekMap) => {
    if (isLocked) return;
    setHelyzetek((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveAndPreview = async () => {
    if (isLocked) {
      onSavedAndPreview();
      return;
    }

    setSaving(true);
    try {
      await saveCaseClassification(caseData.id, {
        leiras: description.trim(),
        javaslatok: suggestions,
        helyzetek,
        korabbi_oktatas: priorTraining,
        felulvizsgalat_datuma: reviewDate.trim() || getDefaultReviewDate(),
      });
      onSavedAndPreview();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Nem sikerült menteni a minősítést.';
      onNotify(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-container-lowest rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5 text-on-primary" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Ügyek</span>
              </button>
              <span className="text-outline-variant">/</span>
              <span className="text-[11px] font-semibold text-secondary">
                Minősítés
              </span>
            </div>
            <h1 className="font-display text-xl font-semibold text-on-surface truncate">
              {caseData.ceg_nev} – {caseData.ugyszam} – Minősítés
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface-variant text-xs font-semibold">
            <Clock className="w-4 h-4" />
            <span>{STATUS_LABELS[caseData.allapot]}</span>
          </span>
        </div>
      </div>

      {isLocked && (
        <div className="rounded-xl bg-surface-container p-4 flex items-center gap-2.5 text-sm text-on-surface-variant">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            Ez az ügy már lezárult, ezért a minősítési adatok csak megtekinthetők.
          </span>
        </div>
      )}

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="ai-description"
                className="font-display text-base font-semibold text-on-surface"
              >
                Az ügyfél MI-használatának leírása
              </label>
            </div>

            <textarea
              id="ai-description"
              rows={5}
              disabled={isLocked}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Írja le röviden, mire és hogyan használja az ügyfél a mesterséges intelligenciát…"
              className="w-full rounded-lg bg-surface-container-low p-4 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:bg-surface-container transition-colors resize-y disabled:opacity-70"
            />

            {aiError && (
              <div className="rounded-lg bg-error-container text-on-error-container px-3.5 py-2.5 text-xs font-medium">
                {aiError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <span className="text-[13px] text-on-surface-variant">
                Minél részletesebb a leírás, annál pontosabb a szöveghasonlósági
                javaslat.
              </span>
              <button
                type="button"
                disabled={loadingAi || isLocked}
                onClick={handleRequestSuggestions}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-secondary text-on-secondary text-sm font-medium hover:bg-secondary/90 transition-colors shadow-sm shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {loadingAi ? 'Hasonlóság számítása…' : 'MI-javaslat kérése'}
                </span>
              </button>
            </div>
          </div>

          {/* Suggestions Card */}
          <div
            className={`bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4 transition-opacity duration-300 ${
              loadingAi ? 'opacity-60' : 'opacity-100'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-secondary" />
                <h2 className="font-display text-base font-semibold text-on-surface">
                  Javaslat szöveghasonlóság alapján
                </h2>
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant">
                Legfeljebb 2 releváns helyzet
              </span>
            </div>

            {suggestionDisplay.mode === 'empty' && (
              <div className="p-4 rounded-lg bg-surface-container-low text-sm text-on-surface-variant">
                Kattintson az „MI-javaslat kérése” gombra a szöveghasonlósági
                javaslatok lekéréséhez.
              </div>
            )}

            {suggestionDisplay.mode === 'base-only' && (
              <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-secondary-fixed/50 text-on-secondary-fixed">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center text-xs font-semibold shrink-0 tabular-nums">
                    {formatScoreHu(suggestionDisplay.top.ertek)}
                  </div>
                  <p className="text-sm font-medium">
                    {GROUP_LABELS.B}
                  </p>
                </div>
              </div>
            )}

            {suggestionDisplay.mode === 'none' && (
              <div className="p-4 rounded-lg bg-surface-container-low text-sm font-medium text-on-surface">
                Nincs javaslat – az ügyvéd dönt.
              </div>
            )}

            {suggestionDisplay.mode === 'matches' && (
              <div className="flex flex-col gap-2.5">
                {suggestionDisplay.items.map((sug) => {
                  const key = sug.csoport.toLowerCase() as keyof HelyzetekMap;
                  const isAccepted = Boolean(helyzetek[key]);
                  const label =
                    GROUP_LABELS[sug.csoport as keyof typeof GROUP_LABELS] ||
                    sug.csoport;

                  return (
                    <div
                      key={sug.csoport}
                      className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-8 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center text-xs font-semibold shrink-0 tabular-nums">
                          {formatScoreHu(sug.ertek)}
                        </div>
                        <p className="text-sm text-on-surface font-medium">
                          {label}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isLocked || isAccepted}
                        onClick={() => acceptSuggestion(sug.csoport)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors shadow-sm shrink-0 cursor-pointer disabled:cursor-default ${
                          isAccepted
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface-container-lowest text-secondary hover:bg-secondary-fixed'
                        }`}
                      >
                        {isAccepted ? (
                          <>
                            <CheckCheck className="w-4 h-4" />
                            <span>Elfogadva</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Elfogadom</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-container text-on-surface-variant">
              <Info className="w-4 h-4 shrink-0" />
              <p className="text-[13px]">
                A javaslat csak segítség, a jelölőnégyzeteket nem tölti ki. A
                döntés az ügyvédé.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* 1) Mindig a csomag része */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-on-surface">
                Mindig a csomag része
              </h2>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-container-low text-on-surface">
                <CheckSquare className="w-5 h-5 text-secondary shrink-0" />
                <span className="text-sm font-medium flex-1">
                  A – Vezetői tájékoztató
                </span>
                <Lock className="w-4 h-4 text-outline shrink-0" />
              </div>

              <div className="flex flex-col gap-3 p-3 rounded-lg bg-surface-container-low text-on-surface">
                <div className="flex items-center gap-2.5">
                  <CheckSquare className="w-5 h-5 text-secondary shrink-0" />
                  <span className="text-sm font-medium flex-1">
                    B – MI-jártasság: belső szabályzat (hamarosan) és
                    alapoktatás
                  </span>
                  <Lock className="w-4 h-4 text-outline shrink-0" />
                </div>

                <div className="flex items-center justify-between gap-4 pt-1 pl-7">
                  <label
                    htmlFor="toggle-training"
                    className="text-[13px] text-on-surface-variant cursor-pointer"
                  >
                    Az ügyfélnél már volt oktatás – az ügyfél dönt, kéri-e az
                    oktatási anyagot
                  </label>
                  <button
                    id="toggle-training"
                    type="button"
                    role="switch"
                    disabled={isLocked}
                    aria-checked={priorTraining}
                    onClick={() => setPriorTraining((v) => !v)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus:outline-none disabled:opacity-60 ${
                      priorTraining
                        ? 'bg-secondary'
                        : 'bg-surface-container-highest'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 translate-y-0.5 rounded-full bg-surface-container-lowest shadow-sm transition-transform duration-200 ${
                        priorTraining ? 'translate-x-5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 2) Jelölés blokk */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <h2 className="font-display text-base font-semibold text-on-surface">
              Jelölés (ha a cég a nyilvánosság felé közvetít)
            </h2>
            <div className="flex flex-col gap-2.5">
              {C_OPTIONS.map((opt) => (
                <label
                  key={opt.key}
                  className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    disabled={isLocked}
                    checked={helyzetek[opt.key]}
                    onChange={() => toggleSituation(opt.key)}
                    className="mt-0.5 h-4 w-4 rounded border-outline-variant text-secondary focus:ring-secondary cursor-pointer"
                  />
                  <span className="text-sm text-on-surface">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 3) Külön jelölőnégyzet D */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-2.5">
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
              <input
                type="checkbox"
                disabled={isLocked}
                checked={helyzetek.d}
                onChange={() => toggleSituation('d')}
                className="mt-0.5 h-4 w-4 rounded border-outline-variant text-secondary focus:ring-secondary cursor-pointer"
              />
              <span className="text-sm text-on-surface font-medium">
                D – Nagy kockázatú, tiltott, szolgáltatói vagy egyedi eset
              </span>
            </label>
            {helyzetek.d && (
              <div className="flex items-center gap-2.5 p-3 rounded-lg bg-surface-container text-on-surface-variant">
                <Info className="w-4 h-4 shrink-0 text-outline" />
                <span className="text-[13px]">{CUSTOM_ADVICE_WARNING}</span>
              </div>
            )}
          </div>

          {/* 4) Felülvizsgálat dátuma + Mentés és előnézet */}
          <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="review-date"
                className="text-sm font-medium text-on-surface"
              >
                Felülvizsgálat dátuma
              </label>
              <input
                id="review-date"
                type="text"
                disabled={isLocked}
                value={reviewDate}
                onChange={(e) => setReviewDate(e.target.value)}
                placeholder="ÉÉÉÉ.HH.NN."
                className="w-full rounded-lg bg-surface-container-low px-4 py-2.5 text-sm font-mono text-on-surface focus:outline-none focus:bg-surface-container transition-colors"
              />
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={handleSaveAndPreview}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-on-primary text-sm font-medium hover:bg-primary transition-colors shadow-sm cursor-pointer disabled:opacity-60"
            >
              <span>{saving ? 'Mentés…' : 'Csomag előnézete'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
