import type { Lang, OrganStatus } from './types';

export const LANG_KEY = 'bodytwin.lang';

export const STR = {
  safety: {
    en: 'Body Twin explains your report. It does not diagnose. Talk to a doctor about your results.',
    hi: 'Body Twin आपकी रिपोर्ट समझाता है। यह बीमारी की पहचान नहीं करता। अपने नतीजों के बारे में डॉक्टर से बात करें।',
  },
  language: { en: 'Language', hi: 'भाषा' },
  newReport: { en: 'New report', hi: 'नई रिपोर्ट' },
  eyebrow: { en: 'Lab report · in plain words', hi: 'लैब रिपोर्ट · आसान भाषा में' },
  heroA: { en: 'Your lab report,', hi: 'आपकी लैब रिपोर्ट,' },
  heroB: { en: 'on a body you can read.', hi: 'शरीर पर, समझने लायक।' },
  heroSub: {
    en: 'Photograph or upload a blood test. Body Twin lights up the organs each result is about and explains it in plain English or Hindi.',
    hi: 'ब्लड टेस्ट की फ़ोटो लें या फ़ाइल डालें। Body Twin दिखाता है कि हर नतीजा किस अंग से जुड़ा है और उसे आसान हिंदी या अंग्रेज़ी में समझाता है।',
  },
  dropTitle: { en: 'Drop your report here', hi: 'अपनी रिपोर्ट यहाँ छोड़ें' },
  dropOr: { en: 'or', hi: 'या' },
  chooseFile: { en: 'choose a file', hi: 'फ़ाइल चुनें' },
  upload: { en: 'Upload report', hi: 'रिपोर्ट अपलोड करें' },
  photo: { en: 'Take a photo', hi: 'फ़ोटो लें' },
  sample: { en: 'Try a sample report', hi: 'सैंपल रिपोर्ट देखें' },
  formats: { en: 'JPG, PNG, WebP or PDF · photos up to 8 MB, PDFs up to 4 MB', hi: 'JPG, PNG, WebP या PDF · फ़ोटो 8 MB तक, PDF 4 MB तक' },
  privacy: {
    en: 'Your file is read once in memory and never stored. No account, no tracking.',
    hi: 'आपकी फ़ाइल सिर्फ़ एक बार मेमोरी में पढ़ी जाती है, कहीं सेव नहीं होती। न खाता, न ट्रैकिंग।',
  },
  credit: {
    en: 'Made for VITB–JHU Health-Hack 2027 · Digital health literacy',
    hi: 'VITB–JHU Health-Hack 2027 के लिए · डिजिटल स्वास्थ्य साक्षरता',
  },
  readingEyebrow: { en: 'Reading', hi: 'पढ़ रहे हैं' },
  readingTitle: { en: 'Reading your report…', hi: 'आपकी रिपोर्ट पढ़ी जा रही है…' },
  readingHint: {
    en: 'This usually takes 10–30 seconds. Your file stays in memory only.',
    hi: 'इसमें आमतौर पर 10–30 सेकंड लगते हैं। आपकी फ़ाइल सिर्फ़ मेमोरी में रहती है।',
  },
  cancel: { en: 'Cancel', hi: 'रद्द करें' },
  anotherFile: { en: 'Choose another file', hi: 'दूसरी फ़ाइल चुनें' },
  sampleBadge: {
    en: 'Sample report — made-up numbers for demonstration, not a real person.',
    hi: 'सैंपल रिपोर्ट — सिर्फ़ दिखाने के लिए बनाए गए नंबर, किसी असली व्यक्ति के नहीं।',
  },
  inRange: { en: 'In range', hi: 'सीमा में' },
  borderline: { en: 'Borderline', hi: 'सीमा के पास' },
  outOfRange: { en: 'Out of range', hi: 'सीमा से बाहर' },
  unknownCount: { en: '+{n} with no range printed', hi: '+{n} जिनकी सीमा छपी नहीं है' },
  tapHint: {
    en: 'Tap a glowing organ, or pick one below.',
    hi: 'किसी चमकते अंग को छुएँ, या नीचे से चुनें।',
  },
  allResults: { en: 'All results', hi: 'सभी नतीजे' },
  back: { en: 'All results', hi: 'सभी नतीजे' },
  doctorShort: { en: 'Ask a doctor about this', hi: 'डॉक्टर से इसके बारे में पूछें' },
  doctorSoon: { en: 'Please talk to a doctor about this result', hi: 'कृपया इस नतीजे के बारे में डॉक्टर से बात करें' },
  doctorSoonSub: {
    en: 'One or more results here are far outside the range printed on your report.',
    hi: 'यहाँ एक या ज़्यादा नतीजे आपकी रिपोर्ट पर छपी सीमा से काफ़ी बाहर हैं।',
  },
  noTests: {
    en: 'This report has no tests for the {organ}.',
    hi: 'इस रिपोर्ट में {organ} की कोई जाँच नहीं है।',
  },
  whatMeans: { en: 'What this means', hi: 'इसका मतलब' },
  reportFlag: { en: 'Report flag:', hi: 'रिपोर्ट पर निशान:' },
  askDoctor: {
    en: 'Only a doctor can tell what these results mean for you.',
    hi: 'ये नतीजे आपके लिए क्या मायने रखते हैं, यह सिर्फ़ डॉक्टर बता सकते हैं।',
  },
  expand: { en: 'Show all results', hi: 'सभी नतीजे दिखाएँ' },
  collapse: { en: 'Show the body', hi: 'शरीर दिखाएँ' },
  legendNormal: { en: 'In range', hi: 'सीमा में' },
  legendBorder: { en: 'Borderline', hi: 'सीमा के पास' },
  legendOut: { en: 'Out of range', hi: 'सीमा से बाहर' },
  legendNone: { en: 'Not in report', hi: 'रिपोर्ट में नहीं' },
  gestureTouch: { en: 'Drag to turn · Pinch to zoom', hi: 'घुमाने के लिए खींचें · ज़ूम के लिए पिंच करें' },
  gestureMouse: { en: 'Drag to turn · Scroll to zoom', hi: 'घुमाने के लिए खींचें · ज़ूम के लिए स्क्रॉल करें' },
  canvasLabel: {
    en: '3D body. Organs glow by result: teal in range, amber borderline, red out of range. The same results are listed in the panel.',
    hi: '3D शरीर। अंग नतीजों के हिसाब से चमकते हैं: हरा-नीला सीमा में, पीला सीमा के पास, लाल सीमा से बाहर। यही नतीजे पैनल में भी लिखे हैं।',
  },
  noWebgl: {
    en: "3D view isn't available on this device. All your results are listed below.",
    hi: 'इस डिवाइस पर 3D व्यू नहीं चल रहा। आपके सभी नतीजे नीचे लिखे हैं।',
  },
  srReading: { en: 'Reading your report.', hi: 'आपकी रिपोर्ट पढ़ी जा रही है।' },
  srResults: {
    en: 'Results ready: {a} in range, {b} borderline, {c} out of range.',
    hi: 'नतीजे तैयार: {a} सीमा में, {b} सीमा के पास, {c} सीमा से बाहर।',
  },
  rangePrinted: { en: 'Printed range: {r}', hi: 'छपी हुई सीमा: {r}' },
  rangeNone: { en: 'No range printed on report', hi: 'रिपोर्ट पर सीमा नहीं छपी' },
  err_title: { en: "Couldn't read that report", hi: 'रिपोर्ट नहीं पढ़ी जा सकी' },
  err_no_key_title: { en: 'Live reading is off', hi: 'लाइव पढ़ाई अभी बंद है' },
  err_no_file: {
    en: 'No file arrived. Please choose a report to upload.',
    hi: 'कोई फ़ाइल नहीं मिली। कृपया अपलोड के लिए रिपोर्ट चुनें।',
  },
  err_bad_type: {
    en: "That file type isn't supported. Use a JPG, PNG or WebP photo, or a PDF.",
    hi: 'यह फ़ाइल नहीं चलेगी। JPG, PNG, WebP फ़ोटो या PDF डालें।',
  },
  err_too_large: {
    en: 'That file is too big. Use a PDF under 4 MB, or take a photo of the page instead.',
    hi: 'फ़ाइल बहुत बड़ी है। 4 MB से छोटी PDF डालें, या पन्ने की फ़ोटो लें।',
  },
  err_no_key: {
    en: "Report reading isn't set up on this server right now. You can still explore the sample report.",
    hi: 'इस सर्वर पर अभी रिपोर्ट पढ़ना चालू नहीं है। आप सैंपल रिपोर्ट देख सकते हैं।',
  },
  err_timeout: {
    en: 'Reading took too long. Try a sharper photo, or explore the sample report.',
    hi: 'पढ़ने में बहुत देर लगी। साफ़ फ़ोटो से फिर कोशिश करें, या सैंपल रिपोर्ट देखें।',
  },
  err_model_error: {
    en: "We couldn't read the report this time. Try again, or explore the sample report.",
    hi: 'इस बार रिपोर्ट नहीं पढ़ी जा सकी। फिर कोशिश करें, या सैंपल रिपोर्ट देखें।',
  },
  err_unreadable: {
    en: "We couldn't find test results in that file. Make sure the whole report is in the photo and the text is sharp.",
    hi: 'इस फ़ाइल में जाँच के नतीजे नहीं मिले। पूरी रिपोर्ट फ़ोटो में हो और अक्षर साफ़ दिखें।',
  },
  err_network: {
    en: "Couldn't reach the server. Check your connection and try again.",
    hi: 'सर्वर से जुड़ नहीं पाए। इंटरनेट देखें और फिर कोशिश करें।',
  },
} as const;

