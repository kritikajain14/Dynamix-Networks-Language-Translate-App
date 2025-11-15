import React, { useState, useEffect } from 'react';

const MessageBubble = ({ message, isOwn, showAnimation }) => {
  const [showOriginal, setShowOriginal] = useState(false);
  const [isVisible, setIsVisible] = useState(!showAnimation);
  
  const time = new Date(message.timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  useEffect(() => {
    if (showAnimation) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [showAnimation]);

  const getLanguageFlag = (lang) => {
    const flags = {
      'en': '🇺🇸',
      'es': '🇪🇸',
      'fr': '🇫🇷',
      'de': '🇩🇪',
      'hi': '🇮🇳',
      'zh': '🇨🇳',
      'ar': '🇸🇦',
      'ja': '🇯🇵',
      'ko': '🇰🇷'
    };
    return flags[lang] || '🌐';
  };

  const getLanguageName = (code) => {
    const languages = {
      'en': 'English',
      'es': 'Spanish',
      'fr': 'French',
      'de': 'German',
      'hi': 'Hindi',
      'zh': 'Chinese',
      'ar': 'Arabic',
      'ja': 'Japanese',
      'ko': 'Korean'
    };
    return languages[code] || code;
  };

  // Check if translation is different from original
  const hasTranslation = message.originalText !== message.translatedText;
  
  // For own messages, we show original text as default
  // For others' messages, we show translated text as default
  const displayText = showOriginal ? message.originalText : message.translatedText;

  if (!isVisible) {
    return null;
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} message-animate`}>
      <div className={`relative group max-w-xl ${
        isOwn 
          ? 'bg-linear-to-r from-purple-500/15 to-orange-500/10 border border-purple-500/30 rounded-2xl rounded-br-md px-5 py-4 glow-purple' 
          : 'bg-gray-800 border border-gray-700 rounded-2xl rounded-bl-md px-5 py-4'
      } hover-scale transition-all duration-200`}>
        
        {/* Sender name for others' messages */}
        {!isOwn && (
          <div className="flex items-center space-x-3 text-sm font-semibold text-purple-400 mb-2">
            <span>{message.sender.username}</span>
            <span className="text-gray-600">•</span>
            <span className="flex items-center space-x-2 text-gray-400">
              <span>{getLanguageFlag(message.originalLanguage)}</span>
              <span className="text-xs">{getLanguageName(message.originalLanguage)}</span>
            </span>
          </div>
        )}

        {/* Message Text */}
        <div className="text-white whitespace-pre-wrap wrap-break-word text-base leading-relaxed">
          {displayText}
        </div>

        {/* Translation Toggle */}
        {hasTranslation && (
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="text-sm text-gray-400 hover:text-purple-400 mt-3 transition-all duration-200 flex items-center space-x-2 opacity-0 group-hover:opacity-100"
          >
            <span>🔄</span>
            <span>
              {showOriginal 
                ? `View in ${getLanguageName(message.targetLanguage)}` 
                : `View original (${getLanguageName(message.originalLanguage)})`
              }
            </span>
          </button>
        )}

        {/* Message Meta */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center space-x-3">
            {!isOwn && hasTranslation && (
              <span className="text-xs text-orange-400 flex items-center space-x-1">
                <span>→</span>
                <span>{getLanguageFlag(message.targetLanguage)}</span>
                <span className="text-xs">{getLanguageName(message.targetLanguage)}</span>
              </span>
            )}
            <span className="text-xs text-gray-500">{time}</span>
          </div>
          
          {isOwn && (
            <div className="flex items-center space-x-1">
              <span className={`text-xs ${message.isRead ? 'text-blue-400' : 'text-gray-500'}`}>
                {message.isRead ? '✓✓' : '✓'}
              </span>
            </div>
          )}
        </div>

        {/* Translation Indicator */}
        {hasTranslation && (
          <div className="absolute -top-2 -right-2">
            <div className="bg-linear-to-r from-purple-500 to-orange-500 text-white text-xs px-3 py-1 rounded-full flex items-center space-x-2 shadow-lg">
              <span className="text-xs">🌐</span>
              <span className="text-xs">
                {isOwn ? 'Sent' : 'Translated'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;