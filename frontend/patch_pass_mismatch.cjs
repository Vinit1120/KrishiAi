const fs = require('fs');

const updates = {
  'English': { passwordMismatch: 'Passwords do not match.' },
  'Hindi (हिन्दी)': { passwordMismatch: 'पासवर्ड मेल नहीं खाते।' },
  'Bengali (বাংলা)': { passwordMismatch: 'পাসওয়ার্ড মিলছে না।' },
  'Marathi (मराठी)': { passwordMismatch: 'पासवर्ड जुळत नाहीत.' },
  'Tamil (தமிழ்)': { passwordMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை.' },
  'Telugu (తెలుగు)': { passwordMismatch: 'పాస్‌వర్డ్‌లు సరిపోలడం లేదు.' },
  'Gujarati (ગુજરાતી)': { passwordMismatch: 'પાસવર્ડ્સ મેળ ખાતા નથી.' },
  'Punjabi (ਪੰਜਾਬੀ)': { passwordMismatch: 'ਪਾਸਵਰਡ ਮੇਲ ਨਹੀਂ ਖਾਂਦੇ।' },
  'Marwadi': { passwordMismatch: 'पासवर्ड मेल नी खावे।' }
};

let content = fs.readFileSync('./src/lib/translations.ts', 'utf8');

for (const [lang, changes] of Object.entries(updates)) {
  const marker = "'" + lang + "': {";
  const startIdx = content.indexOf(marker);
  if (startIdx !== -1) {
    let endIdx = content.indexOf('},', startIdx);
    if (endIdx === -1) endIdx = content.indexOf('}', startIdx);
    
    let block = content.substring(startIdx, endIdx);
    if (!block.includes('passwordMismatch:')) {
       block += `    passwordMismatch: '${changes.passwordMismatch}',\n`;
    }
    content = content.substring(0, startIdx) + block + content.substring(endIdx);
  }
}

fs.writeFileSync('./src/lib/translations.ts', content, 'utf8');
