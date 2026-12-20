import {
  BackgroundPreset,
  CategoryId,
  FrameStyleId,
  LanguageId,
  TemplateItem,
  TemplateTheme,
  UserProfile,
} from '../types';
import { BHAKTI_CHRISTMAS_TEMPLATES } from './bhaktiChristmasTemplates';
import { generateExtraHindiTemplates } from './hindiTemplatesExtra';
import { generateTemplateLibrary } from './templateLibrary';

export const DEFAULT_AVATAR_URL = '/src/assets/images/avatar_sample_poet_1797707000752.jpg';
export const BRAND_LOGO_PATH = '/assets/aistudio/image_a5cb9cee.png';

export const DEFAULT_PROFILE: UserProfile = {
  mode: 'personal',
  name: 'Riya Sharma',
  tagline: 'Shayari · Daily Status & Wishes',
  photoUrl: DEFAULT_AVATAR_URL,
  businessName: 'Sharma Sweets',
  businessLogoUrl: '',
  phone: '+91 98765 43210',
  handle: 'Jaipur',
  defaultFrameStyle: 'portrait-badge',
  showPhoto: true,
};

export const CATEGORIES: { id: CategoryId; label: string; countLabel?: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'good-morning', label: 'Good Morning', countLabel: '1,200+ designs' },
  { id: 'devotion', label: 'Devotion', countLabel: '980+ designs' },
  { id: 'festivals', label: 'Festivals', countLabel: '850+ designs' },
  { id: 'motivation', label: 'Motivation', countLabel: '640+ designs' },
  { id: 'good-night', label: 'Good Night', countLabel: '520+ designs' },
  { id: 'birthday', label: 'Birthday', countLabel: '410+ designs' },
  { id: 'shayari', label: 'Shayari', countLabel: '380+ designs' },
  { id: 'astrology', label: 'Astrology', countLabel: '260+ designs' },
  { id: 'anniversary', label: 'Anniversary', countLabel: '190+ designs' },
  { id: 'business', label: 'Business Offers', countLabel: '450+ designs' },
  { id: 'todays-special', label: "Today's Special", countLabel: 'Daily designs' },
  { id: 'national-days', label: 'National Days', countLabel: '120+ designs' },
];

export const SHOWCASE_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all');

export const LANGUAGES: { id: LanguageId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'english', label: 'English' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'hindi', label: 'हिन्दी' },
];

export const THEME_FILTERS: { id: TemplateTheme; label: string }[] = [
  { id: 'hanuman', label: 'Hanuman Ji' },
  { id: 'shiva', label: 'Mahadev' },
  { id: 'ram', label: 'Shri Ram' },
  { id: 'krishna', label: 'Krishna Ji' },
  { id: 'ganesh', label: 'Ganesh Ji' },
  { id: 'durga', label: 'Maa Durga' },
  { id: 'sai', label: 'Sai Baba' },
  { id: 'christmas', label: 'Christmas' },
  { id: 'new-year', label: 'New Year' },
  { id: 'diwali', label: 'Diwali' },
  { id: 'holi', label: 'Holi' },
  { id: 'eid', label: 'Eid' },
  { id: 'festival', label: 'Festivals' },
];

export const FRAME_STYLES: { id: FrameStyleId; label: string; description: string }[] = [
  { id: 'portrait-badge', label: 'Portrait Arch', description: 'Rounded photo beside signature' },
  { id: 'editorial-bar', label: 'Editorial Bar', description: 'Clean ruled footer with name' },
  { id: 'gallery-card', label: 'Framed Border', description: 'Delicate double-line poetry border' },
  { id: 'business-strip', label: 'Brand Strip', description: 'Bold bottom bar with contact info' },
  { id: 'minimal-sign', label: 'Minimal Sign', description: 'Quiet inline avatar & pen name' },
];

export const ACCENT_SWATCHES: { id: string; label: string; hex: string }[] = [
  { id: 'gold', label: 'Champagne Gold', hex: '#E0BA6F' },
  { id: 'ivory', label: 'Warm Ivory', hex: '#F3EDE2' },
  { id: 'crimson', label: 'Crimson Ink', hex: '#C83E4D' },
  { id: 'rose', label: 'Dusty Rose', hex: '#E091A0' },
  { id: 'indigo', label: 'Slate Indigo', hex: '#6384B8' },
  { id: 'emerald', label: 'Sage Emerald', hex: '#439682' },
];

