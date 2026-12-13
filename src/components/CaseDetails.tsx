import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  GraduationCap,
  Mail,
  MailCheck,
  Package,
  Scale,
  Search,
  User,
  Users,
} from 'lucide-react';
import { CUSTOM_ADVICE_WARNING, LINK_MISSING_MESSAGE } from '../config/materials';
import { STATUS_LABELS, UgyWithEmployees, ViewId } from '../types';
import { formatDateHu } from '../utils/dates';

interface CaseDetailsProps {
  caseData: UgyWithEmployees;
  onBack: () => void;
  onNavigate: (view: ViewId) => void;
  onNotify: (msg: string) => void;
}

export const CaseDetails: React.FC<CaseDetailsProps> = ({
  caseData,
  onBack,
  onNavigate,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [empFilter, setEmpFilter] = useState<'all' | 'done' | 'pending'>('all');

  const steps = useMemo(() => {
    return [
      { label: 'Ügy létrehozva', date: formatDateHu(caseData.letrehozva) },
      { label: 'Minősítve', date: formatDateHu(caseData.minositve) },
      { label: 'Jóváhagyva', date: formatDateHu(caseData.jovahagyva) },
      {
        label: 'Ügyfél megkapta',
        date: formatDateHu(caseData.ugyfel_megkapta),
      },
      {
        label: 'Megosztva a munkavállalókkal',
        date: formatDateHu(caseData.megosztva_munkavallaloknak),
      },
    ];
  }, [caseData]);

  const completedStepsCount = useMemo(
    () => steps.filter((s) => s.date !== '—').length,
    [steps]
  );

  const progressLinePercent = useMemo(() => {
    if (completedStepsCount <= 1) return 0;
    return Math.round(((completedStepsCount - 1) / (steps.length - 1)) * 100);
  }, [completedStepsCount, steps.length]);

  const empStats = useMemo(() => {
    const total = caseData.munkavallalok.length;
    const done = caseData.munkavallalok.filter((e) => e.elvegezte).length;
    const pct = total > 0 ? Math.round((done / total) * 1000) / 10 : 0;
    const dashArray = 314;
    const dashOffset = dashArray - (dashArray * pct) / 100;
    return { total, done, pct, dashArray, dashOffset };
  }, [caseData.munkavallalok]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return caseData.munkavallalok.filter((e) => {
      const matchesSearch = q === '' || e.email.toLowerCase().includes(q);
      const matchesStatus =
        empFilter === 'all' ||
        (empFilter === 'done' && e.elvegezte) ||
        (empFilter === 'pending' && !e.elvegezte);
      return matchesSearch && matchesStatus;
    });
  }, [caseData.munkavallalok, searchQuery, empFilter]);

  const trainingChoiceLabel = useMemo(() => {
    if (!caseData.korabbi_oktatas) return 'Alapoktatás (a csomag része)';
    if (caseData.oktatasi_anyag === 'keri') return 'Kéri';
    if (caseData.oktatasi_anyag === 'nem_keri') return 'Nem kéri';
    return 'Még nem válaszolt';
  }, [caseData.korabbi_oktatas, caseData.oktatasi_anyag]);

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header Section */}
      <section className="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex flex-col gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary mr-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ügyek</span>
            </button>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-lg">
              Ügyszám: {caseData.ugyszam}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-secondary-fixed text-on-secondary-fixed px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{STATUS_LABELS[caseData.allapot]}</span>
            </span>
          </div>

          <h1 className="font-display text-[28px] sm:text-[32px] leading-[38px] font-semibold text-on-surface truncate">
            {caseData.ceg_nev}
          </h1>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-on-surface-variant text-sm">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-4 h-4 text-primary" />
              <span>
                Cégvezető:{' '}
                <strong className="font-semibold text-on-surface">
                  {caseData.ugyfel_nev}
                </strong>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-primary" />
              <span className="text-secondary">{caseData.ugyfel_email}</span>
            </span>
          </div>

          {caseData.helyzetek.d && (
            <div className="mt-2 inline-flex items-center gap-2 bg-error-container text-on-error-container px-3 py-1.5 rounded-lg text-xs font-semibold self-start">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{CUSTOM_ADVICE_WARNING}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {caseData.allapot !== 'lezarva' && (
            <button
              type="button"
              onClick={() => onNavigate('classification')}
              className="inline-flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Minősítés</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('package-approval')}
            className="inline-flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Package className="w-4 h-4" />
            <span>Csomag</span>
          </button>
          <button
            type="button"
            onClick={() => onNotify(LINK_MISSING_MESSAGE)}
            className="inline-flex items-center gap-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface text-sm font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Csomag letöltése</span>
          </button>
        </div>
      </section>

      {/* Horizontal 5-Step Timeline */}
      <section className="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-lg font-semibold text-on-surface">
            Folyamat állapota
          </h2>
          <span className="text-xs font-medium text-on-surface-variant tabular-nums">
            {completedStepsCount} / 5 lépés teljesítve
          </span>
        </div>

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="hidden md:block absolute top-5 left-6 right-6 h-1 bg-surface-container-high rounded-full z-0">
            <div
              className="h-full bg-secondary rounded-full transition-all duration-500"
              style={{ width: `${progressLinePercent}%` }}
            />
          </div>

          {steps.map((step) => {
            const done = step.date !== '—';
            return (
              <div
                key={step.label}
                className="relative z-10 flex md:flex-col items-center gap-3 md:gap-1.5 flex-1"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm ${
                    done
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  {done ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Clock className="w-5 h-5" />
                  )}
                </div>
                <div className="flex flex-col md:items-center md:text-center">
                  <span
                    className={`text-sm font-medium ${
                      done ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {step.label}
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                    {done ? step.date : 'Függőben'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Client Status + Completion Ring */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-lg font-semibold text-on-surface">
              Ügyfél állapota
            </h2>
            <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
              Felülvizsgálat: {caseData.felulvizsgalat_datuma || '—'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-surface-container-low rounded-xl p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <MailCheck className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-on-surface-variant">
                  Megkapta
                </span>
                <span className="font-display text-base font-semibold text-on-surface mt-1">
                  {caseData.ugyfel_megkapta ? 'Igen' : 'Függőben'}
                </span>
                <span className="text-[13px] text-on-surface-variant tabular-nums">
                  {formatDateHu(caseData.ugyfel_megkapta)}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <Eye className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-on-surface-variant">
                  Elolvasta
                </span>
                <span className="font-display text-base font-semibold text-on-surface mt-1">
                  {caseData.ugyfel_elolvasta ? 'Igen' : 'Függőben'}
                </span>
                <span className="text-[13px] text-on-surface-variant tabular-nums">
                  {formatDateHu(caseData.ugyfel_elolvasta)}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-on-surface-variant">
                  Oktatási anyag
                </span>
                <span className="font-display text-base font-semibold text-on-surface mt-1">
                  {trainingChoiceLabel}
                </span>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-medium text-on-surface-variant">
                  Megosztva a munkavállalókkal
                </span>
                <span className="font-display text-base font-semibold text-on-surface mt-1">
                  {caseData.megosztva_munkavallaloknak ? 'Igen' : 'Még nem'}
                </span>
                <span className="text-[13px] text-on-surface-variant tabular-nums">
                  {caseData.megosztva_munkavallaloknak
                    ? `${formatDateHu(caseData.megosztva_munkavallaloknak)} (${empStats.total} fő)`
                    : `${empStats.total} fő várakozik`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Completion Ring Card */}
        <div className="lg:col-span-4 bg-primary-container text-on-primary rounded-xl p-6 sm:p-8 shadow-sm flex flex-col items-center justify-center text-center gap-4">
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
              <circle
                className="text-primary/40"
                cx="60"
                cy="60"
                fill="none"
                r="50"
                stroke="currentColor"
                strokeWidth="10"
              />
              <circle
                className="text-secondary-fixed transition-all duration-700"
                cx="60"
                cy="60"
                fill="none"
                r="50"
                stroke="currentColor"
                strokeDasharray={empStats.dashArray}
                strokeDashoffset={empStats.dashOffset}
                strokeLinecap="round"
                strokeWidth="10"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
              <span className="font-display text-2xl font-semibold text-on-primary">
                {String(empStats.pct).replace('.', ',')}%
              </span>
              <span className="text-[11px] font-semibold text-on-primary-container">
                {empStats.done} / {empStats.total} fő
              </span>
            </div>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-on-primary">
              Visszaigazolási arány
            </h3>
            <p className="text-[13px] text-on-primary-container mt-1">
              {empStats.done} munkavállaló már elvégezte az oktatást.
            </p>
          </div>
        </div>
      </section>

      {/* Employees Table */}
      <section className="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-on-surface">
              Munkavállalói visszaigazolások
            </h2>
            <p className="text-[13px] text-on-surface-variant mt-1">
              A munkavállalók egyéni teljesítési státusza és visszaigazolási
              dátuma.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Keresés e-mail-címre…"
                className="w-full sm:w-64 bg-surface-container-low text-on-surface placeholder:text-on-surface-variant text-sm pl-9 pr-4 py-2 rounded-lg focus:outline-none focus:bg-surface-container transition-colors"
              />
            </div>
            <div
              role="group"
              aria-label="Állapot szerinti szűrő"
              className="inline-flex bg-surface-container-low p-1 rounded-lg gap-1"
            >
              {(
                [
                  { id: 'all', label: 'Mind' },
                  { id: 'done', label: 'Elvégezte' },
                  { id: 'pending', label: 'Még nem' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setEmpFilter(item.id)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    empFilter === item.id
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl bg-surface-container-low">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container text-on-surface-variant text-xs font-medium">
                <th className="py-3.5 px-6">E-mail-cím</th>
                <th className="py-3.5 px-6">Állapot</th>
                <th className="py-3.5 px-6">Dátum</th>
              </tr>
            </thead>
            <tbody className="text-sm text-on-surface">
              {filteredEmployees.map((emp) => (
                <tr
                  key={emp.id}
                  className="bg-surface-container-lowest hover:bg-surface-container-low transition-colors"
                >
                  <td className="py-3.5 px-6 font-medium">{emp.email}</td>
                  <td className="py-3.5 px-6">
                    {emp.elvegezte ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-secondary-fixed text-on-secondary-fixed px-2.5 py-1 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Elvégezte</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-tertiary-fixed text-on-tertiary-fixed px-2.5 py-1 rounded-lg">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Még nem</span>
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-6 text-on-surface-variant tabular-nums">
                    {formatDateHu(emp.elvegzes_datuma)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredEmployees.length === 0 && (
            <div className="py-8 text-center text-sm text-on-surface-variant">
              Nincs a keresési feltételeknek megfelelő munkavállaló.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
