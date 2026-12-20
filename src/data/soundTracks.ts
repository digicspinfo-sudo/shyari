import { CategoryId, TemplateTheme } from '../types';

export type SoundEngineStyle =
  | 'chalisa'
  | 'aarti'
  | 'bhajan'
  | 'mantra'
  | 'flute'
  | 'shiva-damru'
  | 'christmas-bells'
  | 'silent-night'
  | 'festive-shehnai'
  | 'morning-raga'
  | 'night-lullaby'
  | 'shayari-ambient'
  | 'motivation-pulse'
  | 'celebration-chime';

export interface SoundTrack {
  id: string;
  title: string;
  subtitle: string;
  group: 'hanuman' | 'god' | 'christmas' | 'festival' | 'mood';
  theme?: TemplateTheme;
  category?: Exclude<CategoryId, 'all'>;
  style: SoundEngineStyle;
  /** Root frequency in Hz */
  rootHz: number;
  /** Scale intervals in semitones relative to root */
  scale: number[];
  /** Beats per minute */
  bpm: number;
  /** Optional explicit melody sequence (semitone offsets, null = rest) */
  melody?: (number | null)[];
  /** Rhythm pattern hits per step (1=bell/manjira, 2=soft drum, 0=rest) */
  rhythm?: number[];
  durationLabel: string;
}

/**
 * 20 distinct devotional Hanuman Ji musical tracks (bhajan, chalisa, aarti, dhun, mantra)
 * Synthesized live in-browser via Web Audio API — zero broken external links.
 */
