import express from 'express';
import Message from '../models/Message.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Get user's chat history
router.get('/chats', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all unique users that the current user has chatted with
    const chatPartners = await Message.aggregate([
      {
        $match: {
          $or: [
            { sender: userId },
            { receiver: userId }
          ],
          messageType: 'private'
        }
      },
      {
        $project: {
          partner: {
            $cond: {
              if: { $eq: ['$sender', userId] },
              then: '$receiver',
              else: '$sender'
            }
          },
          lastMessage: '$$ROOT'
        }
      },
      {
        $group: {
          _id: '$partner',
          lastMessage: { $last: '$lastMessage' },
          unreadCount: {
            $sum: {
              $cond: [
                { $and: [
                  { $eq: ['$lastMessage.receiver', userId] },
                  { $eq: ['$lastMessage.isRead', false] }
                ]},
                1,
                0
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'partnerInfo'
        }
      },
      {
        $unwind: '$partnerInfo'
      },
      {
        $sort: { 'lastMessage.createdAt': -1 }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        chats: chatPartners
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch chats',
      error: error.message
    });
  }
});

// Get messages between two users
router.get('/messages/private/:userId', auth, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: currentUserId }
      ],
      messageType: 'private'
    })
    .populate('sender', 'username preferredLanguage')
    .populate('receiver', 'username preferredLanguage')
    .sort({ createdAt: 1 })
    .limit(100);

    // Mark messages as read
    await Message.updateMany(
      {
        sender: otherUserId,
        receiver: currentUserId,
        isRead: false
      },
      { isRead: true }
    );

    res.status(200).json({
      status: 'success',
      data: {
        messages
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch messages',
      error: error.message
    });
  }
});

// Get room messages
router.get('/messages/room/:roomId', auth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const messages = await Message.find({
      room: roomId,
      messageType: 'room'
    })
    .populate('sender', 'username preferredLanguage')
    .sort({ createdAt: 1 })
    .limit(100);

    res.status(200).json({
      status: 'success',
      data: {
        messages
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch room messages',
      error: error.message
    });
  }
});

// Get all online users
router.get('/users/online', auth, async (req, res) => {
  try {
    const onlineUsers = await User.find(
      { 
        isOnline: true,
        _id: { $ne: req.user.id } // Exclude current user
      },
      'username preferredLanguage isOnline lastSeen'
    ).sort({ username: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        users: onlineUsers
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch online users',
      error: error.message
    });
  }
});

// Get all users
router.get('/users', auth, async (req, res) => {
  try {
    const users = await User.find(
      { _id: { $ne: req.user.id } },
      'username preferredLanguage isOnline lastSeen'
    ).sort({ username: 1 });

    res.status(200).json({
      status: 'success',
      data: {
        users
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch users',
      error: error.message
    });
  }
});

// Get chat rooms
router.get('/rooms', auth, async (req, res) => {
  try {
    // Mock rooms - in real app, you'd have a Room model
    const rooms = [
      {
        id: 'global',
        name: 'Global Chat',
        description: 'Chat with everyone in multiple languages',
        participantCount: Math.floor(Math.random() * 50) + 10,
        language: 'multilingual',
        isPublic: true
      },
      {
        id: 'tech',
        name: 'Tech Talk',
        description: 'Discuss technology and programming',
        participantCount: Math.floor(Math.random() * 30) + 5,
        language: 'en',
        isPublic: true
      },
      {
        id: 'travel',
        name: 'Travel Buddies',
        description: 'Share travel experiences and tips',
        participantCount: Math.floor(Math.random() * 20) + 3,
        language: 'multilingual',
        isPublic: true
      },
      {
        id: 'spanish',
        name: 'Spanish Speakers',
        description: 'Practice and chat in Spanish',
        participantCount: Math.floor(Math.random() * 15) + 2,
        language: 'es',
        isPublic: true
      }
    ];

    res.status(200).json({
      status: 'success',
      data: {
        rooms
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch rooms',
      error: error.message
    });
  }
});

// Create a new room
router.post('/rooms', auth, async (req, res) => {
  try {
    const { name, description, language, isPublic } = req.body;

    // In a real app, you'd save to Room model
    const newRoom = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      description,
      language: language || 'multilingual',
      isPublic: isPublic !== false,
      createdBy: req.user.id,
      participantCount: 1,
      createdAt: new Date()
    };

    res.status(201).json({
      status: 'success',
      data: {
        room: newRoom
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to create room',
      error: error.message
    });
  }
});

// Delete a message
router.delete('/messages/:messageId', auth, async (req, res) => {
  try {
    const { messageId } = req.params;
    const userId = req.user.id;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        status: 'error',
        message: 'Message not found'
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== userId) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this message'
      });
    }

    await Message.findByIdAndDelete(messageId);

    res.status(200).json({
      status: 'success',
      message: 'Message deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to delete message',
      error: error.message
    });
  }
});

// Mark messages as read
router.put('/messages/read', auth, async (req, res) => {
  try {
    const { senderId } = req.body;
    const userId = req.user.id;

    await Message.updateMany(
      {
        sender: senderId,
        receiver: userId,
        isRead: false
      },
      { isRead: true }
    );

    res.status(200).json({
      status: 'success',
      message: 'Messages marked as read'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to mark messages as read',
      error: error.message
    });
  }
});

// Get unread message count
router.get('/messages/unread/count', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const unreadCount = await Message.countDocuments({
      receiver: userId,
      isRead: false,
      messageType: 'private'
    });

    res.status(200).json({
      status: 'success',
      data: {
        unreadCount
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Failed to get unread count',
      error: error.message
    });
  }
});

export default router;