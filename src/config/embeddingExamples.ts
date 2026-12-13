export type EmbeddingGroupCode = 'B' | 'C1' | 'C2' | 'C3' | 'C4' | 'D';

export const SIMILARITY_THRESHOLD = 0.70;

export const GROUP_LABELS: Record<EmbeddingGroupCode, string> = {
  B: 'Csak az alapcsomag (A, B) – jelölés nem szükséges.',
  C1: 'C1 – Deepfake kép, videó vagy hang',
  C2: 'C2 – Művészeti, kreatív, szatirikus vagy fiktív mű',
  C3: 'C3 – Csevegőprogram (ha a cég szolgáltató)',
  C4: 'C4 – Közérdekű ügyről tájékoztató szöveg',
  D: 'D – Nagy kockázatú, tiltott, szolgáltatói vagy egyedi eset',
};

export const EMBEDDING_EXAMPLE_GROUPS: {
  group: EmbeddingGroupCode;
  sentences: string[];
}[] = [
  {
    group: 'B',
    sentences: [
      'A könyvelőiroda munkatársai céges MI-előfizetéssel fordítják le az angol nyelvű ügyféllevelezést.',
      'A kereskedelmi cég MI-vel írja meg a beszállítóknak küldött e-mailek első változatát, amelyeket a munkatársak átnéznek.',
      'Az építőipari kft. MI-vel foglalja össze a belső értekezletek jegyzeteit és a hosszú műszaki leírásokat.',
    ],
  },
  {
    group: 'C1',
    sentences: [
      'Az ingatlaniroda MI-vel bútorozza be és világosítja fel az eladó lakások fotóit, és a hirdetésekben ezek valódi fényképnek látszanak.',
      'A turisztikai cég MI-vel készít videót a városról, amelyben a valódi főtéren egy soha meg nem tartott fesztivál jelenetei láthatók.',
      'A gyártócég a közösségi médiában MI-vel módosított fotót tesz közzé a saját üzemcsarnokáról, amelyen egy nem létező gépsor látszik.',
    ],
  },
  {
    group: 'C2',
    sentences: [
      'A színház a darab plakátjához MI-vel készít valósághű képet, amelyen a színészek történelmi szereplőkként jelennek meg; a mű fiktív jellege egyértelmű.',
      'A reklámügynökség szatirikus kisfilmet készít, amelyben egy ismert budapesti épület MI-vel szándékosan túlzó, humoros módon átalakul.',
      'A zenekar videoklipjében a tagok MI-vel készült, egyértelműen fantasztikus jelenetekben szerepelnek egy valódi hídon.',
    ],
  },
  {
    group: 'C3',
    sentences: [
      'Az utazási iroda egy neki fejlesztett, saját nevén üzemeltetett csevegőprogramot tett a honlapjára, amely az ügyfelek foglalási kérdéseire válaszol.',
      'Az autókereskedés egy fejlesztővel készíttetett, saját logójával megjelenő csevegőt használ a weboldalán, amely tesztvezetésre foglal időpontot.',
      'A nyelviskola saját nevén értékesít egy MI-alapú gyakorló csevegőt, amellyel a tanulók idegen nyelven beszélgetnek.',
    ],
  },
  {
    group: 'C4',
    sentences: [
      'A helyi hírportált működtető kft. MI-vel írja a közlekedési változásokról szóló cikkei első változatát, és ezeket közzéteszi.',
      'A szakmai egyesület honlapján MI-vel írt, nyilvános összefoglalók jelennek meg az új adószabályokról.',
      'Az energetikai tanácsadó cég MI-vel írt nyilvános tájékoztatót tesz közzé a lakossági energiatámogatásokról.',
    ],
  },
  {
    group: 'D',
    sentences: [
      'A biztosítási alkusz MI-vel becsli az ügyfelek egészségi kockázatát, és ebből számolja ki az életbiztosítás díját.',
      'A cég irodai kamerái MI-vel elemzik a munkatársak arckifejezését, hogy felmérjék, elégedettek-e a munkájukkal.',
      'A cég saját fejlesztésű, MI-alapú számlakategorizáló programot értékesít más vállalkozásoknak a saját márkanevén.',
    ],
  },
];
