import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ChatSidebar from '../components/Chat/ChatSidebar.jsx';
import ChatWindow from '../components/Chat/ChatWindow.jsx';
import UserList from '../components/Chat/UserList.jsx';

const Chat = () => {
  const [activeChat, setActiveChat] = useState(null);
  const [chatType, setChatType] = useState('private');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const { socket, isConnected } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (socket) {
      socket.on('userOnline', (userData) => {
        setOnlineUsers(prev => {
          const exists = prev.find(u => u.id === userData.userId);
          if (!exists) {
            return [...prev, { id: userData.userId, username: userData.username }];
          }
          return prev;
        });
      });

      socket.on('userOffline', (userData) => {
        setOnlineUsers(prev => prev.filter(u => u.id !== userData.userId));
      });

      return () => {
        socket.off('userOnline');
        socket.off('userOffline');
      };
    }
  }, [socket]);

  const handleSelectUser = (user) => {
    setActiveChat({
      type: 'private',
      id: user.id,
      name: user.username,
      participant: user
    });
  };

  const handleSelectRoom = (room) => {
    setActiveChat({
      type: 'room',
      id: room.id,
      name: room.name,
      participants: room.participants
    });
  };

  return (
    <div className="h-[calc(100vh-5rem)] bg-black">
      <div className="flex h-full gap-6 p-6">
        {/* Sidebar */}
        <div className="w-80 bg-gray-900 rounded-2xl border border-gray-800 flex flex-col">
          <ChatSidebar 
            activeChat={activeChat}
            onSelectUser={handleSelectUser}
            onSelectRoom={handleSelectRoom}
            chatType={chatType}
            setChatType={setChatType}
          />
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {activeChat ? (
            <ChatWindow 
              activeChat={activeChat}
              key={`${activeChat.type}-${activeChat.id}`}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center animate-zoom-in">
                <div className="w-32 h-32 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-8 glow-dual border border-purple-500/20">
                  <span className="text-5xl">💬</span>
                </div>
                <h3 className="text-3xl font-bold text-white mb-4">
                  Welcome to TranslatorChat
                </h3>
                <p className="text-xl text-gray-400 max-w-md leading-relaxed">
                  Select a user or join a room to start chatting. Your messages will be automatically translated for the recipient.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Online Users */}
        <div className="w-80 bg-gray-900 rounded-2xl border border-gray-800 p-6">
          <UserList 
            onlineUsers={onlineUsers}
            currentUser={user}
            onSelectUser={handleSelectUser}
          />
        </div>
      </div>
    </div>
  );
};

export default Chat;