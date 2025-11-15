import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  room: {
    type: String
  },
  originalText: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  translatedText: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  originalLanguage: {
    type: String,
    required: true,
    enum: ['en', 'es', 'fr', 'de', 'hi', 'zh', 'ar', 'ja', 'ko']
  },
  targetLanguage: {
    type: String,
    required: true,
    enum: ['en', 'es', 'fr', 'de', 'hi', 'zh', 'ar', 'ja', 'ko']
  },
  messageType: {
    type: String,
    enum: ['private', 'room'],
    default: 'private'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  isEdited: {
    type: Boolean,
    default: false
  },
  editedAt: {
    type: Date
  },
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    emoji: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for better query performance
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ room: 1, createdAt: -1 });
messageSchema.index({ receiver: 1, isRead: 1 });

export default mongoose.model('Message', messageSchema);