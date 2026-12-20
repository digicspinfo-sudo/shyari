export type CategoryId =
  | 'all'
  | 'good-morning'
  | 'devotion'
  | 'festivals'
  | 'motivation'
  | 'good-night'
  | 'birthday'
  | 'shayari'
  | 'astrology'
  | 'anniversary'
  | 'business'
  | 'todays-special'
  | 'national-days';

export type LanguageId = 'all' | 'english' | 'hinglish' | 'hindi';

export type FrameStyleId =
  | 'portrait-badge'
  | 'editorial-bar'
  | 'gallery-card'
  | 'business-strip'
  | 'minimal-sign';

export type AspectRatioId = '9:16' | '4:5' | '1:1';

export type TextAlignId = 'center' | 'left';

export type FontStyleId = 'serif' | 'sans';

export type ProfileMode = 'personal' | 'business';

export type TemplateTheme =
  | 'hanuman'
  | 'shiva'
  | 'ram'
  | 'krishna'
  | 'ganesh'
  | 'durga'
  | 'sai'
  | 'christmas'
  | 'new-year'
  | 'diwali'
  | 'holi'
  | 'eid'
  | 'festival';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  createdAt: number;
}

export interface UserProfile {
  mode: ProfileMode;
  name: string;
  tagline: string;
  photoUrl: string;
  businessName: string;
  businessLogoUrl: string;
  phone: string;
  handle: string;
  defaultFrameStyle: FrameStyleId;
  showPhoto: boolean;
}

export interface BackgroundPreset {
  id: string;
  label: string;
  type: 'image' | 'gradient';
  imageUrl?: string;
  gradientStops?: [string, string, string?];
  defaultTextColor: string;
  defaultAccent: string;
  defaultScrim: number;
  isLight?: boolean;
}

export interface TemplateItem {
  id: string;
  title: string;
  category: Exclude<CategoryId, 'all'>;
  language: Exclude<LanguageId, 'all'>;
  theme?: TemplateTheme;
  lines: string;
  attribution: string;
  kicker: string;
  backgroundId: string;
  accentColor: string;
  recommendedFrame: FrameStyleId;
  fontStyle: FontStyleId;
  textAlign: TextAlignId;
}

export interface StudioConfig {
  id?: string;
  templateId: string;
  title: string;
  category: Exclude<CategoryId, 'all'>;
  language: Exclude<LanguageId, 'all'>;
  theme?: TemplateTheme;
  lines: string;
  attribution: string;
  kicker: string;
  backgroundId: string;
  customBgUrl?: string;
  accentColor: string;
  frameStyle: FrameStyleId;
  aspectRatio: AspectRatioId;
  fontStyle: FontStyleId;
  textAlign: TextAlignId;
  fontSizeScale: number;
  scrimOpacity: number;
  modeOverride?: ProfileMode;
}

export interface SavedFrame extends StudioConfig {
  id: string;
  savedAt: number;
}