export const HANUMAN_SONGS: SoundTrack[] = [
  {
    id: 'hm-song-01',
    title: '01. श्री हनुमान चालीसा धुन',
    subtitle: 'Shri Hanuman Chalisa Dhun · Bhairav',
    group: 'hanuman',
    theme: 'hanuman',
    category: 'devotion',
    style: 'chalisa',
    rootHz: 261.63,
    scale: [0, 1, 4, 5, 7, 8, 11, 12],
    bpm: 78,
    melody: [0, 4, 5, 7, 5, 4, 1, 0, 4, 5, 7, 8, 7, 5, 4, null],
    rhythm: [1, 0, 2, 0, 1, 2, 0, 2],
    durationLabel: 'Loop · Devotional',
  },
  {
    id: 'hm-song-02',
    title: '02. संकट मोचन हनुमानाष्टक',
    subtitle: 'Sankat Mochan Hanumanashtak',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bhajan',
    rootHz: 246.94,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 84,
    melody: [7, 7, 5, 4, 5, 7, 9, 7, 5, 4, 2, 0, 2, 4, 0, null],
    rhythm: [1, 2, 0, 2, 1, 2, 0, 2],
    durationLabel: 'Loop · Temple Bell',
  },
  {
    id: 'hm-song-03',
    title: '03. जय बजरंगबली आरती',
    subtitle: 'Jai Bajrangbali Aarti Chimes',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 293.66,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 92,
    melody: [0, 0, 4, 7, 7, 5, 4, 2, 4, 5, 7, 9, 7, 5, 4, 0],
    rhythm: [1, 0, 1, 2, 1, 0, 1, 2],
    durationLabel: 'Loop · Aarti Bells',
  },
  {
    id: 'hm-song-04',
    title: '04. आरती कीजै हनुमान लला की',
    subtitle: 'Traditional Evening Aarti',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 277.18,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 86,
    melody: [0, 2, 4, 7, 9, 7, 4, 2, 4, 7, 12, 9, 7, 4, 2, 0],
    rhythm: [1, 2, 1, 0, 1, 2, 1, 0],
    durationLabel: 'Loop · Sandhya Aarti',
  },
  {
    id: 'hm-song-05',
    title: '05. बजरंग बाण शांत मंत्र',
    subtitle: 'Bajrang Baan Sacred Chant',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'mantra',
    rootHz: 220.0,
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    bpm: 66,
    melody: [0, 0, 3, 5, 7, 5, 3, 0, 0, 2, 3, 5, 3, 2, 0, null],
    rhythm: [1, 0, 0, 0, 2, 0, 0, 0],
    durationLabel: 'Loop · Calm Mantra',
  },
  {
    id: 'hm-song-06',
    title: '06. ॐ हं हनुमते नमः जाप',
    subtitle: 'Om Hum Hanumate Namah',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'mantra',
    rootHz: 196.0,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 60,
    melody: [0, 4, 7, 4, 0, null, 2, 7, 9, 7, 2, null],
    rhythm: [1, 0, 0, 2, 0, 0],
    durationLabel: 'Loop · Meditation',
  },
  {
    id: 'hm-song-07',
    title: '07. सुंदरकांड मंगल धुन',
    subtitle: 'Sundarkand Mangal Dhun',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'chalisa',
    rootHz: 261.63,
    scale: [0, 2, 4, 6, 7, 9, 11, 12],
    bpm: 80,
    melody: [0, 4, 6, 7, 9, 7, 6, 4, 2, 4, 6, 7, 4, 2, 0, null],
    rhythm: [1, 0, 2, 0, 1, 0, 2, 2],
    durationLabel: 'Loop · Yaman Raga',
  },
  {
    id: 'hm-song-08',
    title: '08. मेहंदीपुर बालाजी धुन',
    subtitle: 'Mehandipur Balaji Bhajan',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bhajan',
    rootHz: 293.66,
    scale: [0, 2, 3, 5, 7, 9, 10, 12],
    bpm: 96,
    melody: [0, 3, 5, 7, 7, 5, 3, 5, 7, 10, 9, 7, 5, 3, 2, 0],
    rhythm: [1, 2, 1, 2, 1, 0, 2, 2],
    durationLabel: 'Loop · Energetic',
  },
  {
    id: 'hm-song-09',
    title: '09. सालासर बालाजी वंदना',
    subtitle: 'Salasar Balaji Morning Bell',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 246.94,
    scale: [0, 1, 4, 5, 7, 8, 12],
    bpm: 76,
    melody: [0, 4, 5, 7, 8, 7, 5, 4, 5, 7, 12, 8, 7, 5, 4, 0],
    rhythm: [1, 0, 2, 0, 1, 0, 2, 0],
    durationLabel: 'Loop · Morning',
  },
  {
    id: 'hm-song-10',
    title: '10. पवनपुत्र प्रातः स्मरण',
    subtitle: 'Pawanputra Dawn Temple Tune',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'morning-raga',
    rootHz: 261.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 70,
    melody: [0, 2, 4, 7, 9, 12, 9, 7, 4, 7, 4, 2, 0, null],
    rhythm: [1, 0, 0, 2, 1, 0, 0],
    durationLabel: 'Loop · Sunrise',
  },
  {
    id: 'hm-song-11',
    title: '11. केसरीनंदन शंख नाद',
    subtitle: 'Kesari Nandan Shankh & Bell',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'mantra',
    rootHz: 233.08,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 64,
    melody: [0, 7, 5, 4, 7, 12, 7, 4, 0, null],
    rhythm: [1, 0, 0, 2, 0],
    durationLabel: 'Loop · Sacred',
  },
  {
    id: 'hm-song-12',
    title: '12. अंजनिपुत्र मधुर भजन',
    subtitle: 'Anjani Putra Soft Bhajan',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bhajan',
    rootHz: 329.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 74,
    melody: [4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 9, 12, 9, 7, 4, null],
    rhythm: [1, 0, 2, 0, 1, 0, 2, 0],
    durationLabel: 'Loop · Peaceful',
  },
  {
    id: 'hm-song-13',
    title: '13. मंगलमूर्ति हनुमान धुन',
    subtitle: 'Tuesday Special Mangalmurti',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'chalisa',
    rootHz: 261.63,
    scale: [0, 1, 3, 5, 7, 8, 10, 12],
    bpm: 88,
    melody: [0, 3, 5, 7, 8, 7, 5, 3, 1, 3, 5, 3, 1, 0, null, null],
    rhythm: [1, 2, 0, 2, 1, 2, 0, 2],
    durationLabel: 'Loop · Tuesday',
  },
  {
    id: 'hm-song-14',
    title: '14. रामदूत सीताराम संकीर्तन',
    subtitle: 'Ramdoot Sita Ram Sankirtan',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bhajan',
    rootHz: 293.66,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 98,
    melody: [0, 4, 5, 7, 7, 9, 7, 5, 4, 5, 7, 5, 4, 2, 0, 0],
    rhythm: [1, 2, 1, 2, 1, 2, 1, 2],
    durationLabel: 'Loop · Kirtan',
  },
  {
    id: 'hm-song-15',
    title: '15. मारुति नंदन बांसुरी भजन',
    subtitle: 'Maruti Nandan Bansuri Tune',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'flute',
    rootHz: 277.18,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 68,
    melody: [0, 4, 7, 9, 12, 9, 7, 4, 2, 4, 7, 4, 2, 0, null, null],
    rhythm: [1, 0, 0, 0, 2, 0, 0, 0],
    durationLabel: 'Loop · Bansuri',
  },
  {
    id: 'hm-song-16',
    title: '16. महावीर हनुमान शक्ति नाद',
    subtitle: 'Mahaveer Hanuman Power Chant',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'aarti',
    rootHz: 220.0,
    scale: [0, 2, 3, 5, 7, 9, 10, 12],
    bpm: 100,
    melody: [0, 0, 7, 7, 5, 3, 5, 7, 10, 10, 7, 5, 3, 2, 0, 0],
    rhythm: [1, 2, 2, 1, 2, 2, 1, 2],
    durationLabel: 'Loop · Upbeat',
  },
  {
    id: 'hm-song-17',
    title: '17. संकट हरण संध्या घंटी',
    subtitle: 'Sankat Haran Evening Temple',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'chalisa',
    rootHz: 246.94,
    scale: [0, 2, 4, 5, 7, 9, 10, 12],
    bpm: 72,
    melody: [7, 5, 4, 2, 4, 5, 7, 9, 7, 5, 4, 2, 0, null],
    rhythm: [1, 0, 2, 0, 1, 0, 0],
    durationLabel: 'Loop · Evening',
  },
  {
    id: 'hm-song-18',
    title: '18. पंचमुखी हनुमान ध्यान',
    subtitle: 'Panchmukhi Hanuman Dhyan',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'mantra',
    rootHz: 185.0,
    scale: [0, 1, 4, 5, 7, 8, 12],
    bpm: 58,
    melody: [0, 4, 7, 8, 7, 4, 1, 0, null, 0, 5, 7, 5, 0, null, null],
    rhythm: [1, 0, 0, 0, 0, 0, 2, 0],
    durationLabel: 'Loop · Deep Dhyan',
  },
  {
    id: 'hm-song-19',
    title: '19. वीर हनुमाना मन्दिर ताल',
    subtitle: 'Veer Hanumana Temple Taal',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'bhajan',
    rootHz: 261.63,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 94,
    melody: [4, 4, 5, 7, 9, 7, 5, 4, 2, 2, 4, 5, 4, 2, 0, 0],
    rhythm: [1, 2, 1, 2, 1, 0, 2, 2],
    durationLabel: 'Loop · Temple Taal',
  },
  {
    id: 'hm-song-20',
    title: '20. अष्टसिद्धि नवनिधि आशीष',
    subtitle: 'Ashtasiddhi Navnidhi Blessing',
    group: 'hanuman',
    theme: 'hanuman',
    style: 'chalisa',
    rootHz: 293.66,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 80,
    melody: [0, 2, 4, 7, 9, 7, 9, 12, 9, 7, 4, 2, 4, 2, 0, null],
    rhythm: [1, 0, 2, 0, 1, 2, 0, 2],
    durationLabel: 'Loop · Blessing',
  },
];

