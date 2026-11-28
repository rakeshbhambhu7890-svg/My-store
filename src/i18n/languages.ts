import { LanguageCode } from '../types';

export interface LanguageOption {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
  isPrimary?: boolean;
  rtl?: boolean;
}

export const PRIMARY_LANGUAGES: LanguageOption[] = [
  { code: 'en', englishName: 'English', nativeName: 'English', isPrimary: true },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी', isPrimary: true },
];

// All 22 Official Scheduled Indian Languages (Eighth Schedule of the Constitution of India)
export const SCHEDULED_INDIAN_LANGUAGES: LanguageOption[] = [
  { code: 'as', englishName: 'Assamese', nativeName: 'অসমীয়া' },
  { code: 'bn', englishName: 'Bengali', nativeName: 'বাংলা' },
  { code: 'brx', englishName: 'Bodo', nativeName: 'बड़ो' },
  { code: 'doi', englishName: 'Dogri', nativeName: 'डोगरी' },
  { code: 'gu', englishName: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'hi', englishName: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'kn', englishName: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ks', englishName: 'Kashmiri', nativeName: 'کٲشُر', rtl: true },
  { code: 'kok', englishName: 'Konkani', nativeName: 'कोंकणी' },
  { code: 'mai', englishName: 'Maithili', nativeName: 'मैथिली' },
  { code: 'ml', englishName: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'mni', englishName: 'Manipuri', nativeName: 'মৈতৈলোন্' },
  { code: 'mr', englishName: 'Marathi', nativeName: 'मराठी' },
  { code: 'ne', englishName: 'Nepali', nativeName: 'नेपाली' },
  { code: 'or', englishName: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'pa', englishName: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'sa', englishName: 'Sanskrit', nativeName: 'संस्कृतम्' },
  { code: 'sat', englishName: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ' },
  { code: 'sd', englishName: 'Sindhi', nativeName: 'سنڌي', rtl: true },
  { code: 'ta', englishName: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', englishName: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'ur', englishName: 'Urdu', nativeName: 'اردو', rtl: true },
];

export const ALL_LANGUAGES: LanguageOption[] = [
  ...PRIMARY_LANGUAGES,
  ...SCHEDULED_INDIAN_LANGUAGES.filter((l) => l.code !== 'hi'),
];

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return ALL_LANGUAGES.find((l) => l.code === code) || PRIMARY_LANGUAGES[0];
}
