// Welche Übung trainiert welche Muskeln? Reine Daten, IDs aus muskelmodell.js.
// main = Hauptmuskel (ein Satz zählt voll), help = unterstützend (ein Satz zählt halb).
// Diese Zählweise ("fractional sets") passt laut Pelland et al. am besten zum Muskelwachstum:
// https://sportrxiv.org/index.php/server/preprint/view/460
// Eine gemessene Anspannung wäre keine gute Grundlage: https://pmc.ncbi.nlm.nih.gov/articles/PMC5758546/

const TRIZEPS = ['triceps-lang', 'triceps-seitlich', 'triceps-mitte'];
const BIZEPS = ['biceps-lang', 'biceps-kurz'];
const VASTI = ['vastus-lateralis', 'vastus-medialis', 'vastus-intermedius'];
const BEINBEUGER = ['biceps-femoris', 'semitendinosus', 'semimembranosus'];
const WADE = ['gastrocnemius-innen', 'gastrocnemius-aussen'];
const ARMBEUGER = [...BIZEPS, 'brachialis', 'brachioradialis'];
const ROTATOREN = ['infraspinatus', 'teres-minor'];
const HANDBEUGER = ['flexor-carpi-radialis', 'palmaris-longus', 'flexor-carpi-ulnaris'];

const m = (main, help = []) => ({ main, help });
const RUDERN_ENG = m(['latissimus-dorsi', 'trapezius', 'rhomboideus-major'], ['teres-major', 'deltoideus-hinten', ...ROTATOREN, ...ARMBEUGER]);
const RUDERN_BREIT = m(['trapezius', 'rhomboideus-major', 'deltoideus-hinten'], ['latissimus-dorsi', 'teres-major', ...ROTATOREN, ...ARMBEUGER]);
const plus = (x, ...ids) => m(x.main, [...x.help, ...ids]);
// Bei mehreren Ausführungen (variants) gilt die erste, bis in der Übung eine andere gewählt wird
const PRESSE = { variants: [
  { id: 'mittig', label: 'Füße mittig oder tief', ...m(VASTI, ['rectus-femoris', 'gluteus-maximus', 'adductor-magnus']) },
  { id: 'hoch', label: 'Füße hoch', ...m([...VASTI, 'gluteus-maximus'], ['rectus-femoris', 'adductor-magnus']) }
] };

