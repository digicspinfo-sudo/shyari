import { CategoryId, TemplateTheme } from '../types';

export type SoundEngineStyle =
  | 'harmonium'
  | 'bansuri'
  | 'sitar'
  | 'aarti'
  | 'mantra'
  | 'shiva-damru'
  | 'christmas-celesta'
  | 'silent-night'
  | 'shehnai'
  | 'piano-soft';

/** [semitoneOffset | null (rest), durationInBeats, optionalSyncedLyricCue] */
export type HookNote = [number | null, number, string?];

export interface SoundTrack {
  id: string;
  title: string;
  subtitle: string;
  /** Short cue showing which famous hook/chorus point plays */
  hookLine: string;
  group: 'hanuman' | 'god' | 'christmas' | 'festival' | 'mood';
  theme?: TemplateTheme;
  category?: Exclude<CategoryId, 'all'>;
  style: SoundEngineStyle;
  /** Root frequency in Hz (Sa) */
  rootHz: number;
  /** Tempo in beats per minute */
  bpm: number;
  /** Taal groove style */
  taal: 'keherva' | 'dadra' | 'aarti' | 'damru' | 'calm' | 'sleigh' | 'waltz';
  /** Exact 10–15s viral hook phrase notes with real durations */
  notes: HookNote[];
  /** Total duration in seconds (always computed between 10–15s) */
  durationSec: number;
  durationLabel: string;
}

function calcSec(notes: HookNote[], bpm: number): number {
  const beats = notes.reduce((sum, n) => sum + n[1], 0);
  return Math.max(10, Math.min(15, Math.round((beats * 60) / bpm)));
}

function makeTrack(
  raw: Omit<SoundTrack, 'durationSec' | 'durationLabel'>
): SoundTrack {
  const sec = calcSec(raw.notes, raw.bpm);
  return {
    ...raw,
    durationSec: sec,
    durationLabel: `${sec}s Hook`,
  };
}

// Reusable iconic Indian devotional hook motifs (properly timed beats — zero flat beeps!)
const CHALISA_MAIN_HOOK: HookNote[] = [
  [0, 1, 'जय हनुमान ज्ञान गुन सागर'],
  [2, 0.5],
  [4, 1],
  [4, 0.5],
  [5, 1],
  [4, 0.5],
  [2, 0.5],
  [4, 1.5],
  [null, 0.5],
  [4, 1, 'जय कपीस तिहुँ लोक उजागर'],
  [5, 0.5],
  [7, 1],
  [7, 0.5],
  [9, 1],
  [7, 0.5],
  [5, 0.5],
  [4, 1.5],
  [null, 0.5],
  [7, 1, 'राम दूत अतुलित बल धामा'],
  [5, 0.5],
  [4, 1],
  [2, 0.5],
  [4, 1],
  [5, 0.5],
  [4, 0.5],
  [2, 1.5],
  [null, 0.5],
  [0, 1, 'अंजनि पुत्र पवनसुत नामा'],
  [2, 0.5],
  [4, 1],
  [2, 0.5],
  [0, 1],
  [-1, 0.5],
  [0, 2],
];

const SANKAT_KATE_HOOK: HookNote[] = [
  [7, 1, 'संकट कटै मिटै सब पीरा'],
  [7, 0.5],
  [5, 0.5],
  [4, 1],
  [5, 1],
  [7, 1.5],
  [null, 0.5],
  [9, 1, 'जो सुमिरै हनुमत बलबीरा'],
  [7, 0.5],
  [5, 0.5],
  [4, 1],
  [2, 1],
  [4, 1.5],
  [null, 0.5],
  [4, 1, 'जय जय जय हनुमान गोसाईं'],
  [5, 0.5],
  [7, 1],
  [9, 0.5],
  [7, 1],
  [5, 0.5],
  [4, 1.5],
  [null, 0.5],
  [2, 1, 'कृपा करहु गुरुदेव की नाईं'],
  [4, 0.5],
  [2, 0.5],
  [0, 1],
  [2, 0.5],
  [0, 2.5],
];