export const BACKGROUNDS: BackgroundPreset[] = [
  {
    id: 'img-shayari-night',
    label: 'Lantern Courtyard',
    type: 'image',
    imageUrl: '/src/assets/images/bg_shayari_night_1797706996037.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#E0BA6F',
    defaultScrim: 0.56,
  },
  {
    id: 'img-good-morning',
    label: 'Misty Sunrise',
    type: 'image',
    imageUrl: '/src/assets/images/bg_good_morning_1797706998930.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#F0CA7A',
    defaultScrim: 0.52,
  },
  {
    id: 'img-festival-diwali',
    label: 'Festive Diyas',
    type: 'image',
    imageUrl: '/src/assets/images/bg_festival_diwali_1797706999772.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#E8B85C',
    defaultScrim: 0.44,
  },
  {
    id: 'img-devotion-temple',
    label: 'Temple Dawn',
    type: 'image',
    imageUrl: '/src/assets/images/bg_devotion_temple_1797707000308.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#E5BF78',
    defaultScrim: 0.54,
  },
  {
    id: 'img-motivation-horizon',
    label: 'Twilight Ridge',
    type: 'image',
    imageUrl: '/src/assets/images/bg_motivation_horizon_1797707000193.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#E6C6A8',
    defaultScrim: 0.36,
  },
  {
    id: 'img-hanuman-bhakti',
    label: 'Hanuman Temple Glow',
    type: 'image',
    imageUrl: '/src/assets/images/bg_hanuman_bhakti_1797736696425.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#F5C975',
    defaultScrim: 0.48,
  },
  {
    id: 'img-christmas-glow',
    label: 'Christmas Fairy Lights',
    type: 'image',
    imageUrl: '/src/assets/images/bg_christmas_glow_1797736697508.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#F5C975',
    defaultScrim: 0.42,
  },
  {
    id: 'img-shiva-mahadev',
    label: 'Kailash Mahadev',
    type: 'image',
    imageUrl: '/src/assets/images/bg_shiva_mahadev_1797737616403.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#DCE6F5',
    defaultScrim: 0.42,
  },
  {
    id: 'img-krishna-flute',
    label: 'Vrindavan Flute',
    type: 'image',
    imageUrl: '/src/assets/images/bg_krishna_flute_1797737616958.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#F5D280',
    defaultScrim: 0.46,
  },
  {
    id: 'img-ganesh-durga-glow',
    label: 'Temple Diya Arch',
    type: 'image',
    imageUrl: '/src/assets/images/bg_ganesh_durga_glow_1797737617141.jpg',
    defaultTextColor: '#FFFFFF',
    defaultAccent: '#F6D38A',
    defaultScrim: 0.44,
  },
  {
    id: 'grad-ink-midnight',
    label: 'Obsidian Gold',
    type: 'gradient',
    gradientStops: ['#0D0D0B', '#1C1914', '#080807'],
    defaultTextColor: '#FAF8F4',
    defaultAccent: '#E0BA6F',
    defaultScrim: 0.1,
  },
  {
    id: 'grad-burgundy-velvet',
    label: 'Velvet Maroon',
    type: 'gradient',
    gradientStops: ['#280D15', '#461724', '#16070C'],
    defaultTextColor: '#FDF6F0',
    defaultAccent: '#E8C082',
    defaultScrim: 0.1,
  },
  {
    id: 'grad-emerald-dusk',
    label: 'Deep Forest',
    type: 'gradient',
    gradientStops: ['#0E221E', '#1A3B34', '#091613'],
    defaultTextColor: '#F4F7F5',
    defaultAccent: '#E0BA6F',
    defaultScrim: 0.1,
  },
  {
    id: 'grad-royal-plum',
    label: 'Plum Dusk',
    type: 'gradient',
    gradientStops: ['#1B1526', '#312242', '#110C1A'],
    defaultTextColor: '#F8F5FC',
    defaultAccent: '#E5B1C0',
    defaultScrim: 0.1,
  },
  {
    id: 'grad-paper-ivory',
    label: 'Warm Ivory',
    type: 'gradient',
    gradientStops: ['#FAF8F4', '#F1ECE2', '#E8E1D3'],
    defaultTextColor: '#141310',
    defaultAccent: '#9E7328',
    defaultScrim: 0,
    isLight: true,
  },
  {
    id: 'grad-saffron-dawn',
    label: 'Saffron Dawn',
    type: 'gradient',
    gradientStops: ['#3E1C0E', '#6B3414', '#1F0F08'],
    defaultTextColor: '#FFF7EA',
    defaultAccent: '#F6D38A',
    defaultScrim: 0.14,
  },
  {
    id: 'grad-midnight-indigo',
    label: 'Midnight Indigo',
    type: 'gradient',
    gradientStops: ['#0D1429', '#1D294D', '#090D1C'],
    defaultTextColor: '#F4F7FC',
    defaultAccent: '#D9B978',
    defaultScrim: 0.12,
  },
  {
    id: 'grad-rose-mist',
    label: 'Rose Dusk',
    type: 'gradient',
    gradientStops: ['#321722', '#522536', '#1D0D14'],
    defaultTextColor: '#FDF4F6',
    defaultAccent: '#F2C5CF',
    defaultScrim: 0.12,
  },
  {
    id: 'grad-teal-horizon',
    label: 'Deep Teal',
    type: 'gradient',
    gradientStops: ['#0B2328', '#153E46', '#07161A'],
    defaultTextColor: '#F2F9FA',
    defaultAccent: '#DFC48A',
    defaultScrim: 0.12,
  },
  {
    id: 'grad-amber-ember',
    label: 'Warm Ember',
    type: 'gradient',
    gradientStops: ['#2B180B', '#4B2B14', '#170D06'],
    defaultTextColor: '#FDF6EC',
    defaultAccent: '#F4CA74',
    defaultScrim: 0.12,
  },
  {
    id: 'grad-slate-steel',
    label: 'Slate Night',
    type: 'gradient',
    gradientStops: ['#12161C', '#222A35', '#0B0E12'],
    defaultTextColor: '#F4F6F8',
    defaultAccent: '#E0BA6F',
    defaultScrim: 0.1,
  },
  {
    id: 'grad-hanuman-sindoor',
    label: 'Sindoor Gold',
    type: 'gradient',
    gradientStops: ['#4A120A', '#8C270D', '#290905'],
    defaultTextColor: '#FFF7E8',
    defaultAccent: '#F5C975',
    defaultScrim: 0.16,
  },
  {
    id: 'grad-shiva-kailash',
    label: 'Kailash Mist',
    type: 'gradient',
    gradientStops: ['#0F1B2B', '#203854', '#09101A'],
    defaultTextColor: '#F4F8FC',
    defaultAccent: '#E0BA6F',
    defaultScrim: 0.14,
  },
  {
    id: 'grad-krishna-peacock',
    label: 'Peacock Night',
    type: 'gradient',
    gradientStops: ['#09212E', '#124659', '#05151E'],
    defaultTextColor: '#F3FAFC',
    defaultAccent: '#F0CA7A',
    defaultScrim: 0.14,
  },
  {
    id: 'grad-christmas-crimson',
    label: 'Christmas Velvet',
    type: 'gradient',
    gradientStops: ['#3A0D12', '#173A26', '#180608'],
    defaultTextColor: '#FFF8F0',
    defaultAccent: '#F5C975',
    defaultScrim: 0.14,
  },
];

