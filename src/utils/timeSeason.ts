import { CategoryId, TemplateItem } from '../types';

export type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'night';
export type SeasonId = 'winter' | 'spring' | 'summer' | 'monsoon' | 'festive';

export interface ContextMeta {
  timeSlot: TimeSlot;
  season: SeasonId;
  timeLabel: string;
  seasonLabel: string;
  greetingLine: string;
  priorityCategories: Exclude<CategoryId, 'all'>[];
}

export function getTimeAndSeasonContext(date: Date = new Date()): ContextMeta {
  const hour = date.getHours();
  const month = date.getMonth(); // 0 = Jan, 11 = Dec

  let season: SeasonId = 'winter';
  let seasonLabel = 'Winter';
  let seasonCats: Exclude<CategoryId, 'all'>[] = ['good-morning', 'festivals', 'shayari'];

  if (month === 2 || month === 3) {
    season = 'spring';
    seasonLabel = 'Spring';
    seasonCats = ['festivals', 'good-morning', 'motivation'];
  } else if (month === 4 || month === 5) {
    season = 'summer';
    seasonLabel = 'Summer';
    seasonCats = ['good-morning', 'motivation', 'todays-special'];
  } else if (month >= 6 && month <= 8) {
    season = 'monsoon';
    seasonLabel = 'Monsoon';
    seasonCats = ['shayari', 'national-days', 'devotion'];
  } else if (month === 9 || month === 10) {
    season = 'festive';
    seasonLabel = 'Festive Season';
    seasonCats = ['festivals', 'business', 'devotion'];
  } else {
    season = 'winter';
    seasonLabel = 'Winter';
    seasonCats = ['good-morning', 'shayari', 'festivals'];
  }

  let timeSlot: TimeSlot = 'morning';
  let timeLabel = 'Morning';
  let greetingLine = 'Fresh morning picks';
  let timeCats: Exclude<CategoryId, 'all'>[] = ['good-morning', 'devotion', 'motivation'];

  if (hour >= 5 && hour < 12) {
    timeSlot = 'morning';
    timeLabel = 'Morning';
    greetingLine = 'Morning picks';
    timeCats = ['good-morning', 'devotion', 'motivation'];
  } else if (hour >= 12 && hour < 17) {
    timeSlot = 'afternoon';
    timeLabel = 'Afternoon';
    greetingLine = 'Afternoon picks';
    timeCats = ['motivation', 'business', 'todays-special'];
  } else if (hour >= 17 && hour < 21) {
    timeSlot = 'evening';
    timeLabel = 'Evening';
    greetingLine = 'Evening picks';
    timeCats = ['shayari', 'festivals', 'devotion'];
  } else {
    timeSlot = 'night';
    timeLabel = 'Night';
    greetingLine = 'Night picks';
    timeCats = ['good-night', 'shayari', 'astrology'];
  }

  const combined: Exclude<CategoryId, 'all'>[] = [];
  for (const cat of [...timeCats, ...seasonCats]) {
    if (!combined.includes(cat)) combined.push(cat);
  }

  return {
    timeSlot,
    season,
    timeLabel,
    seasonLabel,
    greetingLine,
    priorityCategories: combined,
  };
}

export function getHeroDeckTemplates(
  allTemplates: TemplateItem[],
  ctx: ContextMeta
): TemplateItem[] {
  const picks: TemplateItem[] = [];
  const usedIds = new Set<string>();

  // Pick one crisp, clean featured template from each priority category first
  for (const cat of ctx.priorityCategories) {
    const match =
      allTemplates.find((t) => t.category === cat && !usedIds.has(t.id) && t.backgroundId.startsWith('img-')) ||
      allTemplates.find((t) => t.category === cat && !usedIds.has(t.id));
    if (match) {
      picks.push(match);
      usedIds.add(match.id);
    }
    if (picks.length >= 5) break;
  }

  // Ensure at least 5 distinct cards for smooth continuous carousel rotation
  for (const t of allTemplates) {
    if (picks.length >= 5) break;
    if (!usedIds.has(t.id) && t.backgroundId.startsWith('img-')) {
      picks.push(t);
      usedIds.add(t.id);
    }
  }

  return picks;
}

export function getCategoryFooterColor(category: Exclude<CategoryId, 'all'>): string {
  switch (category) {
    case 'good-morning':
      return '#6E5629';
    case 'devotion':
      return '#6B5224';
    case 'festivals':
      return '#5E3824';
    case 'motivation':
      return '#2C3B47';
    case 'good-night':
      return '#23283A';
    case 'shayari':
      return '#3F2730';
    case 'birthday':
      return '#4D2B42';
    case 'astrology':
      return '#292A44';
    case 'anniversary':
      return '#522833';
    case 'business':
      return '#1C2229';
    case 'todays-special':
      return '#3A4235';
    case 'national-days':
      return '#273A32';
    default:
      return '#3A3224';
  }
}

export function getCategorySwatchColor(category: Exclude<CategoryId, 'all'>): string {
  switch (category) {
    case 'good-morning':
      return '#DFB362';
    case 'devotion':
      return '#E5BF78';
    case 'festivals':
      return '#E8A55C';
    case 'motivation':
      return '#6FA2B8';
    case 'good-night':
      return '#8398C9';
    case 'shayari':
      return '#D6899B';
    case 'birthday':
      return '#E2A3B8';
    case 'astrology':
      return '#A89ED4';
    case 'anniversary':
      return '#DF95A4';
    case 'business':
      return '#E0BA6F';
    case 'todays-special':
      return '#9BB88A';
    case 'national-days':
      return '#7AB095';
    default:
      return '#E0BA6F';
  }
}