const AARTI_HANUMAN_HOOK: HookNote[] = [
  [0, 1, 'आरती कीजै हनुमान लला की'],
  [4, 1],
  [7, 1],
  [7, 0.5],
  [5, 0.5],
  [4, 1],
  [5, 0.5],
  [7, 1.5],
  [null, 0.5],
  [7, 1, 'दुष्ट दलन रघुनाथ कला की'],
  [9, 1],
  [7, 0.5],
  [5, 0.5],
  [4, 1],
  [2, 1],
  [4, 1.5],
  [null, 0.5],
  [4, 1, 'जाके बल से गिरिवर कांपै'],
  [5, 0.5],
  [7, 1],
  [9, 1],
  [12, 1],
  [9, 0.5],
  [7, 1.5],
  [null, 0.5],
  [5, 1, 'रोग दोष जाके निकट न झांपै'],
  [4, 1],
  [2, 1],
  [4, 1],
  [2, 0.5],
  [0, 2.5],
];

const BHOOT_PISACH_HOOK: HookNote[] = [
  [0, 1, 'भूत पिसाच निकट नहिं आवै'],
  [3, 0.5],
  [5, 1],
  [5, 0.5],
  [7, 1.5],
  [5, 0.5],
  [3, 1],
  [null, 0.5],
  [5, 1, 'महाबीर जब नाम सुनावै'],
  [7, 0.5],
  [8, 1],
  [7, 0.5],
  [5, 1],
  [3, 0.5],
  [5, 1.5],
  [null, 0.5],
  [7, 1, 'नासै रोग हरै सब पीरा'],
  [8, 0.5],
  [10, 1],
  [8, 0.5],
  [7, 1],
  [5, 1],
  [3, 1],
  [null, 0.5],
  [2, 1, 'जपत निरंतर हनुमत बीरा'],
  [3, 0.5],
  [5, 1],
  [3, 0.5],
  [2, 1],
  [0, 2.5],
];

const JINGLE_BELLS_CHORUS: HookNote[] = [
  [4, 1, 'Jingle bells, jingle bells'],
  [4, 1],
  [4, 2],
  [4, 1, 'Jingle all the way'],
  [4, 1],
  [4, 2],
  [4, 1, 'Oh what fun it is to ride'],
  [7, 1],
  [0, 1.5],
  [2, 0.5],
  [4, 3],
  [null, 1],
  [5, 1, 'In a one-horse open sleigh'],
  [5, 1],
  [5, 1.5],
  [5, 0.5],
  [5, 1],
  [4, 1],
  [4, 1],
  [4, 0.5],
  [4, 0.5],
  [4, 1, 'Hey! Jingle bells!'],
  [2, 1],
  [2, 1],
  [4, 1],
  [2, 2],
  [7, 2],
];

const SILENT_NIGHT_HOOK: HookNote[] = [
  [7, 1.5, 'Silent night, holy night'],
  [9, 0.5],
  [7, 1],
  [4, 3],
  [7, 1.5, 'All is calm, all is bright'],
  [9, 0.5],
  [7, 1],
  [4, 3],
  [14, 2, 'Round yon virgin mother and child'],
  [14, 1],
  [11, 3],
  [12, 2],
  [12, 1],
  [7, 3],
];

const shiftNotes = (notes: HookNote[], semiShift: number, cues?: string[]): HookNote[] => {
  let cueIdx = 0;
  return notes.map(([s, d, cue]) => {
    const nextCue = cue && cues && cueIdx < cues.length ? cues[cueIdx++] : cue;
    return [s === null ? null : s + semiShift, d, nextCue];
  });
};

/**
 * 20 distinct Hanuman Ji viral 12–15s hook songs starting straight from the famous chorus line.
 */