const FEATURED_TEMPLATES: TemplateItem[] = [
  {
    id: 'gm-01',
    title: 'Golden Morning Wish',
    category: 'good-morning',
    language: 'english',
    kicker: 'Good Morning',
    lines: 'May this morning bring quiet clarity,\ngentle strength for every step,\nand reasons to smile before noon.',
    attribution: 'Daily Blessing',
    backgroundId: 'img-good-morning',
    accentColor: '#F0CA7A',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'sh-01',
    title: 'Khamoshi Ki Baat',
    category: 'shayari',
    language: 'hinglish',
    kicker: 'Shayari',
    lines: 'Khamoshi bhi ek zubaan hoti hai,\nJo sab keh jaaye, bina lafzon ke,\nWahi sabse gehri pehchaan hoti hai.',
    attribution: 'Original Verse',
    backgroundId: 'img-shayari-night',
    accentColor: '#E0BA6F',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'fe-01',
    title: 'Diwali Warm Wishes',
    category: 'festivals',
    language: 'english',
    kicker: 'Happy Diwali',
    lines: 'May every diya you light tonight\nfill your home with lasting warmth,\nkindness, and quiet prosperity.',
    attribution: 'Festive Greeting',
    backgroundId: 'img-festival-diwali',
    accentColor: '#E8B85C',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'de-01',
    title: 'Subah Ki Prarthana',
    category: 'devotion',
    language: 'hindi',
    kicker: 'भक्ति संदेश',
    lines: 'मन में शांति हो, वाणी में मधुरता हो,\nईश्वर की कृपा हर कदम पर साथ रहे,\nआपका आज का दिन मंगलमय हो।',
    attribution: 'सुप्रभात प्रार्थना',
    backgroundId: 'img-devotion-temple',
    accentColor: '#E5BF78',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'mo-01',
    title: 'Keep Moving Quietly',
    category: 'motivation',
    language: 'english',
    kicker: 'Daily Suvichar',
    lines: 'Small, steady effort carried out\nwith patience outlasts every loud\npromise made in a rush.',
    attribution: 'Morning Thought',
    backgroundId: 'img-motivation-horizon',
    accentColor: '#E6C6A8',
    recommendedFrame: 'minimal-sign',
    fontStyle: 'serif',
    textAlign: 'left',
  },
  {
    id: 'sh-02',
    title: 'Chaand Aur Yaadein',
    category: 'shayari',
    language: 'hindi',
    kicker: 'हिन्दी शायरी',
    lines: 'कुछ बातें किताबों में नहीं मिलतीं,\nकुछ लम्हे तस्वीरों में नहीं ठहरते,\nसच्चे लोग हमेशा दिल में रहते हैं।',
    attribution: 'दिल की बात',
    backgroundId: 'grad-burgundy-velvet',
    accentColor: '#E8C082',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'gn-01',
    title: 'Peaceful Good Night',
    category: 'good-night',
    language: 'hinglish',
    kicker: 'Shubh Ratri',
    lines: 'Din bhar ki bhaag-daud ko yahin chhodiye,\nKal ki subah nayi umeed laayegi,\nAaj sukoon se aaram kijiye.',
    attribution: 'Good Night',
    backgroundId: 'grad-ink-midnight',
    accentColor: '#E0BA6F',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'bu-01',
    title: 'Festive Business Greeting',
    category: 'business',
    language: 'english',
    kicker: 'Warm Festive Wishes',
    lines: 'Wishing our valued customers\nand families a season bright with\ngrowth, trust, and celebration.',
    attribution: 'From Our Team',
    backgroundId: 'img-festival-diwali',
    accentColor: '#E8B85C',
    recommendedFrame: 'business-strip',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'bi-01',
    title: 'Warm Birthday Blessing',
    category: 'birthday',
    language: 'english',
    kicker: 'Happy Birthday',
    lines: 'Wishing you a year shaped by\ngood health, honest laughter,\nand moments worth keeping close.',
    attribution: 'With Warm Wishes',
    backgroundId: 'grad-royal-plum',
    accentColor: '#E5B1C0',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'as-01',
    title: 'Aaj Ka Rashifal Thought',
    category: 'astrology',
    language: 'hinglish',
    kicker: 'Astrology · Daily Guide',
    lines: 'Aaj sitaare shanti aur dhairya ka\nsanket de rahe hain — har faisle se\npehle apne man ki suniye.',
    attribution: 'Aaj Ka Sanket',
    backgroundId: 'img-shayari-night',
    accentColor: '#E0BA6F',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'an-01',
    title: 'Anniversary Wishes',
    category: 'anniversary',
    language: 'english',
    kicker: 'Happy Anniversary',
    lines: 'May your journey together grow\nricher in kindness, patience, and\nshared smiles with every passing year.',
    attribution: 'Heartfelt Wishes',
    backgroundId: 'grad-burgundy-velvet',
    accentColor: '#E8C082',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'ts-01',
    title: "Today's Special Note",
    category: 'todays-special',
    language: 'english',
    kicker: "Today's Special",
    lines: 'Take one quiet moment today\nto appreciate how far you have come\nand who walked beside you.',
    attribution: 'Daily Card',
    backgroundId: 'grad-paper-ivory',
    accentColor: '#9E7328',
    recommendedFrame: 'editorial-bar',
    fontStyle: 'serif',
    textAlign: 'left',
  },
  {
    id: 'nd-01',
    title: 'Pride & Unity Wish',
    category: 'national-days',
    language: 'hinglish',
    kicker: 'Desh Bhakti',
    lines: 'Ekta, samman aur pragati ka sankalp\nhamesha hamare dil mein rahe.\nHar naagarik ko shubhkaamnayein.',
    attribution: 'National Day Wish',
    backgroundId: 'img-good-morning',
    accentColor: '#F0CA7A',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'bu-02',
    title: 'Customer Thank You',
    category: 'business',
    language: 'english',
    kicker: 'Thank You',
    lines: 'Thank you for trusting our craft\nand being part of our growing family.\nWe look forward to serving you again.',
    attribution: 'Visit Us Anytime',
    backgroundId: 'grad-paper-ivory',
    accentColor: '#9E7328',
    recommendedFrame: 'business-strip',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'gm-02',
    title: 'Suprabhat Sandesh',
    category: 'good-morning',
    language: 'hindi',
    kicker: 'सुप्रभात',
    lines: 'हर नई सुबह एक कोरा पन्ना है,\nउसे मुस्कान, आभार और विश्वास से\nआज फिर से खूबसूरत लिखिए।',
    attribution: 'शुभ दिन',
    backgroundId: 'img-good-morning',
    accentColor: '#F0CA7A',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'mo-02',
    title: 'Aaj Ka Suvichar',
    category: 'motivation',
    language: 'hindi',
    kicker: 'आज का सुविचार',
    lines: 'वक्त बदलता है, लोग भी बदलते हैं,\nलेकिन आपका नेक स्वभाव और मेहनत\nहमेशा आपकी असली पूँजी रहती है।',
    attribution: 'सुविचार संग्रह',
    backgroundId: 'grad-emerald-dusk',
    accentColor: '#E0BA6F',
    recommendedFrame: 'editorial-bar',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'sh-03',
    title: 'Dosti Ke Naam',
    category: 'shayari',
    language: 'hinglish',
    kicker: 'Dosti Shayari',
    lines: 'Bheed mein har koi saath chalta hai,\nAsli dost woh hota hai jo bina bulaye\nkhamoshi ko bhi samajh leta hai.',
    attribution: 'For True Friends',
    backgroundId: 'grad-emerald-dusk',
    accentColor: '#E0BA6F',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'fe-02',
    title: 'Shubh Deepawali',
    category: 'festivals',
    language: 'hindi',
    kicker: 'शुभ दीपावली',
    lines: 'दीयों की रोशनी से हर आंगन जगमगाए,\nसुख, शांति और समृद्धि का वास हो,\nआप सबको दीपावली की शुभकामनाएँ।',
    attribution: 'सपरिवार शुभकामना',
    backgroundId: 'img-festival-diwali',
    accentColor: '#E8B85C',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'de-02',
    title: 'Har Din Shubh Ho',
    category: 'devotion',
    language: 'hinglish',
    kicker: 'Bhakti Vichar',
    lines: 'Jahan shraddha aur sachai hoti hai,\nWahan mushkilein bhi raasta de deti hain.\nAapka din shubh aur shant ho.',
    attribution: 'Pratah Smaran',
    backgroundId: 'img-devotion-temple',
    accentColor: '#E5BF78',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'gn-02',
    title: 'Quiet Evening Note',
    category: 'good-night',
    language: 'english',
    kicker: 'Good Night',
    lines: 'Close the day with gratitude for\nwhat went well, and gentle rest\nfor everything still unfolding.',
    attribution: 'Evening Note',
    backgroundId: 'img-motivation-horizon',
    accentColor: '#E6C6A8',
    recommendedFrame: 'minimal-sign',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'bu-03',
    title: 'Grand Opening Announcement',
    category: 'business',
    language: 'english',
    kicker: 'Special Offer',
    lines: 'Celebrate with us this week and enjoy\nexclusive seasonal pricing across\nour entire curated collection.',
    attribution: 'Visit Our Store',
    backgroundId: 'grad-ink-midnight',
    accentColor: '#E0BA6F',
    recommendedFrame: 'business-strip',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'bi-02',
    title: 'Janamdin Mubarak',
    category: 'birthday',
    language: 'hinglish',
    kicker: 'Janamdin Mubarak',
    lines: 'Har saal aapki muskaan gehri ho,\nHar khwaab sukoon se poora ho,\nAane wala waqt khushiyon se bhara ho.',
    attribution: 'Dil Se Dua',
    backgroundId: 'grad-ink-midnight',
    accentColor: '#E0BA6F',
    recommendedFrame: 'portrait-badge',
    fontStyle: 'serif',
    textAlign: 'center',
  },
  {
    id: 'sh-04',
    title: 'Late Night Verse',
    category: 'shayari',
    language: 'english',
    kicker: 'Midnight Shayari',
    lines: 'I kept the porch light burning late,\nnot because I waited for a knock,\nbut because quiet nights deserve warmth.',
    attribution: 'ShayariFrame Original',
    backgroundId: 'grad-paper-ivory',
    accentColor: '#9E7328',
    recommendedFrame: 'minimal-sign',
    fontStyle: 'serif',
    textAlign: 'left',
  },
  {
    id: 'fe-03',
    title: 'Eid Mubarak',
    category: 'festivals',
    language: 'english',
    kicker: 'Eid Mubarak',
    lines: 'May peace enter every corner of\nyour home, and may gratitude stay\nlong after the lanterns dim.',
    attribution: 'Festive Blessing',
    backgroundId: 'img-shayari-night',
    accentColor: '#E0BA6F',
    recommendedFrame: 'gallery-card',
    fontStyle: 'serif',
    textAlign: 'center',
  },
];

