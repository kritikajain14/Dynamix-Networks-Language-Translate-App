import React from 'react';

const UserList = ({ onlineUsers, currentUser, onSelectUser }) => {
  // Mock online users for demo
  const demoUsers = [
    { id: '2', username: 'alice_wonder', preferredLanguage: 'en', status: 'online', isOnline: true },
    { id: '3', username: 'john_doe', preferredLanguage: 'es', status: 'online', isOnline: true },
    { id: '4', username: 'sara_m', preferredLanguage: 'fr', status: 'online', isOnline: true },
    { id: '5', username: 'mike_t', preferredLanguage: 'de', status: 'away', isOnline: false },
    { id: '6', username: 'lisa_k', preferredLanguage: 'ja', status: 'online', isOnline: true },
    { id: '7', username: 'tom_b', preferredLanguage: 'zh', status: 'offline', isOnline: false },
  ];

  const allUsers = [...demoUsers];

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

  const getStatusColor = (status) => {
    const colors = {
      'online': 'bg-green-500',
      'away': 'bg-yellow-500',
      'offline': 'bg-gray-500'
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-bold text-xl gradient-text">Online Users</h3>
        <div className="text-sm text-gray-400 bg-gray-800 px-3 py-1 rounded-full">
          {allUsers.filter(u => u.isOnline).length} online
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-3">
        {allUsers.map((user, index) => (
          <div
            key={user.id}
            onClick={() => onSelectUser(user)}
            className="flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all duration-200 hover-lift bg-gray-800/50 hover:bg-gray-800/70 border border-transparent hover:border-purple-500/20"
          >
            <div className="relative">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center border border-purple-500/20 hover:border-orange-500/30 transition-all duration-200">
                <span className="text-white font-bold text-sm">
                  {user.username.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-900 ${getStatusColor(user.status)}`}></div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="text-white font-semibold text-base truncate">
                  {user.username}
                </h4>
                {user.id !== currentUser.id && (
                  <button className="opacity-0 group-hover:opacity-100 transition-all duration-200 text-purple-400 hover:text-orange-400 hover-scale p-1">
                    <span className="text-lg">💬</span>
                  </button>
                )}
              </div>
              <div className="flex items-center space-x-3">
                <p className="text-xs text-gray-400 capitalize">
                  {user.status}
                </p>
                <span className="text-gray-600">•</span>
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                  <span>{getLanguageFlag(user.preferredLanguage)}</span>
                  <span>{user.preferredLanguage}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Language Stats */}
      <div className="mt-6 p-5 bg-gray-800 rounded-xl border border-gray-700 hover-lift transition-all duration-200">
        <h4 className="text-white font-semibold text-lg mb-4 gradient-text flex items-center space-x-2">
          <span>📊</span>
          <span>Language Distribution</span>
        </h4>
        <div className="space-y-4">
          {[
            { language: 'English', percentage: 42, color: 'from-purple-500 to-purple-600' },
            { language: 'Spanish', percentage: 23, color: 'from-orange-500 to-orange-600' },
            { language: 'French', percentage: 15, color: 'from-blue-500 to-blue-600' },
            { language: 'Others', percentage: 20, color: 'from-gray-500 to-gray-600' }
          ].map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">{item.language}</span>
                <span className="text-white font-medium">{item.percentage}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
                <div 
                  className={`h-2 rounded-full bg-linear-to-r ${item.color} transition-all duration-1000 ease-out`}
                  style={{ width: `${item.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-4 flex space-x-3">
        <button className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-3 rounded-xl font-medium transition-all duration-200 border border-gray-700 hover:border-purple-500 hover-lift flex items-center justify-center space-x-2">
          <span>👥</span>
          <span>New Group</span>
        </button>
        <button className="flex-1 bg-linear-to-r from-purple-500 to-orange-500 hover:from-purple-600 hover:to-orange-600 text-white py-3 rounded-xl font-medium transition-all duration-200 hover-lift flex items-center justify-center space-x-2">
          <span>🔍</span>
          <span>Find Users</span>
        </button>
      </div>
    </div>
  );
};

export default UserList;