export const HANUMAN_SONGS: SoundTrack[] = [
  makeTrack({
    id: 'hm-song-01',
    title: '01. जय हनुमान ज्ञान गुन सागर',
    subtitle: 'Hanuman Chalisa Viral Opening · Harmonium & Tabla',
    hookLine: 'जय हनुमान ज्ञान गुन सागर, जय कपीस तिहुँ लोक उजागर',
    group: 'hanuman',
    theme: 'hanuman',
    category: 'devotion',
    style: 'harmonium',
    rootHz: 261.63,
    bpm: 118,
    taal: 'keherva',
    notes: CHALISA_MAIN_HOOK,
  }),
  makeTrack({
    id: 'hm-song-02',
    title: '02. संकट कटै मिटै सब पीरा',
    subtitle: 'Sankat Mochan Viral Hook · Harmonium & Bells',
    hookLine: 'संकट कटै मिटै सब पीरा, जो सुमिरै हनुमत बलबीरा',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'harmonium',
    rootHz: 277.18,
    bpm: 114,
    taal: 'keherva',
    notes: SANKAT_KATE_HOOK,
  }),
  makeTrack({
    id: 'hm-song-03',
    title: '03. आरती कीजै हनुमान लला की',
    subtitle: 'Traditional Aarti Main Chorus · Temple Bells',
    hookLine: 'आरती कीजै हनुमान लला की, दुष्ट दलन रघुनाथ कला की',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 293.66,
    bpm: 120,
    taal: 'aarti',
    notes: AARTI_HANUMAN_HOOK,
  }),
  makeTrack({
    id: 'hm-song-04',
    title: '04. भूत पिसाच निकट नहिं आवै',
    subtitle: 'Powerful Raksha Hook · Deep Bhairav Feel',
    hookLine: 'भूत पिसाच निकट नहिं आवै, महाबीर जब नाम सुनावै',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'harmonium',
    rootHz: 246.94,
    bpm: 112,
    taal: 'damru',
    notes: BHOOT_PISACH_HOOK,
  }),
  makeTrack({
    id: 'hm-song-05',
    title: '05. जय हनुमान — बांसुरी धुन',
    subtitle: 'Chalisa Hook on Soft Bansuri Flute',
    hookLine: 'जय हनुमान ज्ञान गुन सागर · बांसुरी वर्ज़न',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bansuri',
    rootHz: 293.66,
    bpm: 108,
    taal: 'calm',
    notes: CHALISA_MAIN_HOOK,
  }),
  makeTrack({
    id: 'hm-song-06',
    title: '06. अष्ट सिद्धि नव निधि के दाता',
    subtitle: 'Blessing Chaupai Hook · Sitar & Tabla',
    hookLine: 'अष्ट सिद्धि नव निधि के दाता, अस बर दीन जानकी माता',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'sitar',
    rootHz: 261.63,
    bpm: 116,
    taal: 'keherva',
    notes: shiftNotes(SANKAT_KATE_HOOK, 2, [
      'अष्ट सिद्धि नव निधि के दाता',
      'अस बर दीन जानकी माता',
      'राम रसायन तुम्हरे पासा',
      'सदा रहो रघुपति के दासा',
    ]),
  }),
  makeTrack({
    id: 'hm-song-07',
    title: '07. सब सुख लहै तुम्हारी सरना',
    subtitle: 'Balaji Devotional Hook · Warm Harmonium',
    hookLine: 'सब सुख लहै तुम्हारी सरना, तुम रच्छक काहू को डर ना',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'harmonium',
    rootHz: 246.94,
    bpm: 110,
    taal: 'keherva',
    notes: shiftNotes(CHALISA_MAIN_HOOK, 0, [
      'सब सुख लहै तुम्हारी सरना',
      'तुम रच्छक काहू को डर ना',
      'आपन तेज सम्हारो आपै',
      'तीनौं लोक हांक तें कांपै',
    ]),
  }),
  makeTrack({
    id: 'hm-song-08',
    title: '08. रामदूत अतुलित बल धामा',
    subtitle: 'High-Energy Status Hook · Dholak Beat',
    hookLine: 'राम दूत अतुलित बल धामा, अंजनि पुत्र पवनसुत नामा',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 293.66,
    bpm: 128,
    taal: 'keherva',
    notes: shiftNotes(AARTI_HANUMAN_HOOK, 2, [
      'राम दूत अतुलित बल धामा',
      'अंजनि पुत्र पवनसुत नामा',
      'महाबीर बिक्रम बजरंगी',
      'कुमति निवार सुमति के संगी',
    ]),
  }),
  makeTrack({
    id: 'hm-song-09',
    title: '09. जय बजरंगबली — शहनाई आरती',
    subtitle: 'Festive Temple Shehnai Hook',
    hookLine: 'जय जय बजरंगबली · मंगलमय आरती',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'shehnai',
    rootHz: 261.63,
    bpm: 118,
    taal: 'aarti',
    notes: shiftNotes(AARTI_HANUMAN_HOOK, 0, [
      'जय जय जय हनुमान गोसाईं',
      'मंगल भवन अमंगल हारी',
      'बालाजी महाराज की जय हो',
      'संकट हरण पवनसुत स्वामी',
    ]),
  }),
  makeTrack({
    id: 'hm-song-10',
    title: '10. बुद्धिहीन तनु जानिके दोहा',
    subtitle: 'Chalisa Doha Opening · Calm Meditation',
    hookLine: 'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bansuri',
    rootHz: 246.94,
    bpm: 102,
    taal: 'calm',
    notes: shiftNotes(SANKAT_KATE_HOOK, -2, [
      'बुद्धिहीन तनु जानिके',
      'सुमिरौं पवन कुमार',
      'बल बुधि बिद्या देहु मोहिं',
      'हरहु कलेस बिकार',
    ]),
  }),
  makeTrack({
    id: 'hm-song-11',
    title: '11. ॐ हं हनुमते नमः जाप',
    subtitle: 'Sacred Mantra Hook · Temple Chimes',
    hookLine: 'ॐ हं हनुमते रुद्रात्मकाय हुं फट्',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'mantra',
    rootHz: 220.0,
    bpm: 98,
    taal: 'calm',
    notes: [
      [0, 2, 'ॐ हं हनुमते नमः'],
      [4, 1.5],
      [7, 2.5],
      [5, 1.5, 'ॐ अंजनिसुताय नमः'],
      [4, 1.5],
      [0, 3],
      [0, 2, 'जय श्री राम · जय हनुमान'],
      [7, 2],
      [5, 1.5],
      [4, 1.5],
      [2, 1.5],
      [0, 3.5],
    ],
  }),
  makeTrack({
    id: 'hm-song-12',
    title: '12. मेहंदीपुर बालाजी धुन',
    subtitle: 'Balaji Status Beat · Sitar & Bells',
    hookLine: 'बालाजी की कृपा सदा बनी रहे',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'sitar',
    rootHz: 293.66,
    bpm: 122,
    taal: 'keherva',
    notes: shiftNotes(BHOOT_PISACH_HOOK, 2, [
      'मेहंदीपुर दरबार की जय हो',
      'संकट मोचन कृपा बरसाओ',
      'सब भक्तों के दुख दूर करो',
      'जय श्री बालाजी महाराज',
    ]),
  }),
  makeTrack({
    id: 'hm-song-13',
    title: '13. सालासर बालाजी सुप्रभात',
    subtitle: 'Morning Temple Hook · Soft Bansuri',
    hookLine: 'सुप्रभात · जय सालासर बालाजी',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bansuri',
    rootHz: 261.63,
    bpm: 108,
    taal: 'dadra',
    notes: shiftNotes(CHALISA_MAIN_HOOK, 2, [
      'सालासर बालाजी की जय हो',
      'सुबह सवेरे दर्शन पाओ',
      'तन मन धन से सुमिरन कीजै',
      'जीवन में सब मंगल होवे',
    ]),
  }),
  makeTrack({
    id: 'hm-song-14',
    title: '14. सुंदरकांड मंगल चौपाई',
    subtitle: 'Sundarkand Viral Line · Harmonium',
    hookLine: 'कवन सो काज कठिन जग माहीं, जो नहिं होइ तात तुम्ह पाहीं',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'harmonium',
    rootHz: 261.63,
    bpm: 112,
    taal: 'keherva',
    notes: shiftNotes(SANKAT_KATE_HOOK, 0, [
      'कवन सो काज कठिन जग माहीं',
      'जो नहिं होइ तात तुम्ह पाहीं',
      'प्रबिसि नगर कीजे सब काजा',
      'हृदयँ राखि कोसलपुर राजा',
    ]),
  }),
  makeTrack({
    id: 'hm-song-15',
    title: '15. बजरंग बाण सुरक्षा नाद',
    subtitle: 'Tuesday Power Hook · Damru & Harmonium',
    hookLine: 'जय बजरंगी · निर्भय शक्ति वंदना',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'harmonium',
    rootHz: 233.08,
    bpm: 116,
    taal: 'damru',
    notes: BHOOT_PISACH_HOOK,
  }),
  makeTrack({
    id: 'hm-song-16',
    title: '16. पवनपुत्र संध्या आरती',
    subtitle: 'Evening Diya Hook · Aarti Bells',
    hookLine: 'आरती कीजै हनुमान लला की · संध्या वंदन',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 277.18,
    bpm: 116,
    taal: 'aarti',
    notes: AARTI_HANUMAN_HOOK,
  }),
  makeTrack({
    id: 'hm-song-17',
    title: '17. केसरीनंदन राम धुन',
    subtitle: 'Jai Siya Ram Bhajan · Sitar',
    hookLine: 'सीता राम सीताराम · भज मन प्यारे सीताराम',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'sitar',
    rootHz: 261.63,
    bpm: 114,
    taal: 'keherva',
    notes: [
      [0, 1, 'सीताराम सीताराम सीताराम'],
      [4, 1],
      [7, 1.5],
      [7, 0.5],
      [9, 1],
      [7, 1],
      [5, 1],
      [4, 1],
      [4, 1, 'बोलो जय हनुमान जय श्री राम'],
      [5, 1],
      [7, 1],
      [5, 1],
      [4, 1],
      [2, 1],
      [4, 2],
      [7, 1, 'मंगल भवन अमंगल हारी'],
      [5, 1],
      [4, 1],
      [2, 1],
      [0, 1],
      [2, 1],
      [4, 1],
      [0, 3],
    ],
  }),
  makeTrack({
    id: 'hm-song-18',
    title: '18. पंचमुखी हनुमान ध्यान',
    subtitle: 'Deep Calm Mantra · Soft Flute & Bell',
    hookLine: 'ॐ पंचमुखाय हनुमते नमः',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'mantra',
    rootHz: 207.65,
    bpm: 96,
    taal: 'calm',
    notes: [
      [0, 2, 'ॐ पंचमुखाय हनुमते नमः'],
      [5, 1.5],
      [7, 2.5],
      [5, 1.5],
      [3, 1.5],
      [0, 3],
      [2, 1.5, 'बल बुद्धि विद्या देहु मोहिं'],
      [5, 1.5],
      [7, 2],
      [5, 1.5],
      [2, 1.5],
      [0, 3.5],
    ],
  }),
  makeTrack({
    id: 'hm-song-19',
    title: '19. महाबीर बिक्रम बजरंगी',
    subtitle: 'Viral Shorts Hook · Fast Keherva Taal',
    hookLine: 'महाबीर बिक्रम बजरंगी, कुमति निवार सुमति के संगी',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 293.66,
    bpm: 126,
    taal: 'keherva',
    notes: shiftNotes(CHALISA_MAIN_HOOK, 2, [
      'महाबीर बिक्रम बजरंगी',
      'कुमति निवार सुमति के संगी',
      'कंचन बरन बिराज सुबेसा',
      'कानन कुंडल कुंचित केसा',
    ]),
  }),
  makeTrack({
    id: 'hm-song-20',
    title: '20. मंगलमूर्ति हनुमान आशीष',
    subtitle: 'Soft Acoustic Blessing · Piano & Bells',
    hookLine: 'तुम रच्छक काहू को डर ना',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'piano-soft',
    rootHz: 261.63,
    bpm: 108,
    taal: 'dadra',
    notes: CHALISA_MAIN_HOOK,
  }),
];

