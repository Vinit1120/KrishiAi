const fs = require('fs');

let fileContent = fs.readFileSync('./src/lib/translations.ts', 'utf8');

const t = {
  'English': {
    siteName: 'KhetSaathiAI', navLanguage: 'Language', footerRemote: 'Remote', techNLP: 'NLP', techML: 'Machine Learning', techAPI: 'API Integration', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Hindi (हिन्दी)': {
    siteName: 'खेतसाथी एआई', navLanguage: 'भाषा', footerRemote: 'रिमोट', techNLP: 'NLP', techML: 'मशीन लर्निंग (Machine Learning)', techAPI: 'API इंटीग्रेशन', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Punjabi (ਪੰਜਾਬੀ)': {
    siteName: 'ਖੇਤਸਾਥੀ ਏਆਈ', navLanguage: 'ਭਾਸ਼ਾ', footerRemote: 'ਰਿਮੋਟ', techNLP: 'NLP', techML: 'ਮਸ਼ੀਨ ਲਰਨਿੰਗ', techAPI: 'API ਏਕੀਕਰਣ', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Bengali (বাংলা)': {
    siteName: 'ক্ষেতসাথী এআই', navLanguage: 'ভাষা', footerRemote: 'রিমোট', techNLP: 'NLP', techML: 'মেশিন লার্নিং', techAPI: 'API ইন্টিগ্রেশন', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Marathi (मराठी)': {
    siteName: 'खेतसाथी एआय', navLanguage: 'भाषा', footerRemote: 'रिमोट', techNLP: 'NLP', techML: 'मशीन लर्निंग', techAPI: 'API इंटिग्रेशन', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Tamil (தமிழ்)': {
    siteName: 'கேத்சாதி ஏஐ', navLanguage: 'மொழி', footerRemote: 'ரிமோட்', techNLP: 'NLP', techML: 'இயந்திர கற்றல்', techAPI: 'API ஒருங்கிணைப்பு', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Telugu (తెలుగు)': {
    siteName: 'ఖేత్‌సాథీ ఏఐ', navLanguage: 'భాష', footerRemote: 'రిమోట్', techNLP: 'NLP', techML: 'మెషిన్ లెర్నింగ్', techAPI: 'API ఇంటిగ్రేషన్', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Gujarati (ગુજરાતી)': {
    siteName: 'ખેતસાથી એઆઈ', navLanguage: 'ભાષા', footerRemote: 'રિમોટ', techNLP: 'NLP', techML: 'મશીન લર્નિંગ', techAPI: 'API એકીકરણ', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  },
  'Marwadi': {
    siteName: 'खेतसाथी एआई', navLanguage: 'भाषा', footerRemote: 'रिमोट', techNLP: 'NLP', techML: 'मशीन लर्निंग', techAPI: 'API इंटीग्रेशन', techPython: 'Python', techTF: 'TensorFlow', techMobileNet: 'MobileNetV2'
  }
};

for (const [lang, keys] of Object.entries(t)) {
  const langHeader = "'" + lang + "': {";
  let replacement = langHeader + "\n";
  for (const [k, v] of Object.entries(keys)) {
    replacement += "    " + k + ": '" + v + "',\n";
  }
  
  if (fileContent.includes(langHeader)) {
    fileContent = fileContent.replace(langHeader, replacement);
  } else {
    console.error("Missing header for", lang);
  }
}

fs.writeFileSync('./src/lib/translations.ts', fileContent);
console.log('Translations successfully patched 2!');
