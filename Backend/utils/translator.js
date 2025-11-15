import axios from 'axios';

class Translator {
  constructor() {
    this.supportedLanguages = {
      'en': { name: 'English', flag: '🇺🇸' },
      'es': { name: 'Spanish', flag: '🇪🇸' },
      'fr': { name: 'French', flag: '🇫🇷' },
      'de': { name: 'German', flag: '🇩🇪' },
      'hi': { name: 'Hindi', flag: '🇮🇳' },
      'zh': { name: 'Chinese', flag: '🇨🇳' },
      'ar': { name: 'Arabic', flag: '🇸🇦' },
      'ja': { name: 'Japanese', flag: '🇯🇵' },
      'ko': { name: 'Korean', flag: '🇰🇷' }
    };

    this.cache = new Map();
    // Using LibreTranslate (free) - you can replace with Google Translate API
    this.translationService = 'libretranslate';
    this.libretranslateUrl = process.env.LIBRETRANSLATE_URL || 'http://localhost:5001';
  }

  async translateText(text, targetLang, sourceLang = 'auto') {
    try {
      // Check cache first
      const cacheKey = `${sourceLang}-${targetLang}-${text}`;
      if (this.cache.has(cacheKey)) {
        return this.cache.get(cacheKey);
      }

      // For demo, if no translation service is set up, return mock translation
      if (!process.env.LIBRETRANSLATE_URL && !process.env.GOOGLE_API_KEY) {
        return this.getMockTranslation(text, targetLang, sourceLang);
      }

      // Try LibreTranslate first (free)
      if (this.translationService === 'libretranslate') {
        try {
          const response = await axios.post(`${this.libretranslateUrl}/translate`, {
            q: text,
            source: sourceLang === 'auto' ? 'auto' : sourceLang,
            target: targetLang,
            format: 'text'
          }, {
            timeout: 5000
          });
          
          if (response.data && response.data.translatedText) {
            const translatedText = response.data.translatedText;
            this.cache.set(cacheKey, translatedText);
            return translatedText;
          }
        } catch (error) {
          console.warn('LibreTranslate failed, falling back to mock translation:', error.message);
        }
      }

      // Fallback to mock translation
      return this.getMockTranslation(text, targetLang, sourceLang);

    } catch (error) {
      console.error('Translation error:', error);
      return this.getMockTranslation(text, targetLang, sourceLang);
    }
  }

  getMockTranslation(text, targetLang, sourceLang) {
    // Create realistic mock translations for demo
    const mockTranslations = {
      'es': {
        'Hello': 'Hola',
        'How are you?': '¿Cómo estás?',
        'Thank you': 'Gracias',
        'Good morning': 'Buenos días',
        'I love this app': 'Me encanta esta aplicación',
        'Can we talk?': '¿Podemos hablar?',
        'What is your name?': '¿Cómo te llamas?',
        'Where are you from?': '¿De dónde eres?'
      },
      'fr': {
        'Hello': 'Bonjour',
        'How are you?': 'Comment ça va?',
        'Thank you': 'Merci',
        'Good morning': 'Bonjour',
        'I love this app': "J'adore cette application",
        'Can we talk?': 'Pouvons-nous parler?',
        'What is your name?': 'Comment vous appelez-vous?',
        'Where are you from?': "D'où venez-vous?"
      },
      'de': {
        'Hello': 'Hallo',
        'How are you?': 'Wie geht es dir?',
        'Thank you': 'Danke',
        'Good morning': 'Guten Morgen',
        'I love this app': 'Ich liebe diese App',
        'Can we talk?': 'Können wir reden?',
        'What is your name?': 'Wie heißt du?',
        'Where are you from?': 'Woher kommst du?'
      },
      'hi': {
        'Hello': 'नमस्ते',
        'How are you?': 'आप कैसे हैं?',
        'Thank you': 'धन्यवाद',
        'Good morning': 'शुभ प्रभात',
        'I love this app': 'मुझे यह ऐप पसंद है',
        'Can we talk?': 'क्या हम बात कर सकते हैं?',
        'What is your name?': 'तुम्हारा नाम क्या है?',
        'Where are you from?': 'तुम कहाँ से हो?'
      }
    };

    // Check if we have a direct translation
    if (mockTranslations[targetLang] && mockTranslations[targetLang][text]) {
      return mockTranslations[targetLang][text];
    }

    // Fallback: return text with language indicator
    if (targetLang !== sourceLang && sourceLang !== 'auto') {
      return `[${targetLang.toUpperCase()}] ${text}`;
    }
    
    return text;
  }

  getSupportedLanguages() {
    return this.supportedLanguages;
  }

  detectLanguage(text) {
    // Simple language detection based on common words
    const patterns = {
      'es': /\b(el|la|los|las|de|que|y|en|un|una|es|son)\b/gi,
      'fr': /\b(le|la|les|de|et|est|un|une|dans|que)\b/gi,
      'de': /\b(der|die|das|und|ist|in|den|von|zu|dem)\b/gi,
      'hi': /[\u0900-\u097F]/,
      'zh': /[\u4E00-\u9FFF]/,
      'ar': /[\u0600-\u06FF]/,
      'ja': /[\u3040-\u309F\u30A0-\u30FF]/,
      'ko': /[\uAC00-\uD7AF]/
    };

    for (const [lang, pattern] of Object.entries(patterns)) {
      if (pattern.test(text)) {
        return lang;
      }
    }

    return 'en'; // Default to English
  }

  clearCache() {
    this.cache.clear();
  }
}

export default new Translator();