export const GOD_AND_FESTIVAL_SONGS: SoundTrack[] = [
  makeTrack({
    id: 'god-shiva-01',
    title: 'ॐ नमः शिवाय — हर हर महादेव',
    subtitle: 'Viral Mahadev Hook · Damru & Bansuri',
    hookLine: 'ॐ नमः शिवाय · हर हर महादेव शंभू',
    group: 'god',
    theme: 'shiva',
    style: 'shiva-damru',
    rootHz: 220.0,
    bpm: 108,
    taal: 'damru',
    notes: [
      [0, 1.5, 'ॐ नमः शिवाय'],
      [3, 0.5],
      [5, 1],
      [7, 2],
      [5, 1],
      [3, 1],
      [0, 1.5, 'हर हर महादेव शंभू'],
      [3, 0.5],
      [5, 1],
      [7, 1],
      [8, 1],
      [7, 1.5],
      [5, 1],
      [3, 1.5],
      [5, 1, 'काशी विश्वनाथ गंगे'],
      [7, 1],
      [10, 1.5],
      [8, 0.5],
      [7, 1],
      [5, 1],
      [3, 1],
      [0, 2.5],
    ],
  }),
  makeTrack({
    id: 'god-ram-01',
    title: 'जय श्री राम — मंगल भवन',
    subtitle: 'Ayodhya Viral Ram Dhun · Harmonium',
    hookLine: 'मंगल भवन अमंगल हारी, द्रवहु सुदसरथ अजर बिहारी',
    group: 'god',
    theme: 'ram',
    style: 'harmonium',
    rootHz: 261.63,
    bpm: 112,
    taal: 'keherva',
    notes: shiftNotes(CHALISA_MAIN_HOOK, 0, [
      'मंगल भवन अमंगल हारी',
      'द्रवहु सुदसरथ अजर बिहारी',
      'राम सिया राम सिया राम जय जय राम',
      'सिय राम मय सब जग जानी',
    ]),
  }),
  makeTrack({
    id: 'god-krishna-01',
    title: 'राधे राधे — वृंदावन बांसुरी',
    subtitle: 'Magical Krishna Flute Hook',
    hookLine: 'राधे राधे गोविंद · वृंदावन बांसुरी धुन',
    group: 'god',
    theme: 'krishna',
    style: 'bansuri',
    rootHz: 329.63,
    bpm: 102,
    taal: 'dadra',
    notes: [
      [7, 1.5, 'राधे राधे राधे बरसाने वाली राधे'],
      [9, 0.5],
      [12, 1.5],
      [9, 0.5],
      [7, 1],
      [4, 1.5],
      [7, 1.5],
      [4, 1, 'हरे कृष्ण हरे राम'],
      [2, 1],
      [0, 1.5],
      [2, 0.5],
      [4, 1],
      [7, 2],
      [9, 1, 'जय श्री कृष्ण गोविंद'],
      [7, 1],
      [4, 1],
      [2, 1],
      [0, 3],
    ],
  }),
  makeTrack({
    id: 'god-ganesh-01',
    title: 'गणपति बप्पा मोरया — आरती',
    subtitle: 'Festive Ganesh Aarti Hook · Bells',
    hookLine: 'जय देव जय देव जय मंगल मूर्ति',
    group: 'god',
    theme: 'ganesh',
    style: 'aarti',
    rootHz: 277.18,
    bpm: 120,
    taal: 'aarti',
    notes: shiftNotes(AARTI_HANUMAN_HOOK, 0, [
      'जय देव जय देव जय मंगल मूर्ति',
      'दर्शन मात्रे मन कामना पूर्ति',
      'गणपति बप्पा मोरया',
      'मंगल मूर्ति मोरया',
    ]),
  }),
  makeTrack({
    id: 'god-durga-01',
    title: 'जय माता दी — नवरात्रि आरती',
    subtitle: 'Maa Durga Viral Bhajan Hook',
    hookLine: 'जय अम्बे गौरी मैया · जय माता दी',
    group: 'god',
    theme: 'durga',
    style: 'aarti',
    rootHz: 261.63,
    bpm: 118,
    taal: 'aarti',
    notes: shiftNotes(SANKAT_KATE_HOOK, 0, [
      'अम्बे तू है जगदम्बे काली',
      'जय दुर्गे खप्पर वाली',
      'तेरे ही गुण गावें भारती',
      'ओ मैया हम सब उतारें तेरी आरती',
    ]),
  }),
  makeTrack({
    id: 'god-sai-01',
    title: 'ॐ साईं राम — श्रद्धा सबूरी',
    subtitle: 'Shirdi Sai Peaceful Hook',
    hookLine: 'ॐ साईं राम · सबका मालिक एक',
    group: 'god',
    theme: 'sai',
    style: 'bansuri',
    rootHz: 246.94,
    bpm: 100,
    taal: 'calm',
    notes: [
      [0, 1.5, 'ॐ साईं राम · साईं श्याम'],
      [4, 1],
      [7, 2],
      [5, 1],
      [4, 1],
      [2, 1.5],
      [0, 2],
      [4, 1, 'श्रद्धा और सबूरी रखिए'],
      [5, 1],
      [7, 1.5],
      [9, 1],
      [7, 1.5],
      [4, 1],
      [2, 1],
      [0, 3],
    ],
  }),
  makeTrack({
    id: 'xms-song-01',
    title: 'Jingle Bells — Famous Chorus',
    subtitle: 'Christmas Celesta & Sleigh Bells',
    hookLine: 'Jingle bells, jingle bells, jingle all the way!',
    group: 'christmas',
    theme: 'christmas',
    style: 'christmas-celesta',
    rootHz: 261.63,
    bpm: 132,
    taal: 'sleigh',
    notes: JINGLE_BELLS_CHORUS,
  }),
  makeTrack({
    id: 'xms-song-02',
    title: 'Silent Night — Warm Glow',
    subtitle: 'Peaceful Christmas Eve Melody',
    hookLine: 'Silent night, holy night, all is calm',
    group: 'christmas',
    theme: 'christmas',
    style: 'silent-night',
    rootHz: 261.63,
    bpm: 96,
    taal: 'waltz',
    notes: SILENT_NIGHT_HOOK,
  }),
  makeTrack({
    id: 'fest-diwali-01',
    title: 'शुभ दीपावली — उत्सव शहनाई',
    subtitle: 'Festive Shehnai & Dholak Hook',
    hookLine: 'शुभ दीपावली · मंगलमय उत्सव धुन',
    group: 'festival',
    theme: 'diwali',
    category: 'festivals',
    style: 'shehnai',
    rootHz: 293.66,
    bpm: 118,
    taal: 'keherva',
    notes: shiftNotes(AARTI_HANUMAN_HOOK, 0, [
      'दीयों की रोशनी जगमगाए',
      'सुख समृद्धि घर आंगन आए',
      'मंगलमय हो त्योहार आपका',
      'हार्दिक शुभकामनाएँ',
    ]),
  }),
  makeTrack({
    id: 'fest-ny-01',
    title: 'New Year Celebration Chimes',
    subtitle: 'Bright Holiday Piano & Bells',
    hookLine: 'Happy New Year · Bright Beginnings',
    group: 'festival',
    theme: 'new-year',
    style: 'christmas-celesta',
    rootHz: 261.63,
    bpm: 120,
    taal: 'keherva',
    notes: shiftNotes(JINGLE_BELLS_CHORUS, 0, [
      'Happy New Year to you!',
      'Fresh hopes and bright mornings',
      'Joy, peace and success ahead',
      'Cheers to a wonderful year!',
    ]),
  }),
];

