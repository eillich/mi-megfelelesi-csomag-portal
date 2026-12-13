import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  Info,
  Layers,
  Presentation,
  Verified,
} from 'lucide-react';
import {
  FIXED_MATERIALS,
  LINK_MISSING_MESSAGE,
  MaterialConfigItem,
} from '../config/materials';
import { markEmployeeCompleted } from '../services/casesService';
import { UgyWithEmployees } from '../types';
import { formatDateHu } from '../utils/dates';

interface EmployeePreviewProps {
  cases: UgyWithEmployees[];
  selectedCaseId: string;
  onSelectCase: (id: string) => void;
  onNotify: (msg: string) => void;
}

export const EmployeePreview: React.FC<EmployeePreviewProps> = ({
  cases,
  selectedCaseId,
  onSelectCase,
  onNotify,
}) => {
  const [completing, setCompleting] = useState(false);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) || cases[0] || null,
    [cases, selectedCaseId]
  );

  const [selectedEmpId, setSelectedEmpId] = useState<string>('');

  useEffect(() => {
    if (!activeCase || activeCase.munkavallalok.length === 0) {
      setSelectedEmpId('');
      return;
    }
    const stillValid = activeCase.munkavallalok.some(
      (e) => e.id === selectedEmpId
    );
    if (!stillValid) {
      const firstPending =
        activeCase.munkavallalok.find((e) => !e.elvegezte) ||
        activeCase.munkavallalok[0];
      setSelectedEmpId(firstPending.id);
    }
  }, [activeCase, selectedEmpId]);

  const selectedEmployee = useMemo(
    () =>
      activeCase?.munkavallalok.find((e) => e.id === selectedEmpId) || null,
    [activeCase, selectedEmpId]
  );

  const isShared = Boolean(
    activeCase &&
      activeCase.megosztva_munkavallaloknak &&
      !(activeCase.korabbi_oktatas && activeCase.oktatasi_anyag === 'nem_keri')
  );

  const employeeMaterials = useMemo(
    () => FIXED_MATERIALS.filter((m) => m.visibleToEmployee),
    []
  );

  const handleOpenMaterial = (mat: MaterialConfigItem) => {
    if (!mat.link || mat.link === 'LINK_KESOBB') {
      onNotify(LINK_MISSING_MESSAGE);
    }
  };

  const handleConfirmCompletion = async () => {
    if (!activeCase || !selectedEmployee || selectedEmployee.elvegezte) return;
    setCompleting(true);
    try {
      const closedNow = await markEmployeeCompleted(
        activeCase.id,
        selectedEmployee.id,
        activeCase.allapot
      );
      if (closedNow) {
        onNotify(
          'Minden munkavállaló elvégezte az oktatást – az ügy állapota Lezárva.'
        );
      } else {
        onNotify('Oktatás elvégzése rögzítve.');
      }
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Nem sikerült menteni a teljesítést.'
      );
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Preview Banner */}
      <div className="w-full bg-secondary-fixed text-on-secondary-fixed px-6 py-3 rounded-xl mb-8 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-2.5">
          <Eye className="w-5 h-5 text-secondary shrink-0" />
          <span className="text-sm font-semibold">
            Előnézet: így látja a munkavállaló
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {cases.length > 0 && activeCase && (
            <select
              aria-label="Ügy kiválasztása"
              value={activeCase.id}
              onChange={(e) => onSelectCase(e.target.value)}
              className="bg-surface-container-lowest text-on-surface text-xs font-medium px-3 py-1.5 rounded-lg border border-outline-variant/40 focus:outline-none cursor-pointer"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.ceg_nev} ({c.ugyszam})
                </option>
              ))}
            </select>
          )}
          {activeCase && activeCase.munkavallalok.length > 0 && (
            <select
              aria-label="Munkavállaló kiválasztása"
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              className="bg-surface-container-lowest text-on-surface text-xs font-medium px-3 py-1.5 rounded-lg border border-outline-variant/40 focus:outline-none cursor-pointer"
            >
              {activeCase.munkavallalok.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.email} {emp.elvegezte ? '(elvégezte)' : '(függőben)'}
                </option>
              ))}
            </select>
          )}
          <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 bg-surface-container-lowest/70 rounded-lg text-on-secondary-fixed-variant">
            Munkavállalói nézet
          </span>
        </div>
      </div>

      {!activeCase ? (
        <div className="w-full max-w-xl mx-auto bg-surface-container-lowest rounded-xl p-8 shadow-sm text-center text-sm text-on-surface-variant">
          Még nincs rögzített ügy az előnézethez.
        </div>
      ) : (
        <div className="w-full max-w-xl mx-auto flex flex-col gap-6 pb-8">
          {/* Course Header Card */}
          <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-primary-fixed/30 rounded-full -mr-12 -mt-12 blur-2xl pointer-events-none" />
            <div className="relative z-10 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-[11px] font-semibold uppercase tracking-wider">
                  Alapoktatás · kb. 37 perc
                </span>
              </div>
              <h1 className="font-display text-[32px] leading-[40px] font-semibold text-on-surface tracking-tight mt-1">
                MI-jártassági alapoktatás
              </h1>
              <p className="text-sm text-on-surface-variant mt-1">
                Alapképzés minden munkavállalónak – biztonságos, jogszerű és
                felelős MI-használat
              </p>
            </div>
          </div>

          {!isShared ? (
            <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm flex items-start gap-3">
              <Info className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
              <p className="text-sm font-medium text-on-surface">
                Az oktatási anyagot az ügyfél még nem osztotta meg.
              </p>
            </div>
          ) : (
            <>
              {/* Materials Section (Strictly only Diasor PDF + Vidd magaddal kártyák PDF; NEVER Záró teszt) */}
              <div className="flex flex-col gap-4">
                <div className="px-1 flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-on-surface-variant">
                    Oktatási anyagok
                  </span>
                  <span className="text-[11px] font-semibold text-on-surface-variant">
                    {employeeMaterials.length} dokumentum
                  </span>
                </div>

                {employeeMaterials.map((mat) => {
                  const isDiasor = mat.id === 'b-oktato-diasor';
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => handleOpenMaterial(mat)}
                      className="group bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-6 shadow-sm transition-all duration-200 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isDiasor
                              ? 'bg-primary-fixed text-on-primary-fixed group-hover:bg-primary group-hover:text-on-primary'
                              : 'bg-secondary-fixed text-on-secondary-fixed group-hover:bg-secondary group-hover:text-on-secondary'
                          }`}
                        >
                          {isDiasor ? (
                            <Presentation className="w-6 h-6" />
                          ) : (
                            <Layers className="w-6 h-6" />
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="font-display text-base font-semibold text-on-surface truncate">
                            {mat.employeeLabel || mat.name}
                          </span>
                        </div>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center shrink-0 text-on-surface-variant group-hover:bg-secondary group-hover:text-on-secondary transition-colors">
                        {isDiasor ? (
                          <ExternalLink className="w-5 h-5" />
                        ) : (
                          <Download className="w-5 h-5" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Action & Confirmation Section */}
              <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm flex flex-col gap-4 mt-1">
                {!selectedEmployee ? (
                  <p className="text-sm text-on-surface-variant">
                    Ehhez az ügyhöz nincs rögzített munkavállaló.
                  </p>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={selectedEmployee.elvegezte || completing}
                      onClick={handleConfirmCompletion}
                      className={`w-full py-3.5 px-6 rounded-lg font-display text-base font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-sm ${
                        selectedEmployee.elvegezte
                          ? 'bg-surface-container-high text-on-surface-variant cursor-default'
                          : 'bg-primary-container hover:bg-primary text-on-primary cursor-pointer active:scale-[0.99]'
                      }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      <span>
                        {selectedEmployee.elvegezte
                          ? 'Oktatás elvégezve'
                          : completing
                          ? 'Mentés…'
                          : 'Elvégeztem az oktatást'}
                      </span>
                    </button>

                    {selectedEmployee.elvegezte && (
                      <div className="w-full rounded-lg bg-primary-fixed text-on-primary-fixed px-4 py-4 flex items-center gap-3">
                        <Verified className="w-5 h-5 text-secondary shrink-0" />
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold tabular-nums">
                            Oktatás elvégzése visszaigazolva:{' '}
                            {formatDateHu(selectedEmployee.elvegzes_datuma)}
                          </span>
                          <span className="text-[13px] text-on-primary-fixed-variant">
                            Köszönjük! A teljesítés rögzítésre került a
                            megfelelőségi nyilvántartásban.
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