export const EXERCISES = {
  // Push
  'Dual Bankdrücken (Maschine)': m(['pectoralis-major'], ['deltoideus-vorn', 'triceps-seitlich', 'triceps-mitte']),
  'Incline Chest (Maschine)': m(['pectoralis-major'], ['deltoideus-vorn', 'triceps-seitlich', 'triceps-mitte']),
  'Butterfly (Maschine)': m(['pectoralis-major'], ['deltoideus-vorn', 'coracobrachialis']),
  'Lateral Raise (Kabelzug)': m(['deltoideus-seitlich'], ['deltoideus-vorn', 'supraspinatus', 'trapezius', 'serratus-anterior']),
  'Trizeps über Kopf (Kabelzug)': m(TRIZEPS),
  'Trizeps einzeln': m(TRIZEPS),
  'Crunches (Kabelzug)': m(['rectus-abdominis'], ['obliquus-externus', 'obliquus-internus']),
  'Shoulder Press (Maschine)': m(['deltoideus-vorn'], ['deltoideus-seitlich', ...TRIZEPS, 'trapezius', 'serratus-anterior']),
  'Finger Curls': m(['flexor-digitorum'], HANDBEUGER),
  // Pull
  'T-Row': { variants: [
    { id: 'breit', label: 'Breiter Griff, Brust aufgelegt', ...RUDERN_BREIT },
    { id: 'breit-frei', label: 'Breiter Griff, ohne Polster', ...plus(RUDERN_BREIT, 'erector-spinae') },
    { id: 'eng', label: 'Enger Griff, Brust aufgelegt', ...RUDERN_ENG },
    { id: 'eng-frei', label: 'Enger Griff, ohne Polster', ...plus(RUDERN_ENG, 'erector-spinae') }
  ] },
  'Kabelrudern V-Griff': plus(RUDERN_ENG, 'erector-spinae'),
  'Überzüge': { variants: [
    { id: 'kabel', label: 'Am Kabel, Arme fast gestreckt', ...m(['latissimus-dorsi', 'teres-major'], ['deltoideus-hinten', 'triceps-lang', 'pectoralis-major']) },
    { id: 'maschine', label: 'An der Maschine', ...m(['latissimus-dorsi', 'teres-major'], ['deltoideus-hinten', 'pectoralis-major']) },
    { id: 'kurzhantel', label: 'Mit Kurzhantel auf der Bank', ...m(['pectoralis-major'], ['latissimus-dorsi', 'teres-major', 'triceps-lang', 'serratus-anterior']) }
  ] },
  'Reverse Butterfly': m(['deltoideus-hinten'], ['trapezius', 'rhomboideus-major', ...ROTATOREN]),
  'Preacher Curls': m([...BIZEPS, 'brachialis'], ['brachioradialis']),
  'Hammer Curls': m(['brachialis', 'brachioradialis'], BIZEPS),
  // Der Griff ändert beim Latzug kaum etwas an den beteiligten Muskeln
  'Lat Zug': m(['latissimus-dorsi', 'teres-major'], ['trapezius', 'rhomboideus-major', 'deltoideus-hinten', ...ARMBEUGER]),
  'Shrugs': m(['trapezius', 'levator-scapulae'], ['rhomboideus-major', 'flexor-digitorum']),
  'Dead Hang': m(['flexor-digitorum'], HANDBEUGER),
  // Leg
  'Beinpresse schräg': PRESSE,
  'Beinpresse 45°': PRESSE,
  'Beinpresse gerade': PRESSE,
  'Deadlift': { variants: [
    { id: 'rumaenisch', label: 'Rumänisch, Beine fast gestreckt', ...m([...BEINBEUGER, 'gluteus-maximus'], ['erector-spinae', 'adductor-magnus', 'trapezius', 'latissimus-dorsi', 'flexor-digitorum']) },
    { id: 'klassisch', label: 'Klassisch vom Boden', ...m(['gluteus-maximus', 'erector-spinae'], [...BEINBEUGER, ...VASTI, 'adductor-magnus', 'trapezius', 'latissimus-dorsi', 'flexor-digitorum']) },
    { id: 'sumo', label: 'Sumo, breiter Stand', ...m(['gluteus-maximus', 'adductor-magnus'], [...VASTI, ...BEINBEUGER, 'adductor-longus', 'erector-spinae', 'trapezius', 'flexor-digitorum']) }
  ] },
  'Adductor': m(['adductor-magnus', 'adductor-longus', 'adductor-brevis'], ['gracilis', 'pectineus']),
  'Beinstrecker': m(['rectus-femoris', ...VASTI]),
  'Hip Thrust': m(['gluteus-maximus'], [...BEINBEUGER, ...VASTI, 'adductor-magnus']),
  'Calf Raises stehend': m([...WADE, 'soleus']),
  'Calf Raises sitzend': m(['soleus'], WADE),
  'Beinbeuger': m(BEINBEUGER, ['gracilis', 'sartorius', ...WADE])
};

// Grobe Zuordnung für eigene Übungen, nur nach der gewählten Muskelgruppe
export const GROUP_MUSCLES = {
  'Brust': m(['pectoralis-major']),
  'Rücken': m(['latissimus-dorsi', 'trapezius', 'rhomboideus-major']),
  'Schultern': m(['deltoideus-vorn', 'deltoideus-seitlich', 'deltoideus-hinten']),
  'Bizeps': m([...BIZEPS, 'brachialis']),
  'Trizeps': m(TRIZEPS),
  'Unterarme': m(['flexor-digitorum', ...HANDBEUGER]),
  'Nacken': m(['trapezius', 'levator-scapulae']),
  'Beine': m([...VASTI, 'rectus-femoris', ...BEINBEUGER]),
  'Gesäß': m(['gluteus-maximus']),
  'Waden': m([...WADE, 'soleus']),
  'Bauch': m(['rectus-abdominis', 'obliquus-externus'])
};

// Muskelköpfe, die in der Liste eine Zeile bilden, wenn sie gleich stark beteiligt sind
export const MERGE = [
  ['Trizeps', 'Triceps brachii', TRIZEPS],
  ['Bizeps', 'Biceps brachii', BIZEPS],
  ['Schenkelstrecker (Quadrizeps)', 'Quadriceps femoris', [...VASTI, 'rectus-femoris']],
  ['Schenkelstrecker (Vasti)', 'Vastus lateralis, medialis und intermedius', VASTI],
  ['Beinbeuger', 'Hamstrings', BEINBEUGER],
  ['Zwillingswadenmuskel', 'Gastrocnemius', WADE],
  ['Handbeuger', 'Flexores carpi, Palmaris longus', HANDBEUGER]
];
