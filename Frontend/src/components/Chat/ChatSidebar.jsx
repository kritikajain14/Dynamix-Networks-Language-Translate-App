import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';

const ChatSidebar = ({ activeChat, onSelectUser, onSelectRoom, chatType, setChatType }) => {
  const { user } = useAuth();
  const [rooms] = useState([
    { id: '1', name: 'Global Chat', participants: 24, unread: 0, icon: '🌍', description: 'Chat with everyone worldwide' },
    { id: '2', name: 'Tech Talk', participants: 15, unread: 3, icon: '💻', description: 'Discuss technology and programming' },
    { id: '3', name: 'Travel Buddies', participants: 8, unread: 0, icon: '✈️', description: 'Share travel experiences' },
    { id: '4', name: 'Gaming', participants: 12, unread: 0, icon: '🎮', description: 'Gaming discussions and teams' },
  ]);

  const [privateChats] = useState([
    { id: '2', username: 'alice_wonder', lastMessage: 'Hello there! How are you doing?', timestamp: '2 min ago', unread: 1, status: 'online' },
    { id: '3', username: 'john_doe', lastMessage: 'See you tomorrow!', timestamp: '1 hour ago', unread: 0, status: 'online' },
    { id: '4', username: 'sara_m', lastMessage: 'Thanks for the help with the project!', timestamp: '3 hours ago', unread: 0, status: 'away' },
    { id: '5', username: 'mike_t', lastMessage: 'Are you available for a call?', timestamp: '1 day ago', unread: 2, status: 'offline' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredPrivateChats = privateChats.filter(chat =>
    chat.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRooms = rooms.filter(room =>
    room.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center space-x-4 hover-scale cursor-pointer">
          <div className="relative">
            <div className="w-14 h-14 bg-black rounded-full flex items-center justify-center border border-purple-500/30 glow-purple">
              <span className="text-white font-bold text-base">
                {user?.username?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900 absolute -bottom-1 -right-1"></div>
          </div>
          <div>
            <h3 className="text-white font-semibold text-lg">{user?.username}</h3>
            <p className="text-gray-400 text-sm capitalize flex items-center space-x-2">
              <span>🌐</span>
              <span>{user?.preferredLanguage}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Chat Type Tabs */}
      <div className="flex border-b border-gray-800">
        <button
          onClick={() => setChatType('private')}
          className={`flex-1 py-4 text-base font-medium transition-all duration-200 relative ${
            chatType === 'private'
              ? 'text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Private
          {chatType === 'private' && (
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-linear-to-r from-purple-500 to-orange-500 rounded-full"></div>
          )}
        </button>
        <button
          onClick={() => setChatType('room')}
          className={`flex-1 py-4 text-base font-medium transition-all duration-200 relative ${
            chatType === 'room'
              ? 'text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Rooms
          {chatType === 'room' && (
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-1 bg-linear-to-r from-orange-500 to-purple-500 rounded-full"></div>
          )}
        </button>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-gray-800">
        <div className="relative">
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors duration-200 pl-12"
          />
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
            🔍
          </div>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {chatType === 'private' ? (
          <>
            <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide px-2 flex items-center space-x-2 mb-4">
              <span>💬</span>
              <span>Recent Chats</span>
            </h4>
            {filteredPrivateChats.map((chat, index) => (
              <div
                key={chat.id}
                onClick={() => onSelectUser({ id: chat.id, username: chat.username })}
                className={`flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all duration-200 hover-lift ${
                  activeChat?.id === chat.id && activeChat?.type === 'private'
                    ? 'bg-linear-to-r from-purple-500/10 to-orange-500/5 border border-purple-500/20'
                    : 'bg-gray-800/50 hover:bg-gray-800/70 border border-transparent'
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center border border-purple-500/20">
                    <span className="text-white font-bold text-sm">
                      {chat.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-900 ${
                    chat.status === 'online' ? 'bg-green-500' : 
                    chat.status === 'away' ? 'bg-yellow-500' : 'bg-gray-500'
                  }`}></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-white font-semibold text-base truncate">
                      {chat.username}
                    </h4>
                    <span className="text-xs text-gray-400 whitespace-nowrap">
                      {chat.timestamp}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm truncate">
                    {chat.lastMessage}
                  </p>
                </div>
                {chat.unread > 0 && (
                  <div className="w-6 h-6 bg-linear-to-r from-purple-500 to-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {chat.unread}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </>
        ) : (
          <>
            <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wide px-2 flex items-center space-x-2 mb-4">
              <span>🏠</span>
              <span>Public Rooms</span>
            </h4>
            {filteredRooms.map((room, index) => (
              <div
                key={room.id}
                onClick={() => onSelectRoom(room)}
                className={`flex items-center space-x-4 p-4 rounded-xl cursor-pointer transition-all duration-200 hover-lift ${
                  activeChat?.id === room.id && activeChat?.type === 'room'
                    ? 'bg-linear-to-r from-purple-500/10 to-orange-500/5 border border-purple-500/20'
                    : 'bg-gray-800/50 hover:bg-gray-800/70 border border-transparent'
                }`}
              >
                <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center border border-orange-500/20">
                  <span className="text-2xl">{room.icon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-white font-semibold text-base">
                      {room.name}
                    </h4>
                    <span className="text-xs text-gray-400 flex items-center space-x-1">
                      <span>👥</span>
                      <span>{room.participants}</span>
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">
                    {room.description}
                  </p>
                </div>
                {room.unread > 0 && (
                  <div className="w-6 h-6 bg-linear-to-r from-orange-500 to-purple-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {room.unread}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      {/* Connection Status */}
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Status</span>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              true ? 'bg-green-500 animate-pulse' : 'bg-red-500'
            }`}></div>
            <span className="text-gray-300">Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;