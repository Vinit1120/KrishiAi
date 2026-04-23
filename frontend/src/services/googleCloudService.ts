/**
 * Google Cloud Service for KhetSathiAI
 * Handles Translation, Text-to-Speech, and Email via backend proxy
 */

const API_BASE_URL = 'http://localhost:8000';

export const translateText = async (text: string, targetLanguageCode: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLanguageCode }),
    });
    const data = await response.json();
    return data.translatedText;
  } catch (error) {
    console.error('Translation Service Error:', error);
    return text; // Fallback to original text
  }
};

export const synthesizeSpeech = async (text: string, languageCode: string) => {
  return new Promise((resolve) => {
    try {
      if (!window.speechSynthesis) {
        console.error("Speech Synthesis not supported");
        resolve(null);
        return;
      }

      // Cancel any current speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageCode;
      utterance.rate = 0.95;
      utterance.pitch = 1.1;

      // Select a female voice
      let voices = window.speechSynthesis.getVoices();

      const FEMALE_KEYWORDS = ['female', 'woman', 'girl', 'zira', 'samantha', 'veena', 'heera', 'lekha', 'raveena', 'susan', 'karen', 'victoria', 'allison', 'ava', 'joana', 'tessa', 'moira', 'fiona', 'kanya'];
      
      const findFemaleVoice = (voiceList: SpeechSynthesisVoice[]) => {
        const langStart = languageCode.split('-')[0];
        // 1. Exact lang + female keyword
        const exactFemale = voiceList.find(v =>
          v.lang === languageCode &&
          FEMALE_KEYWORDS.some(k => v.name.toLowerCase().includes(k))
        );
        if (exactFemale) return exactFemale;

        // 2. Same language family + female keyword
        const langFemale = voiceList.find(v =>
          v.lang.startsWith(langStart) &&
          FEMALE_KEYWORDS.some(k => v.name.toLowerCase().includes(k))
        );
        if (langFemale) return langFemale;

        // 3. Exact lang, any voice (Google voices default to female for en-IN/hi-IN)
        const exactAny = voiceList.find(v => v.lang === languageCode);
        if (exactAny) return exactAny;

        // 4. Same language family, any voice
        const langAny = voiceList.find(v => v.lang.startsWith(langStart));
        if (langAny) return langAny;

        return voiceList[0];
      };

      const applyVoice = () => {
        const voice = findFemaleVoice(voices);
        if (voice) utterance.voice = voice;
      };

      if (voices.length === 0) {
        window.speechSynthesis.onvoiceschanged = () => {
          voices = window.speechSynthesis.getVoices();
          applyVoice();
        };
      } else {
        applyVoice();
      }

      // Mock Audio object for compatibility with ChatArea.tsx
      const mockAudio = {
        play: () => {
          window.speechSynthesis.speak(utterance);
        },
        onended: null as any,
        pause: () => {
          window.speechSynthesis.cancel();
        }
      };

      utterance.onend = () => {
        if (mockAudio.onended) mockAudio.onended();
      };

      resolve(mockAudio);
    } catch (error) {
      console.error('Speech Synthesis Error:', error);
      resolve(null);
    }
  });
};

export const sendEmail = async (to: string, subject: string, body: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to, subject, body }),
    });
    return await response.json();
  } catch (error) {
    console.error('Email Service Error:', error);
    return { success: false, error: 'Failed to send email' };
  }
};