export const GOD_AND_FESTIVAL_SONGS: SoundTrack[] = [
  {
    id: 'god-shiva-01',
    title: 'ॐ नमः शिवाय — डमरू धुन',
    subtitle: 'Mahadev Damru & Temple Bell',
    group: 'god',
    theme: 'shiva',
    style: 'shiva-damru',
    rootHz: 196.0,
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    bpm: 74,
    melody: [0, 0, 7, 5, 3, 5, 7, 0, 3, 5, 7, 8, 7, 5, 3, 0],
    rhythm: [2, 2, 1, 2, 2, 0, 1, 2],
    durationLabel: 'Loop · Mahadev',
  },
  {
    id: 'god-ram-01',
    title: 'जय श्री राम — राम धुन',
    subtitle: 'Shri Ram Sacred Chanting',
    group: 'god',
    theme: 'ram',
    style: 'bhajan',
    rootHz: 261.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 82,
    melody: [0, 4, 7, 7, 9, 7, 4, 2, 0, 2, 4, 7, 4, 2, 0, null],
    rhythm: [1, 0, 2, 0, 1, 2, 0, 2],
    durationLabel: 'Loop · Ayodhya',
  },
  {
    id: 'god-krishna-01',
    title: 'राधे कृष्ण — वृंदावन बांसुरी',
    subtitle: 'Krishna Bansuri Melody',
    group: 'god',
    theme: 'krishna',
    style: 'flute',
    rootHz: 329.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 66,
    melody: [7, 9, 12, 9, 7, 4, 7, 4, 2, 0, 2, 4, 7, 4, 2, null],
    rhythm: [1, 0, 0, 0, 0, 0, 2, 0],
    durationLabel: 'Loop · Bansuri',
  },
  {
    id: 'god-ganesh-01',
    title: 'गणपति बप्पा मोरया — आरती',
    subtitle: 'Ganesh Aarti Bells & Taal',
    group: 'god',
    theme: 'ganesh',
    style: 'aarti',
    rootHz: 277.18,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 90,
    melody: [0, 4, 5, 7, 7, 9, 7, 5, 4, 2, 4, 5, 7, 4, 2, 0],
    rhythm: [1, 2, 1, 2, 1, 0, 1, 2],
    durationLabel: 'Loop · Ganpati',
  },
  {
    id: 'god-durga-01',
    title: 'जय माता दी — नवरात्रि आरती',
    subtitle: 'Maa Durga Shankh & Chimes',
    group: 'god',
    theme: 'durga',
    style: 'aarti',
    rootHz: 246.94,
    scale: [0, 1, 4, 5, 7, 8, 11, 12],
    bpm: 88,
    melody: [0, 4, 5, 7, 8, 7, 5, 4, 7, 8, 11, 12, 11, 8, 7, 4],
    rhythm: [1, 2, 1, 0, 1, 2, 1, 2],
    durationLabel: 'Loop · Navratri',
  },
  {
    id: 'god-sai-01',
    title: 'ॐ साईं राम — शांति भजन',
    subtitle: 'Sai Baba Peaceful Dhun',
    group: 'god',
    theme: 'sai',
    style: 'mantra',
    rootHz: 233.08,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 64,
    melody: [0, 2, 4, 7, 4, 2, 0, null, 4, 7, 9, 7, 4, 2, 0, null],
    rhythm: [1, 0, 0, 2, 1, 0, 0, 0],
    durationLabel: 'Loop · Shirdi',
  },
  {
    id: 'xms-song-01',
    title: 'Jingle Bells — Golden Chimes',
    subtitle: 'Christmas Bells Melody',
    group: 'christmas',
    theme: 'christmas',
    style: 'christmas-bells',
    rootHz: 261.63,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 112,
    melody: [4, 4, 4, null, 4, 4, 4, null, 4, 7, 0, 2, 4, null, null, null],
    rhythm: [1, 0, 1, 0, 1, 0, 1, 0],
    durationLabel: 'Loop · Christmas',
  },
  {
    id: 'xms-song-02',
    title: 'Silent Night — Warm Glow',
    subtitle: 'Peaceful Christmas Eve Chimes',
    group: 'christmas',
    theme: 'christmas',
    style: 'silent-night',
    rootHz: 261.63,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 72,
    melody: [7, 9, 7, 4, null, 7, 9, 7, 4, null, 14, 14, 11, null, 12, 12, 7, null],
    rhythm: [1, 0, 0, 0, 0, 1, 0, 0, 0],
    durationLabel: 'Loop · Silent Night',
  },
  {
    id: 'fest-diwali-01',
    title: 'Diwali & Festive Shehnai',
    subtitle: 'Festive Celebration Harmony',
    group: 'festival',
    theme: 'diwali',
    category: 'festivals',
    style: 'festive-shehnai',
    rootHz: 293.66,
    scale: [0, 2, 4, 6, 7, 9, 11, 12],
    bpm: 96,
    melody: [0, 2, 4, 7, 9, 11, 12, 9, 7, 4, 7, 9, 7, 4, 2, 0],
    rhythm: [1, 2, 1, 2, 1, 2, 0, 2],
    durationLabel: 'Loop · Festive',
  },
  {
    id: 'fest-ny-01',
    title: 'New Year Celebration Chimes',
    subtitle: 'Bright Holiday Ambience',
    group: 'festival',
    theme: 'new-year',
    style: 'celebration-chime',
    rootHz: 261.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 100,
    melody: [0, 4, 7, 12, 9, 7, 4, 7, 12, 14, 12, 9, 7, 4, 2, 0],
    rhythm: [1, 0, 1, 2, 1, 0, 1, 2],
    durationLabel: 'Loop · New Year',
  },
];

