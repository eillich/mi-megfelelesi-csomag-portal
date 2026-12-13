import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  HelpCircle,
  Info,
  Layers,
  MailCheck,
  Presentation,
  Send,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { serverTimestamp } from 'firebase/firestore';
import {
  CUSTOM_ADVICE_WARNING,
  FIXED_MATERIALS,
  LINK_MISSING_MESSAGE,
  MaterialConfigItem,
} from '../config/materials';
import { updateClientFeedbackField } from '../services/casesService';
import { HelyzetekMap, UgyWithEmployees } from '../types';
import { formatDateHu } from '../utils/dates';

interface ClientPreviewProps {
  cases: UgyWithEmployees[];
  selectedCaseId: string;
  onSelectCase: (id: string) => void;
  onBackToCases: () => void;
  onNotify: (msg: string) => void;
}

export const ClientPreview: React.FC<ClientPreviewProps> = ({
  cases,
  selectedCaseId,
  onSelectCase,
  onBackToCases,
  onNotify,
}) => {
  const [updating, setUpdating] = useState(false);

  const issuedCases = useMemo(
    () => cases.filter((c) => c.allapot === 'kiadva_az_ugyfelnek'),
    [cases]
  );

  const activeCase = useMemo(
    () =>
      issuedCases.find((c) => c.id === selectedCaseId) ||
      issuedCases[0] ||
      null,
    [issuedCases, selectedCaseId]
  );

  const hideTraining = Boolean(
    activeCase &&
      activeCase.korabbi_oktatas &&
      activeCase.oktatasi_anyag === 'nem_keri'
  );

  const materials = useMemo(() => {
    if (!activeCase) return [];
    return FIXED_MATERIALS.filter((mat) => {
      if (!mat.visibleToClient) return false;
      if (hideTraining && mat.isTrainingMaterial) return false;
      if (mat.code === 'A' || mat.code === 'B') return true;
      const key = mat.code.toLowerCase() as keyof HelyzetekMap;
      return Boolean(activeCase.helyzetek[key]);
    });
  }, [activeCase, hideTraining]);

  const activeMaterialsCount = materials.filter((m) => !m.inactive).length;

  const empStats = useMemo(() => {
    if (!activeCase) {
      return { total: 0, done: 0, pending: 0, pct: 0 };
    }
    const total = activeCase.munkavallalok.length;
    const done = activeCase.munkavallalok.filter((e) => e.elvegezte).length;
    const pending = Math.max(0, total - done);
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, pending, pct };
  }, [activeCase]);

  const handleMaterialAction = (mat: MaterialConfigItem) => {
    if (mat.inactive) return;
    if (!mat.link || mat.link === 'LINK_KESOBB') {
      onNotify(LINK_MISSING_MESSAGE);
    }
  };

  const handleToggleReceived = async () => {
    if (!activeCase || updating) return;
    setUpdating(true);
    try {
      await updateClientFeedbackField(activeCase.id, {
        ugyfel_megkapta: activeCase.ugyfel_megkapta ? null : serverTimestamp(),
      });
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Nem sikerült menteni a jelölést.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleRead = async () => {
    if (!activeCase || updating) return;
    setUpdating(true);
    try {
      await updateClientFeedbackField(activeCase.id, {
        ugyfel_elolvasta: activeCase.ugyfel_elolvasta
          ? null
          : serverTimestamp(),
      });
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Nem sikerült menteni a jelölést.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleSelectTraining = async (choice: 'keri' | 'nem_keri') => {
    if (!activeCase || updating) return;
    setUpdating(true);
    try {
      await updateClientFeedbackField(activeCase.id, {
        oktatasi_anyag: choice,
      });
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Nem sikerült menteni a választást.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleShareWithEmployees = async () => {
    if (!activeCase || updating || activeCase.megosztva_munkavallaloknak) return;
    setUpdating(true);
    try {
      await updateClientFeedbackField(activeCase.id, {
        megosztva_munkavallaloknak: serverTimestamp(),
      });
      onNotify('Az oktatási anyagok megosztásra kerültek a munkavállalókkal.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Nem sikerült a megosztás.'
      );
    } finally {
      setUpdating(false);
    }
  };

  const getMaterialIcon = (mat: MaterialConfigItem) => {
    if (mat.id === 'b-oktato-diasor') {
      return <Presentation className="w-6 h-6" />;
    }
    if (mat.id === 'b-zaro-teszt') {
      return <HelpCircle className="w-6 h-6" />;
    }
    if (mat.id === 'b-vidd-magaddal-kartyak') {
      return <Layers className="w-6 h-6" />;
    }
    if (mat.code.startsWith('C')) {
      return <ShieldCheck className="w-6 h-6" />;
    }
    return <FileText className="w-6 h-6" />;
  };

  return (
    <div className="flex flex-col w-full gap-8">
      {/* Top Preview Banner + Issued Case Selector */}
      <div className="w-full bg-tertiary-fixed text-on-tertiary-fixed rounded-xl px-6 py-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-on-tertiary-fixed/10 flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5 text-on-tertiary-fixed" />
          </div>
          <div>
            <div className="font-display text-base font-semibold text-on-tertiary-fixed">
              Előnézet: így látja az ügyfél
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {issuedCases.length > 0 && activeCase && (
            <select
              aria-label="Kiadott ügy kiválasztása"
              value={activeCase.id}
              onChange={(e) => onSelectCase(e.target.value)}
              className="bg-surface-container-lowest text-on-surface text-xs font-medium px-3 py-1.5 rounded-lg border border-outline-variant/40 focus:outline-none cursor-pointer"
            >
              {issuedCases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.ceg_nev} ({c.ugyszam})
                </option>
              ))}
            </select>
          )}
          <span className="px-3 py-1 rounded-full bg-on-tertiary-fixed text-tertiary-fixed text-[11px] font-semibold uppercase tracking-wider">
            Ügyféloldali nézet
          </span>
        </div>
      </div>

      {!activeCase ? (
        <div className="bg-surface-container-lowest rounded-xl p-10 shadow-sm text-center flex flex-col items-center gap-3">
          <div className="font-display text-lg font-semibold text-on-surface">
            Nincs kiadott ügy az ügyféloldali előnézethez
          </div>
          <p className="text-sm text-on-surface-variant max-w-md">
            Az ügyféloldali előnézetben csak a jóváhagyott és az ügyfélnek
            kiadott ügyek jelennek meg.
          </p>
          <button
            type="button"
            onClick={onBackToCases}
            className="mt-2 px-4 py-2 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors cursor-pointer"
          >
            Vissza az ügyekhez
          </button>
        </div>
      ) : (
        <>
          {/* Client Context & Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
                  MI-megfelelési csomag
                </span>
                <span className="text-on-surface-variant">•</span>
                <span className="text-xs font-medium text-on-surface-variant">
                  Ügyfél: {activeCase.ceg_nev} ({activeCase.ugyszam})
                </span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-on-surface tracking-[-0.015em]">
                Jóváhagyott megfelelési anyagok
              </h2>
              <p className="text-sm text-on-surface-variant max-w-2xl">
                Az alábbi anyagokat az ügyvédi iroda jóváhagyta. Töltse le őket,
                és jelölje, ha megkapta és elolvasta.
              </p>
            </div>

            <div className="lg:col-span-4 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-on-surface-variant">
                  Csomag készültsége
                </div>
                <div className="font-display text-xl font-semibold text-on-surface mt-1 tabular-nums">
                  {activeMaterialsCount} / {activeMaterialsCount} anyag
                </div>
                <div className="text-[13px] text-secondary mt-1">
                  Minden dokumentum jóváhagyva
                </div>
              </div>
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg
                  className="w-16 h-16 -rotate-90 text-secondary"
                  viewBox="0 0 64 64"
                >
                  <circle
                    className="text-surface-container-high opacity-60"
                    cx="32"
                    cy="32"
                    fill="none"
                    r="26"
                    stroke="currentColor"
                    strokeWidth="6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    fill="none"
                    r="26"
                    stroke="currentColor"
                    strokeDasharray="163.36"
                    strokeDashoffset="0"
                    strokeLinecap="round"
                    strokeWidth="6"
                  />
                </svg>
                <span className="absolute text-xs font-medium text-on-surface tabular-nums">
                  100%
                </span>
              </div>
            </div>
          </div>

          {activeCase.helyzetek.d && (
            <div className="rounded-xl bg-error-container text-on-error-container px-5 py-4 flex items-center gap-3 text-sm font-medium shadow-sm">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{CUSTOM_ADVICE_WARNING}</span>
            </div>
          )}

          {/* Approved Material Cards */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  01 /
                </span>
                <h3 className="font-display text-lg font-semibold text-on-surface">
                  Jóváhagyott megfelelési anyagok
                </h3>
              </div>
              <span className="text-xs font-medium text-on-surface-variant tabular-nums">
                Jóváhagyva: {formatDateHu(activeCase.jovahagyva)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {materials.map((mat) => (
                <article
                  key={mat.id}
                  className={`bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 ${
                    mat.inactive
                      ? 'opacity-60'
                      : 'transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-10 h-10 rounded-lg bg-surface-container-low flex items-center justify-center shrink-0 ${
                        mat.inactive
                          ? 'text-on-surface-variant'
                          : 'text-secondary'
                      }`}
                    >
                      {getMaterialIcon(mat)}
                    </div>
                    <div className="flex flex-col gap-1">
                      <div
                        className={`flex items-center gap-1 ${
                          mat.inactive
                            ? 'text-on-surface-variant'
                            : 'text-secondary'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="text-[11px] font-semibold uppercase tracking-wider">
                          {mat.inactive ? 'Hamarosan' : 'Jóváhagyott'}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-semibold text-on-surface">
                        {mat.name}
                      </h4>
                      <span className="text-xs text-on-surface-variant">
                        {mat.code} · {mat.clientFormat}
                      </span>
                    </div>
                  </div>

                  {mat.inactive ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-2.5 px-4 rounded-lg bg-surface-container text-on-surface-variant text-sm font-medium cursor-not-allowed"
                    >
                      Hamarosan elérhető
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleMaterialAction(mat)}
                      className="w-full py-2.5 px-4 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
                    >
                      {mat.clientActionLabel === 'Letöltés' ? (
                        <Download className="w-4 h-4" />
                      ) : (
                        <ExternalLink className="w-4 h-4" />
                      )}
                      <span>{mat.clientActionLabel || 'Letöltés'}</span>
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>

          {/* Interactive Feedback & Sharing */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div
              className={`${
                hideTraining ? 'lg:col-span-12' : 'lg:col-span-7'
              } bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    02 / Ügyfél-visszajelzés
                  </span>
                  <h3 className="font-display text-lg font-semibold text-on-surface mt-1">
                    Átvétel és elolvasás visszaigazolása
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    activeCase.ugyfel_megkapta && activeCase.ugyfel_elolvasta
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : activeCase.ugyfel_megkapta ||
                        activeCase.ugyfel_elolvasta
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {activeCase.ugyfel_megkapta && activeCase.ugyfel_elolvasta
                    ? 'Visszaigazolva'
                    : activeCase.ugyfel_megkapta || activeCase.ugyfel_elolvasta
                    ? 'Részben teljesítve'
                    : 'Várakozó'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleToggleReceived}
                  className={`p-4 rounded-xl transition-all flex items-center justify-between gap-2 text-left cursor-pointer ${
                    activeCase.ugyfel_megkapta
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <MailCheck
                      className={`w-5 h-5 ${
                        activeCase.ugyfel_megkapta
                          ? 'text-on-secondary-fixed'
                          : 'text-on-surface-variant'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-medium">Megkaptam</div>
                      <div className="text-[13px] opacity-80 tabular-nums">
                        {activeCase.ugyfel_megkapta
                          ? formatDateHu(activeCase.ugyfel_megkapta)
                          : 'Csomag átvéve'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      activeCase.ugyfel_megkapta
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-surface-container-highest'
                    }`}
                  >
                    {activeCase.ugyfel_megkapta && (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={updating}
                  onClick={handleToggleRead}
                  className={`p-4 rounded-xl transition-all flex items-center justify-between gap-2 text-left cursor-pointer ${
                    activeCase.ugyfel_elolvasta
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <BookOpen
                      className={`w-5 h-5 ${
                        activeCase.ugyfel_elolvasta
                          ? 'text-on-secondary-fixed'
                          : 'text-on-surface-variant'
                      }`}
                    />
                    <div>
                      <div className="text-sm font-medium">Elolvastam</div>
                      <div className="text-[13px] opacity-80 tabular-nums">
                        {activeCase.ugyfel_elolvasta
                          ? formatDateHu(activeCase.ugyfel_elolvasta)
                          : 'Tartalom megismerve'}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center ${
                      activeCase.ugyfel_elolvasta
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-surface-container-highest'
                    }`}
                  >
                    {activeCase.ugyfel_elolvasta && (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </span>
                </button>
              </div>

              {activeCase.korabbi_oktatas && (
                <div className="pt-2 flex flex-col gap-2">
                  <div className="text-sm font-medium text-on-surface">
                    Cégüknél már volt MI-oktatás. Kéri az ügyvédi iroda
                    oktatási anyagát?
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleSelectTraining('keri')}
                      className={`py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-medium cursor-pointer ${
                        activeCase.oktatasi_anyag === 'keri'
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>Kérem</span>
                    </button>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleSelectTraining('nem_keri')}
                      className={`py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-2 text-sm font-medium cursor-pointer ${
                        activeCase.oktatasi_anyag === 'nem_keri'
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}
                    >
                      <X className="w-4 h-4" />
                      <span>Nem kérem</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {!hideTraining && (
              <div className="lg:col-span-5 bg-primary-container text-on-primary rounded-xl p-6 shadow-md flex flex-col justify-between gap-6 relative overflow-hidden">
                <div className="relative z-10 flex flex-col gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-primary-fixed-dim">
                    03 / Szervezeti terjesztés
                  </span>
                  <h3 className="font-display text-lg font-semibold text-on-primary">
                    Munkavállalói oktatás indítása
                  </h3>
                  <p className="text-[13px] text-on-primary-container">
                    Egy kattintással megoszthatja a munkavállalókkal.
                  </p>
                </div>

                <div className="relative z-10 bg-primary/40 rounded-lg p-4 flex items-start gap-2.5">
                  <Info className="w-5 h-5 text-primary-fixed shrink-0 mt-0.5" />
                  <span className="text-[13px] text-primary-fixed">
                    Az oktató diasor és a Vidd magaddal kártyák (PDF) megjelennek
                    a munkavállalóknál. A záró teszt nem, mert a megoldókulcsot
                    tartalmazza.
                  </span>
                </div>

                <div className="relative z-10">
                  <button
                    type="button"
                    disabled={
                      updating || Boolean(activeCase.megosztva_munkavallaloknak)
                    }
                    onClick={handleShareWithEmployees}
                    className={`w-full py-3.5 px-6 rounded-lg transition-all shadow-sm flex items-center justify-center gap-2 font-display text-base font-semibold cursor-pointer disabled:cursor-default ${
                      activeCase.megosztva_munkavallaloknak
                        ? 'bg-primary-fixed text-on-primary-fixed'
                        : 'bg-secondary-container text-on-secondary-container hover:bg-secondary'
                    }`}
                  >
                    <Send className="w-5 h-5" />
                    <span>
                      {activeCase.megosztva_munkavallaloknak
                        ? 'Megosztva a munkavállalókkal'
                        : 'Megosztom a munkavállalókkal'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Employee Completion Summary */}
          <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    04 / Összesítés
                  </span>
                  <h3 className="font-display text-base font-semibold text-on-surface">
                    Munkavállalói visszaigazolások állapota
                  </h3>
                </div>
              </div>

              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="font-display text-xl font-semibold text-secondary">
                  {empStats.done}
                </span>
                <span className="text-base font-medium text-on-surface-variant">
                  / {empStats.total} munkavállaló igazolta vissza az oktatást
                </span>
              </div>
            </div>

            <div className="w-full h-3 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary-container rounded-full transition-all duration-500"
                style={{ width: `${empStats.pct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1 tabular-nums">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary-container" />
                  <span className="text-[13px] text-on-surface-variant">
                    Visszaigazolva:{' '}
                    <strong className="text-on-surface">
                      {empStats.done} fő
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-surface-container-highest" />
                  <span className="text-[13px] text-on-surface-variant">
                    Hátralévő:{' '}
                    <strong className="text-on-surface">
                      {empStats.pending} fő
                    </strong>
                  </span>
                </div>
              </div>
              <span className="text-xs font-medium text-on-surface-variant">
                {empStats.pct}% teljesítve
              </span>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
