import { Timestamp } from 'firebase/firestore';

export type CaseStatus =
  | 'minositesre_var'
  | 'jovahagyasra_var'
  | 'kiadva_az_ugyfelnek'
  | 'lezarva';

export type ViewId =
  | 'cases'
  | 'new-case'
  | 'case-details'
  | 'classification'
  | 'package-approval'
  | 'client-preview'
  | 'employee-preview';

export interface JavaslatItem {
  csoport: string;
  ertek: number;
}

export interface HelyzetekMap {
  c1: boolean;
  c2: boolean;
  c3: boolean;
  c4: boolean;
  d: boolean;
}

export interface MunkavallaloDoc {
  id: string;
  email: string;
  elvegezte: boolean;
  elvegzes_datuma: Timestamp | null;
}

export interface UgyDoc {
  id: string;
  ceg_nev: string;
  ugyszam: string;
  ugyfel_nev: string;
  ugyfel_email: string;
  ugyved_uid: string;
  allapot: CaseStatus;
  leiras: string;
  javaslatok: JavaslatItem[];
  helyzetek: HelyzetekMap;
  korabbi_oktatas: boolean;
  felulvizsgalat_datuma: string;
  letrehozva: Timestamp | null;
  minositve: Timestamp | null;
  jovahagyva: Timestamp | null;
  ugyfel_megkapta: Timestamp | null;
  ugyfel_elolvasta: Timestamp | null;
  oktatasi_anyag: null | 'keri' | 'nem_keri';
  megosztva_munkavallaloknak: Timestamp | null;
}

export interface UgyWithEmployees extends UgyDoc {
  munkavallalok: MunkavallaloDoc[];
}

export const STATUS_LABELS: Record<CaseStatus, string> = {
  minositesre_var: 'Minősítésre vár',
  jovahagyasra_var: 'Jóváhagyásra vár',
  kiadva_az_ugyfelnek: 'Kiadva az ügyfélnek',
  lezarva: 'Lezárva',
};