export const CATEGORY_MOOD_SONGS: SoundTrack[] = [
  makeTrack({
    id: 'mood-gm',
    title: 'सुप्रभात राग — Morning Flute',
    subtitle: 'Fresh Sunrise Bansuri Hook',
    hookLine: 'शुभ प्रभात · नई सुबह की मंगल धुन',
    group: 'mood',
    category: 'good-morning',
    style: 'bansuri',
    rootHz: 261.63,
    bpm: 100,
    taal: 'dadra',
    notes: [
      [0, 1.5, 'शुभ प्रभात'],
      [2, 1],
      [4, 1.5],
      [7, 2],
      [9, 1],
      [7, 1.5],
      [4, 1.5],
      [2, 1],
      [4, 1.5, 'आपका दिन मंगलमय हो'],
      [7, 1.5],
      [9, 1.5],
      [12, 2],
      [9, 1],
      [7, 1.5],
      [4, 1.5],
      [0, 2.5],
    ],
  }),
  makeTrack({
    id: 'mood-devotion',
    title: 'मंदिर संध्या आरती धुन',
    subtitle: 'Warm Temple Harmonium & Bells',
    hookLine: 'मंगल आरती · ईश्वरीय कृपा बनी रहे',
    group: 'mood',
    category: 'devotion',
    style: 'harmonium',
    rootHz: 261.63,
    bpm: 114,
    taal: 'aarti',
    notes: CHALISA_MAIN_HOOK,
  }),
  makeTrack({
    id: 'mood-shayari',
    title: 'रात की महफ़िल — Soft Piano',
    subtitle: 'Gentle Midnight Shayari Melody',
    hookLine: 'दिल की बात · खामोश रात की धुन',
    group: 'mood',
    category: 'shayari',
    style: 'piano-soft',
    rootHz: 220.0,
    bpm: 92,
    taal: 'calm',
    notes: [
      [0, 1.5, 'खामोशी भी कुछ कहती है'],
      [3, 1.5],
      [7, 2],
      [5, 1.5],
      [3, 1.5],
      [2, 2],
      [0, 1.5, 'दिल में बस यादें रहती हैं'],
      [3, 1.5],
      [8, 2],
      [7, 1.5],
      [5, 1.5],
      [3, 1.5],
      [0, 2.5],
    ],
  }),
  makeTrack({
    id: 'mood-motivation',
    title: 'Rising Horizon — Suvichar',
    subtitle: 'Clean Inspiring Acoustic Piano',
    hookLine: 'आज का सुविचार · निरंतर आगे बढ़ें',
    group: 'mood',
    category: 'motivation',
    style: 'piano-soft',
    rootHz: 261.63,
    bpm: 110,
    taal: 'dadra',
    notes: [
      [0, 1, 'विश्वास रखिए, आगे बढ़िए'],
      [4, 1],
      [7, 1.5],
      [9, 1],
      [12, 2],
      [9, 1],
      [7, 1.5],
      [4, 1.5],
      [2, 1, 'मेहनत कभी व्यर्थ नहीं जाती'],
      [5, 1],
      [9, 1.5],
      [11, 1],
      [12, 2],
      [9, 1],
      [7, 1.5],
      [0, 2.5],
    ],
  }),
  makeTrack({
    id: 'mood-gn',
    title: 'शुभ रात्रि — Gentle Lullaby',
    subtitle: 'Peaceful Good Night Piano',
    hookLine: 'शुभ रात्रि · मधुर सपने',
    group: 'mood',
    category: 'good-night',
    style: 'piano-soft',
    rootHz: 220.0,
    bpm: 96,
    taal: 'calm',
    notes: [
      [0, 2, 'शुभ रात्रि · सुकून से सोइए'],
      [4, 1.5],
      [7, 2.5],
      [4, 1.5],
      [2, 1.5],
      [0, 3],
      [4, 1.5],
      [7, 2],
      [9, 1.5],
      [7, 2],
      [4, 1.5],
      [0, 3],
    ],
  }),
  makeTrack({
    id: 'mood-celebration',
    title: 'Happy Birthday Melody',
    subtitle: 'Classic Celesta & Chime Hook',
    hookLine: 'Happy Birthday to you!',
    group: 'mood',
    category: 'birthday',
    style: 'christmas-celesta',
    rootHz: 261.63,
    bpm: 118,
    taal: 'waltz',
    notes: [
      [0, 0.75, 'Happy Birthday to you'],
      [0, 0.25],
      [2, 1],
      [0, 1],
      [5, 1],
      [4, 2],
      [0, 0.75, 'Happy Birthday to you'],
      [0, 0.25],
      [2, 1],
      [0, 1],
      [7, 1],
      [5, 2],
      [0, 0.75, 'May your dreams come true'],
      [0, 0.25],
      [12, 1],
      [9, 1],
      [5, 1],
      [4, 1],
      [2, 2],
      [10, 0.75, 'Happy Birthday!'],
      [10, 0.25],
      [9, 1],
      [5, 1],
      [7, 1],
      [5, 3],
    ],
  }),
];