export function t(key: keyof typeof STR, lang: Lang, vars?: Record<string, string | number>): string {
  let s: string = STR[key][lang];
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replace(`{${k}}`, String(v));
    }
  }
  return s;
}

export function statusLabel(s: OrganStatus, dir: 'low'|'high'|null, lang: Lang): string {
  if (s === 'normal') return lang === 'en' ? 'In range' : 'सीमा में';
  if (s === 'borderline') {
    if (dir === 'low') return lang === 'en' ? 'Slightly below range' : 'सीमा से थोड़ा कम';
    return lang === 'en' ? 'Slightly above range' : 'सीमा से थोड़ा ज़्यादा';
  }
  if (s === 'high') return lang === 'en' ? 'Above range' : 'सीमा से ज़्यादा';
  if (s === 'low') return lang === 'en' ? 'Below range' : 'सीमा से कम';
  if (s === 'critical') {
    if (dir === 'low') return lang === 'en' ? 'Far below range' : 'सीमा से बहुत कम';
    return lang === 'en' ? 'Far above range' : 'सीमा से बहुत ज़्यादा';
  }
  if (s === 'unknown') return lang === 'en' ? 'No range printed' : 'सीमा नहीं छपी';
  return lang === 'en' ? 'Not in this report' : 'इस रिपोर्ट में नहीं';
}
