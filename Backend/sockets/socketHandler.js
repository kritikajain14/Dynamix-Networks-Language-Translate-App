import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Message from '../models/Message.js';
import translator from '../utils/translator.js';

export const socketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id;
      socket.username = user.username;
      socket.preferredLanguage = user.preferredLanguage;
      
      // Update user online status and last seen
      await User.findByIdAndUpdate(user._id, { 
        isOnline: true,
        lastSeen: new Date()
      });
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User ${socket.username} connected`);

    // Join user to their personal room
    socket.join(socket.userId.toString());

    // Join public rooms
    socket.join('global');
    socket.join('tech');
    socket.join('travel');

    // Broadcast online status
    socket.broadcast.emit('userOnline', {
      userId: socket.userId,
      username: socket.username,
      preferredLanguage: socket.preferredLanguage
    });

    // Send online users list to the connected user
    User.find({ isOnline: true, _id: { $ne: socket.userId } })
      .then(onlineUsers => {
        socket.emit('onlineUsers', onlineUsers.map(user => ({
          id: user._id,
          username: user.username,
          preferredLanguage: user.preferredLanguage
        })));
      });

    // Handle private messages// In the privateMessage event handler, update the translation part:
socket.on('privateMessage', async (data) => {
  try {
    const { receiverId, text } = data;
    
    if (!text || text.trim().length === 0) {
      return socket.emit('error', { message: 'Message cannot be empty' });
    }

    // Translate message to receiver's preferred language
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return socket.emit('error', { message: 'User not found' });
    }

    // Detect source language and translate to receiver's language
    const sourceLanguage = translator.detectLanguage(text);
    const translatedText = await translator.translateText(
      text.trim(), 
      receiver.preferredLanguage,
      sourceLanguage
    );

    // Save message to database
    const message = await Message.create({
      sender: socket.userId,
      receiver: receiverId,
      originalText: text.trim(),
      translatedText,
      originalLanguage: sourceLanguage,
      targetLanguage: receiver.preferredLanguage,
      messageType: 'private',
      isRead: false
    });

    await message.populate('sender', 'username preferredLanguage');
    await message.populate('receiver', 'username preferredLanguage');

    const messageData = {
      id: message._id,
      sender: {
        id: socket.userId,
        username: socket.username,
        preferredLanguage: socket.preferredLanguage
      },
      receiver: {
        id: receiverId,
        username: receiver.username,
        preferredLanguage: receiver.preferredLanguage
      },
      originalText: text.trim(),
      translatedText,
      originalLanguage: sourceLanguage,
      targetLanguage: receiver.preferredLanguage,
      isRead: false,
      timestamp: message.createdAt
    };

    // Send to receiver (they see the translated version)
    socket.to(receiverId.toString()).emit('privateMessage', messageData);
    
    // Send back to sender (they see their original message)
    socket.emit('privateMessage', {
      ...messageData,
      // Sender sees their own message as original, no translation needed
      translatedText: text.trim(),
      targetLanguage: sourceLanguage
    });

  } catch (error) {
    console.error('Private message error:', error);
    socket.emit('error', { message: 'Failed to send message' });
  }
});



    // Handle room messages
    socket.on('roomMessage', async (data) => {
      try {
        const { roomId, text } = data;
        
        if (!text || text.trim().length === 0) {
          return socket.emit('error', { message: 'Message cannot be empty' });
        }

        if (text.length > 1000) {
          return socket.emit('error', { message: 'Message too long' });
        }

        // For room messages, store original text and broadcast to all
        const message = await Message.create({
          sender: socket.userId,
          room: roomId,
          originalText: text.trim(),
          translatedText: text.trim(), // Rooms show original text
          originalLanguage: socket.preferredLanguage,
          targetLanguage: 'en', // Default for rooms
          messageType: 'room'
        });

        await message.populate('sender', 'username preferredLanguage');

        const messageData = {
          id: message._id,
          sender: {
            id: socket.userId,
            username: socket.username,
            preferredLanguage: socket.preferredLanguage
          },
          room: roomId,
          originalText: text.trim(),
          translatedText: text.trim(),
          originalLanguage: socket.preferredLanguage,
          timestamp: message.createdAt
        };

        // Broadcast to everyone in the room except sender
        socket.to(roomId).emit('roomMessage', messageData);
        
        // Send back to sender
        socket.emit('roomMessage', messageData);

      } catch (error) {
        console.error('Room message error:', error);
        socket.emit('error', { message: 'Failed to send room message' });
      }
    });

    // Handle typing indicators
    socket.on('typingStart', (data) => {
      const { receiverId, chatType } = data;
      
      if (chatType === 'private') {
        socket.to(receiverId.toString()).emit('userTyping', {
          userId: socket.userId,
          username: socket.username,
          isTyping: true
        });
      } else {
        socket.to(data.roomId).emit('userTyping', {
          userId: socket.userId,
          username: socket.username,
          isTyping: true,
          roomId: data.roomId
        });
      }
    });

    socket.on('typingStop', (data) => {
      const { receiverId, chatType } = data;
      
      if (chatType === 'private') {
        socket.to(receiverId.toString()).emit('userTyping', {
          userId: socket.userId,
          username: socket.username,
          isTyping: false
        });
      } else {
        socket.to(data.roomId).emit('userTyping', {
          userId: socket.userId,
          username: socket.username,
          isTyping: false,
          roomId: data.roomId
        });
      }
    });

    // Handle message read receipts
    socket.on('markMessagesRead', async (data) => {
      try {
        const { senderId } = data;
        
        await Message.updateMany(
          {
            sender: senderId,
            receiver: socket.userId,
            isRead: false
          },
          { isRead: true }
        );

        // Notify the sender that messages were read
        socket.to(senderId.toString()).emit('messagesRead', {
          readerId: socket.userId,
          readerUsername: socket.username
        });

      } catch (error) {
        console.error('Mark messages read error:', error);
      }
    });

    // Handle user joining a room
    socket.on('joinRoom', (roomId) => {
      socket.join(roomId);
      socket.to(roomId).emit('userJoinedRoom', {
        userId: socket.userId,
        username: socket.username,
        roomId
      });
    });

    // Handle user leaving a room
    socket.on('leaveRoom', (roomId) => {
      socket.leave(roomId);
      socket.to(roomId).emit('userLeftRoom', {
        userId: socket.userId,
        username: socket.username,
        roomId
      });
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User ${socket.username} disconnected`);
      
      await User.findByIdAndUpdate(socket.userId, { 
        isOnline: false,
        lastSeen: new Date()
      });
      
      socket.broadcast.emit('userOffline', {
        userId: socket.userId,
        username: socket.username
      });
    });
  });
};