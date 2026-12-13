export type MaterialCode = 'A' | 'B' | 'C1' | 'C2' | 'C3' | 'C4';

export interface MaterialConfigItem {
  id: string;
  code: MaterialCode;
  name: string;
  clientFormat?: 'Word' | 'PowerPoint' | 'PDF' | 'hamarosan';
  employeeFormat?: 'PDF';
  clientActionLabel?: 'Megnyitás' | 'Letöltés';
  employeeLabel?: string;
  visibleToClient: boolean;
  visibleToEmployee: boolean;
  isTrainingMaterial: boolean;
  inactive?: boolean;
  link: string | null;
}

export const LINK_MISSING_MESSAGE = 'A dokumentum linkje még nincs beállítva.';

export const CUSTOM_ADVICE_WARNING =
  'Egyedi tanácsadás szükséges – ehhez nincs automatikus anyag.';

export const FIXED_MATERIALS: MaterialConfigItem[] = [
  {
    id: 'a-vezetoi-tajekoztato',
    code: 'A',
    name: 'Vezetői tájékoztató',
    clientFormat: 'Word',
    clientActionLabel: 'Megnyitás',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: false,
    link: 'LINK_KESOBB',
  },
  {
    id: 'b-oktato-diasor',
    code: 'B',
    name: 'Oktató diasor',
    clientFormat: 'PowerPoint',
    employeeFormat: 'PDF',
    clientActionLabel: 'Letöltés',
    employeeLabel: 'Oktató diasor (PDF) – megnyitás',
    visibleToClient: true,
    visibleToEmployee: true,
    isTrainingMaterial: true,
    link: 'LINK_KESOBB',
  },
  {
    id: 'b-zaro-teszt',
    code: 'B',
    name: 'Záró teszt, teljesítési igazolás, képzési nyilvántartás',
    clientFormat: 'Word',
    clientActionLabel: 'Letöltés',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: true,
    link: 'LINK_KESOBB',
  },
  {
    id: 'b-vidd-magaddal-kartyak',
    code: 'B',
    name: 'Vidd magaddal kártyák',
    clientFormat: 'PDF',
    employeeFormat: 'PDF',
    clientActionLabel: 'Megnyitás',
    employeeLabel: 'Vidd magaddal kártyák (PDF) – letöltés',
    visibleToClient: true,
    visibleToEmployee: true,
    isTrainingMaterial: true,
    link: 'LINK_KESOBB',
  },
  {
    id: 'b-belso-szabalyzat',
    code: 'B',
    name: 'Belső szabályzat',
    clientFormat: 'hamarosan',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: true,
    inactive: true,
    link: null,
  },
  {
    id: 'c1-jelolesi-mintak',
    code: 'C1',
    name: 'Jelölési minták, 1. rész: Deepfake kép, videó vagy hang',
    clientFormat: 'Word',
    clientActionLabel: 'Letöltés',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: false,
    link: 'LINK_KESOBB',
  },
  {
    id: 'c2-jelolesi-mintak',
    code: 'C2',
    name: 'Jelölési minták, 2. rész: Művészeti, kreatív, szatirikus vagy fiktív mű',
    clientFormat: 'Word',
    clientActionLabel: 'Letöltés',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: false,
    link: 'LINK_KESOBB',
  },
  {
    id: 'c3-jelolesi-mintak',
    code: 'C3',
    name: 'Jelölési minták, 3. rész: Csevegőprogram nyitóüzenete',
    clientFormat: 'Word',
    clientActionLabel: 'Letöltés',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: false,
    link: 'LINK_KESOBB',
  },
  {
    id: 'c4-jelolesi-mintak',
    code: 'C4',
    name: 'Jelölési minták, 4. rész: Közérdekű ügyről tájékoztató szöveg',
    clientFormat: 'Word',
    clientActionLabel: 'Letöltés',
    visibleToClient: true,
    visibleToEmployee: false,
    isTrainingMaterial: false,
    link: 'LINK_KESOBB',
  },
];