export const CATEGORY_MOOD_SONGS: SoundTrack[] = [
  {
    id: 'mood-gm',
    title: 'Suprabhat Raga — Morning Calm',
    subtitle: 'Good Morning Soft Flute & Tanpura',
    group: 'mood',
    category: 'good-morning',
    style: 'morning-raga',
    rootHz: 261.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 68,
    melody: [0, 2, 4, 7, 9, 7, 4, 2, 4, 7, 12, 9, 7, 4, 2, null],
    durationLabel: 'Loop · Morning',
  },
  {
    id: 'mood-devotion',
    title: 'Mandir Aarti & Tanpura',
    subtitle: 'Devotional Temple Bell Ambience',
    group: 'mood',
    category: 'devotion',
    style: 'aarti',
    rootHz: 246.94,
    scale: [0, 1, 4, 5, 7, 8, 12],
    bpm: 74,
    melody: [0, 4, 5, 7, 8, 7, 5, 4, 1, 4, 5, 4, 1, 0, null, null],
    rhythm: [1, 0, 2, 0, 1, 0, 2, 0],
    durationLabel: 'Loop · Temple',
  },
  {
    id: 'mood-shayari',
    title: 'Raat Ki Mehfil — Shayari Ambient',
    subtitle: 'Soft Midnight Piano & Drone',
    group: 'mood',
    category: 'shayari',
    style: 'shayari-ambient',
    rootHz: 220.0,
    scale: [0, 2, 3, 5, 7, 8, 10, 12],
    bpm: 60,
    melody: [0, 3, 7, 5, 3, 2, 0, null, 0, 5, 8, 7, 5, 3, 2, null],
    durationLabel: 'Loop · Poetry',
  },
  {
    id: 'mood-motivation',
    title: 'Rising Horizon — Suvichar Pulse',
    subtitle: 'Calm Inspiring Chords',
    group: 'mood',
    category: 'motivation',
    style: 'motivation-pulse',
    rootHz: 261.63,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 84,
    melody: [0, 4, 7, 9, 12, 9, 7, 4, 2, 7, 9, 12, 9, 7, 4, 2],
    durationLabel: 'Loop · Uplifting',
  },
  {
    id: 'mood-gn',
    title: 'Shubh Ratri — Quiet Lullaby',
    subtitle: 'Peaceful Good Night Pad',
    group: 'mood',
    category: 'good-night',
    style: 'night-lullaby',
    rootHz: 196.0,
    scale: [0, 2, 4, 7, 9, 12],
    bpm: 52,
    melody: [0, 4, 7, 4, null, 2, 7, 9, 7, null],
    durationLabel: 'Loop · Night',
  },
  {
    id: 'mood-celebration',
    title: 'Celebration Chimes — Wishes',
    subtitle: 'Birthday & Anniversary Melody',
    group: 'mood',
    category: 'birthday',
    style: 'celebration-chime',
    rootHz: 261.63,
    scale: [0, 2, 4, 5, 7, 9, 11, 12],
    bpm: 96,
    melody: [0, 0, 2, 0, 5, 4, null, 0, 0, 2, 0, 7, 5, null],
    durationLabel: 'Loop · Celebration',
  },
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
      return CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-devotion')!;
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
  if (category === 'devotion' || theme === 'shiva' || theme === 'ram' || theme === 'krishna' || theme === 'ganesh' || theme === 'durga' || theme === 'sai') {
    return [
      ...GOD_AND_FESTIVAL_SONGS.filter((t) => t.group === 'god'),
      ...HANUMAN_SONGS.slice(0, 5),
      CATEGORY_MOOD_SONGS.find((t) => t.id === 'mood-devotion')!,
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
