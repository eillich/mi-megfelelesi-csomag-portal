import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Files,
  Package,
  Presentation,
  User,
} from 'lucide-react';
import {
  CUSTOM_ADVICE_WARNING,
  FIXED_MATERIALS,
  LINK_MISSING_MESSAGE,
  MaterialConfigItem,
} from '../config/materials';
import { approveCasePackage } from '../services/casesService';
import { HelyzetekMap, STATUS_LABELS, UgyWithEmployees } from '../types';

interface PackageApprovalViewProps {
  caseData: UgyWithEmployees;
  onBackToClassification: () => void;
  onApproved: (companyName: string) => void;
  onNotify: (msg: string) => void;
}

export const PackageApprovalView: React.FC<PackageApprovalViewProps> = ({
  caseData,
  onBackToClassification,
  onApproved,
  onNotify,
}) => {
  const [approving, setApproving] = useState(false);
  const isLocked = caseData.allapot === 'lezarva';

  const packageMaterials = useMemo(() => {
    return FIXED_MATERIALS.filter((mat) => {
      if (mat.code === 'A' || mat.code === 'B') return true;
      const key = mat.code.toLowerCase() as keyof HelyzetekMap;
      return Boolean(caseData.helyzetek[key]);
    });
  }, [caseData.helyzetek]);

  const activeCount = packageMaterials.filter((m) => !m.inactive).length;

  const handleMaterialClick = (mat: MaterialConfigItem) => {
    if (mat.inactive) return;
    if (!mat.link || mat.link === 'LINK_KESOBB') {
      onNotify(LINK_MISSING_MESSAGE);
      return;
    }
  };

  const handleApprove = async () => {
    if (isLocked) return;
    setApproving(true);
    try {
      await approveCasePackage(caseData.id);
      onApproved(caseData.ceg_nev);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Hiba történt a csomag jóváhagyásakor.';
      onNotify(msg);
    } finally {
      setApproving(false);
    }
  };

  const getMaterialIcon = (mat: MaterialConfigItem) => {
    if (mat.inactive) {
      return (
        <div className="w-9 h-9 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center shrink-0">
          <Clock className="w-5 h-5" />
        </div>
      );
    }
    if (mat.clientFormat === 'PowerPoint') {
      return (
        <div className="w-9 h-9 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
          <Presentation className="w-5 h-5" />
        </div>
      );
    }
    if (mat.clientFormat === 'PDF') {
      return (
        <div className="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center shrink-0">
          <FileText className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
        <FileText className="w-5 h-5" />
      </div>
    );
  };

  const getFormatBadgeClass = (format?: string) => {
    if (format === 'PowerPoint') {
      return 'bg-tertiary-fixed text-on-tertiary-fixed';
    }
    if (format === 'PDF') {
      return 'bg-error-container text-on-error-container';
    }
    if (format === 'hamarosan') {
      return 'bg-surface-container text-on-surface-variant';
    }
    return 'bg-secondary-fixed text-on-secondary-fixed';
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header Card */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-primary-fixed/30 pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-[11px] font-semibold uppercase tracking-wider">
              Csomag és jóváhagyás
            </span>
            <span className="text-xs font-medium text-on-surface-variant">
              / Utolsó lépés a kiadás előtt
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{STATUS_LABELS[caseData.allapot]}</span>
          </span>
        </div>

        <div className="relative z-10">
          <h1 className="font-display text-2xl font-semibold text-on-surface tracking-[-0.015em]">
            {caseData.ceg_nev} – {caseData.ugyszam}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1 max-w-2xl">
            Az alábbi összeállított megfelelési csomag tartalmazza az ügyfél
            számára előkészített összes dokumentumot.
          </p>
        </div>

        {caseData.helyzetek.d && (
          <div className="relative z-10 rounded-xl bg-error-container text-on-error-container px-4 py-3 flex items-center gap-2.5 text-sm font-medium">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{CUSTOM_ADVICE_WARNING}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-6 pt-2 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-on-surface-variant">
                Címzett
              </div>
              <div className="text-sm font-medium text-on-surface">
                Ügyfél ({caseData.ceg_nev})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-primary">
              <Files className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold text-on-surface-variant">
                Dokumentumok száma
              </div>
              <div className="text-sm font-medium text-on-surface tabular-nums">
                {activeCount} db összeállított anyag
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Materials Table */}
      <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-surface-container-low flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            <h2 className="font-display text-base font-semibold text-on-surface">
              Összeállított megfelelési anyagok
            </h2>
          </div>
          <span className="text-xs font-medium text-on-surface-variant">
            Kattintson a sorokra a megnyitáshoz
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container text-on-surface-variant">
                <th className="py-3 px-6 text-xs font-medium uppercase tracking-wider">
                  Név
                </th>
                <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider">
                  Jel
                </th>
                <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider">
                  Formátum
                </th>
                <th className="py-3 px-4 text-xs font-medium uppercase tracking-wider">
                  Címzett
                </th>
                <th className="py-3 px-6 text-xs font-medium uppercase tracking-wider text-right">
                  Művelet
                </th>
              </tr>
            </thead>
            <tbody className="bg-surface-container-lowest">
              {packageMaterials.map((mat) => (
                <tr
                  key={mat.id}
                  onClick={() => handleMaterialClick(mat)}
                  className={
                    mat.inactive
                      ? 'opacity-60 bg-surface-container-low/40'
                      : 'group cursor-pointer hover:bg-surface-container-low transition-colors'
                  }
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      {getMaterialIcon(mat)}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-semibold ${
                            mat.inactive
                              ? 'text-on-surface-variant'
                              : 'text-on-surface group-hover:text-secondary transition-colors'
                          }`}
                        >
                          {mat.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg bg-surface-container text-sm font-semibold ${
                        mat.inactive
                          ? 'text-on-surface-variant'
                          : 'text-on-surface'
                      }`}
                    >
                      {mat.code}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${getFormatBadgeClass(
                        mat.clientFormat
                      )}`}
                    >
                      {mat.clientFormat}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center gap-1 text-sm text-on-surface-variant">
                      <User className="w-4 h-4" />
                      <span>Ügyfél</span>
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {mat.inactive ? (
                      <span className="text-on-surface-variant text-xs font-medium italic">
                        —
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMaterialClick(mat);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-secondary hover:bg-secondary-fixed/50 text-xs font-medium transition-colors cursor-pointer"
                      >
                        <span>{mat.clientActionLabel || 'Megnyitás'}</span>
                        {mat.clientActionLabel === 'Letöltés' ? (
                          <Download className="w-4 h-4" />
                        ) : (
                          <ExternalLink className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <section className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="button"
          onClick={onBackToClassification}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low text-sm font-medium transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Vissza a minősítéshez</span>
        </button>

        <button
          type="button"
          disabled={approving || isLocked}
          onClick={handleApprove}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary shadow-sm hover:bg-primary-container text-sm font-medium transition-colors cursor-pointer disabled:opacity-60"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>
            {approving
              ? 'Jóváhagyás…'
              : 'Jóváhagyom és kiadom az ügyfélnek'}
          </span>
        </button>
      </section>
    </div>
  );
};
