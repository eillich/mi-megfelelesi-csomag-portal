import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  PlusCircle,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { createCaseWithEmployees } from '../services/casesService';

interface NewCaseFormProps {
  ugyvedUid: string;
  onBack: () => void;
  onCreated: (caseId: string, companyName: string, caseNumber: string) => void;
  onNotify: (msg: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function extractEmailsFromCsvText(rawText: string): string {
  const lines = rawText.split(/\r?\n/);
  const extracted: string[] = [];
  const allNonEmpty: string[] = [];

  for (const line of lines) {
    const cells = line
      .split(/[,;\t]+/)
      .map((cell) => cell.replace(/^["'\s]+|["'\s]+$/g, '').trim())
      .filter((cell) => cell.length > 0);

    for (const cell of cells) {
      allNonEmpty.push(cell);
      if (cell.includes('@')) {
        extracted.push(cell);
      }
    }
  }

  return (extracted.length > 0 ? extracted : allNonEmpty).join('\n');
}

export const NewCaseForm: React.FC<NewCaseFormProps> = ({
  ugyvedUid,
  onBack,
  onCreated,
  onNotify,
}) => {
  const [companyName, setCompanyName] = useState('');
  const [caseNumber, setCaseNumber] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [rawEmployees, setRawEmployees] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const analysis = useMemo(() => {
    const tokens = rawEmployees
      .split(/[\n,;]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const seen = new Set<string>();
    const valid: string[] = [];
    const invalid: string[] = [];
    let duplicates = 0;

    for (const token of tokens) {
      const lower = token.toLowerCase();
      if (!EMAIL_REGEX.test(lower)) {
        invalid.push(token);
      } else if (seen.has(lower)) {
        duplicates++;
      } else {
        seen.add(lower);
        valid.push(lower);
      }
    }

    const total = valid.length + invalid.length + duplicates;
    const validPct = total > 0 ? Math.round((valid.length / total) * 100) : 0;

    return { valid, invalid, duplicates, validPct };
  }, [rawEmployees]);

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = typeof ev.target?.result === 'string' ? ev.target.result : '';
      const extracted = extractEmailsFromCsvText(text);
      setRawEmployees(extracted);
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !companyName.trim() ||
      !caseNumber.trim() ||
      !clientName.trim() ||
      !clientEmail.trim()
    ) {
      setFormError('Kérjük, töltsön ki minden kötelező ügy- és ügyféladatot.');
      return;
    }

    if (!EMAIL_REGEX.test(clientEmail.trim().toLowerCase())) {
      setFormError('Kérjük, érvényes e-mail-címet adjon meg a cégvezetőhöz.');
      return;
    }

    setSubmitting(true);
    try {
      const newId = await createCaseWithEmployees({
        ceg_nev: companyName.trim(),
        ugyszam: caseNumber.trim(),
        ugyfel_nev: clientName.trim(),
        ugyfel_email: clientEmail.trim(),
        ugyved_uid: ugyvedUid,
        employeeEmails: analysis.valid,
      });
      onCreated(newId, companyName.trim(), caseNumber.trim());
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Hiba történt az ügy mentésekor.';
      setFormError(msg);
      onNotify(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-on-primary-container mb-1">
            Ügyek / Új ügy
          </div>
          <h1 className="font-display text-2xl font-semibold text-on-surface tracking-[-0.015em]">
            Új ügy létrehozása
          </h1>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-on-surface-variant hover:text-primary transition-colors cursor-pointer self-start md:self-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Vissza az ügyekhez</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-surface-container-lowest rounded-xl shadow-sm p-6 sm:p-8 flex flex-col gap-8"
        >
          {formError && (
            <div className="bg-error-container text-on-error-container rounded-xl p-4 flex items-center gap-2.5 text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <div className="flex items-center gap-2.5 mb-6">
              <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary text-xs font-medium flex items-center justify-center">
                1
              </span>
              <h2 className="font-display text-lg font-semibold text-on-surface">
                Ügyfél és ügyadatok
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="company-name"
                  className="text-sm font-medium text-on-surface"
                >
                  Cégnév
                </label>
                <input
                  id="company-name"
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="pl. Példa Kft."
                  className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="case-number"
                  className="text-sm font-medium text-on-surface"
                >
                  Ügyszám
                </label>
                <input
                  id="case-number"
                  type="text"
                  required
                  value={caseNumber}
                  onChange={(e) => setCaseNumber(e.target.value)}
                  placeholder="pl. MI-2026/016"
                  className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="client-name"
                  className="text-sm font-medium text-on-surface"
                >
                  Ügyfél (cégvezető) neve
                </label>
                <input
                  id="client-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="pl. Minta Péter"
                  className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="client-email"
                  className="text-sm font-medium text-on-surface"
                >
                  Ügyfél (cégvezető) e-mail-címe
                </label>
                <input
                  id="client-email"
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="pl. peter@pelda.example"
                  className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary text-xs font-medium flex items-center justify-center">
                  2
                </span>
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  Munkavállalók
                </h2>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-lg px-4 py-2 text-sm font-medium shadow-sm transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>CSV feltöltése</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleCsvUpload}
                  className="hidden"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <textarea
                rows={6}
                value={rawEmployees}
                onChange={(e) => setRawEmployees(e.target.value)}
                placeholder="Illessze be a munkavállalók e-mail-címeit (soronként vagy vesszővel elválasztva), vagy töltsön fel egy CSV-fájlt."
                className="w-full bg-surface-container-low text-on-surface placeholder:text-outline rounded-xl p-4 text-sm focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary/20 transition-all resize-y"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 bg-surface-container rounded-lg px-4 py-2.5">
                <div className="text-sm font-medium text-on-surface flex flex-wrap items-center gap-2 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-secondary" />
                    <span>{analysis.valid.length} cím felismerve</span>
                  </span>
                  <span className="text-outline">·</span>
                  <span
                    className={
                      analysis.invalid.length > 0
                        ? 'text-error font-medium'
                        : 'text-on-surface-variant'
                    }
                  >
                    {analysis.invalid.length} hibás formátumú
                  </span>
                  <span className="text-outline">·</span>
                  <span className="text-on-surface-variant">
                    {analysis.duplicates} ismétlődő
                  </span>
                </div>
                <span className="text-xs font-medium text-on-surface-variant">
                  Automatikus ellenőrzés
                </span>
              </div>

              {analysis.invalid.length > 0 && (
                <div className="bg-error-container text-on-error-container rounded-xl p-4 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      Hibás formátumú e-mail-címek (nem kerülnek rögzítésre)
                    </span>
                  </div>
                  <ul className="list-disc list-inside text-[13px] pl-1 flex flex-col gap-0.5">
                    {analysis.invalid.map((item, idx) => (
                      <li key={`${item}-${idx}`} className="font-mono">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-4 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 bg-primary-container hover:bg-primary text-on-primary rounded-lg px-6 py-2.5 text-sm font-medium shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {submitting ? 'Mentés folyamatban…' : 'Ügy létrehozása'}
              </span>
            </button>
          </div>
        </form>

        <aside className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-on-primary-container">
                Előnézet
              </span>
              <ShieldCheck className="w-5 h-5 text-secondary" />
            </div>

            <h3 className="font-display text-base font-semibold text-on-surface">
              Mindig a csomag része
            </h3>

            <div className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-on-surface-variant">
                  Érintett munkavállalók
                </span>
                <span className="font-display text-base font-semibold text-on-surface tabular-nums">
                  {analysis.valid.length} fő
                </span>
              </div>
              <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className="h-full bg-secondary rounded-full transition-all duration-300"
                  style={{ width: `${analysis.validPct}%` }}
                />
              </div>
              <span className="text-[11px] font-semibold text-on-surface-variant tabular-nums">
                {analysis.validPct}% érvényes cím azonosítva
              </span>
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
                <span className="text-[13px] text-on-surface">
                  A – Vezetői tájékoztató
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
                <span className="text-[13px] text-on-surface">
                  B – MI-jártasság: belső szabályzat (hamarosan) és alapoktatás
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