export const ALL_SOUND_TRACKS: SoundTrack[] = [
  ...HANUMAN_SONGS,
  ...GOD_AND_FESTIVAL_SONGS,
  ...CATEGORY_MOOD_SONGS,
];

export function getDefaultTrackForTemplate(
  category: Exclude<CategoryId, 'all'>,
  theme?: TemplateTheme
): SoundTrack {
  if (theme === 'hanuman') return HANUMAN_SONGS[0];
  if (theme) {
    const byTheme = GOD_AND_FESTIVAL_SONGS.find((t) => t.theme === theme);
    if (byTheme) return byTheme;
    if (theme === 'holi' || theme === 'eid' || theme === 'festival') {
      return GOD_AND_FESTIVAL_SONGS.find((t) => t.id === 'fest-diwali-01')!;
    }
  }
  switch (category) {
    case 'devotion':
      return HANUMAN_SONGS[0];
    case 'festivals':
      return GOD_AND_FESTIVAL_SONGS.find((t) => t.id === 'fest-diwali-01')!;
    case 'good-morning':
      return CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-gm')!;
    case 'good-night':
    case 'astrology':
      return CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-gn')!;
    case 'motivation':
    case 'national-days':
    case 'business':
    case 'todays-special':
      return CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-motivation')!;
    case 'birthday':
    case 'anniversary':
      return CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-celebration')!;
    case 'shayari':
    default:
      return CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-shayari')!;
  }
}

