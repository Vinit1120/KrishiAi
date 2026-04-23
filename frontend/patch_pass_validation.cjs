const fs = require('fs');

const updates = {
  'English': {
    passLength: 'Password must be at least 8 characters.',
    passUpper: 'Password must contain at least one uppercase letter.',
    passLower: 'Password must contain at least one lowercase letter.',
    passNumber: 'Password must contain at least one number.',
    passSpecial: 'Password must contain at least one special character.'
  },
  'Hindi (हिन्दी)': {
    passLength: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।',
    passUpper: 'पासवर्ड में कम से कम एक बड़ा अक्षर होना चाहिए।',
    passLower: 'पासवर्ड में कम से कम एक छोटा अक्षर होना चाहिए।',
    passNumber: 'पासवर्ड में कम से कम एक संख्या होनी चाहिए।',
    passSpecial: 'पासवर्ड में कम से कम एक विशेष वर्ण होना चाहिए।'
  },
  'Bengali (বাংলা)': {
    passLength: 'পাসওয়ার্ড অন্তত ৮ অক্ষরের হতে হবে।',
    passUpper: 'পাসওয়ার্ডে অন্তত একটি বড় হাতের অক্ষর থাকতে হবে।',
    passLower: 'পাসওয়ার্ডে অন্তত একটি ছোট হাতের অক্ষর থাকতে হবে।',
    passNumber: 'পাসওয়ার্ডে অন্তত একটি সংখ্যা থাকতে হবে।',
    passSpecial: 'পাসওয়ার্ডে অন্তত একটি বিশেষ অক্ষর থাকতে হবে।'
  },
  'Marathi (मराठी)': {
    passLength: 'पासवर्ड किमान 8 वर्णांचा असावा.',
    passUpper: 'पासवर्डमध्ये किमान एक मोठे अक्षर असावे.',
    passLower: 'पासवर्डमध्ये किमान एक छोटे अक्षर असावे.',
    passNumber: 'पासवर्डमध्ये किमान एक संख्या असावी.',
    passSpecial: 'पासवर्डमध्ये किमान एक विशेष वर्ण असावा.'
  },
  'Tamil (தமிழ்)': {
    passLength: 'கடவுச்சொல் குறைந்தது 8 அகரங்களைக் கொண்டிருக்க வேண்டும்.',
    passUpper: 'குறைந்தது ஒரு பெரிய எழுத்து இருக்க வேண்டும்.',
    passLower: 'குறைந்தது ஒரு சிறிய எழுத்து இருக்க வேண்டும்.',
    passNumber: 'குறைந்தது ஒரு எண் இருக்க வேண்டும்.',
    passSpecial: 'குறைந்தது ஒரு சிறப்பு குறியீடு இருக்க வேண்டும்.'
  },
  'Telugu (తెలుగు)': {
    passLength: 'పాస్‌వర్డ్ కనీసం 8 అక్షరాలు ఉండాలి.',
    passUpper: 'పాస్‌వర్డ్‌లో కనీసం ఒక పెద్ద అక్షరం ఉండాలి.',
    passLower: 'పాస్‌వర్డ్‌లో కనీసం ఒక చిన్న అక్షరం ఉండాలి.',
    passNumber: 'పాస్‌వర్డ్‌లో కనీసం ఒక సంఖ్య ఉండాలి.',
    passSpecial: 'పాస్‌వర్డ్‌లో కనీసం ఒక ప్రత్యేక అక్షరం ఉండాలి.'
  },
  'Gujarati (ગુજરાતી)': {
    passLength: 'પાસવર્ડ ઓછામાં ઓછા 8 અક્ષરોનો હોવો જોઈએ.',
    passUpper: 'પાસવર્ડમાં ઓછામાં ઓછો એક મોટો અક્ષર હોવો જોઈએ.',
    passLower: 'પાસવર્ડમાં ઓછામાં ઓછો એક નાનો અક્ષર હોવો જોઈએ.',
    passNumber: 'પાસવર્ડમાં ઓછામાં ઓછો એક નંબર હોવો જોઈએ.',
    passSpecial: 'પાસવર્ડમાં ઓછામાં ઓછો એક વિશેષ અક્ષર હોવો જોઈએ.'
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    passLength: 'ਪਾਸਵਰਡ ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰਾਂ ਦਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
    passUpper: 'ਪਾਸਵਰਡ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਵੱਡਾ ਅੱਖਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
    passLower: 'ਪਾਸਵਰਡ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਛੋਟਾ ਅੱਖਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
    passNumber: 'ਪਾਸਵਰਡ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਨੰਬਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
    passSpecial: 'ਪਾਸਵਰਡ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਵਿਸ਼ੇਸ਼ ਅੱਖਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।'
  },
  'Marwadi': {
    passLength: 'पासवर्ड कम सूं कम 8 अक्षरां रो होणो चाहिजे।',
    passUpper: 'पासवर्ड में कम सूं कम एक मोटो अक्षर होणो चाहिजे।',
    passLower: 'पासवर्ड में कम सूं कम एक छोटो अक्षर होणो चाहिजे।',
    passNumber: 'पासवर्ड में कम सूं कम एक नंबर होणो चाहिजे।',
    passSpecial: 'पासवर्ड में कम सूं कम एक खाश अक्षर होणो चाहिजे।'
  }
};

let content = fs.readFileSync('./src/lib/translations.ts', 'utf8');

for (const [lang, changes] of Object.entries(updates)) {
  const marker = "'" + lang + "': {";
  const startIdx = content.indexOf(marker);
  if (startIdx !== -1) {
    let endIdx = content.indexOf('},', startIdx);
    if (endIdx === -1) endIdx = content.indexOf('}', startIdx);
    
    let block = content.substring(startIdx, endIdx);
    for (const [k, v] of Object.entries(changes)) {
      if (!block.includes(k + ':')) {
         block += `    ${k}: '${v}',\n`;
      }
    }
    content = content.substring(0, startIdx) + block + content.substring(endIdx);
  }
}

fs.writeFileSync('./src/lib/translations.ts', content, 'utf8');
