import {
  collection,
  doc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import { HelyzetekMap, JavaslatItem } from '../types';
import { getDefaultReviewDate } from '../utils/dates';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';

export interface CreateCaseInput {
  ceg_nev: string;
  ugyszam: string;
  ugyfel_nev: string;
  ugyfel_email: string;
  ugyved_uid: string;
  employeeEmails: string[];
}

export async function createCaseWithEmployees(
  input: CreateCaseInput
): Promise<string> {
  const ugyRef = doc(collection(db, 'ugyek'));
  const path = `ugyek/${ugyRef.id}`;

  try {
    await setDoc(ugyRef, {
      ceg_nev: input.ceg_nev.trim().slice(0, 200),
      ugyszam: input.ugyszam.trim().slice(0, 60),
      ugyfel_nev: input.ugyfel_nev.trim().slice(0, 150),
      ugyfel_email: input.ugyfel_email.trim().slice(0, 254),
      ugyved_uid: input.ugyved_uid,
      allapot: 'minositesre_var',
      leiras: '',
      javaslatok: [],
      helyzetek: {
        c1: false,
        c2: false,
        c3: false,
        c4: false,
        d: false,
      },
      korabbi_oktatas: false,
      felulvizsgalat_datuma: getDefaultReviewDate(),
      letrehozva: serverTimestamp(),
      minositve: null,
      jovahagyva: null,
      ugyfel_megkapta: null,
      ugyfel_elolvasta: null,
      oktatasi_anyag: null,
      megosztva_munkavallaloknak: null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  if (input.employeeEmails.length > 0) {
    const batch = writeBatch(db);
    for (const email of input.employeeEmails) {
      const empRef = doc(collection(db, 'ugyek', ugyRef.id, 'munkavallalok'));
      batch.set(empRef, {
        email: email.trim().toLowerCase().slice(0, 254),
        elvegezte: false,
        elvegzes_datuma: null,
      });
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        `ugyek/${ugyRef.id}/munkavallalok`
      );
    }
  }

  return ugyRef.id;
}

export async function saveCaseSuggestions(
  ugyId: string,
  leiras: string,
  javaslatok: JavaslatItem[]
): Promise<void> {
  const path = `ugyek/${ugyId}`;
  try {
    await updateDoc(doc(db, 'ugyek', ugyId), {
      leiras: leiras.slice(0, 10000),
      javaslatok: javaslatok.slice(0, 6),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveCaseClassification(
  ugyId: string,
  payload: {
    leiras: string;
    javaslatok: JavaslatItem[];
    helyzetek: HelyzetekMap;
    korabbi_oktatas: boolean;
    felulvizsgalat_datuma: string;
  }
): Promise<void> {
  const path = `ugyek/${ugyId}`;
  try {
    await updateDoc(doc(db, 'ugyek', ugyId), {
      leiras: payload.leiras.slice(0, 10000),
      javaslatok: payload.javaslatok.slice(0, 6),
      helyzetek: payload.helyzetek,
      korabbi_oktatas: payload.korabbi_oktatas,
      felulvizsgalat_datuma: payload.felulvizsgalat_datuma.trim().slice(0, 32),
      minositve: serverTimestamp(),
      allapot: 'jovahagyasra_var',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function approveCasePackage(ugyId: string): Promise<void> {
  const path = `ugyek/${ugyId}`;
  try {
    await updateDoc(doc(db, 'ugyek', ugyId), {
      allapot: 'kiadva_az_ugyfelnek',
      jovahagyva: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateClientFeedbackField(
  ugyId: string,
  updates: {
    ugyfel_megkapta?: ReturnType<typeof serverTimestamp> | null;
    ugyfel_elolvasta?: ReturnType<typeof serverTimestamp> | null;
    oktatasi_anyag?: null | 'keri' | 'nem_keri';
    megosztva_munkavallaloknak?: ReturnType<typeof serverTimestamp> | null;
  }
): Promise<void> {
  const path = `ugyek/${ugyId}`;
  try {
    await updateDoc(doc(db, 'ugyek', ugyId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markEmployeeCompleted(
  ugyId: string,
  empId: string,
  currentCaseStatus: string
): Promise<boolean> {
  const empPath = `ugyek/${ugyId}/munkavallalok/${empId}`;
  try {
    await updateDoc(doc(db, 'ugyek', ugyId, 'munkavallalok', empId), {
      elvegezte: true,
      elvegzes_datuma: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, empPath);
  }

  let closedNow = false;
  const subPath = `ugyek/${ugyId}/munkavallalok`;
  try {
    const snap = await getDocs(collection(db, 'ugyek', ugyId, 'munkavallalok'));
    const allDone =
      snap.size > 0 && snap.docs.every((d) => d.data().elvegezte === true);
    if (allDone && currentCaseStatus === 'kiadva_az_ugyfelnek') {
      await updateDoc(doc(db, 'ugyek', ugyId), {
        allapot: 'lezarva',
      });
      closedNow = true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, subPath);
  }

  return closedNow;
}

export async function loadDemoDataForLawyer(ugyvedUid: string): Promise<void> {
  await createCaseWithEmployees({
    ceg_nev: 'Alfa Pékség Kft.',
    ugyszam: 'MI-2026/014',
    ugyfel_nev: 'Nagy Péter',
    ugyfel_email: 'nagy.peter@alfapekseg.example',
    ugyved_uid: ugyvedUid,
    employeeEmails: [
      'kovacs.anna@alfapekseg.example',
      'szabo.gabor@alfapekseg.example',
      'toth.eszter@alfapekseg.example',
      'kiss.reka@alfapekseg.example',
      'varga.bence@alfapekseg.example',
      'molnar.zita@alfapekseg.example',
    ],
  });

  await createCaseWithEmployees({
    ceg_nev: 'Béta Autószerviz Bt.',
    ugyszam: 'MI-2026/015',
    ugyfel_nev: 'Kiss Anna',
    ugyfel_email: 'kiss.anna@betaautoszerviz.example',
    ugyved_uid: ugyvedUid,
    employeeEmails: [
      'kovacs.peter@betaautoszerviz.example',
      'szabo.eva@betaautoszerviz.example',
      'toth.balazs@betaautoszerviz.example',
      'horvath.dora@betaautoszerviz.example',
    ],
  });
}
