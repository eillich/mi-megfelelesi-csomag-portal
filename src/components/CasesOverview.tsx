import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Archive,
  ArrowRight,
  CheckCircle2,
  Database,
  FolderOpen,
  PlusCircle,
  Search,
  SearchX,
} from 'lucide-react';
import {
  CaseStatus,
  STATUS_LABELS,
  UgyWithEmployees,
  ViewId,
} from '../types';
import { getCompanyInitials } from '../utils/dates';

interface CasesOverviewProps {
  cases: UgyWithEmployees[];
  loading: boolean;
  onNewCase: () => void;
  onOpenCase: (caseId: string, targetView: ViewId) => void;
  onLoadDemoData: () => Promise<void>;
}

const STATUS_FILTERS: { label: string; value: 'all' | CaseStatus }[] = [
  { label: 'Összes', value: 'all' },
  { label: 'Minősítésre vár', value: 'minositesre_var' },
  { label: 'Jóváhagyásra vár', value: 'jovahagyasra_var' },
  { label: 'Kiadva az ügyfélnek', value: 'kiadva_az_ugyfelnek' },
  { label: 'Lezárva', value: 'lezarva' },
];

export const CasesOverview: React.FC<CasesOverviewProps> = ({
  cases,
  loading,
  onNewCase,
  onOpenCase,
  onLoadDemoData,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | CaseStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingDemo, setLoadingDemo] = useState(false);

  const kpis = useMemo(() => {
    const activeCount = cases.length;
    const customAdviceCount = cases.filter((c) => c.helyzetek.d).length;
    const issuedCount = cases.filter(
      (c) => c.allapot === 'kiadva_az_ugyfelnek'
    ).length;
    const totalEmployees = cases.reduce(
      (acc, c) => acc + c.munkavallalok.length,
      0
    );
    const totalConfirmed = cases.reduce(
      (acc, c) => acc + c.munkavallalok.filter((e) => e.elvegezte).length,
      0
    );
    const percentage =
      totalEmployees > 0
        ? Math.round((totalConfirmed / totalEmployees) * 100)
        : 0;

    return {
      activeCount,
      issuedCount,
      customAdviceCount,
      totalConfirmed,
      totalEmployees,
      percentage,
    };
  }, [cases]);

  const filteredCases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesStatus =
        statusFilter === 'all' || c.allapot === statusFilter;
      const matchesSearch =
        q === '' ||
        c.ceg_nev.toLowerCase().includes(q) ||
        c.ugyszam.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [cases, statusFilter, searchQuery]);

  const getRowTargetView = (
    c: UgyWithEmployees
  ): { view: ViewId; label: string } => {
    switch (c.allapot) {
      case 'minositesre_var':
        return { view: 'classification', label: 'Minősítés' };
      case 'jovahagyasra_var':
        return { view: 'package-approval', label: 'Jóváhagyás' };
      case 'lezarva':
        return { view: 'case-details', label: 'Archívum' };
      case 'kiadva_az_ugyfelnek':
      default:
        return { view: 'case-details', label: 'Megnyitás' };
    }
  };

  const handleLoadDemo = async () => {
    setLoadingDemo(true);
    try {
      await onLoadDemoData();
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Top Action & Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant mb-1">
            MI-rendelet megfelelőség · Aktív portfólió
          </div>
          <h1 className="font-display text-[32px] leading-[40px] tracking-[-0.02em] font-semibold text-on-surface">
            Ügyek áttekintése
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNewCase}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary text-sm font-medium px-4 py-2 rounded-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Új ügy</span>
          </button>
        </div>
      </div>

      {/* Summary Bento Row */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-3 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-on-surface-variant">
              Összes aktív ügy
            </span>
            <span className="w-8 h-8 rounded-lg bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
              <FolderOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold text-on-surface tabular-nums">
              {kpis.activeCount}
            </span>
            <span className="text-[11px] font-semibold text-secondary tabular-nums">
              {kpis.issuedCount} kiadva az ügyfélnek
            </span>
          </div>
        </div>

        <div className="md:col-span-3 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-on-surface-variant">
              Egyedi tanácsadás
            </span>
            <span className="w-8 h-8 rounded-lg bg-error-container text-on-error-container flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="font-display text-2xl font-semibold text-on-surface tabular-nums">
              {kpis.customAdviceCount}
            </span>
            <span className="text-[11px] font-semibold text-on-error-container">
              {kpis.customAdviceCount > 0
                ? 'Egyedi tanácsadás szükséges'
                : 'Nincs függő egyedi eset'}
            </span>
          </div>
        </div>

        <div className="md:col-span-6 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex items-center justify-between gap-6">
          <div className="flex flex-col justify-between min-w-0">
            <span className="text-xs font-medium text-on-surface-variant">
              Munkavállalói oktatás összesítve
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold text-on-surface tabular-nums">
                {kpis.totalConfirmed} / {kpis.totalEmployees}
              </span>
              <span className="text-[13px] text-on-surface-variant tabular-nums">
                visszaigazolva ({kpis.percentage}%)
              </span>
            </div>
            <div className="mt-2.5 w-48 max-w-full h-2 bg-surface-container rounded-full overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all duration-500"
                style={{ width: `${kpis.percentage}%` }}
              />
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-4">
            <svg
              aria-hidden="true"
              className="w-16 h-16 -rotate-90 text-secondary"
              viewBox="0 0 36 36"
            >
              <circle
                cx="18"
                cy="18"
                fill="none"
                r="15.9155"
                stroke="currentColor"
                strokeOpacity="0.15"
                strokeWidth="3.5"
              />
              <circle
                cx="18"
                cy="18"
                fill="none"
                r="15.9155"
                stroke="currentColor"
                strokeDasharray={`${kpis.percentage}, 100`}
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Állapot szűrők"
        >
          {STATUS_FILTERS.map((f) => {
            const isActive = statusFilter === f.value;
            const label =
              f.value === 'all' ? `${f.label} (${cases.length})` : f.label;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`text-xs font-medium px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Keresés cég vagy ügyszám alapján…"
            className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant text-[13px] pl-9 pr-4 py-2 rounded-lg focus:outline-none focus:bg-surface-container transition-colors"
          />
        </div>
      </div>

      {/* Main Cases Table or Empty State */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 flex flex-col gap-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-14 rounded-lg bg-surface-container-low animate-pulse"
              />
            ))}
          </div>
        ) : cases.length === 0 ? (
          <div className="py-14 px-6 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary-fixed text-on-primary-fixed flex items-center justify-center">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div className="font-display text-lg font-semibold text-on-surface">
              Még nincs rögzített ügy
            </div>
            <p className="text-sm text-on-surface-variant max-w-md">
              Hozzon létre egy új ügyet, vagy töltse be a két kitalált demóügyet
              az induláshoz.
            </p>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={loadingDemo}
                onClick={handleLoadDemo}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-secondary hover:bg-secondary/90 text-on-secondary text-sm font-medium shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <Database className="w-4 h-4" />
                <span>
                  {loadingDemo
                    ? 'Demóadatok betöltése…'
                    : 'Demóadatok betöltése'}
                </span>
              </button>
              <button
                type="button"
                onClick={onNewCase}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-medium transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Új ügy létrehozása</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low">
                    <th className="py-4 px-6 text-xs font-medium text-on-surface-variant uppercase tracking-wider">
                      Cég
                    </th>
                    <th className="py-4 px-6 text-xs font-medium text-on-surface-variant uppercase tracking-wider">
                      Ügyszám
                    </th>
                    <th className="py-4 px-6 text-xs font-medium text-on-surface-variant uppercase tracking-wider">
                      Állapot
                    </th>
                    <th className="py-4 px-6 text-xs font-medium text-on-surface-variant uppercase tracking-wider">
                      Oktatás
                    </th>
                    <th className="py-4 px-6 text-xs font-medium text-on-surface-variant uppercase tracking-wider">
                      Felülvizsgálat dátuma
                    </th>
                    <th className="py-4 px-6 text-xs font-medium text-on-surface-variant uppercase tracking-wider text-right">
                      Művelet
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.map((c, idx) => {
                    const action = getRowTargetView(c);
                    const totalEmp = c.munkavallalok.length;
                    const doneEmp = c.munkavallalok.filter(
                      (e) => e.elvegezte
                    ).length;
                    const pct =
                      totalEmp > 0 ? Math.round((doneEmp / totalEmp) * 100) : 0;

                    const avatarClass = c.helyzetek.d
                      ? 'bg-error-container text-on-error-container'
                      : c.allapot === 'kiadva_az_ugyfelnek'
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : c.allapot === 'jovahagyasra_var'
                      ? 'bg-primary-fixed text-on-primary-fixed'
                      : 'bg-surface-container-highest text-on-surface';

                    return (
                      <tr
                        key={c.id}
                        onClick={() => onOpenCase(c.id, action.view)}
                        className={`cursor-pointer transition-colors hover:bg-surface-container-low/60 ${
                          idx % 2 === 1 ? 'bg-surface-container-low/30' : ''
                        }`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-medium shrink-0 ${avatarClass}`}
                            >
                              {getCompanyInitials(c.ceg_nev)}
                            </div>
                            <div className="min-w-0">
                              <div className="font-display text-sm font-semibold text-on-surface truncate">
                                {c.ceg_nev}
                              </div>
                              <div className="text-[13px] text-on-surface-variant truncate">
                                {c.ugyfel_nev} ·{' '}
                                <span className="tabular-nums">{totalEmp}</span>{' '}
                                fő
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6 font-mono text-[13px] font-medium text-on-surface whitespace-nowrap tabular-nums">
                          {c.ugyszam}
                        </td>

                        <td className="py-4 px-6">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {c.allapot === 'kiadva_az_ugyfelnek' && (
                              <span className="inline-flex items-center gap-1.5 bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap">
                                <span>{STATUS_LABELS[c.allapot]}</span>
                              </span>
                            )}
                            {c.allapot === 'minositesre_var' && (
                              <span className="inline-flex items-center gap-1.5 bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap">
                                <span>{STATUS_LABELS[c.allapot]}</span>
                              </span>
                            )}
                            {c.allapot === 'jovahagyasra_var' && (
                              <span className="inline-flex items-center gap-1.5 bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap">
                                <span>{STATUS_LABELS[c.allapot]}</span>
                              </span>
                            )}
                            {c.allapot === 'lezarva' && (
                              <span className="inline-flex items-center gap-1.5 bg-primary-fixed text-on-primary-fixed text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{STATUS_LABELS[c.allapot]}</span>
                              </span>
                            )}
                            {c.helyzetek.d && (
                              <span className="inline-flex items-center gap-1 bg-error-container text-on-error-container text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Egyedi tanácsadás szükséges</span>
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-4 px-6 min-w-[200px]">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center justify-between text-[13px] tabular-nums">
                              <span
                                className={
                                  c.megosztva_munkavallaloknak
                                    ? 'text-on-surface font-medium'
                                    : 'text-on-surface-variant'
                                }
                              >
                                {c.megosztva_munkavallaloknak
                                  ? `${doneEmp}/${totalEmp} elvégezte`
                                  : c.allapot === 'jovahagyasra_var'
                                  ? 'Előkészítés alatt'
                                  : 'Még nem indult'}
                              </span>
                              <span
                                className={
                                  pct === 100
                                    ? 'text-primary font-medium'
                                    : 'text-on-surface-variant'
                                }
                              >
                                {pct}%
                              </span>
                            </div>
                            <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  pct === 100
                                    ? 'bg-primary'
                                    : pct > 0
                                    ? 'bg-secondary'
                                    : 'bg-outline-variant'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6 text-sm text-on-surface-variant whitespace-nowrap tabular-nums">
                          {c.felulvizsgalat_datuma || '—'}
                        </td>

                        <td className="py-4 px-6 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenCase(c.id, action.view);
                            }}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                              c.allapot === 'lezarva'
                                ? 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                                : 'text-secondary hover:text-on-secondary-fixed-variant hover:bg-secondary-fixed/50'
                            }`}
                          >
                            <span>{action.label}</span>
                            {c.allapot === 'lezarva' ? (
                              <Archive className="w-4 h-4" />
                            ) : (
                              <ArrowRight className="w-4 h-4" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredCases.length === 0 && (
              <div className="py-12 px-6 text-center flex flex-col items-center">
                <SearchX className="w-10 h-10 text-on-surface-variant mb-2" />
                <div className="font-display text-base font-semibold text-on-surface">
                  Nincs a szűrésnek megfelelő ügy
                </div>
                <div className="text-[13px] text-on-surface-variant mt-1">
                  Próbáljon meg más keresőkifejezést vagy állapotjelzőt
                  választani.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-sm font-medium text-on-surface transition-colors cursor-pointer"
                >
                  Szűrők visszaállítása
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