export function getSuggestedTracks(
  category: Exclude<CategoryId, 'all'>,
  theme?: TemplateTheme
): SoundTrack[] {
  if (theme === 'hanuman') {
    return HANUMAN_SONGS;
  }
  if (
    category === 'devotion' ||
    theme === 'shiva' ||
    theme === 'ram' ||
    theme === 'krishna' ||
    theme === 'ganesh' ||
    theme === 'durga' ||
    theme === 'sai'
  ) {
    return [
      ...GOD_AND_FESTIVAL_SONGS.filter((t) => t.group === 'god'),
      ...HANUMAN_SONGS.slice(0, 6),
    ];
  }
  if (theme === 'christmas') {
    return [
      ...GOD_AND_FESTIVAL_SONGS.filter((t) => t.group === 'christmas'),
      ...GOD_AND_FESTIVAL_SONGS.filter((t) => t.group === 'festival'),
    ];
  }
  if (category === 'festivals') {
    return [
      ...GOD_AND_FESTIVAL_SONGS.filter((t) => t.group === 'festival' || t.group === 'christmas'),
      ...GOD_AND_FESTIVAL_SONGS.filter((t) => t.group === 'god').slice(0, 3),
    ];
  }
  return [
    getDefaultTrackForTemplate(category, theme),
    ...CATEGORY_MOOD_SONGS.filter((t) => t.id !== getDefaultTrackForTemplate(category, theme).id),
  ];
}
