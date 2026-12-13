import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  onSnapshot,
  query,
  Unsubscribe,
  where,
} from 'firebase/firestore';
import { Info } from 'lucide-react';
import {
  auth,
  db,
  signInWithGoogle,
  signOutLawyer,
  testFirestoreConnection,
} from './firebase';
import { loadDemoDataForLawyer } from './services/casesService';
import { MunkavallaloDoc, UgyDoc, UgyWithEmployees, ViewId } from './types';
import { handleFirestoreError, OperationType } from './utils/firestoreErrors';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { LoginScreen } from './components/LoginScreen';
import { CasesOverview } from './components/CasesOverview';
import { NewCaseForm } from './components/NewCaseForm';
import { CaseDetails } from './components/CaseDetails';
import { ClassificationView } from './components/ClassificationView';
import { PackageApprovalView } from './components/PackageApprovalView';
import { ClientPreview } from './components/ClientPreview';
import { EmployeePreview } from './components/EmployeePreview';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [caseDocs, setCaseDocs] = useState<UgyDoc[]>([]);
  const [employeesByCase, setEmployeesByCase] = useState<
    Record<string, MunkavallaloDoc[]>
  >({});
  const [casesLoading, setCasesLoading] = useState(true);

  const [activeView, setActiveView] = useState<ViewId>('cases');
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setCaseDocs([]);
        setEmployeesByCase({});
        setCasesLoading(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) return;
    setCasesLoading(true);
    const q = query(
      collection(db, 'ugyek'),
      where('ugyved_uid', '==', user.uid)
    );
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const docs: UgyDoc[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ceg_nev: data.ceg_nev || '',
            ugyszam: data.ugyszam || '',
            ugyfel_nev: data.ugyfel_nev || '',
            ugyfel_email: data.ugyfel_email || '',
            ugyved_uid: data.ugyved_uid || '',
            allapot: data.allapot || 'minositesre_var',
            leiras: data.leiras || '',
            javaslatok: Array.isArray(data.javaslatok) ? data.javaslatok : [],
            helyzetek: data.helyzetek || {
              c1: false,
              c2: false,
              c3: false,
              c4: false,
              d: false,
            },
            korabbi_oktatas: Boolean(data.korabbi_oktatas),
            felulvizsgalat_datuma: data.felulvizsgalat_datuma || '',
            letrehozva: data.letrehozva || null,
            minositve: data.minositve || null,
            jovahagyva: data.jovahagyva || null,
            ugyfel_megkapta: data.ugyfel_megkapta || null,
            ugyfel_elolvasta: data.ugyfel_elolvasta || null,
            oktatasi_anyag: data.oktatasi_anyag ?? null,
            megosztva_munkavallaloknak: data.megosztva_munkavallaloknak || null,
          };
        });

        docs.sort((a, b) => {
          const tA = a.letrehozva?.toMillis() ?? 0;
          const tB = b.letrehozva?.toMillis() ?? 0;
          return tB - tA;
        });

        setCaseDocs(docs);
        setCasesLoading(false);
      },
      (error) => {
        setCasesLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'ugyek');
      }
    );

    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user || caseDocs.length === 0) {
      setEmployeesByCase({});
      return;
    }

    const unsubs: Unsubscribe[] = [];
    for (const c of caseDocs) {
      const subCol = collection(db, 'ugyek', c.id, 'munkavallalok');
      const unsub = onSnapshot(
        subCol,
        (snapshot) => {
          const list: MunkavallaloDoc[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              email: data.email || '',
              elvegezte: Boolean(data.elvegezte),
              elvegzes_datuma: data.elvegzes_datuma || null,
            };
          });
          list.sort((a, b) => a.email.localeCompare(b.email, 'hu'));
          setEmployeesByCase((prev) => ({ ...prev, [c.id]: list }));
        },
        (error) => {
          handleFirestoreError(
            error,
            OperationType.LIST,
            `ugyek/${c.id}/munkavallalok`
          );
        }
      );
      unsubs.push(unsub);
    }

    return () => {
      for (const unsub of unsubs) {
        unsub();
      }
    };
  }, [user, caseDocs]);

  const cases: UgyWithEmployees[] = useMemo(() => {
    return caseDocs.map((c) => ({
      ...c,
      munkavallalok: employeesByCase[c.id] || [],
    }));
  }, [caseDocs, employeesByCase]);

  const activeCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) || cases[0] || null,
    [cases, selectedCaseId]
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => {
      setToastMessage(null);
    }, 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleSignOut = async () => {
    await signOutLawyer();
    setActiveView('cases');
    setSelectedCaseId('');
  };

  const handleOpenCase = (caseId: string, targetView: ViewId) => {
    setSelectedCaseId(caseId);
    setActiveView(targetView);
  };

  const handleLoadDemoData = async () => {
    if (!user) return;
    await loadDemoDataForLawyer(user.uid);
    showToast('A két demóügy betöltésre került.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <div className="text-sm font-medium text-on-surface-variant">
          Betöltés…
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onSignIn={handleSignIn} />;
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64">
        <TopHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSignOut={handleSignOut}
        />

        <main className="relative pt-16 min-h-screen w-full px-6 lg:px-8 py-6">
          <div className="pt-6 pb-8">
            {activeView === 'cases' && (
              <CasesOverview
                cases={cases}
                loading={casesLoading}
                onNewCase={() => setActiveView('new-case')}
                onOpenCase={handleOpenCase}
                onLoadDemoData={handleLoadDemoData}
              />
            )}

            {activeView === 'new-case' && (
              <NewCaseForm
                ugyvedUid={user.uid}
                onBack={() => setActiveView('cases')}
                onCreated={(newId, companyName, caseNumber) => {
                  setSelectedCaseId(newId);
                  setActiveView('classification');
                  showToast(
                    `Új ügy létrehozva: ${companyName} (${caseNumber})`
                  );
                }}
                onNotify={showToast}
              />
            )}

            {activeView === 'case-details' && activeCase && (
              <CaseDetails
                caseData={activeCase}
                onBack={() => setActiveView('cases')}
                onNavigate={(view) => setActiveView(view)}
                onNotify={showToast}
              />
            )}

            {activeView === 'classification' && activeCase && (
              <ClassificationView
                key={activeCase.id}
                caseData={activeCase}
                onBack={() => setActiveView('cases')}
                onSavedAndPreview={() => setActiveView('package-approval')}
                onNotify={showToast}
              />
            )}

            {activeView === 'package-approval' && activeCase && (
              <PackageApprovalView
                caseData={activeCase}
                onBackToClassification={() => setActiveView('classification')}
                onApproved={(companyName) => {
                  showToast(
                    `Csomag jóváhagyva és kiadva a(z) ${companyName} részére.`
                  );
                }}
                onNotify={showToast}
              />
            )}

            {activeView === 'client-preview' && (
              <ClientPreview
                cases={cases}
                selectedCaseId={selectedCaseId}
                onSelectCase={setSelectedCaseId}
                onBackToCases={() => setActiveView('cases')}
                onNotify={showToast}
              />
            )}

            {activeView === 'employee-preview' && (
              <EmployeePreview
                cases={cases}
                selectedCaseId={selectedCaseId}
                onSelectCase={setSelectedCaseId}
                onNotify={showToast}
              />
            )}
          </div>
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-primary-container text-on-primary shadow-md max-w-md"
        >
          <Info className="w-5 h-5 text-secondary-fixed shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
