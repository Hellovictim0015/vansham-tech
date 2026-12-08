export interface Lang {
  code: string;
  native: string; // name written in its own script
  english: string;
  rtl?: boolean;
}

/** English + the 22 languages of the Eighth Schedule of the Indian Constitution. Order = column order in messages. */
export const LANGS: Lang[] = [
  { code: "hi", native: "हिन्दी", english: "Hindi" },
  { code: "en", native: "English", english: "English" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "te", native: "తెలుగు", english: "Telugu" },
  { code: "mr", native: "मराठी", english: "Marathi" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "ur", native: "اردو", english: "Urdu", rtl: true },
  { code: "gu", native: "ગુજરાતી", english: "Gujarati" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada" },
  { code: "or", native: "ଓଡ଼ିଆ", english: "Odia" },
  { code: "ml", native: "മലയാളം", english: "Malayalam" },
  { code: "pa", native: "ਪੰਜਾਬੀ", english: "Punjabi" },
  { code: "as", native: "অসমীয়া", english: "Assamese" },
  { code: "mai", native: "मैथिली", english: "Maithili" },
  { code: "sa", native: "संस्कृतम्", english: "Sanskrit" },
  { code: "ne", native: "नेपाली", english: "Nepali" },
  { code: "sd", native: "सिन्धी", english: "Sindhi" },
  { code: "kok", native: "कोंकणी", english: "Konkani" },
  { code: "doi", native: "डोगरी", english: "Dogri" },
  { code: "ks", native: "کٲشُر", english: "Kashmiri", rtl: true },
  { code: "sat", native: "ᱥᱟᱱᱛᱟᱲᱤ", english: "Santali" },
  { code: "brx", native: "बड़ो", english: "Bodo" },
  { code: "mni", native: "মৈতৈলোন্", english: "Manipuri (Meitei)" },
];

export const DEFAULT_LANG = "hi";
export const LANG_STORAGE_KEY = "vansham_lang";
