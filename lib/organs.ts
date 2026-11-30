import type { OrganId, OrganStatus } from './types';

export const ORGAN_IDS: readonly OrganId[] = [
  'thyroid',
  'lungs',
  'heart',
  'liver',
  'stomach',
  'pancreas',
  'kidneys',
  'intestines',
  'bones',
  'blood',
  'other',
];

export const ORGANS: Record<OrganId, { label: { en: string; hi: string }; blurb: { en: string; hi: string } }> = {
  thyroid: {
    label: { en: 'Thyroid', hi: 'थायरॉइड' },
    blurb: {
      en: 'A small gland in your neck that sets how fast your body uses energy.',
      hi: 'गले में एक छोटी ग्रंथि जो तय करती है कि शरीर ऊर्जा कितनी तेज़ी से इस्तेमाल करे।',
    },
  },
  lungs: {
    label: { en: 'Lungs', hi: 'फेफड़े' },
    blurb: {
      en: 'Bring oxygen into your blood and take carbon dioxide out.',
      hi: 'खून में ऑक्सीजन लाते हैं और कार्बन डाइऑक्साइड बाहर निकालते हैं।',
    },
  },
  heart: {
    label: { en: 'Heart & cholesterol', hi: 'दिल और कोलेस्ट्रॉल' },
    blurb: {
      en: 'Pumps blood around your body. Blood fats like cholesterol affect its vessels.',
      hi: 'पूरे शरीर में खून पंप करता है। कोलेस्ट्रॉल जैसी चर्बी इसकी नसों पर असर डालती है।',
    },
  },
  liver: {
    label: { en: 'Liver', hi: 'लिवर' },
    blurb: {
      en: 'Cleans your blood, stores energy and helps digest fat.',
      hi: 'खून साफ़ करता है, ऊर्जा जमा करता है और चर्बी पचाने में मदद करता है।',
    },
  },
  stomach: {
    label: { en: 'Stomach', hi: 'पेट' },
    blurb: {
      en: 'Breaks down the food you eat.',
      hi: 'खाए हुए खाने को तोड़कर पचाता है।',
    },
  },
  pancreas: {
    label: { en: 'Pancreas & sugar', hi: 'पैंक्रियास और शुगर' },
    blurb: {
      en: 'Makes insulin, which keeps your blood sugar steady.',
      hi: 'इंसुलिन बनाता है, जो ब्लड शुगर को संतुलित रखता है।',
    },
  },
  kidneys: {
    label: { en: 'Kidneys', hi: 'किडनी' },
    blurb: {
      en: 'Filter waste out of your blood and make urine.',
      hi: 'खून से कचरा छानती हैं और पेशाब बनाती हैं।',
    },
  },
  intestines: {
    label: { en: 'Intestines', hi: 'आंतें' },
    blurb: {
      en: 'Take in nutrients from food and pass out waste.',
      hi: 'खाने से पोषण लेती हैं और कचरा बाहर निकालती हैं।',
    },
  },
  bones: {
    label: { en: 'Bones', hi: 'हड्डियाँ' },
    blurb: {
      en: 'Hold you up and store calcium. Vitamin D keeps them strong.',
      hi: 'शरीर को सहारा देती हैं और कैल्शियम जमा करती हैं। विटामिन D इन्हें मज़बूत रखता है।',
    },
  },
  blood: {
    label: { en: 'Blood', hi: 'खून' },
    blurb: {
      en: 'Carries oxygen, fights infection and helps cuts heal.',
      hi: 'ऑक्सीजन पहुँचाता है, संक्रमण से लड़ता है और घाव भरने में मदद करता है।',
    },
  },
  other: {
    label: { en: 'Other tests', hi: 'अन्य जाँचें' },
    blurb: {
      en: "Results that don't belong to one organ.",
      hi: 'ऐसे नतीजे जो किसी एक अंग से नहीं जुड़े।',
    },
  },
};

export const TONE: Record<OrganStatus, string> = {
  normal: '#3FD8C2',
  borderline: '#F5B544',
  low: '#FF5A4E',
  high: '#FF5A4E',
  critical: '#FF5A4E',
  unknown: '#8C9BAB',
  none: '#2A3644',
};

export const ORGAN_HINTS: Array<[RegExp, OrganId]> = [
  [/\b(tsh|ft3|ft4|t3|t4|thyro|thyroxine)\b/i, 'thyroid'],
  [/(sgpt|sgot|\balt\b|\bast\b|bilirubin|alkaline phosph|\balp\b|\bggt\b|albumin|globulin|total protein|a\/g ratio)/i, 'liver'],
  [/(cholesterol|\bldl\b|\bhdl\b|vldl|triglycer|troponin|ck-?mb|lipoprotein|\bapo)/i, 'heart'],
  [/(creatinine|urea|\bbun\b|uric|egfr|sodium|potassium|chloride|microalbumin)/i, 'kidneys'],
  [/(glucose|sugar|hba1c|\ba1c\b|insulin|amylase|lipase|\bfbs\b|\bppbs\b|\brbs\b)/i, 'pancreas'],
  [/(vitamin\s*d|25-?oh|calcium|phosph(orus|ate)|\bpth\b)/i, 'bones'],
  [/(haemoglobin|hemoglobin|\bhb\b|\bhgb\b|\brbc\b|\bwbc\b|\btlc\b|platelet|haematocrit|hematocrit|\bpcv\b|\bmcv\b|\bmch\b|\bmchc\b|\brdw|neutrophil|lymphocyte|monocyte|eosinophil|basophil|\besr\b|ferritin|\biron\b|tibc|b12|folate|folic)/i, 'blood'],
  [/(h\.?\s?pylori|gastrin|pepsinogen)/i, 'stomach'],
  [/(stool|occult|calprotectin|\bttg\b|transglutaminase)/i, 'intestines'],
  [/(spo2|\bpo2\b|\bpco2\b|oxygen saturation)/i, 'lungs'],
];