function buildMixedDefaultFeed(
  bhaktiFestivals: TemplateItem[],
  featured: TemplateItem[],
  rest: TemplateItem[]
): TemplateItem[] {
  // Prioritize a rich visual mix of God (Hanuman, Shiva, Ram, Krishna, Ganesh, Durga, Sai)
  // & latest festivals (Christmas, New Year, Diwali, etc.) interleaved with featured cards
  const godList = bhaktiFestivals.filter(
    (t) =>
      t.theme === 'hanuman' ||
      t.theme === 'shiva' ||
      t.theme === 'ram' ||
      t.theme === 'krishna' ||
      t.theme === 'ganesh' ||
      t.theme === 'durga' ||
      t.theme === 'sai'
  );
  const festList = bhaktiFestivals.filter(
    (t) =>
      t.theme === 'christmas' ||
      t.theme === 'new-year' ||
      t.theme === 'diwali' ||
      t.theme === 'holi' ||
      t.theme === 'eid' ||
      t.theme === 'festival'
  );

  // Rotate deities so consecutive cards show varied gods & images
  const deityOrder = ['hanuman', 'shiva', 'krishna', 'ganesh', 'ram', 'durga', 'sai'];
  const rotatedGods: TemplateItem[] = [];
  const buckets = deityOrder.map((d) => godList.filter((g) => g.theme === d));
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxLen; i++) {
    for (const b of buckets) {
      if (b[i]) rotatedGods.push(b[i]);
    }
  }

  const head: TemplateItem[] = [];
  const used = new Set<string>();
  const pushUnique = (item?: TemplateItem) => {
    if (item && !used.has(item.id)) {
      head.push(item);
      used.add(item.id);
    }
  };

  let gi = 0;
  let fi = 0;
  let si = 0;
  while (gi < rotatedGods.length || fi < festList.length || si < featured.length) {
    // Mostly God & latest festivals (2 god, 1 festival, 1 god, 1 featured)
    pushUnique(rotatedGods[gi++]);
    pushUnique(festList[fi++]);
    pushUnique(rotatedGods[gi++]);
    pushUnique(featured[si++]);
  }

  const tail = [...bhaktiFestivals, ...featured, ...rest].filter((t) => !used.has(t.id));
  return [...head, ...tail];
}

export const TEMPLATES: TemplateItem[] = buildMixedDefaultFeed(
  BHAKTI_CHRISTMAS_TEMPLATES,
  FEATURED_TEMPLATES,
  [...generateExtraHindiTemplates(), ...generateTemplateLibrary()]
);

export const TEMPLATE_COUNTS_BY_CATEGORY: Record<string, number> = TEMPLATES.reduce(
  (acc, item) => {
    acc[item.category] = (acc[item.category] || 0) + 1;
    return acc;
  },
  {} as Record<string, number>
);

export const TEMPLATE_COUNTS_BY_LANGUAGE: Record<Exclude<LanguageId, 'all'>, number> =
  TEMPLATES.reduce(
    (acc, item) => {
      acc[item.language] = (acc[item.language] || 0) + 1;
      return acc;
    },
    { hindi: 0, english: 0, hinglish: 0 }
  );

export function getBackgroundById(id: string): BackgroundPreset {
  return BACKGROUNDS.find((bg) => bg.id === id) || BACKGROUNDS[0];
}

export function getCategoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label || id;
}

export function getLanguageLabel(id: LanguageId): string {
  return LANGUAGES.find((l) => l.id === id)?.label || id;
}
