import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import MessageBubble from './MessageBubble.jsx';

const ChatWindow = ({ activeChat }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('');
  const messagesEndRef = useRef(null);
  const { socket } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (socket) {
      const handlePrivateMessage = (messageData) => {
        setMessages(prev => [...prev, { ...messageData, messageAnimate: true }]);
      };

      const handleRoomMessage = (messageData) => {
        setMessages(prev => [...prev, { ...messageData, messageAnimate: true }]);
      };

      const handleUserTyping = (data) => {
        if (data.isTyping) {
          setIsTyping(true);
          setTypingUser(data.username);
        } else {
          setIsTyping(false);
          setTypingUser('');
        }
      };

      socket.on('privateMessage', handlePrivateMessage);
      socket.on('roomMessage', handleRoomMessage);
      socket.on('userTyping', handleUserTyping);

      return () => {
        socket.off('privateMessage', handlePrivateMessage);
        socket.off('roomMessage', handleRoomMessage);
        socket.off('userTyping', handleUserTyping);
      };
    }
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    if (activeChat.type === 'private') {
      socket.emit('privateMessage', {
        receiverId: activeChat.id,
        text: newMessage
      });
    } else {
      // For room messages, we don't translate (or translate to a common language)
      socket.emit('roomMessage', {
        roomId: activeChat.id,
        text: newMessage
      });
    }

    setNewMessage('');
    // Stop typing indicator
    if (socket) {
      socket.emit('typingStop', {
        receiverId: activeChat.id,
        chatType: activeChat.type
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    
    // Start typing indicator
    if (socket && e.target.value.trim()) {
      socket.emit('typingStart', {
        receiverId: activeChat.id,
        chatType: activeChat.type
      });
    }
  };

  // Get target language for display
  const getTargetLanguage = () => {
    if (activeChat.type === 'private' && activeChat.participant) {
      return activeChat.participant.preferredLanguage || 'en';
    }
    return 'en'; // Default for rooms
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

  return (
    <div className="flex flex-col h-full bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
      {/* Chat Header */}
      <div className="glass-effect border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center border border-purple-500/30 glow-purple hover-scale">
              <span className="text-white font-bold text-base">
                {activeChat.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-white font-semibold text-xl">{activeChat.name}</h2>
              <p className="text-gray-400 text-sm flex items-center space-x-2">
                <span>🌐</span>
                <span>
                  {activeChat.type === 'private' 
                    ? `Messages translating to ${getLanguageName(getTargetLanguage())}` 
                    : `${activeChat.participants} participants`
                  }
                </span>
                {isTyping && (
                  <span className="text-purple-400 flex items-center space-x-2">
                    <span>•</span>
                    <span className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </span>
                    <span className="text-sm">{typingUser} is typing...</span>
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="text-gray-400 hover:text-purple-400 transition-all duration-200 hover-scale p-2">
              <span className="text-xl">🔍</span>
            </button>
            <button className="text-gray-400 hover:text-orange-400 transition-all duration-200 hover-scale p-2">
              <span className="text-xl">ⓘ</span>
            </button>
            <button className="text-gray-400 hover:text-white transition-all duration-200 hover-scale p-2">
              <span className="text-xl">⋮</span>
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-6xl mb-4">🌐</div>
            <h3 className="text-xl font-semibold mb-2">Start a conversation</h3>
            <p className="text-center max-w-md">
              Your messages will be automatically translated to {getLanguageName(getTargetLanguage())}. 
              Type a message below to begin!
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.sender.id === user.id}
              showAnimation={message.messageAnimate}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="glass-effect border-t border-gray-800 p-6">
        <form onSubmit={handleSendMessage} className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1">
              <div className="relative">
                <textarea
                  value={newMessage}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  placeholder={
                    activeChat.type === 'private' 
                      ? `Type your message in any language... (Translating to ${getLanguageName(getTargetLanguage())})`
                      : `Message ${activeChat.name}...`
                  }
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200 resize-none pr-24"
                  rows="2"
                  style={{ minHeight: '60px' }}
                />
                <div className="absolute right-3 bottom-3 flex space-x-2">
                  <button
                    type="button"
                    className="text-gray-400 hover:text-purple-400 transition-all duration-200 hover-scale p-2"
                  >
                    <span className="text-xl">😊</span>
                  </button>
                  <button
                    type="button"
                    className="text-gray-400 hover:text-orange-400 transition-all duration-200 hover-scale p-2"
                  >
                    <span className="text-xl">📎</span>
                  </button>
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed hover-lift flex items-center space-x-2 h-fit"
            >
              <span>Send</span>
              <span className="text-sm">🚀</span>
            </button>
          </div>
          
          {/* Translation Info */}
          <div className="flex items-center justify-between text-sm text-gray-400">
            <div className="flex items-center space-x-2">
              <span className="text-purple-400">🌐</span>
              <span>
                {activeChat.type === 'private' 
                  ? `Auto-translating to ${getLanguageName(getTargetLanguage())}`
                  : 'Room messages shown in original language'
                }
              </span>
            </div>
            <div className="flex items-center space-x-2 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span>Real-time translation active</span>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;